from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import CORS_ORIGINS
from app.core.database import Base, SessionLocal, engine
from app.models import Dashboard, ShareToken, Template, User, Widget  # noqa: F401
from app.api.routes.auth import router as auth_router
from app.api.routes.dashboards import router as dashboards_router
from app.api.routes.widgets import router as widgets_router
from app.api.routes.templates import router as templates_router
from app.api.routes.share import router as share_router
from app.api.routes.data_sources import router as data_sources_router
from app.services.template_service import seed_templates


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_templates(db)
    finally:
        db.close()
    yield


app = FastAPI(title="InsightDash API", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(dashboards_router)
app.include_router(widgets_router)
app.include_router(templates_router)
app.include_router(share_router)
app.include_router(data_sources_router)


@app.get("/api/health")
async def health():
    return {"status": "ok"}
