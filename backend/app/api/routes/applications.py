from uuid import UUID

from fastapi import APIRouter, Depends, Query

from backend.app.core.auth_deps import current_org_id
from backend.app.schemas.applications import Application, ApplicationCreate, ApplicationUpdate
from backend.app.services import crud

TABLE = "tenant_applications"
LABEL = "Application"

router = APIRouter(tags=["applications"])


@router.get("/applications", response_model=list[Application])
def list_applications(
    org_id: UUID = Depends(current_org_id),
    status: str | None = Query(default=None),
    property_id: UUID | None = Query(default=None),
    ai_review_status: str | None = Query(default=None),
) -> list[dict]:
    return crud.list_rows(
        TABLE,
        filters={"status": status, "property_id": property_id, "ai_review_status": ai_review_status},
        org_id=org_id,
    )


@router.post("/applications", response_model=Application, status_code=201)
def create_application(payload: ApplicationCreate, org_id: UUID = Depends(current_org_id)) -> dict:
    return crud.insert_row(TABLE, payload.model_dump(), label=LABEL, org_id=org_id)


@router.get("/applications/{application_id}", response_model=Application)
def get_application(application_id: UUID, org_id: UUID = Depends(current_org_id)) -> dict:
    return crud.get_row(TABLE, application_id, label=LABEL, org_id=org_id)


@router.put("/applications/{application_id}", response_model=Application)
def update_application(
    application_id: UUID, payload: ApplicationUpdate, org_id: UUID = Depends(current_org_id)
) -> dict:
    return crud.update_row(
        TABLE, application_id, payload.model_dump(exclude_unset=True), label=LABEL, org_id=org_id
    )


@router.delete("/applications/{application_id}")
def delete_application(application_id: UUID, org_id: UUID = Depends(current_org_id)) -> dict:
    return crud.delete_row(TABLE, application_id, label=LABEL, org_id=org_id)


@router.get("/properties/{property_id}/applications", response_model=list[Application])
def list_property_applications(
    property_id: UUID, org_id: UUID = Depends(current_org_id)
) -> list[dict]:
    return crud.list_rows(TABLE, filters={"property_id": property_id}, org_id=org_id)


@router.get("/units/{unit_id}/applications", response_model=list[Application])
def list_unit_applications(unit_id: UUID, org_id: UUID = Depends(current_org_id)) -> list[dict]:
    return crud.list_rows(TABLE, filters={"unit_id": unit_id}, org_id=org_id)
