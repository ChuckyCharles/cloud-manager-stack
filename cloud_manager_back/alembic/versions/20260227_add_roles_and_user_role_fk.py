"""Add roles table and user.role_id foreign key

Revision ID: 20260227_add_roles
Revises: a1b2c3d4e5f6
Create Date: 2026-02-27
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "20260227_add_roles"
down_revision: Union[str, Sequence[str], None] = "a1b2c3d4e5f6"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Add roles table and link users.role_id.

    This migration also seeds two roles (admin, cloud_engineer),
    promotes a specific user to admin, and assigns all others to
    cloud_engineer.
    """
    # Create roles table
    op.create_table(
        "roles",
        sa.Column("id", sa.Integer(), primary_key=True, nullable=False),
        sa.Column("name", sa.String(), nullable=False, unique=True),
        sa.Column("description", sa.String(), nullable=True),
    )
    op.create_index("ix_roles_id", "roles", ["id"], unique=False)
    op.create_index("ix_roles_name", "roles", ["name"], unique=True)

    # Add nullable role_id column first so we can backfill
    op.add_column(
        "users",
        sa.Column("role_id", sa.Integer(), nullable=True),
    )
    op.create_index("ix_users_role_id", "users", ["role_id"], unique=False)
    op.create_foreign_key(
        "fk_users_role_id_roles",
        source_table="users",
        referent_table="roles",
        local_cols=["role_id"],
        remote_cols=["id"],
        ondelete="RESTRICT",
    )

    connection = op.get_bind()

    # Seed roles
    roles_table = sa.table(
        "roles",
        sa.column("id", sa.Integer),
        sa.column("name", sa.String),
        sa.column("description", sa.String),
    )

    connection.execute(
        roles_table.insert(),
        [
            {
                "id": 1,
                "name": "admin",
                "description": "Platform administrator with full access.",
            },
            {
                "id": 2,
                "name": "cloud_engineer",
                "description": "Cloud engineer with infrastructure access but limited security/administration features.",
            },
        ],
    )

    # Assign roles to existing users:
    # - Promote a specific email to admin.
    # - Everyone else becomes cloud_engineer.
    users_table = sa.table(
        "users",
        sa.column("id", sa.Integer),
        sa.column("email", sa.String),
        sa.column("role_id", sa.Integer),
        sa.column("is_superuser", sa.Boolean),
    )

    target_admin_email = "ochiengcharles531@gmail.com"

    # Promote specific user to admin
    connection.execute(
        users_table.update()
        .where(users_table.c.email == target_admin_email)
        .values(role_id=1, is_superuser=True)
    )

    # Set all users that don't yet have a role_id to cloud_engineer
    connection.execute(
        users_table.update()
        .where(
            sa.and_(
                users_table.c.role_id.is_(None),
                users_table.c.email != target_admin_email,
            )
        )
        .values(role_id=2)
    )

    # Finally, make role_id non-nullable going forward
    op.alter_column("users", "role_id", existing_type=sa.Integer(), nullable=False)


def downgrade() -> None:
    """Drop role relationship and roles table."""
    op.drop_constraint("fk_users_role_id_roles", "users", type_="foreignkey")
    op.drop_index("ix_users_role_id", table_name="users")
    op.drop_column("users", "role_id")

    op.drop_index("ix_roles_name", table_name="roles")
    op.drop_index("ix_roles_id", table_name="roles")
    op.drop_table("roles")

