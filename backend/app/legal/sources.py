"""Đọc danh sách văn bản cần nạp từ data/sources.yaml."""

from dataclasses import dataclass, field
from pathlib import Path

import yaml

from app.core.config import get_settings


@dataclass
class SourceDoc:
    id: str
    title: str
    kind: str
    field: str
    source: str
    domains: list[str] = field(default_factory=list)
    keywords: list[str] = field(default_factory=list)  # từ người dân hay dùng, giúp tìm văn bản (vd. "xe máy")
    page: str | None = None
    path: str | None = None
    status: str | None = None
    replaced_by: str | None = None


def load_sources() -> list[SourceDoc]:
    p = Path(get_settings().DATA_DIR) / "sources.yaml"
    raw = yaml.safe_load(p.read_text(encoding="utf-8")) or {}
    return [SourceDoc(**d) for d in raw.get("documents", [])]
