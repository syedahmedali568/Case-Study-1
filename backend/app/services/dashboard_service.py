from backend.app.schemas.dashboard import (
    ApplicationSummary,
    ComplianceDeadline,
    DashboardSummary,
    Kpi,
    MaintenancePriority,
    RevenuePoint,
)


def get_dashboard_summary() -> DashboardSummary:
    return DashboardSummary(
        kpis=[
            Kpi(label="Total Properties", value="10", delta="+1", trend="up"),
            Kpi(label="Total Units", value="360", delta="+12", trend="up"),
            Kpi(label="Occupancy Rate", value="89.4%", delta="+0.4%", trend="up"),
            Kpi(label="Monthly Rent Potential", value="$1.16M", delta="+2.4%", trend="up"),
        ],
        revenue_trend=[
            RevenuePoint(month="Dec", revenue=1058200, expense=421400),
            RevenuePoint(month="Jan", revenue=1082300, expense=418900),
            RevenuePoint(month="Feb", revenue=1104800, expense=432100),
            RevenuePoint(month="Mar", revenue=1128400, expense=425700),
            RevenuePoint(month="Apr", revenue=1147900, expense=438200),
            RevenuePoint(month="May", revenue=1158400, expense=441600),
        ],
        maintenance_priorities=[
            MaintenancePriority(title="Water heater not heating", property="Westmoreland #208", priority="Urgent", due_in="4h"),
            MaintenancePriority(title="AC unit leaking in lobby", property="Fenway Outlook", priority="Urgent", due_in="2h"),
            MaintenancePriority(title="Dishwasher repair", property="Marlowe Row #112", priority="Medium", due_in="2d"),
        ],
        recent_applications=[
            ApplicationSummary(applicant="Maya Patel", unit="Marlowe Row #214", status="Screening", ai_score=92),
            ApplicationSummary(applicant="Jordan Liu", unit="Briarwood Lofts #4B", status="New", ai_score=71),
            ApplicationSummary(applicant="Sofia Cabrera", unit="Granite Row #1102", status="Approved", ai_score=96),
        ],
        compliance_deadlines=[
            ComplianceDeadline(title="Annual Fire Safety Inspection", property="Westmoreland Place", risk="High", due_in="7 days"),
            ComplianceDeadline(title="Lead Paint Certification Renewal", property="Marlowe Row", risk="High", due_in="14 days"),
            ComplianceDeadline(title="Elevator Safety Permit", property="Fenway Outlook", risk="Medium", due_in="22 days"),
        ],
        ai_summary=[
            "Granite Row needs attention after occupancy dropped below portfolio target.",
            "Three compliance items are due this week and should be batched for document review.",
            "May revenue is trending 2.4% above last month, led by Westmoreland and Fenway Outlook.",
        ],
    )
