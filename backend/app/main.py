import logging

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware
from sqlalchemy.exc import SQLAlchemyError

from app.api.v1 import health as health_router_module
from app.api.v1 import provider as provider_router_module
from app.core.config import settings
from app.core.rate_limit import limiter
from app.routers import auth, customer, district, region, street, user, ward

logger = logging.getLogger(__name__)

app = FastAPI(
    title=settings.app_name,
    docs_url=None if settings.is_production else "/docs",
    redoc_url=None if settings.is_production else "/redoc",
    openapi_url=None if settings.is_production else "/openapi.json",
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
app.add_middleware(SlowAPIMiddleware)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(SQLAlchemyError)
async def sqlalchemy_exception_handler(_request: Request, exc: SQLAlchemyError):
    logger.error("Database error", exc_info=exc)
    return JSONResponse(
        status_code=503, content={"detail": "Database unavailable"}
    )


@app.exception_handler(Exception)
async def unhandled_exception_handler(_request: Request, exc: Exception):
    # Never leak stack traces or internals to clients.
    logger.error("Unhandled error", exc_info=exc)
    return JSONResponse(
        status_code=500, content={"detail": "Internal server error"}
    )


app.include_router(auth.router)
app.include_router(user.router)
app.include_router(customer.router)
app.include_router(region.router)
app.include_router(district.router)
app.include_router(ward.router)
app.include_router(street.router)
app.include_router(provider_router_module.router)
app.include_router(health_router_module.router)


@app.get("/health")
def checkhealth():
    return health_router_module.health_payload()
