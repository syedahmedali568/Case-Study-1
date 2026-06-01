"""AI document extraction service. Routes Groq calls through type-specific prompts."""
from __future__ import annotations

from typing import Any
from uuid import UUID

import httpx
from fastapi import HTTPException

from backend.app.core.config import settings
from backend.app.db.supabase import get_supabase_client
from backend.app.schemas.ai_extractions import EXTRACTION_TYPES
from backend.app.services.ai_json import parse_json_object
from backend.app.services.groq_service import GroqChatMessage, get_groq_client
import json


PROMPTS: dict[str, str] = {
    "property_unit_extraction": (
        "You extract property and unit data from rent rolls or property documents. "
        "Return ONLY a JSON object with this shape:\n"
        "{\n"
        '  "property_name": string,\n'
        '  "property_address": string,\n'
        '  "units": [{"unit_number": string, "floor": number|null, "rent_amount": number|null, '
        '"tenant_name": string, "lease_start_date": string|null, "lease_end_date": string|null, '
        '"status": "vacant"|"occupied"|"maintenance"}],\n'
        '  "missing_fields": string[],\n'
        '  "confidence_score": number 0-1\n'
        "}"
    ),
    "tenant_document_extraction": (
        "You extract tenant application data from supporting documents (pay stubs, IDs, bank statements). "
        "Return ONLY a JSON object with this shape:\n"
        "{\n"
        '  "applicant_name": string,\n'
        '  "monthly_income": number|null,\n'
        '  "employment_status": string,\n'
        '  "employer_name": string,\n'
        '  "document_type": string,\n'
        '  "missing_fields": string[],\n'
        '  "confidence_score": number 0-1\n'
        "}"
    ),
    "income_review": (
        "You review tenant income evidence. "
        "Return ONLY a JSON object with this shape:\n"
        "{\n"
        '  "monthly_income": number|null,\n'
        '  "income_confidence": "low"|"medium"|"high",\n'
        '  "notes": string,\n'
        '  "missing_fields": string[],\n'
        '  "confidence_score": number 0-1\n'
        "}"
    ),
    "general_summary": (
        "You summarize a real estate document. "
        "Return ONLY a JSON object with this shape:\n"
        "{\n"
        '  "summary": string,\n'
        '  "key_points": string[],\n'
        '  "missing_fields": string[],\n'
        '  "confidence_score": number 0-1\n'
        "}"
    ),
}


def list_document_extractions(document_id: UUID, *, org_id: Any) -> list[dict]:
    return (
        get_supabase_client()
        .table("ai_extractions")
        .select("*")
        .eq("document_id", str(document_id))
        .eq("org_id", str(org_id))
        .order("created_at", desc=True)
        .execute()
        .data
        or []
    )


def get_extraction(extraction_id: UUID, *, org_id: Any) -> dict:
    response = (
        get_supabase_client()
        .table("ai_extractions")
        .select("*")
        .eq("id", str(extraction_id))
        .eq("org_id", str(org_id))
        .single()
        .execute()
    )
    if not response.data:
        raise HTTPException(status_code=404, detail="Extraction not found")
    return dict(response.data)


async def run_extraction(
    document_id: UUID,
    *,
    extraction_type: str,
    raw_text: str | None,
    org_id: Any,
) -> dict:
    if extraction_type not in PROMPTS:
        raise HTTPException(
            status_code=422,
            detail=f"extraction_type must be one of {sorted(PROMPTS)} (got {extraction_type!r})",
        )
    if extraction_type not in EXTRACTION_TYPES:
        raise HTTPException(status_code=422, detail="Unsupported extraction_type")

    try:
        supabase = get_supabase_client()
        groq = get_groq_client()
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc

    document = _fetch_document(supabase, document_id, org_id=org_id)
    text = (raw_text or "").strip()
    if not text:
        text = _load_text_from_storage(supabase, document)
    if not text.strip():
        raise HTTPException(
            status_code=422,
            detail="No extractable text found. Provide raw_text for PDFs/images or upload a text/CSV/JSON document.",
        )

    payload = {"document": document, "raw_text": text[:25_000]}

    try:
        content = await groq.chat_completion(
            [
                GroqChatMessage(role="system", content=PROMPTS[extraction_type]),
                GroqChatMessage(role="user", content=json.dumps(payload, default=str)),
            ],
            json_mode=True,
        )
        parsed = parse_json_object(content)
    except (httpx.HTTPError, ValueError, KeyError) as exc:
        return _insert_extraction(
            supabase,
            document_id=document_id,
            extraction_type=extraction_type,
            status="failed",
            raw_text=text or None,
            extracted_json=None,
            missing_fields=None,
            confidence_score=None,
            error_message=str(exc),
            org_id=org_id,
        )

    confidence = parsed.get("confidence_score")
    missing = parsed.get("missing_fields")
    return _insert_extraction(
        supabase,
        document_id=document_id,
        extraction_type=extraction_type,
        status="completed",
        raw_text=text or None,
        extracted_json=parsed,
        missing_fields=missing if isinstance(missing, (list, dict)) else None,
        confidence_score=float(confidence) if isinstance(confidence, (int, float)) else None,
        error_message=None,
        org_id=org_id,
    )


def _fetch_document(supabase: Any, document_id: UUID, *, org_id: Any) -> dict[str, Any]:
    response = (
        supabase.table("documents")
        .select("*")
        .eq("id", str(document_id))
        .eq("org_id", str(org_id))
        .single()
        .execute()
    )
    if not response.data:
        raise HTTPException(status_code=404, detail="Document not found")
    return dict(response.data)


def _load_text_from_storage(supabase: Any, document: dict[str, Any]) -> str:
    mime = (document.get("mime_type") or "").lower()
    file_path = document.get("file_path")
    if not file_path:
        return ""
    if not (mime.startswith("text/") or "csv" in mime or "json" in mime):
        return ""
    try:
        blob = supabase.storage.from_(settings.supabase_storage_bucket).download(file_path)
    except Exception:  # noqa: BLE001
        return ""
    if isinstance(blob, bytes):
        try:
            return blob.decode("utf-8", errors="replace")
        except Exception:  # noqa: BLE001
            return ""
    return str(blob or "")


def _insert_extraction(
    supabase: Any,
    *,
    document_id: UUID,
    extraction_type: str,
    status: str,
    raw_text: str | None,
    extracted_json: dict[str, Any] | None,
    missing_fields: list[Any] | dict[str, Any] | None,
    confidence_score: float | None,
    error_message: str | None,
    org_id: Any,
) -> dict:
    row = {
        "org_id": str(org_id),
        "document_id": str(document_id),
        "extraction_type": extraction_type,
        "status": status,
        "raw_text": raw_text,
        "extracted_json": extracted_json,
        "missing_fields": missing_fields,
        "confidence_score": confidence_score,
        "ai_model": settings.groq_model,
        "error_message": error_message,
    }
    response = supabase.table("ai_extractions").insert({k: v for k, v in row.items() if v is not None}).execute()
    if not response.data:
        raise HTTPException(status_code=400, detail="Could not record extraction")
    return dict(response.data[0])
