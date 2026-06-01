"""Thin generic Supabase CRUD helpers used by feature services."""
from datetime import date, datetime
from typing import Any
from uuid import UUID

from fastapi import HTTPException, status

from backend.app.db.supabase import get_supabase_client


def _serialize(payload: dict) -> dict:
    out: dict[str, Any] = {}
    for key, value in payload.items():
        if value is None:
            continue
        if isinstance(value, UUID):
            out[key] = str(value)
        elif isinstance(value, datetime):
            out[key] = value.isoformat()
        elif isinstance(value, date):
            out[key] = value.isoformat()
        else:
            out[key] = value
    return out


def list_rows(
    table: str,
    *,
    order_by: str = "created_at",
    desc: bool = True,
    filters: dict | None = None,
    org_id: UUID | None = None,
) -> list[dict]:
    query = get_supabase_client().table(table).select("*").order(order_by, desc=desc)
    if org_id is not None:
        query = query.eq("org_id", str(org_id))
    for column, value in (filters or {}).items():
        if value is None:
            continue
        query = query.eq(column, str(value) if isinstance(value, UUID) else value)
    return query.execute().data or []


def get_row(table: str, row_id: UUID, *, label: str, org_id: UUID | None = None) -> dict:
    query = get_supabase_client().table(table).select("*").eq("id", str(row_id))
    if org_id is not None:
        query = query.eq("org_id", str(org_id))
    response = query.single().execute()
    if not response.data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"{label} not found")
    return dict(response.data)


def insert_row(table: str, payload: dict, *, label: str, org_id: UUID | None = None) -> dict:
    body = _serialize(payload)
    if org_id is not None:
        body["org_id"] = str(org_id)
    response = get_supabase_client().table(table).insert(body).execute()
    if not response.data:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"{label} could not be created")
    return dict(response.data[0])


def update_row(
    table: str,
    row_id: UUID,
    payload: dict,
    *,
    label: str,
    org_id: UUID | None = None,
) -> dict:
    clean = _serialize(payload)
    clean.pop("org_id", None)
    if not clean:
        return get_row(table, row_id, label=label, org_id=org_id)
    query = get_supabase_client().table(table).update(clean).eq("id", str(row_id))
    if org_id is not None:
        query = query.eq("org_id", str(org_id))
    response = query.execute()
    if not response.data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"{label} not found")
    return dict(response.data[0])


def delete_row(table: str, row_id: UUID, *, label: str, org_id: UUID | None = None) -> dict:
    get_row(table, row_id, label=label, org_id=org_id)
    query = get_supabase_client().table(table).delete().eq("id", str(row_id))
    if org_id is not None:
        query = query.eq("org_id", str(org_id))
    query.execute()
    return {"deleted": True}
