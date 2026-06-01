import { apiDelete, apiGet, apiPost, apiPut } from "@/api/http-client"
import type { ComplianceInput, ComplianceTask } from "./types"

export function listCompliance() {
  return apiGet<ComplianceTask[]>("/api/compliance")
}

export function listUpcoming() {
  return apiGet<ComplianceTask[]>("/api/compliance/upcoming")
}

export function listOverdue() {
  return apiGet<ComplianceTask[]>("/api/compliance/overdue")
}

export function createCompliance(payload: ComplianceInput) {
  return apiPost<ComplianceTask>("/api/compliance", payload)
}

export function updateCompliance(taskId: string, payload: Partial<ComplianceInput>) {
  return apiPut<ComplianceTask>(`/api/compliance/${taskId}`, payload)
}

export function deleteCompliance(taskId: string) {
  return apiDelete<{ deleted: boolean }>(`/api/compliance/${taskId}`)
}
