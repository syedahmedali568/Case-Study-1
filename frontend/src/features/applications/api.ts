import { apiGet, apiPost } from "@/api/http-client"
import type { ApplicationReviewResponse } from "./types"

export function getApplicationReview(applicationId: string) {
  return apiGet<ApplicationReviewResponse>(`/api/ai/applications/${applicationId}/review`)
}

export function runApplicationReview(applicationId: string) {
  return apiPost<ApplicationReviewResponse>(`/api/ai/applications/${applicationId}/review`)
}
