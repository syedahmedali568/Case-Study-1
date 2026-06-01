from uuid import UUID

from fastapi import APIRouter, Depends, Query

from backend.app.core.auth_deps import current_org_id
from backend.app.schemas.maintenance import MaintenanceCreate, MaintenanceRequest, MaintenanceUpdate
from backend.app.services import crud

TABLE = "maintenance_requests"
LABEL = "Maintenance request"

router = APIRouter(tags=["maintenance"])


@router.get("/maintenance", response_model=list[MaintenanceRequest])
def list_maintenance(
    org_id: UUID = Depends(current_org_id),
    priority: str | None = Query(default=None),
    status: str | None = Query(default=None),
    property_id: UUID | None = Query(default=None),
) -> list[dict]:
    return crud.list_rows(
        TABLE,
        filters={"priority": priority, "status": status, "property_id": property_id},
        org_id=org_id,
    )


@router.post("/maintenance", response_model=MaintenanceRequest, status_code=201)
def create_maintenance(payload: MaintenanceCreate, org_id: UUID = Depends(current_org_id)) -> dict:
    return crud.insert_row(TABLE, payload.model_dump(), label=LABEL, org_id=org_id)


@router.get("/maintenance/{request_id}", response_model=MaintenanceRequest)
def get_maintenance(request_id: UUID, org_id: UUID = Depends(current_org_id)) -> dict:
    return crud.get_row(TABLE, request_id, label=LABEL, org_id=org_id)


@router.put("/maintenance/{request_id}", response_model=MaintenanceRequest)
def update_maintenance(
    request_id: UUID, payload: MaintenanceUpdate, org_id: UUID = Depends(current_org_id)
) -> dict:
    return crud.update_row(
        TABLE, request_id, payload.model_dump(exclude_unset=True), label=LABEL, org_id=org_id
    )


@router.delete("/maintenance/{request_id}")
def delete_maintenance(request_id: UUID, org_id: UUID = Depends(current_org_id)) -> dict:
    return crud.delete_row(TABLE, request_id, label=LABEL, org_id=org_id)


@router.get("/properties/{property_id}/maintenance", response_model=list[MaintenanceRequest])
def list_property_maintenance(
    property_id: UUID, org_id: UUID = Depends(current_org_id)
) -> list[dict]:
    return crud.list_rows(TABLE, filters={"property_id": property_id}, org_id=org_id)


@router.get("/units/{unit_id}/maintenance", response_model=list[MaintenanceRequest])
def list_unit_maintenance(unit_id: UUID, org_id: UUID = Depends(current_org_id)) -> list[dict]:
    return crud.list_rows(TABLE, filters={"unit_id": unit_id}, org_id=org_id)
