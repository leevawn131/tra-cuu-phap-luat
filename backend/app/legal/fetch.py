"""Tải văn bản từ nguồn được phép: các trang bài viết /wiki/... của vi.wikisource.org (phạm vi công cộng).

robots.txt của Wikisource chặn /w/ (kể cả api.php) và /api/, nhưng cho phép /wiki/. Vì vậy công cụ chỉ đọc trang /wiki/,
kiểm tra robots.txt trước mỗi trang, giới hạn 1 yêu cầu mỗi giây và ghi User-Agent rõ ràng (xem docs/NGUON-DU-LIEU.md).
"""

import json
import logging
import time
import urllib.robotparser
from pathlib import Path
from urllib.parse import quote

import httpx
from bs4 import BeautifulSoup

from app.core.config import get_settings
from app.core.logging import log
from app.legal.sources import SourceDoc

logger = logging.getLogger("vnelaw.legal.fetch")
BASE = "https://vi.wikisource.org"
UA = "VNeLaw-MVP/0.1 (do an sinh vien Dai hoc Vinh; https://github.com/leevawn131/tra-cuu-phap-luat)"
MIN_INTERVAL = 1.0
MAX_PAGES = 200
_last = 0.0
_robots: urllib.robotparser.RobotFileParser | None = None


def _allowed(url: str) -> bool:
    global _robots
    if _robots is None:
        # Đọc robots.txt bằng User-Agent của dự án (Wikimedia chặn User-Agent mặc định của urllib)
        _robots = urllib.robotparser.RobotFileParser()
        r = httpx.get(f"{BASE}/robots.txt", headers={"User-Agent": UA}, timeout=30)
        r.raise_for_status()
        _robots.parse(r.text.splitlines())
    return _robots.can_fetch(UA, url)


def page_path(title: str) -> str:
    return f"/wiki/{quote(title.replace(' ', '_'), safe='/()_,')}"


def page_url(title: str) -> str:
    return BASE + page_path(title)


def _get(client: httpx.Client, url: str) -> str:
    global _last
    if not _allowed(url):
        raise PermissionError(f"robots.txt không cho phép: {url}")
    for attempt in range(4):
        wait = MIN_INTERVAL - (time.monotonic() - _last)
        if wait > 0:
            time.sleep(wait)
        r = client.get(url)
        _last = time.monotonic()
        if r.status_code == 429 or r.status_code >= 500:
            time.sleep(2**attempt * 2)
            continue
        r.raise_for_status()
        return r.text
    r.raise_for_status()
    return ""


def raw_dir(doc_id: str) -> Path:
    return Path(get_settings().DATA_DIR) / "raw" / "wikisource" / doc_id


def _content(html: str) -> str:
    node = BeautifulSoup(html, "html.parser").select_one("#mw-content-text")
    return str(node) if node else html


def fetch_wikisource(src: SourceDoc) -> Path:
    """Tải trang chính và các trang con (đệ quy tối đa 3 tầng: Phần, Chương...), lưu HTML gốc vào data/raw/wikisource/<id>/."""
    out = raw_dir(src.id)
    out.mkdir(parents=True, exist_ok=True)
    for old in out.glob("*.html"):  # bản tải trước có thể nhiều trang hơn: xoá để không lẫn trang cũ
        old.unlink()
    main = page_url(src.page)
    manifest = [{"file": "000.html", "url": main}]
    with httpx.Client(headers={"User-Agent": UA}, timeout=60, follow_redirects=True) as c:
        html = _content(_get(c, main))
        (out / "000.html").write_text(html, encoding="utf-8")
        seen = {page_path(src.page)}

        def walk(path: str, page_html: str, depth: int) -> None:
            # Chỉ đi xuống trang con của chính trang này (Phần -> Chương), không theo liên kết ngang
            # (trang trước, trang sau) để giữ đúng thứ tự nội dung.
            if depth > 3 or len(manifest) >= MAX_PAGES:
                return
            for a in BeautifulSoup(page_html, "html.parser").select("a[href]"):
                href = a["href"].split("#")[0]
                if not href.startswith(path + "/") or href in seen or len(manifest) >= MAX_PAGES:
                    continue
                seen.add(href)
                sub = _content(_get(c, BASE + href))
                name = f"{len(manifest):03d}.html"
                (out / name).write_text(sub, encoding="utf-8")
                manifest.append({"file": name, "url": BASE + href})
                walk(href, sub, depth + 1)

        walk(page_path(src.page), html, 1)
    meta = {
        "source": "vi.wikisource.org",
        "page": src.page,
        "url": main,
        "pages": manifest,
        "fetched_at": time.strftime("%Y-%m-%dT%H:%M:%S"),
    }
    (out / "manifest.json").write_text(json.dumps(meta, ensure_ascii=False, indent=1), encoding="utf-8")
    log(logger, "fetched", doc=src.id, pages=len(manifest))
    return out
