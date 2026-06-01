from uuid import UUID

from fastapi import APIRouter, Depends, Query

from backend.app.core.auth_deps import current_org_id
from backend.app.schemas.leads import Lead, LeadCreate, LeadUpdate
from backend.app.services import crud

TABLE = "leads"
LABEL = "Lead"

router = APIRouter(tags=["leads"])


@router.get("/leads", response_model=list[Lead])
def list_leads(
    org_id: UUID = Depends(current_org_id),
    status: str | None = Query(default=None),
    source: str | None = Query(default=None),
    property_id: UUID | None = Query(default=None),
    assigned_agent: str | None = Query(default=None),
) -> list[dict]:
    return crud.list_rows(
        TABLE,
        filters={
            "status": status,
            "source": source,
            "property_id": property_id,
            "assigned_agent": assigned_agent,
        },
        org_id=org_id,
    )


@router.post("/leads", response_model=Lead, status_code=201)
def create_lead(payload: LeadCreate, org_id: UUID = Depends(current_org_id)) -> dict:
    return crud.insert_row(TABLE, payload.model_dump(), label=LABEL, org_id=org_id)


@router.get("/leads/{lead_id}", response_model=Lead)
def get_lead(lead_id: UUID, org_id: UUID = Depends(current_org_id)) -> dict:
    return crud.get_row(TABLE, lead_id, label=LABEL, org_id=org_id)


@router.put("/leads/{lead_id}", response_model=Lead)
def update_lead(lead_id: UUID, payload: LeadUpdate, org_id: UUID = Depends(current_org_id)) -> dict:
    return crud.update_row(
        TABLE, lead_id, payload.model_dump(exclude_unset=True), label=LABEL, org_id=org_id
    )


@router.delete("/leads/{lead_id}")
def delete_lead(lead_id: UUID, org_id: UUID = Depends(current_org_id)) -> dict:
    return crud.delete_row(TABLE, lead_id, label=LABEL, org_id=org_id)
