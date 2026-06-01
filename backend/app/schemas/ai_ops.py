from pydantic import BaseModel


class MaintenancePriorityResult(BaseModel):
    priority: str
    reason: str
    safety_risk: bool
    tenant_impact: str
    recommended_action: str
    confidence_score: float


class LeadScoreResult(BaseModel):
    lead_score: float
    quality: str
    recommended_status: str
    recommended_action: str
    routing_reason: str
    urgency: str
    confidence_score: float


class ReportSummaryResult(BaseModel):
    executive_summary: str
    key_metrics_summary: str
    risks: list[str]
    opportunities: list[str]
    recommended_actions: list[str]
    investor_friendly_summary: str
    confidence_score: float
