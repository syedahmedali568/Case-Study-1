from uuid import UUID

from fastapi import APIRouter, Depends

from backend.app.core.auth_deps import current_org_id
from backend.app.schemas.ai_chat import ChatRequest, ChatResponse
from backend.app.services.ai_chat_service import run_chat

router = APIRouter(prefix="/ai", tags=["ai-chat"])


@router.post("/chat", response_model=ChatResponse)
async def chat(payload: ChatRequest, org_id: UUID = Depends(current_org_id)) -> ChatResponse:
    return await run_chat(payload.message, org_id=org_id)
