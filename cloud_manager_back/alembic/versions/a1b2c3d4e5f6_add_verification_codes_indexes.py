"""Add verification_codes indexes for performance

Revision ID: a1b2c3d4e5f6
Revises: 0e31c511a283
Create Date: 2026-02-04 05:30:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'a1b2c3d4e5f6'
down_revision: Union[str, Sequence[str], None] = '0e31c511a283'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Add indexes for faster verification code lookups."""
    # Composite index for the common query pattern: user_id + code_type + is_used + expires_at
    op.create_index(
        'ix_verification_codes_lookup',
        'verification_codes',
        ['user_id', 'code_type', 'is_used', 'expires_at'],
        unique=False
    )
    # Single column index on user_id for foreign key lookups
    op.create_index(
        'ix_verification_codes_user_id',
        'verification_codes',
        ['user_id'],
        unique=False
    )


def downgrade() -> None:
    """Remove the indexes."""
    op.drop_index('ix_verification_codes_user_id', table_name='verification_codes')
    op.drop_index('ix_verification_codes_lookup', table_name='verification_codes')
