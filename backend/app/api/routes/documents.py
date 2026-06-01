from uuid import UUID

from fastapi import APIRouter, Depends, File, Form, Query, UploadFile

from backend.app.core.auth_deps import current_org_id
from backend.app.schemas.documents import Document
from backend.app.services import document_service

router = APIRouter(tags=["documents"])


@router.post("/documents/upload", response_model=Document, status_code=201)
async def upload_document(
    file: UploadFile = File(...),
    application_id: UUID | None = Form(default=None),
    property_id: UUID | None = Form(default=None),
    unit_id: UUID | None = Form(default=None),
    document_type: str | None = Form(default=None),
    org_id: UUID = Depends(current_org_id),
) -> dict:
    return await document_service.upload_document(
        upload=file,
        application_id=application_id,
        property_id=property_id,
        unit_id=unit_id,
        document_type=document_type,
        org_id=org_id,
    )


@router.get("/documents", response_model=list[Document])
def list_documents(
    org_id: UUID = Depends(current_org_id),
    application_id: UUID | None = Query(default=None),
    property_id: UUID | None = Query(default=None),
    unit_id: UUID | None = Query(default=None),
    document_type: str | None = Query(default=None),
) -> list[dict]:
    return document_service.list_documents(
        application_id=application_id,
        property_id=property_id,
        unit_id=unit_id,
        document_type=document_type,
        org_id=org_id,
    )


@router.get("/documents/{document_id}", response_model=Document)
def get_document(document_id: UUID, org_id: UUID = Depends(current_org_id)) -> dict:
    return document_service.get_document(document_id, org_id=org_id)


@router.get("/documents/{document_id}/signed-url")
def signed_url(
    document_id: UUID,
    expires_in: int = Query(default=3600, ge=60, le=60 * 60 * 24 * 7),
    org_id: UUID = Depends(current_org_id),
) -> dict:
    return document_service.get_document_signed_url(document_id, expires_in=expires_in, org_id=org_id)


@router.delete("/documents/{document_id}")
def delete_document(document_id: UUID, org_id: UUID = Depends(current_org_id)) -> dict:
    return document_service.delete_document(document_id, org_id=org_id)


@router.get("/applications/{application_id}/documents", response_model=list[Document])
def list_application_documents(
    application_id: UUID, org_id: UUID = Depends(current_org_id)
) -> list[dict]:
    return document_service.list_documents(application_id=application_id, org_id=org_id)


@router.get("/properties/{property_id}/documents", response_model=list[Document])
def list_property_documents(
    property_id: UUID, org_id: UUID = Depends(current_org_id)
) -> list[dict]:
    return document_service.list_documents(property_id=property_id, org_id=org_id)


@router.get("/units/{unit_id}/documents", response_model=list[Document])
def list_unit_documents(unit_id: UUID, org_id: UUID = Depends(current_org_id)) -> list[dict]:
    return document_service.list_documents(unit_id=unit_id, org_id=org_id)
