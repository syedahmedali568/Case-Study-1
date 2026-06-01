import { apiGet, apiPost } from "@/api/http-client"
import type { ExtractionRecord, ExtractionType } from "./types"

export function runExtraction(documentId: string, extractionType: ExtractionType, rawText?: string) {
  return apiPost<ExtractionRecord>(`/api/ai/extractions/${documentId}/run`, {
    extraction_type: extractionType,
    raw_text: rawText,
  })
}

export function listDocumentExtractions(documentId: string) {
  return apiGet<ExtractionRecord[]>(`/api/documents/${documentId}/extractions`)
}
