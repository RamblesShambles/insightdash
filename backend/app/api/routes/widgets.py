import uuid
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core.auth import get_current_user_id
from app.core.database import get_db
from app.models.dashboard import Dashboard
from app.models.widget import Widget

router = APIRouter(prefix="/api/widgets", tags=["widgets"])

WIDGET_TYPES = [
    {
        "type": "line_chart",
        "label": "Line Chart",
        "description": "Time series data visualization with trend lines",
        "default_size": {"w": 6, "h": 4},
    },
    {
        "type": "bar_chart",
        "label": "Bar Chart",
        "description": "Categorical data comparison with vertical or horizontal bars",
        "default_size": {"w": 6, "h": 4},
    },
    {
        "type": "pie_chart",
        "label": "Pie Chart",
        "description": "Distribution and proportion visualization",
        "default_size": {"w": 4, "h": 4},
    },
    {
        "type": "funnel_chart",
        "label": "Funnel Chart",
        "description": "Conversion stages and drop-off visualization",
        "default_size": {"w": 4, "h": 4},
    },
    {
        "type": "kpi_card",
        "label": "KPI Card",
        "description": "Single metric display with trend indicator",
        "default_size": {"w": 3, "h": 2},
    },
    {
        "type": "data_table",
        "label": "Data Table",
        "description": "Sortable and paginated tabular data view",
        "default_size": {"w": 6, "h": 4},
    },
]

VALID_WIDGET_TYPES = {wt["type"] for wt in WIDGET_TYPES}


class WidgetUpdate(BaseModel):
    type: str | None = Field(None, min_length=1, max_length=50)
    config: dict[str, Any] | None = None
    position: dict[str, Any] | None = None


def _widget_to_dict(w: Widget) -> dict:
    return {
        "id": str(w.id),
        "dashboard_id": str(w.dashboard_id),
        "type": w.type,
        "config": w.config or {},
        "position": w.position or {},
        "created_at": w.created_at.isoformat() if w.created_at else None,
    }


def _get_user_widget(db: Session, widget_id: str, user_id: str) -> Widget:
    try:
        wid = uuid.UUID(widget_id)
    except ValueError:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid widget ID")

    widget = (
        db.query(Widget)
        .join(Dashboard, Widget.dashboard_id == Dashboard.id)
        .filter(Widget.id == wid, Dashboard.user_id == uuid.UUID(user_id))
        .first()
    )
    if not widget:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Widget not found")
    return widget


@router.get("/types")
def list_widget_types(user_id: str = Depends(get_current_user_id)):
    return WIDGET_TYPES


@router.get("/{id}")
def get_widget(
    id: str,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    widget = _get_user_widget(db, id, user_id)
    return _widget_to_dict(widget)


@router.put("/{id}")
def update_widget(
    id: str,
    body: WidgetUpdate,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    widget = _get_user_widget(db, id, user_id)

    if body.type is not None:
        if body.type not in VALID_WIDGET_TYPES:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid widget type. Must be one of: {', '.join(sorted(VALID_WIDGET_TYPES))}",
            )
        widget.type = body.type
    if body.config is not None:
        widget.config = body.config
    if body.position is not None:
        widget.position = body.position

    db.commit()
    db.refresh(widget)
    return _widget_to_dict(widget)


@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_widget(
    id: str,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    widget = _get_user_widget(db, id, user_id)
    db.delete(widget)
    db.commit()
    return None
