from datetime import date
from typing import Any
from uuid import UUID

from backend.app.db.supabase import get_supabase_client


def generate_metrics(property_id: UUID | None = None, *, org_id: UUID | None = None) -> dict[str, Any]:
    supabase = get_supabase_client()
    org = str(org_id) if org_id is not None else None

    props_query = supabase.table("properties").select("id")
    if org:
        props_query = props_query.eq("org_id", org)
    if property_id:
        props_query = props_query.eq("id", str(property_id))
    properties = props_query.execute().data or []
    property_ids = [p["id"] for p in properties]

    units_query = supabase.table("units").select("status,rent_amount,property_id")
    if org:
        units_query = units_query.eq("org_id", org)
    if property_id:
        units_query = units_query.eq("property_id", str(property_id))
    units = units_query.execute().data or []
    occupied = sum(1 for u in units if u.get("status") == "occupied")
    vacant = sum(1 for u in units if u.get("status") == "vacant")
    maintenance = sum(1 for u in units if u.get("status") == "maintenance")
    total_units = len(units)
    rent_potential = sum(float(u.get("rent_amount") or 0) for u in units)
    occupancy = round((occupied / total_units) * 100, 1) if total_units else 0.0

    maint_query = supabase.table("maintenance_requests").select("status,actual_cost,estimated_cost,property_id")
    if org:
        maint_query = maint_query.eq("org_id", org)
    maint = maint_query.execute().data or []
    if property_id:
        maint = [m for m in maint if m.get("property_id") == str(property_id)]
    open_maint = sum(1 for m in maint if m.get("status") in {"open", "in_progress", "waiting_vendor"})
    completed_maint = sum(1 for m in maint if m.get("status") == "completed")
    maint_cost = sum(float(m.get("actual_cost") or m.get("estimated_cost") or 0) for m in maint)

    apps_query = supabase.table("tenant_applications").select("status,property_id")
    if org:
        apps_query = apps_query.eq("org_id", org)
    apps = apps_query.execute().data or []
    if property_id:
        apps = [a for a in apps if a.get("property_id") == str(property_id)]
    pending_apps = sum(1 for a in apps if a.get("status") in {"submitted", "reviewing", "missing_documents"})
    approved_apps = sum(1 for a in apps if a.get("status") == "approved")

    comp_query = supabase.table("compliance_tasks").select("status,due_date,property_id")
    if org:
        comp_query = comp_query.eq("org_id", org)
    comp = comp_query.execute().data or []
    if property_id:
        comp = [c for c in comp if c.get("property_id") == str(property_id)]
    today_iso = date.today().isoformat()
    overdue_comp = sum(
        1 for c in comp if c.get("status") not in {"completed", "waived"} and (c.get("due_date") or "9999-12-31") < today_iso
    )

    leads_query = supabase.table("leads").select("status,property_id")
    if org:
        leads_query = leads_query.eq("org_id", org)
    leads = leads_query.execute().data or []
    if property_id:
        leads = [l for l in leads if l.get("property_id") == str(property_id)]
    active_leads = sum(1 for l in leads if l.get("status") not in {"converted", "lost"})
    converted_leads = sum(1 for l in leads if l.get("status") == "converted")

    return {
        "total_properties": len(property_ids),
        "total_units": total_units,
        "occupied_units": occupied,
        "vacant_units": vacant,
        "maintenance_units": maintenance,
        "occupancy_rate": occupancy,
        "monthly_rent_potential": rent_potential,
        "open_maintenance_requests": open_maint,
        "completed_maintenance_requests": completed_maint,
        "maintenance_cost_total": round(maint_cost, 2),
        "pending_applications": pending_apps,
        "approved_applications": approved_apps,
        "overdue_compliance_count": overdue_comp,
        "active_leads": active_leads,
        "converted_leads": converted_leads,
    }
