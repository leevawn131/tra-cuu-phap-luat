"""Đánh giá chất lượng RAG trên bộ câu hỏi tests/eval/questions.yaml và ghi docs/DANH-GIA-AI.md.

Chạy: .\\.venv\\Scripts\\python.exe -m tests.eval.run_eval [--no-llm] [--sleep 3]
- Truy xuất đúng: ít nhất một điều mong đợi nằm trong top 8 kết quả truy xuất.
- Trích dẫn hợp lệ: mọi trích dẫn trong câu trả lời đều nằm trong tập đã truy xuất và tồn tại trong CSDL (đã hậu kiểm).
- Trích dẫn đúng điều: câu trả lời trích ít nhất một điều mong đợi.
- Từ chối đúng: câu ngoài phạm vi được trả lời "chưa tìm thấy căn cứ".
Gọi LLM tuần tự, nghỉ giữa các lần gọi để tôn trọng hạn mức Groq.
"""

import sys
import time
from pathlib import Path

import yaml

from app.ai import rag
from app.core.config import REPO_DIR, get_settings
from app.db.session import SessionLocal
from app.legal.search import search
from app.models import LegalUnit


def art_of(unit_id: str) -> str:
    doc, art = unit_id.split(":")[:2]
    return f"{doc}:{art[1:]}"


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    use_llm = "--no-llm" not in sys.argv
    pause = float(sys.argv[sys.argv.index("--sleep") + 1]) if "--sleep" in sys.argv else 3.0
    data = yaml.safe_load((Path(__file__).parent / "questions.yaml").read_text(encoding="utf-8"))
    rows, stats = [], {
        "in": 0,
        "ret_hit": 0,
        "ans": 0,
        "valid": 0,
        "cite_hit": 0,
        "out": 0,
        "refused_ok": 0,
        "in_refused": 0,
        "unavailable": 0,
    }
    with SessionLocal() as db:
        for item in data["questions"]:
            q, exp = item["q"], set(item.get("expected", []))
            hits = search(db, q, k=8)
            ret_arts = [art_of(h.unit.id) for h in hits]
            ret_hit = bool(exp & set(ret_arts))
            ans = rag.ask(db, q) if use_llm else None
            if use_llm:
                time.sleep(pause)
            cite_arts = [art_of(c.unit_id) for c in ans.citations] if ans else []
            valid = ans is not None and all(db.get(LegalUnit, c.unit_id) and c.unit_id in {h.unit.id for h in hits} for c in ans.citations)
            refused = ans is not None and ans.source == "refused"
            if ans and ans.source == "unavailable":
                stats["unavailable"] += 1
            if item.get("expect_refusal"):
                stats["out"] += 1
                stats["refused_ok"] += int(refused or (ans is None and not hits))
            else:
                stats["in"] += 1
                stats["ret_hit"] += int(ret_hit)
                if ans and ans.citations:
                    stats["ans"] += 1
                    stats["valid"] += int(valid)
                    stats["cite_hit"] += int(bool(exp & set(cite_arts)))
                stats["in_refused"] += int(refused)
            rows.append((item, ret_hit, ret_arts[:3], ans, cite_arts))
            print(
                f"{item['id']}: truy xuất {'ĐÚNG' if ret_hit else 'sai'}" + (f", trả lời: {ans.source}, trích: {cite_arts}" if ans else "")
            )
    pct = lambda a, b: f"{(100 * a / b):.0f}% ({a}/{b})" if b else "không có"  # noqa: E731
    s = get_settings()
    lines = [
        "# Đánh giá chất lượng AI (RAG)",
        "",
        f"Mô hình LLM: `{s.GROQ_MODEL if use_llm and s.llm_enabled else 'không dùng LLM'}`. Embedding: `{s.EMBED_MODEL}` ({s.EMBED_DIM} chiều). "
        f"Bộ câu hỏi: {len(rows)} câu ({stats['in']} trong phạm vi, {stats['out']} ngoài phạm vi). **Đáp án chuẩn cần luật sư duyệt.**",
        "",
        "| Chỉ số | Kết quả |",
        "|---|---|",
        f"| Truy xuất đúng điều khoản (top 8, câu trong phạm vi) | {pct(stats['ret_hit'], stats['in'])} |",
    ]
    if use_llm:
        lines += [
            f"| Câu trong phạm vi được trả lời có trích dẫn | {pct(stats['ans'], stats['in'])} |",
            f"| Trích dẫn hợp lệ (nằm trong tập truy xuất và có trong CSDL) | {pct(stats['valid'], stats['ans'])} |",
            f"| Trích dẫn trúng điều mong đợi | {pct(stats['cite_hit'], stats['ans'])} |",
            f"| Từ chối đúng câu ngoài phạm vi | {pct(stats['refused_ok'], stats['out'])} |",
            f"| Câu trong phạm vi bị từ chối (có thể do dữ liệu thiếu) | {pct(stats['in_refused'], stats['in'])} |",
            f"| Lần gọi LLM lỗi hoặc quá tải (dùng chế độ dự phòng) | {stats['unavailable']} |",
        ]
    lines += ["", "## Chi tiết", "", "| Mã | Câu hỏi | Mong đợi | Truy xuất (3 đầu) | Kết quả | Trích dẫn |", "|---|---|---|---|---|---|"]
    for item, ret_hit, top, ans, cites in rows:
        exp = ", ".join(item.get("expected", [])) or "từ chối"
        res = ans.source if ans else ("-" if not item.get("expect_refusal") else "")
        lines.append(f"| {item['id']} | {item['q']} | {exp} | {'ĐÚNG ' if ret_hit else ''}{', '.join(top)} | {res} | {', '.join(cites)} |")
    lines += [
        "",
        "Ghi chú: hệ thống hậu kiểm và loại mọi trích dẫn không nằm trong tập đã truy xuất, nên tỉ lệ trích dẫn hợp lệ phải luôn là 100%.",
    ]
    out = REPO_DIR / "docs" / "DANH-GIA-AI.md"
    out.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"\nĐã ghi báo cáo: {out}")


if __name__ == "__main__":
    main()
