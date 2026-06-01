export type ReportType =
  | "monthly_performance"
  | "occupancy"
  | "maintenance_cost"
  | "leasing_activity"
  | "compliance_summary"

export type ReportStatus = "draft" | "generated" | "exported"

export type Report = {
  id: string
  report_type: ReportType | string
  title: string
  period_start?: string | null
  period_end?: string | null
  property_id?: string | null
  summary?: string | null
  metrics?: Record<string, unknown> | null
  ai_summary?: string | null
  status: ReportStatus | string
  created_at?: string | null
  updated_at?: string | null
}

export type ReportInput = {
  report_type: ReportType
  title: string
  period_start?: string
  period_end?: string
  property_id?: string
  summary?: string
  metrics?: Record<string, unknown> | null
  status?: ReportStatus
}

export type ReportSummaryResult = {
  executive_summary: string
  key_metrics_summary: string
  risks: string[]
  opportunities: string[]
  recommended_actions: string[]
  investor_friendly_summary: string
  confidence_score: number
}

export type MetricsResponse = { metrics: Record<string, number> }
