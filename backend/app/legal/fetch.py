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


def page_url(title: str) -> str:
    return f"{BASE}/wiki/{quote(title.replace(' ', '_'), safe='/()_,')}"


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
    """Tải trang chính và các trang con (theo liên kết trên trang chính), lưu HTML gốc vào data/raw/wikisource/<id>/."""
    out = raw_dir(src.id)
    out.mkdir(parents=True, exist_ok=True)
    main = page_url(src.page)
    with httpx.Client(headers={"User-Agent": UA}, timeout=60, follow_redirects=True) as c:
        html = _get(c, main)
        soup = BeautifulSoup(_content(html), "html.parser")
        prefix = "/wiki/" + quote(src.page.replace(" ", "_"), safe="/()_,") + "/"
        subs: list[str] = []
        for a in soup.select("a[href]"):
            href = a["href"].split("#")[0]
            if href.startswith(prefix) and href not in subs:
                subs.append(href)
        manifest = [{"file": "000.html", "url": main}]
        (out / "000.html").write_text(_content(html), encoding="utf-8")
        for i, href in enumerate(subs, 1):
            url = BASE + href
            (out / f"{i:03d}.html").write_text(_content(_get(c, url)), encoding="utf-8")
            manifest.append({"file": f"{i:03d}.html", "url": url})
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
