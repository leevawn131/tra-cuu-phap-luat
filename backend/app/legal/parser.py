"""Làm sạch HTML và tách văn bản theo cấu trúc Phần, Chương, Mục, Điều, Khoản, Điểm."""

import re
from dataclasses import dataclass, field
from datetime import date

from bs4 import BeautifulSoup

BLOCKS = ["h1", "h2", "h3", "h4", "h5", "h6", "p", "li", "dd", "dt"]
DROP = [
    "table",
    ".toc",
    "#toc",
    ".mw-editsection",
    "sup.reference",
    ".ws-noexport",
    "#headerContainer",
    ".wst-header",
    "style",
    "script",
]


def html_to_lines(html: str) -> list[str]:
    """Lấy văn bản theo khối (đoạn, tiêu đề, mục liệt kê), gộp chữ in đậm và xuống dòng thừa trong cùng một khối."""
    soup = BeautifulSoup(html, "html.parser")
    for sel in DROP:
        for n in soup.select(sel):
            n.decompose()
    lines: list[str] = []
    for el in soup.find_all(BLOCKS):
        if el.find_parent(BLOCKS):
            continue
        t = re.sub(r"[\s​\xa0]+", " ", el.get_text(" ")).strip()
        if t:
            lines.append(t)
    return lines


def text_to_lines(text: str) -> list[str]:
    return [re.sub(r"[\s​\xa0]+", " ", ln).strip() for ln in text.splitlines() if ln.strip()]


@dataclass
class Unit:
    article_no: str
    article_title: str
    clause_no: str | None
    text: str
    chapter: str | None = None
    section: str | None = None


@dataclass
class Article:
    no: str
    title: str
    chapter: str | None
    section: str | None
    intro: list[str] = field(default_factory=list)
    clauses: list[tuple[str, list[str]]] = field(default_factory=list)


RE_PART = re.compile(r"^Phần thứ [^.]+(\.|$)", re.I)
RE_CHAPTER = re.compile(r"^Chương ([IVXLC]+)\b[.:]?\s*(.*)$")
RE_SECTION = re.compile(r"^Mục (\d+)\b[.:]?\s*(.*)$")
RE_SUBSECTION = re.compile(r"^Tiểu mục (\d+)\b[.:]?\s*(.*)$")
# "Điều 1. Tên điều", "Điều 1: Tên điều" (văn bản cũ) hoặc chỉ "Điều 1" (Hiến pháp 2013)
RE_ARTICLE = re.compile(r"^Điều (\d+[a-z]?)(?:\s*[.:]\s*(.*)|\s*)$")
RE_CLAUSE = re.compile(r"^(\d+[a-z]?)\.\s+(.+)$")
RE_POINT = re.compile(r"^([a-zđ])\)\s+")


def _is_upper_title(s: str) -> bool:
    letters = [c for c in s if c.isalpha()]
    return bool(letters) and sum(c.isupper() for c in letters) / len(letters) > 0.8


def parse_articles(lines: list[str]) -> tuple[list[Article], list[str]]:
    """Trả về danh sách điều và cảnh báo (điều trùng, điều rỗng, đánh số không liên tục)."""
    arts: list[Article] = []
    seen: set[str] = set()
    warnings: list[str] = []
    chapter = section = None
    cur: Article | None = None
    skip = False
    i = 0
    while i < len(lines):
        ln = lines[i]
        m = RE_CHAPTER.match(ln)
        if m and (not cur or len(ln) < 160):
            title = m.group(2).strip()
            if not title and i + 1 < len(lines) and _is_upper_title(lines[i + 1]):
                title = lines[i + 1]
                i += 1
            chapter = f"Chương {m.group(1)}" + (f". {title}" if title else "")
            section = None
            cur = None
            i += 1
            continue
        m = RE_SECTION.match(ln)
        if m and len(ln) < 200 and (m.group(2) == "" or _is_upper_title(m.group(2)) or not cur):
            title = m.group(2).strip()
            if not title and i + 1 < len(lines) and _is_upper_title(lines[i + 1]):
                title = lines[i + 1]
                i += 1
            section = f"Mục {m.group(1)}" + (f". {title}" if title else "")
            cur = None
            i += 1
            continue
        m = RE_SUBSECTION.match(ln)
        if m and len(ln) < 200:
            base = (section or "").split(", Tiểu mục")[0]
            section = (base + ", " if base else "") + f"Tiểu mục {m.group(1)}" + (f". {m.group(2).strip()}" if m.group(2).strip() else "")
            cur = None
            i += 1
            continue
        if RE_PART.match(ln) and len(ln) < 200:
            cur = None
            i += 1
            continue
        m = RE_ARTICLE.match(ln)
        if m:
            no = m.group(1)
            if no in seen:
                warnings.append(f"Điều {no} xuất hiện lại, bỏ qua bản sau")
                skip = True
                cur = None
            else:
                skip = False
                seen.add(no)
                cur = Article(no, f"Điều {no}. {(m.group(2) or '').strip()}".rstrip(". "), chapter, section)
                arts.append(cur)
            i += 1
            continue
        if cur and not skip:
            m = RE_CLAUSE.match(ln)
            if m:
                cur.clauses.append((m.group(1), [m.group(2)]))
            elif cur.clauses:
                cur.clauses[-1][1].append(ln)
            else:
                cur.intro.append(ln)
        i += 1
    nums = [int(re.match(r"\d+", a.no).group()) for a in arts]
    for a, b in zip(nums, nums[1:]):
        if b != a + 1 and b != a:
            warnings.append(f"Đánh số không liên tục: Điều {a} rồi Điều {b}")
    for a in arts:
        if not a.intro and not a.clauses:
            warnings.append(f"{a.title}: không có nội dung")
    return arts, warnings


def articles_to_units(arts: list[Article]) -> list[Unit]:
    units: list[Unit] = []
    for a in arts:
        intro = " ".join(a.intro).strip()
        if not a.clauses:
            units.append(Unit(a.no, a.title, None, intro, a.chapter, a.section))
            continue
        for k, (no, parts) in enumerate(a.clauses):
            body = "\n".join(parts)
            if k == 0 and intro:
                body = f"{intro}\n{body}"
            units.append(Unit(a.no, a.title, no, body, a.chapter, a.section))
    return units


# ---------- Metadata ----------
def _vn_date(s: str) -> date | None:
    m = re.search(r"(\d{1,2})/(\d{1,2})/(\d{4})", s or "")
    if m:
        try:
            return date(int(m.group(3)), int(m.group(2)), int(m.group(1)))
        except ValueError:
            return None
    m = re.search(r"ngày (\d{1,2}) tháng (\d{1,2}) năm (\d{4})", s or "")
    if m:
        try:
            return date(int(m.group(3)), int(m.group(2)), int(m.group(1)))
        except ValueError:
            return None
    return None


def infobox(html: str) -> dict:
    """Đọc bảng thông tin văn kiện của Wikisource (Loại, Số, Ngày ban hành, Ngày hiệu lực, Sửa đổi bởi...)."""
    soup = BeautifulSoup(html, "html.parser")
    for t in soup.select("table"):
        cells = [c.get_text(" ", strip=True) for c in t.select("th, td")]
        if "Số" in cells and "Ngày hiệu lực" in cells:
            n = len(cells) // 2
            heads, vals = cells[:n], cells[n:]
            return {h: v for h, v in zip(heads, vals) if v and v != "-"}
    return {}


def detect_metadata(box: dict, units: list[Unit]) -> dict:
    meta = {
        "number": box.get("Số"),
        "issued_date": _vn_date(box.get("Ngày ban hành", "")),
        "effective_date": _vn_date(box.get("Ngày hiệu lực", "")),
        "amended_by": box.get("Sửa đổi bởi"),
        "replaces": box.get("Thay thế/Sửa đổi cho"),
        "newer_version": box.get("Bản mới hơn"),
    }
    if not meta["effective_date"]:
        for u in units:
            if "hiệu lực" in u.article_title.lower():
                m = re.search(r"hiệu lực (?:thi hành )?(?:kể )?từ ngày (\d{1,2}) tháng (\d{1,2}) năm (\d{4})", u.text)
                if m:
                    meta["effective_date"] = date(int(m.group(3)), int(m.group(2)), int(m.group(1)))
                    break
    return meta


def compute_status(meta: dict, override: str | None, replaced_by: str | None, today: date) -> str:
    if override:
        return override
    if replaced_by or meta.get("newer_version"):
        return "Hết hiệu lực"
    eff = meta.get("effective_date")
    if not eff:
        return "Chưa xác định"
    if eff > today:
        return "Chưa có hiệu lực"
    return "Còn hiệu lực"
