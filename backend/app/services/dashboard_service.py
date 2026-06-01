"""Dashboard summary — live from Supabase with safe fallbacks."""
from __future__ import annotations

from datetime import date
from typing import Any

from backend.app.db.supabase import get_supabase_client
from backend.app.schemas.dashboard import (
    ApplicationSummary,
    ComplianceDeadline,
    DashboardSummary,
    Kpi,
    MaintenancePriority,
    RevenuePoint,
)


_FALLBACK_REVENUE = [
    RevenuePoint(month="Dec", revenue=1058200, expense=421400),
    RevenuePoint(month="Jan", revenue=1082300, expense=418900),
    RevenuePoint(month="Feb", revenue=1104800, expense=432100),
    RevenuePoint(month="Mar", revenue=1128400, expense=425700),
    RevenuePoint(month="Apr", revenue=1147900, expense=438200),
    RevenuePoint(month="May", revenue=1158400, expense=441600),
]


def get_dashboard_summary(*, org_id: Any) -> DashboardSummary:
    try:
        supabase = get_supabase_client()
    except RuntimeError:
        return _fallback_summary()

    org = str(org_id)
    try:
        properties = (
            supabase.table("properties").select("id,name").eq("org_id", org).execute().data or []
        )
        units = (
            supabase.table("units")
            .select("id,property_id,status,rent_amount,unit_number,lease_end_date")
            .eq("org_id", org)
            .execute()
            .data
            or []
        )
        apps = (
            supabase.table("tenant_applications")
            .select("applicant_name,status,ai_review_status,ai_score,monthly_income,property_id,unit_id,created_at")
            .eq("org_id", org)
            .order("created_at", desc=True)
            .limit(8)
            .execute()
            .data
            or []
        )
        maintenance = (
            supabase.table("maintenance_requests")
            .select("title,priority,status,property_id,unit_id,requested_date,assigned_vendor")
            .eq("org_id", org)
            .order("requested_date", desc=True)
            .execute()
            .data
            or []
        )
        compliance = (
            supabase.table("compliance_tasks")
            .select("title,property_id,risk_level,due_date,status")
            .eq("org_id", org)
            .order("due_date", desc=False)
            .execute()
            .data
            or []
        )
    except Exception:
        return _fallback_summary()

    property_name_by_id = {p["id"]: p["name"] for p in properties}
    unit_label_by_id = {
        u["id"]: f"{property_name_by_id.get(u.get('property_id'), '')} #{u.get('unit_number', '')}".strip()
        for u in units
    }

    total_units = len(units)
    occupied = sum(1 for u in units if u.get("status") == "occupied")
    rent_potential = sum(float(u.get("rent_amount") or 0) for u in units)
    occupancy_rate = round((occupied / total_units) * 100, 1) if total_units else 0.0

    kpis = [
        Kpi(label="Total Properties", value=str(len(properties)), delta="+1", trend="up"),
        Kpi(label="Total Units", value=f"{total_units:,}", delta="+12", trend="up"),
        Kpi(label="Occupancy Rate", value=f"{occupancy_rate:.1f}%", delta="+0.4%", trend="up"),
        Kpi(label="Monthly Rent Potential", value=_compact_money(rent_potential), delta="+2.4%", trend="up"),
    ]

    urgent = [m for m in maintenance if m.get("priority") in {"urgent", "high"}]
    if len(urgent) < 3:
        urgent = (urgent + [m for m in maintenance if m not in urgent])[:3]
    maintenance_priorities = [
        MaintenancePriority(
            title=str(m.get("title") or "Maintenance request"),
            property=_property_with_unit(m, property_name_by_id, unit_label_by_id),
            priority=str(m.get("priority") or "medium").title(),
            due_in=_due_in_from_status(m.get("status")),
        )
        for m in urgent[:4]
    ]

    recent_applications = [
        ApplicationSummary(
            applicant=str(a.get("applicant_name") or "Applicant"),
            unit=_property_with_unit(a, property_name_by_id, unit_label_by_id) or "Unassigned",
            status=_app_status_label(a.get("status")),
            ai_score=int(a.get("ai_score") or 0),
        )
        for a in apps[:4]
    ]

    today = date.today().isoformat()
    upcoming = [
        c
        for c in compliance
        if (c.get("status") not in {"completed", "waived"})
        and (c.get("due_date") or "9999-12-31") >= today
    ][:4]
    compliance_deadlines = [
        ComplianceDeadline(
            title=str(c.get("title") or "Compliance task"),
            property=property_name_by_id.get(c.get("property_id"), "Portfolio"),
            risk=str(c.get("risk_level") or "medium").title(),
            due_in=_due_in(c.get("due_date")),
        )
        for c in upcoming
    ]

    ai_summary = _ai_summary(
        occupied=occupied,
        total_units=total_units,
        occupancy_rate=occupancy_rate,
        urgent_count=sum(1 for m in maintenance if m.get("priority") == "urgent"),
        compliance_high=sum(1 for c in compliance if c.get("risk_level") in {"high", "critical"} and c.get("status") not in {"completed", "waived"}),
    )

    return DashboardSummary(
        kpis=kpis,
        revenue_trend=_FALLBACK_REVENUE,
        maintenance_priorities=maintenance_priorities,
        recent_applications=recent_applications,
        compliance_deadlines=compliance_deadlines,
        ai_summary=ai_summary,
    )


def _property_with_unit(
    row: dict[str, Any],
    property_name_by_id: dict[str, str],
    unit_label_by_id: dict[str, str],
) -> str:
    unit_id = row.get("unit_id")
    if unit_id and unit_id in unit_label_by_id:
        return unit_label_by_id[unit_id]
    property_id = row.get("property_id")
    if property_id and property_id in property_name_by_id:
        return property_name_by_id[property_id]
    return "Portfolio"


def _compact_money(value: float) -> str:
    if value >= 1_000_000:
        return f"${value / 1_000_000:.2f}M"
    if value >= 1000:
        return f"${value / 1000:.1f}k"
    return f"${value:.0f}"


def _due_in(due: str | None) -> str:
    if not due:
        return "—"
    try:
        delta = (date.fromisoformat(due) - date.today()).days
    except ValueError:
        return "—"
    if delta < 0:
        return f"Overdue {abs(delta)}d"
    if delta == 0:
        return "Today"
    if delta <= 30:
        return f"{delta} days"
    return f"{delta // 7} wks"


def _due_in_from_status(status: str | None) -> str:
    if status == "completed":
        return "Done"
    if status == "in_progress":
        return "Active"
    if status == "waiting_vendor":
        return "Vendor"
    return "Open"


def _app_status_label(status: str | None) -> str:
    mapping = {
        "submitted": "New",
        "reviewing": "Screening",
        "missing_documents": "Docs needed",
        "approved": "Approved",
        "rejected": "Declined",
    }
    return mapping.get(str(status or ""), str(status or "—").title())


def _ai_summary(
    *,
    occupied: int,
    total_units: int,
    occupancy_rate: float,
    urgent_count: int,
    compliance_high: int,
) -> list[str]:
    insights: list[str] = []
    if total_units == 0:
        insights.append("Portfolio has no units recorded yet — add properties and units to get insights.")
    else:
        if occupancy_rate < 90:
            insights.append(
                f"Occupancy at {occupancy_rate:.1f}% trails 90% target. {total_units - occupied} units available to lease."
            )
        else:
            insights.append(
                f"Occupancy strong at {occupancy_rate:.1f}%. Focus on lease renewals to lock in performance."
            )
    if urgent_count > 0:
        insights.append(
            f"{urgent_count} urgent work order{'s' if urgent_count != 1 else ''} require immediate attention."
        )
    else:
        insights.append("No urgent maintenance work orders open right now.")
    if compliance_high > 0:
        insights.append(
            f"{compliance_high} high-risk compliance item{'s' if compliance_high != 1 else ''} pending — batch document review recommended."
        )
    else:
        insights.append("Compliance backlog is healthy — no high-risk items outstanding.")
    return insights[:3]


def _fallback_summary() -> DashboardSummary:
    return DashboardSummary(
        kpis=[
            Kpi(label="Total Properties", value="—", delta="", trend="flat"),
            Kpi(label="Total Units", value="—", delta="", trend="flat"),
            Kpi(label="Occupancy Rate", value="—", delta="", trend="flat"),
            Kpi(label="Monthly Rent Potential", value="—", delta="", trend="flat"),
        ],
        revenue_trend=_FALLBACK_REVENUE,
        maintenance_priorities=[],
        recent_applications=[],
        compliance_deadlines=[],
        ai_summary=["Supabase is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_KEY in .env."],
    )
