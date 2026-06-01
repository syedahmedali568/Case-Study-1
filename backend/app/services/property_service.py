from uuid import UUID

from fastapi import HTTPException, status
from postgrest.exceptions import APIError

from backend.app.db.supabase import get_supabase_client
from backend.app.schemas.properties import (
    PropertyCreate,
    PropertySummary,
    PropertyUpdate,
    UnitCreate,
    UnitUpdate,
)

UNIT_STATUSES = {"vacant", "occupied", "maintenance"}


def _serialize(payload: dict) -> dict:
    return {key: value for key, value in payload.items() if value is not None}


def _require_record(data: list[dict], label: str) -> dict:
    if not data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"{label} not found")
    return data[0]


def list_properties(search: str | None = None, *, org_id: UUID) -> list[dict]:
    query = (
        get_supabase_client()
        .table("properties")
        .select("*")
        .eq("org_id", str(org_id))
        .order("created_at", desc=True)
    )
    if search:
        query = query.or_(f"name.ilike.%{search}%,city.ilike.%{search}%,address.ilike.%{search}%")
    return query.execute().data or []


def create_property(payload: PropertyCreate, *, org_id: UUID) -> dict:
    if not payload.name.strip():
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Property name is required")

    body = _serialize(payload.model_dump())
    body["org_id"] = str(org_id)
    response = get_supabase_client().table("properties").insert(body).execute()
    return _require_record(response.data, "Property")


def get_property(property_id: UUID, *, org_id: UUID) -> dict:
    response = (
        get_supabase_client()
        .table("properties")
        .select("*")
        .eq("id", str(property_id))
        .eq("org_id", str(org_id))
        .execute()
    )
    property_record = _require_record(response.data, "Property")
    property_record["units"] = list_units(property_id, org_id=org_id)
    return property_record


def update_property(property_id: UUID, payload: PropertyUpdate, *, org_id: UUID) -> dict:
    updates = _serialize(payload.model_dump(exclude_unset=True))
    if "name" in updates and not str(updates["name"]).strip():
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Property name is required")
    if not updates:
        return get_property(property_id, org_id=org_id)
    updates.pop("org_id", None)

    response = (
        get_supabase_client()
        .table("properties")
        .update(updates)
        .eq("id", str(property_id))
        .eq("org_id", str(org_id))
        .execute()
    )
    return _require_record(response.data, "Property")


def delete_property(property_id: UUID, *, org_id: UUID) -> dict:
    response = (
        get_supabase_client()
        .table("properties")
        .delete()
        .eq("id", str(property_id))
        .eq("org_id", str(org_id))
        .execute()
    )
    _require_record(response.data, "Property")
    return {"deleted": True}


def list_units(property_id: UUID, *, org_id: UUID) -> list[dict]:
    return (
        get_supabase_client()
        .table("units")
        .select("*")
        .eq("property_id", str(property_id))
        .eq("org_id", str(org_id))
        .order("unit_number")
        .execute()
        .data
        or []
    )


def create_unit(property_id: UUID, payload: UnitCreate, *, org_id: UUID) -> dict:
    if not payload.unit_number.strip():
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Unit number is required")
    if payload.status not in UNIT_STATUSES:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Invalid unit status")

    get_property(property_id, org_id=org_id)
    data = _serialize(payload.model_dump())
    data["property_id"] = str(property_id)
    data["org_id"] = str(org_id)

    try:
        response = get_supabase_client().table("units").insert(data).execute()
    except APIError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc
    return _require_record(response.data, "Unit")


def get_unit(unit_id: UUID, *, org_id: UUID) -> dict:
    response = (
        get_supabase_client()
        .table("units")
        .select("*")
        .eq("id", str(unit_id))
        .eq("org_id", str(org_id))
        .execute()
    )
    return _require_record(response.data, "Unit")


def update_unit(unit_id: UUID, payload: UnitUpdate, *, org_id: UUID) -> dict:
    updates = _serialize(payload.model_dump(exclude_unset=True))
    if "unit_number" in updates and not str(updates["unit_number"]).strip():
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Unit number is required")
    if updates.get("status") is not None and updates["status"] not in UNIT_STATUSES:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Invalid unit status")
    updates.pop("org_id", None)
    if not updates:
        return get_unit(unit_id, org_id=org_id)

    response = (
        get_supabase_client()
        .table("units")
        .update(updates)
        .eq("id", str(unit_id))
        .eq("org_id", str(org_id))
        .execute()
    )
    return _require_record(response.data, "Unit")


def delete_unit(unit_id: UUID, *, org_id: UUID) -> dict:
    response = (
        get_supabase_client()
        .table("units")
        .delete()
        .eq("id", str(unit_id))
        .eq("org_id", str(org_id))
        .execute()
    )
    _require_record(response.data, "Unit")
    return {"deleted": True}


def get_property_summary(*, org_id: UUID) -> PropertySummary:
    supabase = get_supabase_client()
    properties = supabase.table("properties").select("id").eq("org_id", str(org_id)).execute().data or []
    units = supabase.table("units").select("status,rent_amount").eq("org_id", str(org_id)).execute().data or []

    total_units = len(units)
    occupied_units = sum(1 for unit in units if unit.get("status") == "occupied")
    vacant_units = sum(1 for unit in units if unit.get("status") == "vacant")
    maintenance_units = sum(1 for unit in units if unit.get("status") == "maintenance")
    rent_potential = sum(float(unit.get("rent_amount") or 0) for unit in units)

    return PropertySummary(
        total_properties=len(properties),
        total_units=total_units,
        occupied_units=occupied_units,
        vacant_units=vacant_units,
        maintenance_units=maintenance_units,
        occupancy_rate=round((occupied_units / total_units) * 100, 1) if total_units else 0,
        monthly_rent_potential=rent_potential,
    )
