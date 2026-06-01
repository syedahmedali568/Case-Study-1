from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class DocumentBase(BaseModel):
    application_id: UUID | None = None
    property_id: UUID | None = None
    unit_id: UUID | None = None
    document_type: str | None = None
    file_name: str
    file_path: str
    file_url: str | None = None
    mime_type: str | None = None
    file_size: int | None = None
    upload_status: str = "uploaded"


class DocumentCreate(DocumentBase):
    pass


class Document(DocumentBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    created_at: datetime | None = None
