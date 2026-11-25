"""Initial baseline migration (Phase 1 Foundation)

Revision ID: 0001_initial_foundation
Revises: None
Create Date: 2026-11-25 12:55:00

"""
from typing import Sequence, Union

revision: str = "0001_initial_foundation"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Baseline schema check."""
    pass


def downgrade() -> None:
    """Baseline downgrade."""
    pass
