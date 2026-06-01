from uuid import UUID

from fastapi import APIRouter, Depends, Query

from backend.app.core.auth_deps import current_org_id
from backend.app.schemas.properties import (
    Property,
    PropertyCreate,
    PropertyDetail,
    PropertySummary,
    PropertyUpdate,
    Unit,
    UnitCreate,
    UnitUpdate,
)
from backend.app.services import property_service

router = APIRouter(tags=["properties"])


@router.get("/properties", response_model=list[Property])
def list_properties(
    search: str | None = Query(default=None), org_id: UUID = Depends(current_org_id)
) -> list[dict]:
    return property_service.list_properties(search, org_id=org_id)


@router.post("/properties", response_model=Property, status_code=201)
def create_property(payload: PropertyCreate, org_id: UUID = Depends(current_org_id)) -> dict:
    return property_service.create_property(payload, org_id=org_id)


@router.get("/properties/{property_id}", response_model=PropertyDetail)
def get_property(property_id: UUID, org_id: UUID = Depends(current_org_id)) -> dict:
    return property_service.get_property(property_id, org_id=org_id)


@router.put("/properties/{property_id}", response_model=Property)
def update_property(
    property_id: UUID, payload: PropertyUpdate, org_id: UUID = Depends(current_org_id)
) -> dict:
    return property_service.update_property(property_id, payload, org_id=org_id)


@router.delete("/properties/{property_id}")
def delete_property(property_id: UUID, org_id: UUID = Depends(current_org_id)) -> dict:
    return property_service.delete_property(property_id, org_id=org_id)


@router.get("/properties/{property_id}/units", response_model=list[Unit])
def list_units(property_id: UUID, org_id: UUID = Depends(current_org_id)) -> list[dict]:
    return property_service.list_units(property_id, org_id=org_id)


@router.post("/properties/{property_id}/units", response_model=Unit, status_code=201)
def create_unit(
    property_id: UUID, payload: UnitCreate, org_id: UUID = Depends(current_org_id)
) -> dict:
    return property_service.create_unit(property_id, payload, org_id=org_id)


@router.get("/units/{unit_id}", response_model=Unit)
def get_unit(unit_id: UUID, org_id: UUID = Depends(current_org_id)) -> dict:
    return property_service.get_unit(unit_id, org_id=org_id)


@router.put("/units/{unit_id}", response_model=Unit)
def update_unit(
    unit_id: UUID, payload: UnitUpdate, org_id: UUID = Depends(current_org_id)
) -> dict:
    return property_service.update_unit(unit_id, payload, org_id=org_id)


@router.delete("/units/{unit_id}")
def delete_unit(unit_id: UUID, org_id: UUID = Depends(current_org_id)) -> dict:
    return property_service.delete_unit(unit_id, org_id=org_id)


@router.get("/dashboard/property-summary", response_model=PropertySummary)
def property_summary(org_id: UUID = Depends(current_org_id)) -> PropertySummary:
    return property_service.get_property_summary(org_id=org_id)
