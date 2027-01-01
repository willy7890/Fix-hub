"""Backcompat shim: the auth router now lives in ``app.api.v1.auth``."""

from app.api.v1.auth.auth import router
from app.core.security import bearer_scheme as oauth2_schema

__all__ = ["router", "oauth2_schema"]
