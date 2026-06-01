from datetime import date, datetime
from typing import Any
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class ComplianceBase(BaseModel):
    property_id: UUID | None = None
    title: str
    description: str | None = None
    compliance_type: str | None = None
    due_date: date | None = None
    status: str = "pending"
    risk_level: str = "medium"
    required_documents: list[Any] | None = None
    assigned_to: str | None = None
    notes: str | None = None


class ComplianceCreate(ComplianceBase):
    pass


class ComplianceUpdate(BaseModel):
    property_id: UUID | None = None
    title: str | None = None
    description: str | None = None
    compliance_type: str | None = None
    due_date: date | None = None
    status: str | None = None
    risk_level: str | None = None
    required_documents: list[Any] | None = None
    completed_at: datetime | None = None
    assigned_to: str | None = None
    notes: str | None = None


class ComplianceTask(ComplianceBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    completed_at: datetime | None = None
    created_at: datetime | None = None
    updated_at: datetime | None = None
