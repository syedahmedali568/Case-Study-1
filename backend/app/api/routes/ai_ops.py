from uuid import UUID

from fastapi import APIRouter, Depends

from backend.app.core.auth_deps import current_org_id
from backend.app.schemas.ai_ops import (
    LeadScoreResult,
    MaintenancePriorityResult,
    ReportSummaryResult,
)
from backend.app.services import ai_ops_service

router = APIRouter(tags=["ai-ops"])


@router.post("/ai/maintenance/{request_id}/classify-priority", response_model=MaintenancePriorityResult)
async def classify_maintenance_priority(
    request_id: UUID, org_id: UUID = Depends(current_org_id)
) -> dict:
    return await ai_ops_service.classify_maintenance_priority(request_id, org_id=org_id)


@router.post("/ai/leads/{lead_id}/score", response_model=LeadScoreResult)
async def score_lead(lead_id: UUID, org_id: UUID = Depends(current_org_id)) -> dict:
    return await ai_ops_service.score_lead(lead_id, org_id=org_id)


@router.post("/ai/reports/{report_id}/generate-summary", response_model=ReportSummaryResult)
async def generate_report_summary(
    report_id: UUID, org_id: UUID = Depends(current_org_id)
) -> dict:
    return await ai_ops_service.generate_report_summary(report_id, org_id=org_id)
