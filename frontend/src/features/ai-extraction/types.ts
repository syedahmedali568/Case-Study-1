export type ExtractionType =
  | "property_unit_extraction"
  | "tenant_document_extraction"
  | "income_review"
  | "general_summary"

export type ExtractionRecord = {
  id: string
  document_id?: string | null
  extraction_type: string
  status: string
  raw_text?: string | null
  extracted_json?: Record<string, unknown> | null
  missing_fields?: string[] | Record<string, unknown> | null
  confidence_score?: number | null
  ai_model?: string | null
  error_message?: string | null
  created_at?: string | null
}
