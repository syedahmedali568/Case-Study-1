export type IncomeConfidence = "low" | "medium" | "high"
export type RecommendedDecision = "needs_review" | "likely_qualified" | "missing_information" | "high_risk"

export type IncomeReview = {
  monthly_income: number | null
  income_confidence: IncomeConfidence
  notes: string
}

export type AIApplicationReview = {
  application_id: string
  summary: string
  income_review: IncomeReview
  missing_documents: string[]
  risk_flags: string[]
  recommended_decision: RecommendedDecision
  ai_score: number
  confidence_score: number
}

export type ApplicationReviewResponse = {
  review: AIApplicationReview | null
  ai_review_status: string
  error_message?: string | null
}

export type TenantApplication = {
  id: string
  applicant_name: string
  email: string
  phone: string
  property_name: string
  unit_number: string
  monthly_income: number
  employment_status: string
  desired_move_in_date: string
  status: string
}
