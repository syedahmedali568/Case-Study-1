from uuid import UUID

from fastapi import APIRouter, Depends

from backend.app.core.auth_deps import current_org_id
from backend.app.schemas.dashboard import DashboardSummary
from backend.app.services.dashboard_service import get_dashboard_summary

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/summary", response_model=DashboardSummary)
def dashboard_summary(org_id: UUID = Depends(current_org_id)) -> DashboardSummary:
    return get_dashboard_summary(org_id=org_id)
