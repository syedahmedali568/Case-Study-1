from uuid import UUID

from fastapi import APIRouter, Depends

from backend.app.core.auth_deps import current_org_id
from backend.app.schemas.ai_extractions import AIExtraction, ExtractionRunRequest
from backend.app.services import ai_extraction_service

router = APIRouter(tags=["ai-extractions"])


@router.post("/ai/extractions/{document_id}/run", response_model=AIExtraction, status_code=201)
async def run_extraction(
    document_id: UUID,
    payload: ExtractionRunRequest,
    org_id: UUID = Depends(current_org_id),
) -> dict:
    return await ai_extraction_service.run_extraction(
        document_id,
        extraction_type=payload.extraction_type,
        raw_text=payload.raw_text,
        org_id=org_id,
    )


@router.get("/ai/extractions/{extraction_id}", response_model=AIExtraction)
def get_extraction(extraction_id: UUID, org_id: UUID = Depends(current_org_id)) -> dict:
    return ai_extraction_service.get_extraction(extraction_id, org_id=org_id)


@router.get("/documents/{document_id}/extractions", response_model=list[AIExtraction])
def list_document_extractions(
    document_id: UUID, org_id: UUID = Depends(current_org_id)
) -> list[dict]:
    return ai_extraction_service.list_document_extractions(document_id, org_id=org_id)
