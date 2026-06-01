"""Document upload + metadata helpers backed by Supabase Storage."""
from __future__ import annotations

import mimetypes
import re
import uuid
from typing import Any
from uuid import UUID

from fastapi import HTTPException, UploadFile, status

from backend.app.core.config import settings
from backend.app.db.supabase import get_supabase_client

ALLOWED_DOC_TYPES = {
    "rent_roll",
    "lease",
    "income_proof",
    "id_document",
    "bank_statement",
    "compliance",
    "other",
}

SAFE_NAME = re.compile(r"[^A-Za-z0-9._-]+")


def _safe_filename(file_name: str) -> str:
    cleaned = SAFE_NAME.sub("_", file_name.strip()) or "file"
    return cleaned[:160]


def _bucket() -> Any:
    return get_supabase_client().storage.from_(settings.supabase_storage_bucket)


def _signed_url(file_path: str, expires_in: int = 60 * 60 * 24 * 7) -> str | None:
    try:
        result = _bucket().create_signed_url(file_path, expires_in)
    except Exception:  # noqa: BLE001
        return None
    if isinstance(result, dict):
        return result.get("signedURL") or result.get("signed_url") or result.get("signedUrl")
    return None


async def upload_document(
    *,
    upload: UploadFile,
    application_id: UUID | None,
    property_id: UUID | None,
    unit_id: UUID | None,
    document_type: str | None,
    org_id: UUID,
) -> dict[str, Any]:
    if document_type is not None and document_type not in ALLOWED_DOC_TYPES:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"document_type must be one of {sorted(ALLOWED_DOC_TYPES)}",
        )
    if upload.filename is None:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Missing file name")

    contents = await upload.read()
    if not contents:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Uploaded file is empty")

    safe_name = _safe_filename(upload.filename)
    folder = f"org/{org_id}/{('app/' + str(application_id)) if application_id else ('property/' + str(property_id)) if property_id else 'misc'}"
    file_path = f"{folder}/{uuid.uuid4().hex}-{safe_name}"
    mime = upload.content_type or mimetypes.guess_type(safe_name)[0] or "application/octet-stream"

    try:
        _bucket().upload(
            path=file_path,
            file=contents,
            file_options={"content-type": mime, "upsert": "false"},
        )
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=f"Storage upload failed: {exc}") from exc

    file_url = _signed_url(file_path)

    row = {
        "org_id": str(org_id),
        "application_id": str(application_id) if application_id else None,
        "property_id": str(property_id) if property_id else None,
        "unit_id": str(unit_id) if unit_id else None,
        "document_type": document_type,
        "file_name": safe_name,
        "file_path": file_path,
        "file_url": file_url,
        "mime_type": mime,
        "file_size": len(contents),
        "upload_status": "uploaded",
    }
    response = get_supabase_client().table("documents").insert({k: v for k, v in row.items() if v is not None}).execute()
    if not response.data:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Document row could not be created")
    return dict(response.data[0])


def list_documents(
    *,
    application_id: UUID | None = None,
    property_id: UUID | None = None,
    unit_id: UUID | None = None,
    document_type: str | None = None,
    org_id: UUID,
) -> list[dict]:
    query = (
        get_supabase_client()
        .table("documents")
        .select("*")
        .eq("org_id", str(org_id))
        .order("created_at", desc=True)
    )
    if application_id:
        query = query.eq("application_id", str(application_id))
    if property_id:
        query = query.eq("property_id", str(property_id))
    if unit_id:
        query = query.eq("unit_id", str(unit_id))
    if document_type:
        query = query.eq("document_type", document_type)
    return query.execute().data or []


def get_document(document_id: UUID, *, org_id: UUID) -> dict:
    response = (
        get_supabase_client()
        .table("documents")
        .select("*")
        .eq("id", str(document_id))
        .eq("org_id", str(org_id))
        .single()
        .execute()
    )
    if not response.data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found")
    return dict(response.data)


def get_document_signed_url(document_id: UUID, *, org_id: UUID, expires_in: int = 3600) -> dict[str, Any]:
    doc = get_document(document_id, org_id=org_id)
    url = _signed_url(doc["file_path"], expires_in=expires_in)
    if not url:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail="Could not sign document URL")
    return {"document_id": doc["id"], "file_path": doc["file_path"], "signed_url": url, "expires_in": expires_in}


def delete_document(document_id: UUID, *, org_id: UUID) -> dict:
    doc = get_document(document_id, org_id=org_id)
    try:
        _bucket().remove([doc["file_path"]])
    except Exception:  # noqa: BLE001
        pass
    (
        get_supabase_client()
        .table("documents")
        .delete()
        .eq("id", str(document_id))
        .eq("org_id", str(org_id))
        .execute()
    )
    return {"deleted": True}
