"""Embedding cục bộ bằng fastembed (ONNX, chạy CPU, không cần PyTorch). Mô hình tải một lần vào MODELS_CACHE_DIR."""

import logging
from functools import lru_cache

from app.core.config import get_settings
from app.core.logging import log

logger = logging.getLogger("vnelaw.embed")


@lru_cache
def _model():
    from fastembed import TextEmbedding

    s = get_settings()
    log(logger, "load_embed_model", model=s.EMBED_MODEL)
    return TextEmbedding(model_name=s.EMBED_MODEL, cache_dir=s.MODELS_CACHE_DIR)


def _hash_embed(texts: list[str], dim: int) -> list[list[float]]:
    """Embedding băm từ (không cần tải mô hình). Chỉ dùng cho test và CI: EMBED_MODEL=hash."""
    import hashlib
    import math
    import re

    out = []
    for t in texts:
        v = [0.0] * dim
        for w in re.findall(r"\w+", t.lower()):
            v[int(hashlib.md5(w.encode()).hexdigest(), 16) % dim] += 1.0
        n = math.sqrt(sum(x * x for x in v)) or 1.0
        out.append([x / n for x in v])
    return out


def embed(texts: list[str], batch_size: int = 32) -> list[list[float]]:
    if not texts:
        return []
    if get_settings().EMBED_MODEL == "hash":
        return _hash_embed(texts, get_settings().EMBED_DIM)
    vecs = [v.tolist() for v in _model().embed([t[:2000] for t in texts], batch_size=batch_size)]
    dim = get_settings().EMBED_DIM
    if vecs and len(vecs[0]) != dim:
        raise RuntimeError(f"Mô hình trả về {len(vecs[0])} chiều nhưng EMBED_DIM={dim}. Sửa .env rồi chạy reindex.")
    return vecs


def embed_one(text: str) -> list[float]:
    return embed([text])[0]


def unit_embed_text(doc_title: str, article_title: str, clause_no: str | None, text: str) -> str:
    k = f", khoản {clause_no}" if clause_no else ""
    return f"{doc_title} - {article_title}{k}: {text}"
