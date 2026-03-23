import csv
import io
from typing import Any

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.auth import get_current_user_id
from app.core.database import get_db
from app.models.data_source import DataSource, DataSourceType

router = APIRouter(prefix="/api/data-sources", tags=["data-sources"])


class DataSourceCreate(BaseModel):
    name: str
    type: str  # csv_upload, manual, api_mock
    config: dict[str, Any] = {}
    sample_data: list[dict[str, Any]] = []


class DataSourceUpdate(BaseModel):
    name: str | None = None
    config: dict[str, Any] | None = None
    sample_data: list[dict[str, Any]] | None = None


class DataSourceResponse(BaseModel):
    id: str
    user_id: str
    name: str
    type: str
    config: dict
    sample_data: list
    created_at: str
    updated_at: str | None


def _to_response(ds: DataSource) -> DataSourceResponse:
    return DataSourceResponse(
        id=str(ds.id),
        user_id=str(ds.user_id),
        name=ds.name,
        type=ds.type.value if hasattr(ds.type, "value") else ds.type,
        config=ds.config or {},
        sample_data=ds.sample_data or [],
        created_at=ds.created_at.isoformat(),
        updated_at=ds.updated_at.isoformat() if ds.updated_at else None,
    )


@router.get("")
async def list_data_sources(
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    sources = (
        db.query(DataSource)
        .filter(DataSource.user_id == user_id)
        .order_by(DataSource.created_at.desc())
        .all()
    )
    return [_to_response(s) for s in sources]


@router.post("")
async def create_data_source(
    body: DataSourceCreate,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    if body.type not in [e.value for e in DataSourceType]:
        raise HTTPException(status_code=400, detail=f"Invalid type: {body.type}. Must be one of: csv_upload, manual, api_mock")

    ds = DataSource(
        user_id=user_id,
        name=body.name,
        type=DataSourceType(body.type),
        config=body.config,
        sample_data=body.sample_data,
    )
    db.add(ds)
    db.commit()
    db.refresh(ds)
    return _to_response(ds)


@router.get("/{id}")
async def get_data_source(
    id: str,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    ds = db.query(DataSource).filter(
        DataSource.id == id, DataSource.user_id == user_id
    ).first()
    if not ds:
        raise HTTPException(status_code=404, detail="Data source not found")
    return _to_response(ds)


@router.put("/{id}")
async def update_data_source(
    id: str,
    body: DataSourceUpdate,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    ds = db.query(DataSource).filter(
        DataSource.id == id, DataSource.user_id == user_id
    ).first()
    if not ds:
        raise HTTPException(status_code=404, detail="Data source not found")

    if body.name is not None:
        ds.name = body.name
    if body.config is not None:
        ds.config = body.config
    if body.sample_data is not None:
        ds.sample_data = body.sample_data

    db.commit()
    db.refresh(ds)
    return _to_response(ds)


@router.delete("/{id}")
async def delete_data_source(
    id: str,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    ds = db.query(DataSource).filter(
        DataSource.id == id, DataSource.user_id == user_id
    ).first()
    if not ds:
        raise HTTPException(status_code=404, detail="Data source not found")

    db.delete(ds)
    db.commit()
    return {"detail": "Data source deleted"}


@router.post("/{id}/upload")
async def upload_csv(
    id: str,
    file: UploadFile = File(...),
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    ds = db.query(DataSource).filter(
        DataSource.id == id, DataSource.user_id == user_id
    ).first()
    if not ds:
        raise HTTPException(status_code=404, detail="Data source not found")

    if not file.filename or not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only CSV files are supported")

    content = await file.read()
    if len(content) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File size must be under 10MB")

    try:
        text = content.decode("utf-8")
    except UnicodeDecodeError:
        raise HTTPException(status_code=400, detail="File must be UTF-8 encoded")

    reader = csv.DictReader(io.StringIO(text))
    rows = []
    for i, row in enumerate(reader):
        if i >= 10000:
            break
        rows.append(dict(row))

    if not rows:
        raise HTTPException(status_code=400, detail="CSV file is empty or has no valid rows")

    ds.sample_data = rows
    ds.config = {
        **(ds.config or {}),
        "filename": file.filename,
        "columns": list(rows[0].keys()) if rows else [],
        "row_count": len(rows),
    }
    ds.type = DataSourceType.csv_upload

    db.commit()
    db.refresh(ds)
    return _to_response(ds)
