"""thêm ngày sinh và số điện thoại vào tài khoản

Revision ID: b7c1d2e3f4a5
Revises: a1235a605cf3
Create Date: 2026-12-15 09:45:00

"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "b7c1d2e3f4a5"
down_revision: Union[str, None] = "a1235a605cf3"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    with op.batch_alter_table("users") as b:
        b.add_column(sa.Column("birth_date", sa.Date(), nullable=True))
        b.add_column(sa.Column("phone", sa.String(length=20), nullable=True))


def downgrade() -> None:
    with op.batch_alter_table("users") as b:
        b.drop_column("phone")
        b.drop_column("birth_date")
