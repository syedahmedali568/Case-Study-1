export type DocumentType =
  | "rent_roll"
  | "lease"
  | "income_proof"
  | "id_document"
  | "bank_statement"
  | "compliance"
  | "other"

export type DocumentRecord = {
  id: string
  application_id?: string | null
  property_id?: string | null
  unit_id?: string | null
  document_type?: DocumentType | string | null
  file_name: string
  file_path: string
  file_url?: string | null
  mime_type?: string | null
  file_size?: number | null
  upload_status?: string | null
  created_at?: string | null
}

export type SignedUrlResponse = {
  document_id: string
  file_path: string
  signed_url: string
  expires_in: number
}

export type UploadInput = {
  file: File
  application_id?: string
  property_id?: string
  unit_id?: string
  document_type?: DocumentType
}
