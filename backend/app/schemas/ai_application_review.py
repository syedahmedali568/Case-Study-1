from typing import Literal

from pydantic import BaseModel, Field


IncomeConfidence = Literal["low", "medium", "high"]
RecommendedDecision = Literal["needs_review", "likely_qualified", "missing_information", "high_risk"]


class IncomeReview(BaseModel):
    monthly_income: float | None = None
    income_confidence: IncomeConfidence = "low"
    notes: str = ""


class AIApplicationReview(BaseModel):
    application_id: str
    summary: str
    income_review: IncomeReview
    missing_documents: list[str] = Field(default_factory=list)
    risk_flags: list[str] = Field(default_factory=list)
    recommended_decision: RecommendedDecision
    ai_score: int = Field(ge=0, le=100)
    confidence_score: float = Field(ge=0, le=1)


class ApplicationReviewResponse(BaseModel):
    review: AIApplicationReview | None = None
    ai_review_status: str
    error_message: str | None = None
