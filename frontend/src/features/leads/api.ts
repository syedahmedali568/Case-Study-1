import { apiDelete, apiGet, apiPost, apiPut } from "@/api/http-client"
import type { Lead, LeadInput, LeadScoreResult } from "./types"

export function listLeads() {
  return apiGet<Lead[]>("/api/leads")
}

export function createLead(payload: LeadInput) {
  return apiPost<Lead>("/api/leads", payload)
}

export function updateLead(leadId: string, payload: Partial<LeadInput>) {
  return apiPut<Lead>(`/api/leads/${leadId}`, payload)
}

export function deleteLead(leadId: string) {
  return apiDelete<{ deleted: boolean }>(`/api/leads/${leadId}`)
}

export function scoreLead(leadId: string) {
  return apiPost<LeadScoreResult>(`/api/ai/leads/${leadId}/score`)
}
