import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.auth import get_current_user_id
from app.core.database import get_db
from app.services.template_service import (
    clone_template_to_dashboard,
    get_all_templates,
    get_template_by_id,
)

router = APIRouter(prefix="/api/templates", tags=["templates"])


class TemplateResponse(BaseModel):
    id: str
    name: str
    description: str | None
    category: str | None
    thumbnail_url: str | None
    layout: dict
    is_public: bool
    created_at: str

    class Config:
        from_attributes = True


class CloneRequest(BaseModel):
    title: str | None = None


class DashboardResponse(BaseModel):
    id: str
    user_id: str
    title: str
    layout: dict
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


@router.get("")
async def list_templates(
    db: Session = Depends(get_db),
    user_id: str = Depends(get_current_user_id),
) -> list[TemplateResponse]:
    templates = get_all_templates(db)
    return [
        TemplateResponse(
            id=str(t.id),
            name=t.name,
            description=t.description,
            category=t.category,
            thumbnail_url=t.thumbnail_url,
            layout=t.layout or {},
            is_public=t.is_public,
            created_at=t.created_at.isoformat() if t.created_at else "",
        )
        for t in templates
    ]


@router.post("/{id}/clone")
async def clone_template(
    id: str,
    body: CloneRequest | None = None,
    db: Session = Depends(get_db),
    user_id: str = Depends(get_current_user_id),
) -> DashboardResponse:
    try:
        template_uuid = uuid.UUID(id)
    except ValueError:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid template ID")

    template = get_template_by_id(db, template_uuid)
    if not template:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Template not found")

    title = body.title if body else None
    dashboard = clone_template_to_dashboard(db, template, uuid.UUID(user_id), title)

    return DashboardResponse(
        id=str(dashboard.id),
        user_id=str(dashboard.user_id),
        title=dashboard.title,
        layout=dashboard.layout or {},
        created_at=dashboard.created_at.isoformat() if dashboard.created_at else "",
        updated_at=dashboard.updated_at.isoformat() if dashboard.updated_at else "",
    )
