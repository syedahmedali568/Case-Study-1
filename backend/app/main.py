from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.app.api.routes import (
    ai_applications,
    ai_chat,
    ai_extractions,
    ai_ops,
    applications,
    auth,
    compliance,
    dashboard,
    documents,
    leads,
    maintenance,
    properties,
    reports,
)
from backend.app.core.config import settings

_is_prod = settings.app_env.lower() in {"production", "prod"}

app = FastAPI(
    title="EstateOps AI API",
    version="1.0.0",
    docs_url=None if _is_prod else "/docs",
    redoc_url=None if _is_prod else "/redoc",
    openapi_url=None if _is_prod else "/openapi.json",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api")
app.include_router(dashboard.router, prefix="/api")
app.include_router(properties.router, prefix="/api")
app.include_router(applications.router, prefix="/api")
app.include_router(maintenance.router, prefix="/api")
app.include_router(compliance.router, prefix="/api")
app.include_router(leads.router, prefix="/api")
app.include_router(reports.router, prefix="/api")
app.include_router(documents.router, prefix="/api")
app.include_router(ai_applications.router, prefix="/api")
app.include_router(ai_extractions.router, prefix="/api")
app.include_router(ai_ops.router, prefix="/api")
app.include_router(ai_chat.router, prefix="/api")


@app.get("/health")
def health() -> dict[str, str | bool]:
    return {
        "status": "ok",
        "env": settings.app_env,
        "supabase_configured": bool(settings.supabase_url and settings.supabase_service_key),
        "groq_configured": bool(settings.groq_api_key),
        "session_secret_configured": bool(settings.session_secret),
    }
