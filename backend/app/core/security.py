"""Password hashing (Argon2id), JWT access tokens and auth dependencies.

Refresh tokens are *not* JWTs: they are opaque random strings, stored only
as SHA-256 hashes, rotated on every use and revocable server-side.
"""

import hashlib
import secrets
import uuid
from datetime import datetime, timedelta, timezone

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pwdlib import PasswordHash
from pwdlib.hashers.argon2 import Argon2Hasher
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.models.user import AccountStatus, User

ACCESS_TOKEN_EXPIRE_MINUTES = settings.access_token_expire_minutes
REFRESH_TOKEN_EXPIRE_DAYS = settings.refresh_token_expire_days

# Argon2id (pwdlib's recommended hasher defaults to $argon2id$ with
# t=3, m=65536 KiB, p=4); spelt out so the algorithm cannot drift silently.
password_hash = PasswordHash((Argon2Hasher(),))

bearer_scheme = HTTPBearer()
oauth2_schema = bearer_scheme

# Hashed once at import so login can spend equal time verifying credentials
# for unknown e-mail addresses instead of leaking them via timing.
_DUMMY_HASH = password_hash.hash(secrets.token_urlsafe(32))


def hash_password(password: str) -> str:
    return password_hash.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        return password_hash.verify(plain_password, hashed_password)
    except Exception:
        return False


def verify_dummy_password(plain_password: str) -> None:
    verify_password(plain_password, _DUMMY_HASH)


def hash_token(raw_token: str) -> str:
    return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()


def generate_opaque_token() -> tuple[str, str]:
    raw = secrets.token_urlsafe(48)
    return raw, hash_token(raw)


def _now() -> datetime:
    return datetime.now(timezone.utc)


def create_access_token(
    data: dict | str,
    role: str | None = None,
    expires_delta: timedelta | None = None,
) -> str:
    now = _now()
    if isinstance(data, dict):
        payload = {**data}
    else:
        payload = {"sub": str(data)}
    if role is not None:
        payload.setdefault("role", role)
    payload.setdefault("type", "access")
    payload.setdefault("jti", uuid.uuid4().hex)
    payload.setdefault("iat", now)
    payload.setdefault(
        "exp",
        now + (expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)),
    )
    return jwt.encode(payload, settings.jwt_secret_key, algorithm=settings.jwt_algorithm)


def create_refresh_token(data: dict | str) -> str:
    """Legacy JWT refresh token helper, kept for old import paths.

    The Phase-1 auth flows use opaque, database-backed refresh tokens
    instead (see ``app.services.auth_service``).
    """
    now = _now()
    payload = {**data} if isinstance(data, dict) else {"sub": str(data)}
    payload.setdefault("type", "refresh")
    payload.setdefault("iat", now)
    payload.setdefault("exp", now + timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS))
    return jwt.encode(payload, settings.jwt_secret_key, algorithm=settings.jwt_algorithm)


def decode_token(token: str) -> dict:
    return jwt.decode(
        token, settings.jwt_secret_key, algorithms=[settings.jwt_algorithm]
    )


def decode_access_token(token: str) -> dict:
    payload = decode_token(token)
    if payload.get("type") not in (None, "access"):
        raise jwt.InvalidTokenError("Not an access token")
    return payload


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    try:
        payload = decode_access_token(credentials.credentials)
        raw_sub = payload.get("sub")
        if not raw_sub:
            raise jwt.InvalidTokenError("Missing subject")
        user_id = uuid.UUID(str(raw_sub))
    except (jwt.PyJWTError, ValueError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired access token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user = db.get(User, user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
            headers={"WWW-Authenticate": "Bearer"},
        )
    if user.account_status != AccountStatus.ACTIVE:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is not active",
        )
    return user


def require_roles(*allowed_roles):
    """Dependency factory restricting a route to the given roles.

    The role is always read from the database user record, never trusted
    from the JWT claim alone.
    """
    allowed = {getattr(r, "value", str(r)) for r in allowed_roles}

    def _checker(current_user: User = Depends(get_current_user)) -> User:
        user_role = getattr(current_user.role, "value", str(current_user.role))
        if user_role not in allowed:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Insufficient permissions for this action",
            )
        return current_user

    return _checker
