"""Add spending events without rebuilding the ledger."""
from alembic import op
import sqlalchemy as sa

revision = "f28dc135ab40"
down_revision = "e7a5c9214d03"


def upgrade():
    op.add_column("transactions", sa.Column("event_name", sa.String(100)))
    op.add_column("transactions", sa.Column("reimbursed", sa.Boolean(), nullable=False, server_default="0"))


def downgrade():
    op.drop_column("transactions", "reimbursed")
    op.drop_column("transactions", "event_name")
