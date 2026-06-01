"""AI ops services: maintenance priority, lead scoring, report summary."""
from __future__ import annotations

from typing import Any
from uuid import UUID

import httpx
from fastapi import HTTPException
from pydantic import ValidationError

from backend.app.core.config import settings
from backend.app.db.supabase import get_supabase_client
from backend.app.schemas.ai_ops import (
    LeadScoreResult,
    MaintenancePriorityResult,
    ReportSummaryResult,
)
from backend.app.services.ai_json import parse_json_object
from backend.app.services.groq_service import GroqChatMessage, get_groq_client
import json


VALID_PRIORITIES = {"low", "medium", "high", "urgent"}


MAINTENANCE_SYSTEM = (
    "You classify the urgency of maintenance work orders. "
    "Return ONLY a JSON object with these keys:\n"
    "{\n"
    '  "priority": "low"|"medium"|"high"|"urgent",\n'
    '  "reason": string,\n'
    '  "safety_risk": boolean,\n'
    '  "tenant_impact": "low"|"medium"|"high",\n'
    '  "recommended_action": string,\n'
    '  "confidence_score": number 0-1\n'
    "}\n"
    "Mark urgent when there is a safety risk, water/heat loss, electrical hazard, or major property damage."
)

LEAD_SYSTEM = (
    "You score real estate leads for likely conversion and recommend routing. "
    "Return ONLY a JSON object with these keys:\n"
    "{\n"
    '  "lead_score": integer 0-100,\n'
    '  "quality": "low"|"medium"|"high",\n'
    '  "recommended_status": "new"|"contacted"|"qualified"|"showing_scheduled"|"application_started"|"converted"|"lost",\n'
    '  "recommended_action": string,\n'
    '  "routing_reason": string,\n'
    '  "urgency": "low"|"medium"|"high",\n'
    '  "confidence_score": number 0-1\n'
    "}"
)

REPORT_SYSTEM = (
    "You are an investor relations writer. Convert real estate metrics into an executive summary. "
    "Return ONLY a JSON object with these keys:\n"
    "{\n"
    '  "executive_summary": string,\n'
    '  "key_metrics_summary": string,\n'
    '  "risks": string[],\n'
    '  "opportunities": string[],\n'
    '  "recommended_actions": string[],\n'
    '  "investor_friendly_summary": string,\n'
    '  "confidence_score": number 0-1\n'
    "}\n"
    "Do not invent numbers. Quote metrics only when they are present in the payload."
)


async def classify_maintenance_priority(request_id: UUID, *, org_id: Any) -> dict[str, Any]:
    supabase, groq = _backends()
    record = _fetch_single(supabase, "maintenance_requests", request_id, "Maintenance request", org_id=org_id)

    parsed, error = await _call(groq, MAINTENANCE_SYSTEM, {"maintenance_request": record})
    if error or parsed is None:
        _save_extraction(supabase, None, "maintenance_priority", "failed", parsed, error, org_id=org_id)
        raise HTTPException(status_code=502, detail=f"AI classification failed: {error}")

    try:
        result = MaintenancePriorityResult.model_validate(parsed)
    except ValidationError as exc:
        _save_extraction(supabase, None, "maintenance_priority", "failed", parsed, str(exc), org_id=org_id)
        raise HTTPException(status_code=502, detail=f"AI classification returned invalid JSON: {exc}") from exc
    if result.priority not in VALID_PRIORITIES:
        raise HTTPException(status_code=502, detail=f"AI returned invalid priority: {result.priority}")

    supabase.table("maintenance_requests").update(
        {"priority": result.priority, "ai_priority_reason": result.reason}
    ).eq("id", str(request_id)).eq("org_id", str(org_id)).execute()

    _save_extraction(
        supabase,
        None,
        "maintenance_priority",
        "completed",
        result.model_dump() | {"maintenance_request_id": str(request_id)},
        None,
        confidence=result.confidence_score,
        org_id=org_id,
    )
    return result.model_dump()


async def score_lead(lead_id: UUID, *, org_id: Any) -> dict[str, Any]:
    supabase, groq = _backends()
    record = _fetch_single(supabase, "leads", lead_id, "Lead", org_id=org_id)

    parsed, error = await _call(groq, LEAD_SYSTEM, {"lead": record})
    if error or parsed is None:
        _save_extraction(supabase, None, "lead_score", "failed", parsed, error, org_id=org_id)
        raise HTTPException(status_code=502, detail=f"AI scoring failed: {error}")

    try:
        result = LeadScoreResult.model_validate(parsed)
    except ValidationError as exc:
        _save_extraction(supabase, None, "lead_score", "failed", parsed, str(exc), org_id=org_id)
        raise HTTPException(status_code=502, detail=f"AI scoring returned invalid JSON: {exc}") from exc
    supabase.table("leads").update({"lead_score": result.lead_score}).eq("id", str(lead_id)).eq("org_id", str(org_id)).execute()

    _save_extraction(
        supabase,
        None,
        "lead_score",
        "completed",
        result.model_dump() | {"lead_id": str(lead_id)},
        None,
        confidence=result.confidence_score,
        org_id=org_id,
    )
    return result.model_dump()


async def generate_report_summary(report_id: UUID, *, org_id: Any) -> dict[str, Any]:
    supabase, groq = _backends()
    record = _fetch_single(supabase, "reports", report_id, "Report", org_id=org_id)

    parsed, error = await _call(
        groq,
        REPORT_SYSTEM,
        {"report": record, "metrics": record.get("metrics") or {}},
    )
    if error or parsed is None:
        _save_extraction(supabase, None, "report_summary", "failed", parsed, error, org_id=org_id)
        raise HTTPException(status_code=502, detail=f"AI report summary failed: {error}")

    try:
        result = ReportSummaryResult.model_validate(parsed)
    except ValidationError as exc:
        _save_extraction(supabase, None, "report_summary", "failed", parsed, str(exc), org_id=org_id)
        raise HTTPException(status_code=502, detail=f"AI report summary returned invalid JSON: {exc}") from exc
    supabase.table("reports").update(
        {"ai_summary": result.investor_friendly_summary, "status": "generated"}
    ).eq("id", str(report_id)).eq("org_id", str(org_id)).execute()

    _save_extraction(
        supabase,
        None,
        "report_summary",
        "completed",
        result.model_dump() | {"report_id": str(report_id)},
        None,
        confidence=result.confidence_score,
        org_id=org_id,
    )
    return result.model_dump()


def _backends() -> tuple[Any, Any]:
    try:
        return get_supabase_client(), get_groq_client()
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc


def _fetch_single(supabase: Any, table: str, row_id: UUID, label: str, *, org_id: Any) -> dict[str, Any]:
    response = (
        supabase.table(table)
        .select("*")
        .eq("id", str(row_id))
        .eq("org_id", str(org_id))
        .single()
        .execute()
    )
    if not response.data:
        raise HTTPException(status_code=404, detail=f"{label} not found")
    return dict(response.data)


async def _call(groq: Any, system: str, payload: dict[str, Any]) -> tuple[dict[str, Any] | None, str | None]:
    try:
        content = await groq.chat_completion(
            [
                GroqChatMessage(role="system", content=system),
                GroqChatMessage(role="user", content=json.dumps(payload, default=str)),
            ],
            json_mode=True,
        )
        return parse_json_object(content), None
    except (httpx.HTTPError, ValueError, KeyError) as exc:
        return None, str(exc)


def _save_extraction(
    supabase: Any,
    document_id: UUID | None,
    extraction_type: str,
    status: str,
    extracted_json: dict[str, Any] | None,
    error_message: str | None,
    *,
    confidence: float | None = None,
    org_id: Any,
) -> None:
    row = {
        "org_id": str(org_id),
        "document_id": str(document_id) if document_id else None,
        "extraction_type": extraction_type,
        "status": status,
        "extracted_json": extracted_json,
        "confidence_score": confidence,
        "ai_model": settings.groq_model,
        "error_message": error_message,
    }
    supabase.table("ai_extractions").insert({k: v for k, v in row.items() if v is not None}).execute()
