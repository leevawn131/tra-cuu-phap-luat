"""Xuất toàn bộ CSDL ra file văn bản dễ đọc. Chạy: python -m app.export_db [đường_dẫn]

Mặc định ghi vào DATABASE.txt ở thư mục gốc của repo.
"""

import json
import sys
from datetime import datetime
from pathlib import Path

from sqlalchemy import JSON, inspect, text

from app.core.config import get_settings
from app.db.session import engine
from app.seed import DEMO_PASSWORD

ROOT = Path(__file__).resolve().parents[2]
HIDE = {"password_hash"}  # không in mã băm mật khẩu


def _fmt(v) -> str:
    if isinstance(v, (dict, list)):
        return json.dumps(v, ensure_ascii=False, indent=2).replace("\n", "\n      ")
    return "NULL" if v is None else str(v)


def export(path: Path) -> int:
    insp = inspect(engine)
    out = [
        "VNeLaw - XUẤT CƠ SỞ DỮ LIỆU (bản demo)",
        f"Thời điểm xuất: {datetime.now():%d/%m/%Y %H:%M:%S}",
        f"CSDL: {get_settings().DATABASE_URL}",
        "",
        "TÀI KHOẢN DEMO (mật khẩu chung %s)" % DEMO_PASSWORD,
        "  - premium      : gói Premium",
        "  - doanhnghiep  : gói Doanh nghiệp",
        "Đăng nhập bằng tên đăng nhập hoặc email. Mã băm mật khẩu không được in ra file này.",
        "",
    ]
    total = 0
    with engine.connect() as conn:
        for table in sorted(insp.get_table_names()):
            if table == "alembic_version":
                continue
            cols = insp.get_columns(table)
            names = [c["name"] for c in cols]
            json_cols = {c["name"] for c in cols if isinstance(c["type"], JSON)}
            rows = conn.execute(text(f'SELECT * FROM "{table}"')).mappings().all()
            total += len(rows)
            out += [
                "=" * 78,
                f"BẢNG {table}  ({len(rows)} dòng)",
                "Cột: " + ", ".join(f"{c['name']} {c['type']}" for c in cols),
                "-" * 78,
            ]
            for i, r in enumerate(rows, 1):
                out.append(f"[{i}]")
                for n in names:
                    if n in HIDE:
                        continue
                    val = json.loads(r[n]) if n in json_cols and isinstance(r[n], str) else r[n]
                    out.append(f"  {n}: {_fmt(val)}")
                out.append("")
            out.append("")
    path.write_text("\n".join(out), encoding="utf-8")
    return total


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")  # in tiếng Việt được trên console Windows
    target = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "DATABASE.txt"
    print(f"Đã xuất {export(target)} dòng vào {target}")
