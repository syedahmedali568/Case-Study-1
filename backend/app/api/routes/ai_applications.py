from fastapi import APIRouter

from backend.app.schemas.ai_application_review import ApplicationReviewResponse
from backend.app.services.ai_application_review_service import get_application_review, run_application_review

router = APIRouter(prefix="/ai/applications", tags=["ai-applications"])


@router.post("/{application_id}/review", response_model=ApplicationReviewResponse)
async def review_application(application_id: str) -> ApplicationReviewResponse:
    return await run_application_review(application_id)


@router.get("/{application_id}/review", response_model=ApplicationReviewResponse)
def read_application_review(application_id: str) -> ApplicationReviewResponse:
    return get_application_review(application_id)
