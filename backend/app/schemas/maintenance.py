from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class MaintenanceBase(BaseModel):
    property_id: UUID | None = None
    unit_id: UUID | None = None
    title: str
    description: str | None = None
    category: str | None = None
    priority: str = "medium"
    status: str = "open"
    assigned_vendor: str | None = None
    estimated_cost: float | None = None
    actual_cost: float | None = None
    requested_by: str | None = None
    ai_priority_reason: str | None = None


class MaintenanceCreate(MaintenanceBase):
    pass


class MaintenanceUpdate(BaseModel):
    property_id: UUID | None = None
    unit_id: UUID | None = None
    title: str | None = None
    description: str | None = None
    category: str | None = None
    priority: str | None = None
    status: str | None = None
    assigned_vendor: str | None = None
    estimated_cost: float | None = None
    actual_cost: float | None = None
    requested_by: str | None = None
    completed_date: datetime | None = None
    ai_priority_reason: str | None = None


class MaintenanceRequest(MaintenanceBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    requested_date: datetime | None = None
    completed_date: datetime | None = None
    created_at: datetime | None = None
    updated_at: datetime | None = None
