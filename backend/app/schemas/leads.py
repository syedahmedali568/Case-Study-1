from datetime import date, datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class LeadBase(BaseModel):
    property_id: UUID | None = None
    unit_id: UUID | None = None
    lead_name: str
    email: str | None = None
    phone: str | None = None
    lead_type: str | None = None
    source: str | None = None
    budget: float | None = None
    desired_move_in_date: date | None = None
    status: str = "new"
    assigned_agent: str | None = None
    follow_up_date: date | None = None
    lead_score: float | None = None
    notes: str | None = None
    commission_amount: float | None = None


class LeadCreate(LeadBase):
    pass


class LeadUpdate(BaseModel):
    property_id: UUID | None = None
    unit_id: UUID | None = None
    lead_name: str | None = None
    email: str | None = None
    phone: str | None = None
    lead_type: str | None = None
    source: str | None = None
    budget: float | None = None
    desired_move_in_date: date | None = None
    status: str | None = None
    assigned_agent: str | None = None
    follow_up_date: date | None = None
    lead_score: float | None = None
    notes: str | None = None
    commission_amount: float | None = None


class Lead(LeadBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    created_at: datetime | None = None
    updated_at: datetime | None = None
