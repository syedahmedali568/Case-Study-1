import type { DashboardSummary } from "./types"
import { apiGet } from "@/api/http-client"

export async function getDashboardSummary(): Promise<DashboardSummary> {
  try {
    return await apiGet<DashboardSummary>("/api/dashboard/summary")
  } catch (error) {
    if (import.meta.env.VITE_ENABLE_DEMO_FALLBACKS === "true") {
      return fallbackDashboardSummary
    }
    throw error
  }
}

export const fallbackDashboardSummary: DashboardSummary = {
  kpis: [
    { label: "Total Properties", value: "10", delta: "+1", trend: "up" },
    { label: "Total Units", value: "360", delta: "+12", trend: "up" },
    { label: "Occupancy Rate", value: "89.4%", delta: "+0.4%", trend: "up" },
    { label: "Monthly Rent Potential", value: "$1.16M", delta: "+2.4%", trend: "up" },
  ],
  revenue_trend: [
    { month: "Dec", revenue: 1058200, expense: 421400 },
    { month: "Jan", revenue: 1082300, expense: 418900 },
    { month: "Feb", revenue: 1104800, expense: 432100 },
    { month: "Mar", revenue: 1128400, expense: 425700 },
    { month: "Apr", revenue: 1147900, expense: 438200 },
    { month: "May", revenue: 1158400, expense: 441600 },
  ],
  maintenance_priorities: [
    { title: "Water heater not heating", property: "Westmoreland #208", priority: "Urgent", due_in: "4h" },
    { title: "AC unit leaking in lobby", property: "Fenway Outlook", priority: "Urgent", due_in: "2h" },
    { title: "Dishwasher repair", property: "Marlowe Row #112", priority: "Medium", due_in: "2d" },
  ],
  recent_applications: [
    { applicant: "Maya Patel", unit: "Marlowe Row #214", status: "Screening", ai_score: 92 },
    { applicant: "Jordan Liu", unit: "Briarwood Lofts #4B", status: "New", ai_score: 71 },
    { applicant: "Sofia Cabrera", unit: "Granite Row #1102", status: "Approved", ai_score: 96 },
  ],
  compliance_deadlines: [
    { title: "Annual Fire Safety Inspection", property: "Westmoreland Place", risk: "High", due_in: "7 days" },
    { title: "Lead Paint Certification Renewal", property: "Marlowe Row", risk: "High", due_in: "14 days" },
    { title: "Elevator Safety Permit", property: "Fenway Outlook", risk: "Medium", due_in: "22 days" },
  ],
  ai_summary: [
    "Granite Row needs attention after occupancy dropped below portfolio target.",
    "Three compliance items are due this week and should be batched for document review.",
    "May revenue is trending 2.4% above last month, led by Westmoreland and Fenway Outlook.",
  ],
}
