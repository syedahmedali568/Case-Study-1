from datetime import date, timedelta
from uuid import UUID

from fastapi import APIRouter, Depends

from backend.app.core.auth_deps import current_org_id
from backend.app.db.supabase import get_supabase_client
from backend.app.schemas.compliance import ComplianceCreate, ComplianceTask, ComplianceUpdate
from backend.app.services import crud

TABLE = "compliance_tasks"
LABEL = "Compliance task"

router = APIRouter(tags=["compliance"])


@router.get("/compliance", response_model=list[ComplianceTask])
def list_compliance(org_id: UUID = Depends(current_org_id)) -> list[dict]:
    return crud.list_rows(TABLE, order_by="due_date", desc=False, org_id=org_id)


@router.post("/compliance", response_model=ComplianceTask, status_code=201)
def create_compliance(payload: ComplianceCreate, org_id: UUID = Depends(current_org_id)) -> dict:
    return crud.insert_row(TABLE, payload.model_dump(), label=LABEL, org_id=org_id)


@router.get("/compliance/upcoming", response_model=list[ComplianceTask])
def upcoming_compliance(org_id: UUID = Depends(current_org_id)) -> list[dict]:
    today = date.today().isoformat()
    cutoff = (date.today() + timedelta(days=30)).isoformat()
    return (
        get_supabase_client()
        .table(TABLE)
        .select("*")
        .eq("org_id", str(org_id))
        .gte("due_date", today)
        .lte("due_date", cutoff)
        .neq("status", "completed")
        .order("due_date", desc=False)
        .execute()
        .data
        or []
    )


@router.get("/compliance/overdue", response_model=list[ComplianceTask])
def overdue_compliance(org_id: UUID = Depends(current_org_id)) -> list[dict]:
    today = date.today().isoformat()
    return (
        get_supabase_client()
        .table(TABLE)
        .select("*")
        .eq("org_id", str(org_id))
        .lt("due_date", today)
        .neq("status", "completed")
        .neq("status", "waived")
        .order("due_date", desc=False)
        .execute()
        .data
        or []
    )


@router.get("/compliance/{task_id}", response_model=ComplianceTask)
def get_compliance(task_id: UUID, org_id: UUID = Depends(current_org_id)) -> dict:
    return crud.get_row(TABLE, task_id, label=LABEL, org_id=org_id)


@router.put("/compliance/{task_id}", response_model=ComplianceTask)
def update_compliance(
    task_id: UUID, payload: ComplianceUpdate, org_id: UUID = Depends(current_org_id)
) -> dict:
    return crud.update_row(
        TABLE, task_id, payload.model_dump(exclude_unset=True), label=LABEL, org_id=org_id
    )


@router.delete("/compliance/{task_id}")
def delete_compliance(task_id: UUID, org_id: UUID = Depends(current_org_id)) -> dict:
    return crud.delete_row(TABLE, task_id, label=LABEL, org_id=org_id)


@router.get("/properties/{property_id}/compliance", response_model=list[ComplianceTask])
def list_property_compliance(
    property_id: UUID, org_id: UUID = Depends(current_org_id)
) -> list[dict]:
    return crud.list_rows(
        TABLE,
        filters={"property_id": property_id},
        org_id=org_id,
        order_by="due_date",
        desc=False,
    )
