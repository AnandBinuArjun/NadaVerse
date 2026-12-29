"""Support scores on both Alembic-only and create_all installations."""
from alembic import op
import sqlalchemy as sa

revision = 'ba86cf1dd429'
down_revision = '95d82f7c0a11'
branch_labels = depends_on = None
table = 'notation_documents'


def upgrade():
    inspector = sa.inspect(op.get_bind())
    if not inspector.has_table(table):
        op.create_table(
            table,
            sa.Column('id', sa.String(36), primary_key=True),
            sa.Column('owner_id', sa.String(36), sa.ForeignKey('users.id', ondelete='CASCADE'), nullable=False, index=True),
            sa.Column('title', sa.String(200), nullable=False),
            sa.Column('composer', sa.String(120)),
            sa.Column('raga_slug', sa.String(100)),
            sa.Column('tala_slug', sa.String(100)),
            sa.Column('nadai', sa.String(30)),
            sa.Column('kalam', sa.Integer()),
            sa.Column('tonic', sa.String(10)),
            sa.Column('sections_json', sa.Text(), nullable=False),
            sa.Column('shared_group_id', sa.String(36), sa.ForeignKey('learning_groups.id', ondelete='SET NULL')),
            sa.Column('editorial_status', sa.String(30), index=True),
            sa.Column('version_number', sa.Integer()),
            sa.Column('created_at', sa.DateTime(timezone=True)),
            sa.Column('updated_at', sa.DateTime(timezone=True)),
        )
    existing = {c['name'] for c in inspector.get_columns(table)}
    for column in [sa.Column('bpm', sa.Integer(), server_default='80'),
                   sa.Column('tala_aksharas', sa.Integer()),
                   sa.Column('collection', sa.String(100), server_default=''),
                   sa.Column('history_json', sa.Text()),
                   sa.Column('credit', sa.String(300))]:
        if column.name not in existing:
            op.add_column(table, column)
    # Legacy clients always sent adi-tala. Leave unknown lengths unset.
    op.execute("UPDATE notation_documents SET version_number=1 WHERE version_number IS NULL")


def downgrade():
    # Retain the pre-studio documents, including on create_all installations.
    with op.batch_alter_table(table) as batch:
        for key in ['bpm', 'tala_aksharas', 'collection', 'history_json', 'credit']:
            batch.drop_column(key)
