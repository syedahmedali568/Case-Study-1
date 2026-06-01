from typing import Any

import httpx
from fastapi import HTTPException
from pydantic import ValidationError

from backend.app.db.supabase import get_supabase_client
from backend.app.schemas.ai_chat import ChatResponse
from backend.app.services.ai_json import parse_json_object
from backend.app.services.groq_service import GroqChatMessage, get_groq_client
import json


DEMO_CONTEXT: dict[str, Any] = {
    "properties": [
        {"name": "Marlowe Row", "city": "Cambridge, MA", "occupancy_rate": 0.92},
        {"name": "Westmoreland Place", "city": "Boston, MA", "occupancy_rate": 0.88},
    ],
    "vacant_units": 1,
    "occupied_units": 1,
    "maintenance_units": 1,
    "urgent_maintenance": [
        {"title": "Water heater not heating", "property": "Westmoreland #208", "due_in": "4h"},
    ],
    "overdue_compliance": [],
    "pending_applications": 1,
}


async def run_chat(message: str, *, org_id: Any) -> ChatResponse:
    context, sources = _gather_context(org_id=org_id)
    deterministic = _deterministic_answer(message, context, sources)
    if deterministic:
        return deterministic

    try:
        groq = get_groq_client()
    except RuntimeError:
        return _heuristic_answer(message, context, sources)

    system_prompt = (
        "You are EstateOps Assistant, an internal property-operations copilot. "
        "Answer using ONLY the JSON context provided below. If a fact is not in the "
        "context, say data is unavailable; never invent numbers. "
        "Return ONLY a JSON object with EXACTLY these keys:\n"
        "{\n"
        '  "answer": string,\n'
        '  "suggested_actions": string[] (0-4 short next steps),\n'
        '  "data_sources": string[] (which context buckets you used, e.g. "vacant_units"),\n'
        '  "confidence_score": number 0-1\n'
        "}"
    )

    user_payload = {"question": message, "context": context}

    try:
        content = await groq.chat_completion(
            [
                GroqChatMessage(role="system", content=system_prompt),
                GroqChatMessage(role="user", content=json.dumps(user_payload, default=str)),
            ],
            json_mode=True,
        )
        return ChatResponse.model_validate(parse_json_object(content))
    except (httpx.HTTPError, ValueError, KeyError, ValidationError) as exc:
        raise HTTPException(status_code=502, detail=f"AI chat failed: {exc}") from exc


def _gather_context(*, org_id: Any) -> tuple[dict[str, Any], list[str]]:
    try:
        supabase = get_supabase_client()
    except RuntimeError:
        return DEMO_CONTEXT, ["demo_context"]

    org = str(org_id)
    context: dict[str, Any] = {}
    sources: list[str] = []

    try:
        props = (
            supabase.table("properties").select("id,name,city,state").eq("org_id", org).limit(20).execute().data
            or []
        )
        context["properties"] = props
        sources.append("properties")

        units = supabase.table("units").select("status,rent_amount").eq("org_id", org).execute().data or []
        context["unit_counts"] = {
            "total": len(units),
            "vacant": sum(1 for u in units if u.get("status") == "vacant"),
            "occupied": sum(1 for u in units if u.get("status") == "occupied"),
            "maintenance": sum(1 for u in units if u.get("status") == "maintenance"),
        }
        sources.append("units")

        apps = (
            supabase.table("tenant_applications")
            .select("status,ai_review_status")
            .eq("org_id", org)
            .execute()
            .data
            or []
        )
        context["applications"] = {
            "total": len(apps),
            "by_status": _count_by(apps, "status"),
        }
        sources.append("tenant_applications")
    except Exception as exc:
        context["partial_error"] = str(exc)

    for table, key in (
        ("maintenance_requests", "maintenance"),
        ("compliance_tasks", "compliance"),
        ("leads", "leads"),
    ):
        try:
            rows = supabase.table(table).select("*").eq("org_id", org).limit(50).execute().data or []
            context[key] = {"total": len(rows), "items": rows[:5]}
            sources.append(table)
        except Exception:
            continue

    return context, sources


def _count_by(rows: list[dict[str, Any]], key: str) -> dict[str, int]:
    counts: dict[str, int] = {}
    for row in rows:
        value = str(row.get(key) or "unknown")
        counts[value] = counts.get(value, 0) + 1
    return counts


def _heuristic_answer(message: str, context: dict[str, Any], sources: list[str]) -> ChatResponse:
    deterministic = _deterministic_answer(message, context, sources)
    if deterministic:
        return deterministic

    lower = message.lower()
    if "urgent" in lower or "maintenance" in lower:
        m = context.get("maintenance") or {}
        return ChatResponse(
            answer=f"{m.get('total', 0)} maintenance request(s) on record." if m else "Maintenance data is unavailable.",
            suggested_actions=["Review high-priority work orders."],
            data_sources=sources,
            confidence_score=0.5,
        )
    return ChatResponse(
        answer="AI service is not configured. Set GROQ_API_KEY to enable richer answers.",
        suggested_actions=[],
        data_sources=sources,
        confidence_score=0.0,
    )


def _deterministic_answer(message: str, context: dict[str, Any], sources: list[str]) -> ChatResponse | None:
    lower = message.lower()
    counts = context.get("unit_counts") or {}
    if "vacant" in lower and counts:
        n = counts.get("vacant", 0)
        return ChatResponse(
            answer=(
                f"There are {n} vacant unit(s) in the portfolio."
                if counts.get("total", 0)
                else "There are no units loaded in this workspace yet, so there are 0 vacant units on record."
            ),
            suggested_actions=["Open Properties or Units to add inventory." if not counts.get("total", 0) else "Open the Units page to review vacancies."],
            data_sources=sources,
            confidence_score=1.0,
        )
    if ("application" in lower and ("missing" in lower or "document" in lower)) and context.get("applications"):
        apps = context["applications"]
        return ChatResponse(
            answer=f"There are {apps.get('total', 0)} application(s) on record. Open Tenant Applications to review document status by applicant.",
            suggested_actions=["Open Tenant Applications.", "Filter for missing documents."],
            data_sources=sources,
            confidence_score=0.8,
        )
    return None
