"""Tìm văn bản ở trang Văn bản pháp luật: khớp theo nguyên từ, giữ dấu khi người dùng gõ có dấu."""

import pytest

from app.routers.catalog import hit_all


@pytest.mark.parametrize(
    "text,q,expected",
    [
        ("Luật Hôn nhân và gia đình 2014 ly hôn kết hôn", "ly hôn", True),
        ("Luật Quản lý thuế 2019 số thuế do người nộp", "ly hôn", False),
        ("Luật Đất đai 2024 sổ đỏ sổ hồng", "sổ đỏ", True),
        ("Luật Bảo vệ dữ liệu số do cơ quan", "sổ đỏ", False),
        ("Luật Đất đai sổ đỏ", "so do", True),
        ("Luật Trật tự, an toàn giao thông đường bộ xe máy", "Luật xe máy", True),
        ("Bộ luật Lao động 2019", "lao dong", True),
        ("Bất kỳ", "", True),
    ],
)
def test_hit_all(text, q, expected):
    assert hit_all(text, q) is expected
