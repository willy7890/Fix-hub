"""baseline location/customer/media tables (idempotent)

Revision ID: bb5153b9bc4f
Revises:
Create Date: 2026-09-11 13:41:21.162449

History: this revision originally only created ``media`` and converted
``customers.profile_picture`` from VARCHAR to an integer FK, assuming those
tables already existed (they had been created outside migrations). On a
fresh database it therefore failed.

It is now idempotent and doubles as the baseline for the pre-existing
tables: tables are created only when missing, and the legacy
profile-picture conversion runs only when ``customers.profile_picture`` is
still a string column on PostgreSQL. Nothing is dropped or altered beyond
that in ``upgrade()``.
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "bb5153b9bc4f"
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def _tables(bind):
    return set(sa.inspect(bind).get_table_names())


def _create_regions():
    op.create_table(
        "regions",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("name", sa.String(), nullable=False),
        sa.Column("code", sa.String(), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=True),
        sa.Column("updated_at", sa.DateTime(), nullable=True),
    )


def _create_districts():
    op.create_table(
        "districts",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("name", sa.String(), nullable=False),
        sa.Column("region_id", sa.Integer(), sa.ForeignKey("regions.id")),
        sa.Column("created_at", sa.DateTime(), nullable=True),
        sa.Column("updated_at", sa.DateTime(), nullable=True),
    )


def _create_wards():
    op.create_table(
        "wards",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("name", sa.String(), nullable=False),
        sa.Column("district_id", sa.Integer(), sa.ForeignKey("districts.id")),
        sa.Column("created_at", sa.DateTime(), nullable=True),
        # Column is ``updated_ay`` in the existing Ward model; mirror it.
        sa.Column("updated_ay", sa.DateTime(), nullable=True),
    )


def _create_streets():
    op.create_table(
        "streets",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("name", sa.String(), nullable=False),
        sa.Column("ward_id", sa.Integer(), sa.ForeignKey("wards.id")),
        sa.Column("created_at", sa.DateTime(), nullable=True),
        sa.Column("updated_at", sa.DateTime(), nullable=True),
    )


def _create_media():
    op.create_table(
        "media",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("path", sa.String()),
        sa.Column("filename", sa.String()),
        sa.Column("new_filename", sa.String()),
        sa.Column("uploaded_by", sa.Integer(), sa.ForeignKey("customers.id")),
        sa.Column("uploaded_at", sa.DateTime()),
    )


def _create_customers_fresh():
    op.create_table(
        "customers",
        sa.Column("id", sa.Integer(), primary_key=True),
        # No FK to users yet: the users table is created by the Phase-1
        # revision, which adds this FK afterwards.
        sa.Column("user_id", sa.Uuid(), index=True),
        sa.Column("full_name", sa.String(), nullable=False),
        sa.Column("gender", sa.String()),
        sa.Column("date_of_birth", sa.Date()),
        sa.Column("age", sa.Integer()),
        sa.Column("profile_picture", sa.Integer()),
        sa.Column("bio", sa.Text()),
        sa.Column("created_at", sa.DateTime()),
        sa.Column("updated_at", sa.DateTime()),
    )
    _create_media()
    bind = op.get_bind()
    if bind.dialect.name == "sqlite":
        with op.batch_alter_table("customers") as batch_op:
            batch_op.create_foreign_key(
                "fk_customers_profile_picture_media",
                "media",
                ["profile_picture"],
                ["id"],
            )
    else:
        op.create_foreign_key(
            "fk_customers_profile_picture_media",
            "customers",
            "media",
            ["profile_picture"],
            ["id"],
        )


def _legacy_profile_picture_conversion(bind):
    """Original VARCHAR -> media FK conversion, PostgreSQL only."""
    op.alter_column(
        "customers",
        "profile_picture",
        new_column_name="profile_picture_legacy",
    )
    op.add_column("customers", sa.Column("profile_picture", sa.Integer()))
    op.execute(
        sa.text(
            """
            INSERT INTO media (path, uploaded_by)
            SELECT profile_picture_legacy, id
            FROM customers
            WHERE profile_picture_legacy IS NOT NULL
              AND btrim(profile_picture_legacy) <> ''
            """
        )
    )
    op.execute(
        sa.text(
            """
            UPDATE customers AS c
            SET profile_picture = m.id
            FROM media AS m
            WHERE m.uploaded_by = c.id
              AND m.path = c.profile_picture_legacy
            """
        )
    )
    op.drop_column("customers", "profile_picture_legacy")
    op.create_foreign_key(
        "fk_customers_profile_picture_media",
        "customers",
        "media",
        ["profile_picture"],
        ["id"],
    )


def upgrade() -> None:
    bind = op.get_bind()
    tables = _tables(bind)

    if "customers" not in tables:
        # Fresh database: build the baseline schema in FK order.
        if "regions" not in tables:
            _create_regions()
        if "districts" not in tables:
            _create_districts()
        if "wards" not in tables:
            _create_wards()
        if "streets" not in tables:
            _create_streets()
        _create_customers_fresh()
        return

    # Existing database: preserve its data and structure.
    if "media" not in tables:
        _create_media()

    insp = sa.inspect(bind)
    cols = {c["name"]: c for c in insp.get_columns("customers")}
    profile_picture = cols.get("profile_picture")
    if profile_picture is None:
        return

    has_media_fk = any(
        fk.get("referred_table") == "media"
        and "profile_picture" in fk.get("constrained_columns", [])
        for fk in insp.get_foreign_keys("customers")
    )
    if bind.dialect.name == "postgresql" and isinstance(
        profile_picture["type"], sa.String
    ):
        _legacy_profile_picture_conversion(bind)
    elif not has_media_fk:
        if bind.dialect.name == "sqlite":
            with op.batch_alter_table("customers") as batch_op:
                batch_op.create_foreign_key(
                    "fk_customers_profile_picture_media",
                    "media",
                    ["profile_picture"],
                    ["id"],
                )
        else:
            op.create_foreign_key(
                "fk_customers_profile_picture_media",
                "customers",
                "media",
                ["profile_picture"],
                ["id"],
            )


def downgrade() -> None:
    bind = op.get_bind()
    tables = _tables(bind)
    if "customers" in tables:
        insp = sa.inspect(bind)
        for fk in insp.get_foreign_keys("customers"):
            if fk.get("referred_table") == "media":
                if bind.dialect.name == "sqlite":
                    with op.batch_alter_table("customers") as batch_op:
                        batch_op.drop_constraint(
                            fk["name"], type_="foreignkey"
                        )
                else:
                    op.drop_constraint(fk["name"], "customers", type_="foreignkey")
    for table in ("media", "streets", "wards", "districts", "regions", "customers"):
        if table in _tables(bind):
            op.drop_table(table)
