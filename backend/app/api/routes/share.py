import secrets
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session, joinedload

from app.core.auth import get_current_user_id
from app.core.database import get_db
from app.models.dashboard import Dashboard
from app.models.share_token import ShareToken

router = APIRouter(tags=["share"])


class ShareRequest(BaseModel):
    expires_in_days: int | None = 30


class ShareResponse(BaseModel):
    id: str
    dashboard_id: str
    token: str
    share_url: str
    expires_at: str | None
    created_at: str


class SharedDashboardResponse(BaseModel):
    dashboard: dict
    widgets: list[dict]


@router.post("/api/dashboards/{id}/share")
async def create_share_token(
    id: str,
    body: ShareRequest | None = None,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    dashboard = db.query(Dashboard).filter(
        Dashboard.id == id, Dashboard.user_id == user_id
    ).first()
    if not dashboard:
        raise HTTPException(status_code=404, detail="Dashboard not found")

    existing = db.query(ShareToken).filter(ShareToken.dashboard_id == id).first()
    if existing:
        db.delete(existing)
        db.flush()

    expires_in_days = body.expires_in_days if body else 30
    expires_at = None
    if expires_in_days and expires_in_days > 0:
        expires_at = datetime.now(timezone.utc) + timedelta(days=expires_in_days)

    token = secrets.token_urlsafe(48)[:64]
    share_token = ShareToken(
        dashboard_id=id,
        token=token,
        expires_at=expires_at,
    )
    db.add(share_token)
    db.commit()
    db.refresh(share_token)

    return ShareResponse(
        id=str(share_token.id),
        dashboard_id=str(share_token.dashboard_id),
        token=share_token.token,
        share_url=f"/shared/{share_token.token}",
        expires_at=share_token.expires_at.isoformat() if share_token.expires_at else None,
        created_at=share_token.created_at.isoformat(),
    )


@router.delete("/api/dashboards/{id}/share")
async def revoke_share_token(
    id: str,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    dashboard = db.query(Dashboard).filter(
        Dashboard.id == id, Dashboard.user_id == user_id
    ).first()
    if not dashboard:
        raise HTTPException(status_code=404, detail="Dashboard not found")

    deleted = db.query(ShareToken).filter(ShareToken.dashboard_id == id).delete()
    db.commit()

    if deleted == 0:
        raise HTTPException(status_code=404, detail="No share token found for this dashboard")

    return {"detail": "Share token revoked"}


@router.get("/api/share/{token}")
async def get_shared_dashboard(token: str, db: Session = Depends(get_db)):
    share_token = db.query(ShareToken).filter(ShareToken.token == token).first()
    if not share_token:
        raise HTTPException(status_code=404, detail="Shared dashboard not found")

    if share_token.expires_at and share_token.expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=410, detail="Share link has expired")

    dashboard = (
        db.query(Dashboard)
        .options(joinedload(Dashboard.widgets))
        .filter(Dashboard.id == share_token.dashboard_id)
        .first()
    )
    if not dashboard:
        raise HTTPException(status_code=404, detail="Dashboard not found")

    return SharedDashboardResponse(
        dashboard={
            "id": str(dashboard.id),
            "title": dashboard.title,
            "layout": dashboard.layout or {},
            "created_at": dashboard.created_at.isoformat(),
            "updated_at": dashboard.updated_at.isoformat() if dashboard.updated_at else None,
        },
        widgets=[
            {
                "id": str(w.id),
                "dashboard_id": str(w.dashboard_id),
                "type": w.type,
                "config": w.config or {},
                "position": w.position or {},
                "created_at": w.created_at.isoformat(),
            }
            for w in dashboard.widgets
        ],
    )
