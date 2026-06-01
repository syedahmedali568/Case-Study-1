from typing import Any
from uuid import UUID

from fastapi import APIRouter, Depends
from pydantic import BaseModel

from backend.app.core.auth_deps import current_org_id
from backend.app.schemas.reports import Report, ReportCreate, ReportUpdate
from backend.app.services import crud
from backend.app.services.reports_service import generate_metrics

TABLE = "reports"
LABEL = "Report"

router = APIRouter(tags=["reports"])


class GenerateMetricsRequest(BaseModel):
    property_id: UUID | None = None


class MetricsResponse(BaseModel):
    metrics: dict[str, Any]


@router.get("/reports", response_model=list[Report])
def list_reports(org_id: UUID = Depends(current_org_id)) -> list[dict]:
    return crud.list_rows(TABLE, org_id=org_id)


@router.post("/reports", response_model=Report, status_code=201)
def create_report(payload: ReportCreate, org_id: UUID = Depends(current_org_id)) -> dict:
    return crud.insert_row(TABLE, payload.model_dump(), label=LABEL, org_id=org_id)


@router.post("/reports/generate-metrics", response_model=MetricsResponse)
def generate_metrics_route(
    payload: GenerateMetricsRequest | None = None,
    org_id: UUID = Depends(current_org_id),
) -> MetricsResponse:
    metrics = generate_metrics(payload.property_id if payload else None, org_id=org_id)
    return MetricsResponse(metrics=metrics)


@router.get("/reports/{report_id}", response_model=Report)
def get_report(report_id: UUID, org_id: UUID = Depends(current_org_id)) -> dict:
    return crud.get_row(TABLE, report_id, label=LABEL, org_id=org_id)


@router.put("/reports/{report_id}", response_model=Report)
def update_report(
    report_id: UUID, payload: ReportUpdate, org_id: UUID = Depends(current_org_id)
) -> dict:
    return crud.update_row(
        TABLE, report_id, payload.model_dump(exclude_unset=True), label=LABEL, org_id=org_id
    )


@router.delete("/reports/{report_id}")
def delete_report(report_id: UUID, org_id: UUID = Depends(current_org_id)) -> dict:
    return crud.delete_row(TABLE, report_id, label=LABEL, org_id=org_id)
