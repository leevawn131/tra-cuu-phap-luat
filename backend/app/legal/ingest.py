"""Nạp văn bản vào CSDL: tách cấu trúc, lưu metadata, phát hiện văn bản mới hoặc thay đổi, báo cáo chất lượng."""

import hashlib
import json
import logging
from dataclasses import dataclass, field
from datetime import date
from pathlib import Path

from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.clock import now_utc
from app.core.config import get_settings
from app.core.logging import log
from app.legal import parser
from app.legal.fetch import raw_dir
from app.legal.sources import SourceDoc
from app.models import LegalChange, LegalDocument, LegalUnit

logger = logging.getLogger("vnelaw.legal.ingest")


@dataclass
class DocReport:
    id: str
    title: str
    articles: int = 0
    units: int = 0
    empty_units: int = 0
    warnings: list[str] = field(default_factory=list)
    change: str = "unchanged"  # new | changed | status | unchanged | missing


def _sha(s: str) -> str:
    return hashlib.sha256(s.encode()).hexdigest()


def _load_raw(src: SourceDoc) -> tuple[list[str], dict, str, str | None]:
    """Trả về các dòng văn bản, bảng thông tin, URL nguồn, đường dẫn bản gốc."""
    if src.source == "wikisource":
        d = raw_dir(src.id)
        man = json.loads((d / "manifest.json").read_text(encoding="utf-8"))
        files = [d / p["file"] for p in man["pages"]]
        htmls = [f.read_text(encoding="utf-8") for f in files]
        lines = [ln for h in htmls for ln in parser.html_to_lines(h)]
        return lines, parser.infobox(htmls[0]), man["url"], str(d)
    if src.source == "file":
        from app.files.extract_text import extract_text

        p = Path(get_settings().DATA_DIR) / "raw" / "files" / (src.path or "")
        ex = extract_text(p.name, p.read_bytes())
        return parser.text_to_lines(ex.text), {}, f"file://{p.name}", str(p)
    raise ValueError(f"Nguồn không hỗ trợ: {src.source}")


def ingest_doc(db: Session, src: SourceDoc, today: date | None = None) -> DocReport:
    rep = DocReport(src.id, src.title)
    try:
        lines, box, url, raw_path = _load_raw(src)
    except FileNotFoundError:
        rep.change = "missing"
        rep.warnings.append("Chưa có bản gốc (chạy fetch hoặc đặt tệp vào data/raw/files)")
        return rep
    arts, warns = parser.parse_articles(lines)
    units = parser.articles_to_units(arts)
    rep.articles, rep.units, rep.warnings = len(arts), len(units), warns
    rep.empty_units = sum(1 for u in units if not u.text.strip())
    if not units:
        rep.warnings.append("Không tách được điều nào")
        return rep

    meta = parser.detect_metadata(box, units)
    status = parser.compute_status(meta, src.status, src.replaced_by, today or date.today())
    full_sha = _sha("\n".join(f"{u.article_title}|{u.clause_no}|{u.text}" for u in units))
    doc = db.get(LegalDocument, src.id)
    old_units = {u.id: u for u in db.query(LegalUnit).filter_by(doc_id=src.id)} if doc else {}

    amends = [x for x in [meta.get("replaces")] if x]
    summary = f"{src.title}, số hiệu {meta['number'] or 'chưa rõ'}. Gồm {len(arts)} điều."
    if meta.get("amended_by"):
        summary += f" Đã được sửa đổi, bổ sung bởi: {meta['amended_by']} (nội dung trong hệ thống là bản gốc khi ban hành, chưa hợp nhất các sửa đổi)."
    fields = dict(
        title=src.title,
        kind=src.kind,
        number=meta["number"],
        issuer="Quốc hội" if src.kind in ("Luật", "Bộ luật") else None,
        issued_date=meta["issued_date"],
        effective_date=meta["effective_date"],
        status=status,
        field=src.field,
        domains=src.domains,
        amends=amends,
        replaced_by=src.replaced_by,
        source_name="vi.wikisource.org" if src.source == "wikisource" else "Tệp do quản trị viên cung cấp",
        source_url=url,
        raw_path=raw_path,
        content_sha256=full_sha,
        summary=summary,
    )
    if doc is None:
        doc = LegalDocument(id=src.id, **fields)
        db.add(doc)
        rep.change = "new"
    else:
        old_status, old_sha = doc.status, doc.content_sha256
        for k, v in fields.items():
            setattr(doc, k, v)
        doc.updated_at = now_utc()
        rep.change = "changed" if old_sha != full_sha else ("status" if old_status != status else "unchanged")

    new_ids: list[str] = []
    changed_ids: list[str] = []
    seen: set[str] = set()
    for i, u in enumerate(units):
        uid = f"{src.id}:d{u.article_no}" + (f":k{u.clause_no}" if u.clause_no else "")
        if uid in seen:  # khoản trùng số trong cùng điều
            uid = f"{uid}-{i}"
        seen.add(uid)
        sha = _sha(f"{u.article_title}|{u.text}")
        row = old_units.pop(uid, None)
        if row is None:
            db.add(
                LegalUnit(
                    id=uid,
                    doc_id=src.id,
                    ordinal=i,
                    chapter=u.chapter,
                    section=u.section,
                    article_no=u.article_no,
                    article_title=u.article_title,
                    clause_no=u.clause_no,
                    text=u.text,
                    content_sha256=sha,
                )
            )
            new_ids.append(uid)
        else:
            row.ordinal, row.chapter, row.section = i, u.chapter, u.section
            if row.content_sha256 != sha:
                row.article_title, row.text, row.content_sha256, row.embedding, row.embed_model = (
                    u.article_title,
                    u.text,
                    sha,
                    None,
                    None,
                )
                changed_ids.append(uid)
    for gone in old_units.values():
        db.delete(gone)
    db.flush()
    if rep.change == "new":
        db.add(LegalChange(doc_id=src.id, kind="new", unit_ids=[], detail=f"Văn bản mới: {src.title}"))
    elif rep.change == "changed":
        db.add(
            LegalChange(
                doc_id=src.id,
                kind="changed",
                unit_ids=new_ids + changed_ids,
                detail=f"Nội dung thay đổi ở {len(new_ids) + len(changed_ids)} khoản",
            )
        )
    elif rep.change == "status":
        db.add(LegalChange(doc_id=src.id, kind="status", unit_ids=[], detail=f"Tình trạng hiệu lực đổi thành: {status}"))
    update_search_index(db, src.id)
    db.commit()
    log(logger, "ingested", doc=src.id, units=len(units), change=rep.change)
    return rep


def update_search_index(db: Session, doc_id: str) -> None:
    """Cập nhật cột tìm kiếm toàn văn (PostgreSQL): bỏ dấu, cấu hình simple."""
    if db.bind.dialect.name != "postgresql":
        return
    db.execute(
        text(
            "UPDATE legal_units u SET search_tsv = to_tsvector('simple', unaccent(d.title || ' ' || u.article_title || ' ' || u.text)) "
            "FROM legal_documents d WHERE d.id = u.doc_id AND u.doc_id = :d"
        ),
        {"d": doc_id},
    )
    from app.legal.search import reset_stats

    reset_stats()


def quality_report(reports: list[DocReport]) -> str:
    lines = [
        "# Báo cáo chất lượng dữ liệu pháp luật",
        "",
        f"Thời điểm: {now_utc():%d/%m/%Y %H:%M} (UTC)",
        "",
        "| Văn bản | Số điều | Số đơn vị (khoản) | Đơn vị rỗng | Thay đổi | Cảnh báo |",
        "|---|---|---|---|---|---|",
    ]
    for r in reports:
        lines.append(f"| {r.title} | {r.articles} | {r.units} | {r.empty_units} | {r.change} | {len(r.warnings)} |")
    lines += ["", "## Chi tiết cảnh báo", ""]
    for r in reports:
        for w in r.warnings:
            lines.append(f"- {r.title}: {w}")
    if not any(r.warnings for r in reports):
        lines.append("Không có cảnh báo.")
    lines += [
        "",
        f"Tổng: {len(reports)} văn bản, {sum(r.articles for r in reports)} điều, {sum(r.units for r in reports)} đơn vị trích dẫn.",
    ]
    return "\n".join(lines) + "\n"
