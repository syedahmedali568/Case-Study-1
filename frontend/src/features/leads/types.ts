export type LeadType = "renter" | "buyer" | "seller" | "investor"
export type LeadStatus =
  | "new"
  | "contacted"
  | "qualified"
  | "showing_scheduled"
  | "application_started"
  | "converted"
  | "lost"

export type Lead = {
  id: string
  property_id?: string | null
  unit_id?: string | null
  lead_name: string
  email?: string | null
  phone?: string | null
  lead_type?: LeadType | string | null
  source?: string | null
  budget?: number | null
  desired_move_in_date?: string | null
  status: LeadStatus | string
  assigned_agent?: string | null
  follow_up_date?: string | null
  lead_score?: number | null
  notes?: string | null
  commission_amount?: number | null
  created_at?: string | null
}

export type LeadInput = {
  lead_name: string
  email?: string
  phone?: string
  lead_type?: LeadType
  source?: string
  budget?: number | null
  desired_move_in_date?: string
  status?: LeadStatus
  assigned_agent?: string
  follow_up_date?: string
  notes?: string
}

export type LeadScoreResult = {
  lead_score: number
  quality: string
  recommended_status: string
  recommended_action: string
  routing_reason: string
  urgency: string
  confidence_score: number
}
