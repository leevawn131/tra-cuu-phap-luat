"""Lệnh quản trị kho văn bản pháp luật.

Cách dùng (trong thư mục backend):
  python -m app.legal.cli fetch     tải bản gốc từ nguồn được phép (Wikisource /wiki/), 1 yêu cầu mỗi giây
  python -m app.legal.cli ingest    tách cấu trúc và nạp vào CSDL, ghi báo cáo chất lượng docs/BAO-CAO-DU-LIEU.md
  python -m app.legal.cli embed     tạo embedding cho các đơn vị còn thiếu
  python -m app.legal.cli reindex   xoá và tạo lại toàn bộ vector (khi đổi EMBED_MODEL/EMBED_DIM)
  python -m app.legal.cli update    fetch + ingest + embed + đối chiếu hợp đồng (F5). Có thể đặt lịch chạy định kỳ.
"""

import sys

from app.core.config import REPO_DIR
from app.core.logging import setup_logging
from app.db.session import SessionLocal
from app.legal.fetch import fetch_wikisource
from app.legal.index import embed_missing, reindex
from app.legal.ingest import ingest_doc, quality_report
from app.legal.sources import load_sources


def cmd_fetch() -> None:
    for s in load_sources():
        if s.source == "wikisource":
            fetch_wikisource(s)
            print(f"Đã tải: {s.title}")


def cmd_ingest() -> list:
    reports = []
    with SessionLocal() as db:
        for s in load_sources():
            r = ingest_doc(db, s)
            reports.append(r)
            print(f"{s.title}: {r.articles} điều, {r.units} đơn vị, thay đổi: {r.change}, cảnh báo: {len(r.warnings)}")
    out = REPO_DIR / "docs" / "BAO-CAO-DU-LIEU.md"
    out.parent.mkdir(exist_ok=True)
    out.write_text(quality_report(reports), encoding="utf-8")
    print(f"Báo cáo chất lượng: {out}")
    return reports


def cmd_embed() -> None:
    with SessionLocal() as db:
        print(f"Đã tạo embedding cho {embed_missing(db)} đơn vị")


def cmd_reindex() -> None:
    with SessionLocal() as db:
        print(f"Đã tạo lại {reindex(db)} vector")


def cmd_update() -> None:
    cmd_fetch()
    cmd_ingest()
    cmd_embed()
    from app.jobs.law_alerts import run_law_alerts

    with SessionLocal() as db:
        print(f"Cảnh báo luật mới đã tạo: {run_law_alerts(db)}")


def main(argv: list[str]) -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    setup_logging()
    cmds = {"fetch": cmd_fetch, "ingest": cmd_ingest, "embed": cmd_embed, "reindex": cmd_reindex, "update": cmd_update}
    if len(argv) < 2 or argv[1] not in cmds:
        print(__doc__)
        sys.exit(1)
    cmds[argv[1]]()


if __name__ == "__main__":
    main(sys.argv)
