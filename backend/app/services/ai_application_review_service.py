from typing import Any

import httpx
from fastapi import HTTPException
from pydantic import ValidationError

from backend.app.core.config import settings
from backend.app.db.supabase import get_supabase_client
from backend.app.schemas.ai_application_review import AIApplicationReview, ApplicationReviewResponse
from backend.app.services.ai_json import parse_json_object
from backend.app.services.groq_service import GroqChatMessage, get_groq_client
import json


DEMO_APPLICATION_ID = "demo-application-1"


DEMO_APPLICATION: dict[str, Any] = {
    "id": DEMO_APPLICATION_ID,
    "applicant_name": "Maya Patel",
    "email": "maya.patel@gmail.com",
    "phone": "(617) 555-0142",
    "monthly_income": 9200,
    "employment_status": "Full-time",
    "desired_move_in_date": "2026-06-15",
    "status": "reviewing",
    "ai_review_status": "reviewed",
    "ai_score": 88,
    "ai_summary": "Applicant appears likely qualified based on stated income and available documents. One recent pay stub is still missing.",
}


DEMO_DOCUMENTS: list[dict[str, Any]] = [
    {"id": "doc-1", "document_type": "income_proof", "file_name": "maya-paystub-july.pdf"},
    {"id": "doc-2", "document_type": "bank_statement", "file_name": "maya-bank-statement.pdf"},
    {"id": "doc-3", "document_type": "id_document", "file_name": "maya-id.png"},
]


DEMO_EXTRACTIONS: list[dict[str, Any]] = [
    {
        "document_id": "doc-1",
        "extraction_type": "tenant_document_extraction",
        "extracted_json": {
            "applicant_name": "Maya Patel",
            "monthly_income": 9200,
            "employment_status": "Full-time",
            "employer_name": "Beacon Analytics",
            "missing_fields": ["Most recent pay stub"],
            "confidence_score": 0.82,
        },
    }
]


def get_application_review(application_id: str, *, org_id: Any) -> ApplicationReviewResponse:
    if _use_demo(application_id):
        return ApplicationReviewResponse(review=_demo_review(application_id), ai_review_status="reviewed")

    try:
        supabase = get_supabase_client()
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc

    application = _fetch_application(supabase, application_id, org_id=org_id)
    review = _fetch_latest_review(supabase, application_id, org_id=org_id)

    if review:
        return ApplicationReviewResponse(
            review=AIApplicationReview.model_validate(review),
            ai_review_status=str(application.get("ai_review_status") or "reviewed"),
        )

    return ApplicationReviewResponse(review=None, ai_review_status=str(application.get("ai_review_status") or "not_reviewed"))


async def run_application_review(application_id: str, *, org_id: Any) -> ApplicationReviewResponse:
    if _use_demo(application_id):
        return ApplicationReviewResponse(review=_demo_review(application_id), ai_review_status="reviewed")

    try:
        supabase = get_supabase_client()
        groq = get_groq_client()
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc

    application = _fetch_application(supabase, application_id, org_id=org_id)
    documents = _fetch_documents(supabase, application_id, org_id=org_id)
    extractions = _fetch_extractions(supabase, [doc["id"] for doc in documents], org_id=org_id)

    prompt_payload = {
        "application": application,
        "documents": documents,
        "document_extractions": extractions,
        "rules": [
            "Do not approve or reject. Recommend only.",
            "Use only provided data. If data is missing, list it in missing_documents.",
            "Return JSON only in the exact requested shape.",
        ],
    }

    try:
        system_prompt = (
            "You are EstateOps AI, a tenant application review assistant. "
            "Return ONLY a single JSON object with EXACTLY these keys and types:\n"
            "{\n"
            '  "application_id": string,\n'
            '  "summary": string,\n'
            '  "income_review": { "monthly_income": number | null, "income_confidence": "low"|"medium"|"high", "notes": string },\n'
            '  "missing_documents": string[],\n'
            '  "risk_flags": string[],\n'
            '  "recommended_decision": "needs_review" | "likely_qualified" | "missing_information" | "high_risk",\n'
            '  "ai_score": integer 0-100,\n'
            '  "confidence_score": number 0-1\n'
            "}\n"
            "recommended_decision MUST be one of those four exact lowercase snake_case literals. "
            "income_review MUST be an object, not a string. Do not approve or reject; recommend only."
        )
        content = await groq.chat_completion(
            [
                GroqChatMessage(role="system", content=system_prompt),
                GroqChatMessage(role="user", content=json.dumps(prompt_payload, default=str)),
            ],
            json_mode=True,
        )
        review = AIApplicationReview.model_validate(parse_json_object(content) | {"application_id": application_id})
    except (httpx.HTTPError, ValueError, KeyError, ValidationError) as exc:
        _save_failed_review(supabase, application_id, str(exc), org_id=org_id)
        raise HTTPException(status_code=502, detail=f"AI review failed: {exc}") from exc

    _save_successful_review(supabase, application_id, review, org_id=org_id)
    return ApplicationReviewResponse(review=review, ai_review_status="reviewed")


def _use_demo(application_id: str) -> bool:
    return application_id == DEMO_APPLICATION_ID


def _demo_review(application_id: str) -> AIApplicationReview:
    return AIApplicationReview(
        application_id=application_id,
        summary="Maya Patel appears likely qualified. Income is roughly 3.2x monthly rent and core identity/bank documents are present, but one recent pay stub should be collected before a human decision.",
        income_review={
            "monthly_income": 9200,
            "income_confidence": "high",
            "notes": "Income evidence is consistent across the available pay stub and bank statement.",
        },
        missing_documents=["Most recent pay stub"],
        risk_flags=["Verify employer reference before final decision"],
        recommended_decision="likely_qualified",
        ai_score=88,
        confidence_score=0.86,
    )


def _fetch_application(supabase: Any, application_id: str, *, org_id: Any) -> dict[str, Any]:
    response = (
        supabase.table("tenant_applications")
        .select("*")
        .eq("id", application_id)
        .eq("org_id", str(org_id))
        .single()
        .execute()
    )
    if not response.data:
        raise HTTPException(status_code=404, detail="Application not found")
    return dict(response.data)


def _fetch_documents(supabase: Any, application_id: str, *, org_id: Any) -> list[dict[str, Any]]:
    response = (
        supabase.table("documents")
        .select("*")
        .eq("application_id", application_id)
        .eq("org_id", str(org_id))
        .execute()
    )
    return list(response.data or [])


def _fetch_extractions(supabase: Any, document_ids: list[str], *, org_id: Any) -> list[dict[str, Any]]:
    if not document_ids:
        return []
    response = (
        supabase.table("ai_extractions")
        .select("*")
        .in_("document_id", document_ids)
        .eq("org_id", str(org_id))
        .execute()
    )
    return list(response.data or [])


def _fetch_latest_review(supabase: Any, application_id: str, *, org_id: Any) -> dict[str, Any] | None:
    response = (
        supabase.table("ai_extractions")
        .select("extracted_json")
        .eq("org_id", str(org_id))
        .eq("extraction_type", "income_review")
        .eq("status", "completed")
        .eq("extracted_json->>application_id", application_id)
        .order("created_at", desc=True)
        .limit(1)
        .execute()
    )
    if not response.data:
        return None
    return response.data[0].get("extracted_json")


def _save_successful_review(supabase: Any, application_id: str, review: AIApplicationReview, *, org_id: Any) -> None:
    review_json = review.model_dump()
    org_str = str(org_id)
    supabase.table("tenant_applications").update(
        {
            "ai_review_status": "reviewed",
            "ai_score": review.ai_score,
            "ai_summary": review.summary,
        }
    ).eq("id", application_id).eq("org_id", org_str).execute()

    supabase.table("ai_extractions").insert(
        {
            "org_id": org_str,
            "document_id": None,
            "extraction_type": "income_review",
            "status": "completed",
            "extracted_json": review_json,
            "missing_fields": review.missing_documents,
            "confidence_score": review.confidence_score,
            "ai_model": settings.groq_model,
        }
    ).execute()


def _save_failed_review(supabase: Any, application_id: str, message: str, *, org_id: Any) -> None:
    org_str = str(org_id)
    supabase.table("tenant_applications").update({"ai_review_status": "failed"}).eq("id", application_id).eq("org_id", org_str).execute()
    supabase.table("ai_extractions").insert(
        {
            "org_id": org_str,
            "document_id": None,
            "extraction_type": "income_review",
            "status": "failed",
            "extracted_json": {"application_id": application_id},
            "error_message": message,
            "ai_model": settings.groq_model,
        }
    ).execute()
