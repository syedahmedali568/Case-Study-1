export type Kpi = {
  label: string
  value: string
  delta: string
  trend: "up" | "down" | string
}

export type RevenuePoint = {
  month: string
  revenue: number
  expense: number
}

export type MaintenancePriority = {
  title: string
  property: string
  priority: string
  due_in: string
}

export type ApplicationSummary = {
  applicant: string
  unit: string
  status: string
  ai_score: number
}

export type ComplianceDeadline = {
  title: string
  property: string
  risk: string
  due_in: string
}

export type DashboardSummary = {
  kpis: Kpi[]
  revenue_trend: RevenuePoint[]
  maintenance_priorities: MaintenancePriority[]
  recent_applications: ApplicationSummary[]
  compliance_deadlines: ComplianceDeadline[]
  ai_summary: string[]
}
