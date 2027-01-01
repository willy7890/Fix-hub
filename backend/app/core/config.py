import logging
from functools import lru_cache

from pydantic import AliasChoices, Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

logger = logging.getLogger(__name__)

# Placeholder values that must never be used as a real signing secret.
_INSECURE_SECRETS = {
    "",
    "change-me",
    "change-me-to-a-long-random-secret",
    "your-secret-key",
    "you secret key",
    "secret",
}
_DEV_FALLBACK_SECRET = "dev-only-insecure-secret-change-me-before-production-0000"


class Settings(BaseSettings):
    """Application settings, loaded from environment variables / ``.env``.

    New canonical names (see ``.env.example``) are accepted, along with the
    legacy names used by the original project (``SECRET_KEY``, ``ALGORITHM``,
    ``EXPIRE_ACCESS_TOKEN``) so existing ``.env`` files keep working.
    """

    app_name: str = Field(default="FixHub", validation_alias=AliasChoices("APP_NAME"))
    app_env: str = Field(default="development", validation_alias=AliasChoices("APP_ENV"))
    database_url: str = Field(
        default="postgresql+psycopg://postgres:postgres@localhost:5432/fixhub",
        validation_alias=AliasChoices("DATABASE_URL"),
    )
    jwt_secret_key: str = Field(
        default="",
        validation_alias=AliasChoices("JWT_SECRET_KEY", "SECRET_KEY"),
    )
    jwt_algorithm: str = Field(
        default="HS256", validation_alias=AliasChoices("JWT_ALGORITHM", "ALGORITHM")
    )
    access_token_expire_minutes: int = Field(
        default=15,
        validation_alias=AliasChoices("ACCESS_TOKEN_EXPIRE_MINUTES"),
    )
    refresh_token_expire_days: int = Field(
        default=14,
        validation_alias=AliasChoices("REFRESH_TOKEN_EXPIRE_DAYS"),
    )
    cors_origins: str = Field(
        default="http://localhost:3000,http://localhost:8080",
        validation_alias=AliasChoices("CORS_ORIGINS"),
    )
    rate_limit_enabled: bool = Field(
        default=True,
        validation_alias=AliasChoices("RATE_LIMIT_ENABLED"),
    )

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        populate_by_name=True,
        case_sensitive=False,
    )

    @field_validator("app_env", mode="after")
    @classmethod
    def _normalise_env(cls, value: str) -> str:
        return value.strip().lower() or "development"

    @field_validator("jwt_secret_key", mode="after")
    @classmethod
    def _validate_secret(cls, value: str, info) -> str:
        # ``info`` carries all validated-so-far fields via validation context;
        # app_env is declared before jwt_secret_key, so encourage production
        # checks in the model validator below instead. Here we only normalise.
        return (value or "").strip()

    def model_post_init(self, __context) -> None:  # type: ignore[override]
        if self.jwt_secret_key in _INSECURE_SECRETS or len(self.jwt_secret_key) < 32:
            if self.app_env == "production":
                raise ValueError(
                    "JWT_SECRET_KEY must be set to a strong secret "
                    "(min. 32 chars) in production"
                )
            logger.warning(
                "JWT_SECRET_KEY is unset/weak; using an insecure development "
                "fallback. Set a strong JWT_SECRET_KEY before production."
            )
            object.__setattr__(self, "jwt_secret_key", _DEV_FALLBACK_SECRET)

    # -- derived helpers -----------------------------------------------------
    @property
    def cors_origins_list(self) -> list[str]:
        origins = [o.strip() for o in self.cors_origins.split(",") if o.strip()]
        return origins or ["*"]

    @property
    def is_production(self) -> bool:
        return self.app_env == "production"

    # -- legacy attribute aliases (existing code / env files) ----------------
    @property
    def SECRET_KEY(self) -> str:
        return self.jwt_secret_key

    @property
    def ALGORITHM(self) -> str:
        return self.jwt_algorithm

    @property
    def EXPIRE_ACCESS_TOKEN(self) -> int:
        return self.access_token_expire_minutes


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
