import uuid
from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import Response
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core.auth import get_current_user_id
from app.core.database import get_db
from app.models.dashboard import Dashboard
from app.models.widget import Widget
from app.services.pdf_export import generate_dashboard_pdf
from app.utils.pagination import paginated_response, pagination_params

router = APIRouter(prefix="/api/dashboards", tags=["dashboards"])


# --- Pydantic schemas ---


class DashboardCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    layout: dict[str, Any] = Field(default_factory=dict)


class DashboardUpdate(BaseModel):
    title: str | None = Field(None, min_length=1, max_length=255)
    layout: dict[str, Any] | None = None


class WidgetCreate(BaseModel):
    type: str = Field(..., min_length=1, max_length=50)
    config: dict[str, Any] = Field(default_factory=dict)
    position: dict[str, Any] = Field(default_factory=lambda: {"x": 0, "y": 0, "w": 4, "h": 3})


class DashboardResponse(BaseModel):
    id: str
    user_id: str
    title: str
    layout: dict[str, Any]
    created_at: str
    updated_at: str

    model_config = {"from_attributes": True}


class WidgetResponse(BaseModel):
    id: str
    dashboard_id: str
    type: str
    config: dict[str, Any]
    position: dict[str, Any]
    created_at: str

    model_config = {"from_attributes": True}


def _dashboard_to_dict(d: Dashboard) -> dict:
    return {
        "id": str(d.id),
        "user_id": str(d.user_id),
        "title": d.title,
        "layout": d.layout or {},
        "created_at": d.created_at.isoformat() if d.created_at else None,
        "updated_at": d.updated_at.isoformat() if d.updated_at else None,
    }


def _widget_to_dict(w: Widget) -> dict:
    return {
        "id": str(w.id),
        "dashboard_id": str(w.dashboard_id),
        "type": w.type,
        "config": w.config or {},
        "position": w.position or {},
        "created_at": w.created_at.isoformat() if w.created_at else None,
    }


def _get_user_dashboard(db: Session, dashboard_id: str, user_id: str) -> Dashboard:
    try:
        uid = uuid.UUID(dashboard_id)
    except ValueError:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid dashboard ID")

    dashboard = db.query(Dashboard).filter(Dashboard.id == uid, Dashboard.user_id == uuid.UUID(user_id)).first()
    if not dashboard:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Dashboard not found")
    return dashboard


# --- Dashboard CRUD ---


@router.get("")
def list_dashboards(
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
    pagination: dict = Depends(pagination_params),
):
    query = db.query(Dashboard).filter(Dashboard.user_id == uuid.UUID(user_id))
    total = query.count()
    dashboards = query.order_by(Dashboard.updated_at.desc()).offset(pagination["skip"]).limit(pagination["limit"]).all()
    return paginated_response(
        items=[_dashboard_to_dict(d) for d in dashboards],
        total=total,
        page=pagination["page"],
        per_page=pagination["per_page"],
    )


@router.post("", status_code=status.HTTP_201_CREATED)
def create_dashboard(
    body: DashboardCreate,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    dashboard = Dashboard(
        id=uuid.uuid4(),
        user_id=uuid.UUID(user_id),
        title=body.title,
        layout=body.layout,
    )
    db.add(dashboard)
    db.commit()
    db.refresh(dashboard)
    return _dashboard_to_dict(dashboard)


@router.get("/{id}")
def get_dashboard(
    id: str,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    dashboard = _get_user_dashboard(db, id, user_id)
    result = _dashboard_to_dict(dashboard)
    result["widgets"] = [_widget_to_dict(w) for w in dashboard.widgets]
    return result


@router.put("/{id}")
def update_dashboard(
    id: str,
    body: DashboardUpdate,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    dashboard = _get_user_dashboard(db, id, user_id)

    if body.title is not None:
        dashboard.title = body.title
    if body.layout is not None:
        dashboard.layout = body.layout

    dashboard.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(dashboard)
    return _dashboard_to_dict(dashboard)


@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_dashboard(
    id: str,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    dashboard = _get_user_dashboard(db, id, user_id)
    db.delete(dashboard)
    db.commit()
    return None


# --- Dashboard Widgets ---


@router.get("/{id}/widgets")
def list_dashboard_widgets(
    id: str,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    dashboard = _get_user_dashboard(db, id, user_id)
    widgets = db.query(Widget).filter(Widget.dashboard_id == dashboard.id).all()
    return [_widget_to_dict(w) for w in widgets]


@router.post("/{id}/widgets", status_code=status.HTTP_201_CREATED)
def add_widget_to_dashboard(
    id: str,
    body: WidgetCreate,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    VALID_TYPES = {"line_chart", "bar_chart", "pie_chart", "funnel_chart", "kpi_card", "data_table"}
    if body.type not in VALID_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid widget type. Must be one of: {', '.join(sorted(VALID_TYPES))}",
        )

    dashboard = _get_user_dashboard(db, id, user_id)
    widget = Widget(
        id=uuid.uuid4(),
        dashboard_id=dashboard.id,
        type=body.type,
        config=body.config,
        position=body.position,
    )
    db.add(widget)
    db.commit()
    db.refresh(widget)
    return _widget_to_dict(widget)


# --- PDF Export ---


@router.get("/{id}/export")
def export_dashboard_pdf(
    id: str,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    dashboard = _get_user_dashboard(db, id, user_id)
    widgets = db.query(Widget).filter(Widget.dashboard_id == dashboard.id).all()

    pdf_bytes = generate_dashboard_pdf(
        title=dashboard.title,
        widgets=[_widget_to_dict(w) for w in widgets],
        created_at=dashboard.created_at.isoformat() if dashboard.created_at else None,
    )

    filename = f"{dashboard.title.replace(' ', '_')}_export.pdf"
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
