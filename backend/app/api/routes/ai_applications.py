from uuid import UUID

from fastapi import APIRouter, Depends

from backend.app.core.auth_deps import current_org_id
from backend.app.schemas.ai_application_review import ApplicationReviewResponse
from backend.app.services.ai_application_review_service import get_application_review, run_application_review

router = APIRouter(prefix="/ai/applications", tags=["ai-applications"])


@router.post("/{application_id}/review", response_model=ApplicationReviewResponse)
async def review_application(
    application_id: str, org_id: UUID = Depends(current_org_id)
) -> ApplicationReviewResponse:
    return await run_application_review(application_id, org_id=org_id)


@router.get("/{application_id}/review", response_model=ApplicationReviewResponse)
def read_application_review(
    application_id: str, org_id: UUID = Depends(current_org_id)
) -> ApplicationReviewResponse:
    return get_application_review(application_id, org_id=org_id)
