from datetime import date, datetime
from typing import Any
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class ReportBase(BaseModel):
    report_type: str
    title: str
    period_start: date | None = None
    period_end: date | None = None
    property_id: UUID | None = None
    summary: str | None = None
    metrics: dict[str, Any] | None = None
    ai_summary: str | None = None
    status: str = "draft"


class ReportCreate(ReportBase):
    pass


class ReportUpdate(BaseModel):
    report_type: str | None = None
    title: str | None = None
    period_start: date | None = None
    period_end: date | None = None
    property_id: UUID | None = None
    summary: str | None = None
    metrics: dict[str, Any] | None = None
    ai_summary: str | None = None
    status: str | None = None


class Report(ReportBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    created_at: datetime | None = None
    updated_at: datetime | None = None
