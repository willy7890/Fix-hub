"""User schemas.

``CreateUser``/``UserResponse`` are kept as aliases of the canonical auth
schemas for pre-Phase-1 import paths. ``UserUpdate`` deliberately has no
``role`` or ``password`` field: roles are server-assigned and password
changes go through the dedicated change-password flow.
"""

from pydantic import BaseModel, ConfigDict, EmailStr, field_validator

from app.schemas.auth import RegisterRequest as CreateUser
from app.schemas.auth import UserOut as UserResponse

__all__ = ["CreateUser", "UserResponse", "UserUpdate"]


class UserUpdate(BaseModel):
    full_name: str | None = None
    email: EmailStr | None = None
    phone_number: str | None = None

    model_config = ConfigDict(from_attributes=True)

    @field_validator("email", mode="after")
    @classmethod
    def _normalise_email(cls, value: str | None) -> str | None:
        return value.strip().lower() if value else value

    @field_validator("phone_number", mode="after")
    @classmethod
    def _normalise_phone(cls, value: str | None) -> str | None:
        if value is None:
            return None
        value = value.strip()
        return value or None
