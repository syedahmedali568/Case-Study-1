import { apiDelete, apiGet, apiPost, apiPut } from "@/api/http-client"
import type { MetricsResponse, Report, ReportInput, ReportSummaryResult } from "./types"

export function listReports() {
  return apiGet<Report[]>("/api/reports")
}

export function createReport(payload: ReportInput) {
  return apiPost<Report>("/api/reports", payload)
}

export function updateReport(reportId: string, payload: Partial<ReportInput>) {
  return apiPut<Report>(`/api/reports/${reportId}`, payload)
}

export function deleteReport(reportId: string) {
  return apiDelete<{ deleted: boolean }>(`/api/reports/${reportId}`)
}

export function generateMetrics(propertyId?: string) {
  return apiPost<MetricsResponse>("/api/reports/generate-metrics", { property_id: propertyId ?? null })
}

export function generateSummary(reportId: string) {
  return apiPost<ReportSummaryResult>(`/api/ai/reports/${reportId}/generate-summary`)
}
