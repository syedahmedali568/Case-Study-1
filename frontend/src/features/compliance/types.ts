export type ComplianceStatus = "pending" | "in_progress" | "completed" | "overdue" | "waived"
export type RiskLevel = "low" | "medium" | "high" | "critical"

export type ComplianceTask = {
  id: string
  property_id?: string | null
  title: string
  description?: string | null
  compliance_type?: string | null
  due_date?: string | null
  status: ComplianceStatus | string
  risk_level: RiskLevel | string
  required_documents?: unknown
  completed_at?: string | null
  assigned_to?: string | null
  notes?: string | null
  created_at?: string | null
  updated_at?: string | null
}

export type ComplianceInput = {
  property_id?: string
  title: string
  description?: string
  compliance_type?: string
  due_date?: string
  status?: ComplianceStatus
  risk_level?: RiskLevel
  assigned_to?: string
  notes?: string
}
