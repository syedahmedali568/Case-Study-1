from datetime import date, datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class ApplicationBase(BaseModel):
    applicant_name: str
    email: str | None = None
    phone: str | None = None
    property_id: UUID | None = None
    unit_id: UUID | None = None
    monthly_income: float | None = None
    employment_status: str | None = None
    desired_move_in_date: date | None = None
    status: str = "submitted"
    ai_review_status: str = "not_reviewed"
    ai_score: float | None = None
    ai_summary: str | None = None


class ApplicationCreate(ApplicationBase):
    pass


class ApplicationUpdate(BaseModel):
    applicant_name: str | None = None
    email: str | None = None
    phone: str | None = None
    property_id: UUID | None = None
    unit_id: UUID | None = None
    monthly_income: float | None = None
    employment_status: str | None = None
    desired_move_in_date: date | None = None
    status: str | None = None
    ai_review_status: str | None = None
    ai_score: float | None = None
    ai_summary: str | None = None


class Application(ApplicationBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    created_at: datetime | None = None
    updated_at: datetime | None = None
