import { apiDelete, apiGet, authHeadersForFormData } from "@/api/http-client"
import type { DocumentRecord, SignedUrlResponse, UploadInput } from "./types"

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000"

export function listDocuments(filters?: { application_id?: string; property_id?: string; unit_id?: string }) {
  const params = new URLSearchParams()
  if (filters?.application_id) params.set("application_id", filters.application_id)
  if (filters?.property_id) params.set("property_id", filters.property_id)
  if (filters?.unit_id) params.set("unit_id", filters.unit_id)
  const query = params.toString()
  return apiGet<DocumentRecord[]>(`/api/documents${query ? `?${query}` : ""}`)
}

export async function uploadDocument(input: UploadInput): Promise<DocumentRecord> {
  const body = new FormData()
  body.append("file", input.file)
  if (input.application_id) body.append("application_id", input.application_id)
  if (input.property_id) body.append("property_id", input.property_id)
  if (input.unit_id) body.append("unit_id", input.unit_id)
  if (input.document_type) body.append("document_type", input.document_type)

  const response = await fetch(`${API_BASE_URL}/api/documents/upload`, {
    method: "POST",
    body,
    headers: authHeadersForFormData(),
  })
  if (!response.ok) {
    const message = await response.text()
    throw new Error(message || `Upload failed (${response.status})`)
  }
  return (await response.json()) as DocumentRecord
}

export function deleteDocument(documentId: string) {
  return apiDelete<{ deleted: boolean }>(`/api/documents/${documentId}`)
}

export function getSignedUrl(documentId: string) {
  return apiGet<SignedUrlResponse>(`/api/documents/${documentId}/signed-url`)
}
