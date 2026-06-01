from datetime import datetime
from typing import Any
from uuid import UUID

from pydantic import BaseModel, ConfigDict


EXTRACTION_TYPES = {
    "property_unit_extraction",
    "tenant_document_extraction",
    "income_review",
    "maintenance_priority",
    "lead_score",
    "report_summary",
    "general_summary",
}


class ExtractionRunRequest(BaseModel):
    extraction_type: str = "general_summary"
    raw_text: str | None = None


class AIExtraction(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    document_id: UUID | None = None
    extraction_type: str
    status: str
    raw_text: str | None = None
    extracted_json: dict[str, Any] | None = None
    missing_fields: list[str] | dict[str, Any] | None = None
    confidence_score: float | None = None
    ai_model: str | None = None
    error_message: str | None = None
    created_at: datetime | None = None
    updated_at: datetime | None = None
