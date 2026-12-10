"""require task owner

Revision ID: d3c7efef5f6f
Revises: 9e07680de8c8
Create Date: 2026-12-10 16:48:54.227276

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'd3c7efef5f6f'
down_revision: Union[str, Sequence[str], None] = '9e07680de8c8'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.alter_column(
        "tasks",
        "user_id",
        existing_type=sa.Integer(),
        nullable=False
    )


def downgrade() -> None:
    op.alter_column(
        "tasks",
        "user_id",
        existing_type=sa.Integer(),
        nullable=True
    )
