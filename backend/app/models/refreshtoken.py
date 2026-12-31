"""Legacy shim.

The original ``refreshtokens``/``revoked`` tables (plaintext tokens, integer
user FK) are replaced by the hashed ``refresh_tokens`` table in
``app.models.auth``. Access tokens are short-lived stateless JWTs; logout
revokes the refresh token, so a separate revoked-access-token table is no
longer needed. This module re-exports the new model for old import paths.
"""

from app.models.auth import RefreshToken

__all__ = ["RefreshToken"]
