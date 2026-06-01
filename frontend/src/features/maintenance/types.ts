export type MaintenancePriority = "low" | "medium" | "high" | "urgent"
export type MaintenanceStatus = "open" | "in_progress" | "waiting_vendor" | "completed" | "cancelled"

export type MaintenanceRequest = {
  id: string
  property_id?: string | null
  unit_id?: string | null
  title: string
  description?: string | null
  category?: string | null
  priority: MaintenancePriority | string
  status: MaintenanceStatus | string
  assigned_vendor?: string | null
  estimated_cost?: number | null
  actual_cost?: number | null
  requested_by?: string | null
  requested_date?: string | null
  completed_date?: string | null
  ai_priority_reason?: string | null
  created_at?: string | null
  updated_at?: string | null
}

export type MaintenanceInput = {
  property_id?: string
  unit_id?: string
  title: string
  description?: string
  category?: string
  priority?: MaintenancePriority
  status?: MaintenanceStatus
  assigned_vendor?: string
  estimated_cost?: number | null
  actual_cost?: number | null
  requested_by?: string
}

export type MaintenancePriorityResult = {
  priority: MaintenancePriority
  reason: string
  safety_risk: boolean
  tenant_impact: string
  recommended_action: string
  confidence_score: number
}
