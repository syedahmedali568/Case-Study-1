from pydantic import BaseModel


class Kpi(BaseModel):
    label: str
    value: str
    delta: str
    trend: str


class RevenuePoint(BaseModel):
    month: str
    revenue: int
    expense: int


class MaintenancePriority(BaseModel):
    title: str
    property: str
    priority: str
    due_in: str


class ApplicationSummary(BaseModel):
    applicant: str
    unit: str
    status: str
    ai_score: int


class ComplianceDeadline(BaseModel):
    title: str
    property: str
    risk: str
    due_in: str


class DashboardSummary(BaseModel):
    kpis: list[Kpi]
    revenue_trend: list[RevenuePoint]
    maintenance_priorities: list[MaintenancePriority]
    recent_applications: list[ApplicationSummary]
    compliance_deadlines: list[ComplianceDeadline]
    ai_summary: list[str]
