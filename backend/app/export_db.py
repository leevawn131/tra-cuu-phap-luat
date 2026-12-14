"""Xuất CSDL ra file văn bản để theo dõi: python -m app.export_db [đường_dẫn] (mặc định DATABASE.txt ở thư mục gốc).

Không in: mã băm mật khẩu, mã băm token, nội dung hợp đồng đã mã hoá, vector embedding.
"""

import json
import sys
from datetime import datetime
from pathlib import Path

from sqlalchemy import inspect, text

from app.core.config import REPO_DIR, get_settings
from app.db.session import engine

HIDE = {"password_hash", "token_hash", "data_enc", "embedding", "search_tsv"}
LIMIT_ROWS = {"legal_units": 30}  # bảng lớn chỉ in mẫu


def _fmt(v) -> str:
    if isinstance(v, (dict, list)):
        return json.dumps(v, ensure_ascii=False)[:500]
    return "NULL" if v is None else str(v)[:500]


def export(path: Path) -> int:
    insp = inspect(engine)
    url = get_settings().DATABASE_URL.split("@")[-1]
    out = ["VNeLaw - XUẤT CƠ SỞ DỮ LIỆU", f"Thời điểm: {datetime.now():%d/%m/%Y %H:%M}", f"CSDL: ...@{url}", ""]
    total = 0
    with engine.connect() as conn:
        for table in sorted(insp.get_table_names()):
            if table == "alembic_version":
                continue
            cols = [c["name"] for c in insp.get_columns(table) if c["name"] not in HIDE]
            count = conn.execute(text(f'SELECT count(*) FROM "{table}"')).scalar()
            lim = LIMIT_ROWS.get(table, 500)
            rows = (
                conn.execute(text(f'SELECT {", ".join(chr(34) + c + chr(34) for c in cols)} FROM "{table}" LIMIT {lim}')).mappings().all()
            )
            total += count
            out += ["=" * 78, f"BẢNG {table} ({count} dòng{', in ' + str(lim) + ' dòng đầu' if count > lim else ''})", "-" * 78]
            for i, r in enumerate(rows, 1):
                out.append(f"[{i}] " + " | ".join(f"{c}={_fmt(r[c])}" for c in cols))
            out.append("")
    path.write_text("\n".join(out), encoding="utf-8")
    return total


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    target = Path(sys.argv[1]) if len(sys.argv) > 1 else REPO_DIR / "DATABASE.txt"
    print(f"Đã xuất {export(target)} dòng vào {target}")
