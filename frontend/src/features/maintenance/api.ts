import { apiDelete, apiGet, apiPost, apiPut } from "@/api/http-client"
import type { MaintenanceInput, MaintenancePriorityResult, MaintenanceRequest } from "./types"

export function listMaintenance(filters?: { status?: string; priority?: string; property_id?: string }) {
  const params = new URLSearchParams()
  if (filters?.status) params.set("status", filters.status)
  if (filters?.priority) params.set("priority", filters.priority)
  if (filters?.property_id) params.set("property_id", filters.property_id)
  const query = params.toString()
  return apiGet<MaintenanceRequest[]>(`/api/maintenance${query ? `?${query}` : ""}`)
}

export function createMaintenance(payload: MaintenanceInput) {
  return apiPost<MaintenanceRequest>("/api/maintenance", payload)
}

export function updateMaintenance(requestId: string, payload: Partial<MaintenanceInput>) {
  return apiPut<MaintenanceRequest>(`/api/maintenance/${requestId}`, payload)
}

export function deleteMaintenance(requestId: string) {
  return apiDelete<{ deleted: boolean }>(`/api/maintenance/${requestId}`)
}

export function classifyPriority(requestId: string) {
  return apiPost<MaintenancePriorityResult>(`/api/ai/maintenance/${requestId}/classify-priority`)
}
