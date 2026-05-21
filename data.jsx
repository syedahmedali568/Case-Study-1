/* ============================================================
   EstateOps AI — Mock data
   Realistic data for all screens.
   ============================================================ */

const PROPERTIES = [
  { id: "p1", code: "WP-001", name: "Westmoreland Place", address: "421 Westmoreland Ave, Boston MA", type: "Multi-family", units: 48, occupied: 45, monthly: 142800, status: "Active", mgr: "Anita Reyes", risk: "low", year: 2018, sqft: 41200 },
  { id: "p2", code: "MR-014", name: "Marlowe Row", address: "88 Marlowe Street, Cambridge MA", type: "Mid-rise", units: 36, occupied: 31, monthly: 108500, status: "Active", mgr: "Daniel Cho", risk: "medium", year: 2014, sqft: 32800 },
  { id: "p3", code: "OAK-22", name: "Oakhaven Residences", address: "1200 Oak Vista Dr, Somerville MA", type: "Garden", units: 22, occupied: 22, monthly: 64900, status: "Active", mgr: "Anita Reyes", risk: "low", year: 2019, sqft: 19800 },
  { id: "p4", code: "BR-310", name: "Briarwood Lofts", address: "310 Briar Way, Brookline MA", type: "Loft", units: 18, occupied: 14, monthly: 58200, status: "Active", mgr: "Priya Mehta", risk: "medium", year: 2015, sqft: 16400 },
  { id: "p5", code: "HM-77", name: "Hammond Mews", address: "77 Hammond Ct, Newton MA", type: "Townhome", units: 12, occupied: 12, monthly: 49800, status: "Active", mgr: "Daniel Cho", risk: "low", year: 2020, sqft: 14600 },
  { id: "p6", code: "GR-44", name: "Granite Row", address: "440 Granite St, Quincy MA", type: "Multi-family", units: 64, occupied: 51, monthly: 178400, status: "Active", mgr: "Priya Mehta", risk: "high", year: 2011, sqft: 56200 },
  { id: "p7", code: "PT-09", name: "Pentland Heights", address: "9 Pentland Hill Rd, Medford MA", type: "Mid-rise", units: 40, occupied: 38, monthly: 132600, status: "Active", mgr: "Anita Reyes", risk: "low", year: 2017, sqft: 36800 },
  { id: "p8", code: "FW-201", name: "Fenway Outlook", address: "201 Boylston St, Boston MA", type: "High-rise", units: 88, occupied: 82, monthly: 312800, status: "Active", mgr: "Daniel Cho", risk: "medium", year: 2016, sqft: 82400 },
  { id: "p9", code: "EB-12", name: "Elmwood Brook", address: "12 Elmwood Brook Ln, Watertown MA", type: "Garden", units: 24, occupied: 19, monthly: 71200, status: "Lease-up", mgr: "Priya Mehta", risk: "medium", year: 2024, sqft: 21600 },
  { id: "p10", code: "CV-55", name: "Carver House", address: "55 Carver Pl, Brookline MA", type: "Townhome", units: 8, occupied: 8, monthly: 39200, status: "Active", mgr: "Anita Reyes", risk: "low", year: 2021, sqft: 11200 },
];

const APPLICATIONS = [
  { id: "a1", applicant: "Maya Patel", email: "maya.patel@gmail.com", unit: "Marlowe Row · #214", rent: 2850, submitted: "2 hours ago", stage: "Screening", docs: 7, docsTotal: 8, aiScore: 92, missing: ["Pay stub (Aug)"], avatar: "MP" },
  { id: "a2", applicant: "Jordan Liu", email: "j.liu@hey.com", unit: "Briarwood Lofts · #4B", rent: 3200, submitted: "5 hours ago", stage: "New", docs: 4, docsTotal: 8, aiScore: 71, missing: ["Bank statements", "Photo ID", "Employer letter", "Co-signer form"], avatar: "JL" },
  { id: "a3", applicant: "Sofia Cabrera", email: "sofia.c@outlook.com", unit: "Granite Row · #1102", rent: 2675, submitted: "Yesterday", stage: "Approved", docs: 8, docsTotal: 8, aiScore: 96, missing: [], avatar: "SC" },
  { id: "a4", applicant: "Marcus Bell", email: "marcus.bell@protonmail.com", unit: "Westmoreland · #312", rent: 3100, submitted: "Yesterday", stage: "Screening", docs: 6, docsTotal: 8, aiScore: 84, missing: ["Reference check", "Income verification"], avatar: "MB" },
  { id: "a5", applicant: "Aisha Karim", email: "aisha.karim@gmail.com", unit: "Pentland Heights · #506", rent: 2950, submitted: "2 days ago", stage: "Review", docs: 8, docsTotal: 8, aiScore: 88, missing: [], avatar: "AK" },
  { id: "a6", applicant: "Henry Osei", email: "henry.osei@gmail.com", unit: "Fenway Outlook · #1801", rent: 4200, submitted: "2 days ago", stage: "Review", docs: 7, docsTotal: 8, aiScore: 79, missing: ["Pet documentation"], avatar: "HO" },
  { id: "a7", applicant: "Leila Hassan", email: "leila.h@me.com", unit: "Oakhaven · #208", rent: 2400, submitted: "3 days ago", stage: "Approved", docs: 8, docsTotal: 8, aiScore: 93, missing: [], avatar: "LH" },
  { id: "a8", applicant: "Daniel Voss", email: "dvoss@startmail.com", unit: "Marlowe Row · #309", rent: 2780, submitted: "3 days ago", stage: "Declined", docs: 8, docsTotal: 8, aiScore: 42, missing: [], avatar: "DV" },
  { id: "a9", applicant: "Priya Shah", email: "priya.shah@gmail.com", unit: "Elmwood Brook · #114", rent: 2620, submitted: "4 days ago", stage: "Screening", docs: 5, docsTotal: 8, aiScore: 81, missing: ["Pay stub", "Employer ref", "Bank statements"], avatar: "PS" },
  { id: "a10", applicant: "Kenji Tanaka", email: "kenji.t@gmail.com", unit: "Hammond Mews · #7", rent: 3400, submitted: "5 days ago", stage: "New", docs: 3, docsTotal: 8, aiScore: 0, missing: ["Photo ID", "Pay stub", "Bank statements", "Employer ref", "Co-signer"], avatar: "KT" },
];

const MAINTENANCE = [
  { id: "m1", title: "Water heater not heating", property: "Westmoreland · #208", category: "Plumbing", priority: "Urgent", status: "In progress", vendor: "Pacific HVAC", assigned: "Pacific HVAC", cost: 480, created: "Today, 9:14 AM", aiUrgency: "High — health code risk if >24h", sla: "12h", dueIn: "4h" },
  { id: "m2", title: "AC unit leaking in lobby", property: "Fenway Outlook · Lobby", category: "HVAC", priority: "Urgent", status: "Assigned", vendor: "Citywide HVAC Co.", assigned: "Citywide HVAC", cost: 0, created: "Today, 7:30 AM", aiUrgency: "High — water damage risk", sla: "8h", dueIn: "2h" },
  { id: "m3", title: "Dishwasher repair", property: "Marlowe Row · #112", category: "Appliance", priority: "Medium", status: "Scheduled", vendor: "Acme Appliance", assigned: "Acme Appliance", cost: 220, created: "Yesterday", aiUrgency: "Normal — non-essential", sla: "72h", dueIn: "2d" },
  { id: "m4", title: "Hallway light replacement (3rd fl)", property: "Granite Row · 3rd Floor", category: "Electrical", priority: "Low", status: "Open", vendor: "—", assigned: "Unassigned", cost: 0, created: "Yesterday", aiUrgency: "Low — cosmetic", sla: "5d", dueIn: "4d" },
  { id: "m5", title: "Garbage disposal jam", property: "Briarwood Lofts · #2A", category: "Plumbing", priority: "Medium", status: "In progress", vendor: "QuickFix Plumbing", assigned: "QuickFix Plumbing", cost: 145, created: "2 days ago", aiUrgency: "Normal", sla: "48h", dueIn: "1d" },
  { id: "m6", title: "Smoke detector battery", property: "Pentland Heights · #421", category: "Safety", priority: "Medium", status: "Completed", vendor: "In-house", assigned: "Maintenance Crew A", cost: 12, created: "2 days ago", aiUrgency: "Normal — safety", sla: "24h", dueIn: "Done" },
  { id: "m7", title: "Window seal replacement", property: "Oakhaven · #305", category: "Carpentry", priority: "Low", status: "Open", vendor: "—", assigned: "Unassigned", cost: 0, created: "3 days ago", aiUrgency: "Low", sla: "7d", dueIn: "4d" },
  { id: "m8", title: "Mold inspection request", property: "Granite Row · #418", category: "Inspection", priority: "Urgent", status: "Assigned", vendor: "MoldGuard Pros", assigned: "MoldGuard Pros", cost: 350, created: "4 days ago", aiUrgency: "High — health risk", sla: "24h", dueIn: "Overdue 6h" },
  { id: "m9", title: "Hallway carpet stain", property: "Hammond Mews · Common", category: "Cleaning", priority: "Low", status: "Completed", vendor: "Sparkle Co.", assigned: "Sparkle Co.", cost: 85, created: "5 days ago", aiUrgency: "Low", sla: "5d", dueIn: "Done" },
];

const COMPLIANCE = [
  { id: "c1", title: "Annual Fire Safety Inspection", property: "Westmoreland Place", type: "Inspection", dueDate: "May 28, 2026", dueIn: "7 days", risk: "high", status: "Pending", docs: 2 },
  { id: "c2", title: "Lead Paint Certification Renewal", property: "Marlowe Row", type: "Certification", dueDate: "Jun 4, 2026", dueIn: "14 days", risk: "high", status: "Documents needed", docs: 1 },
  { id: "c3", title: "Elevator Safety Permit", property: "Fenway Outlook", type: "Permit", dueDate: "Jun 12, 2026", dueIn: "22 days", risk: "medium", status: "In review", docs: 4 },
  { id: "c4", title: "Smoke Alarm Compliance Audit", property: "Granite Row", type: "Audit", dueDate: "May 23, 2026", dueIn: "2 days", risk: "high", status: "Pending", docs: 3 },
  { id: "c5", title: "Lease Term Compliance Review", property: "All properties", type: "Review", dueDate: "Jun 30, 2026", dueIn: "40 days", risk: "low", status: "Scheduled", docs: 12 },
  { id: "c6", title: "Pool Operator Certification", property: "Pentland Heights", type: "Certification", dueDate: "Jul 14, 2026", dueIn: "54 days", risk: "medium", status: "In review", docs: 2 },
  { id: "c7", title: "ADA Compliance Audit", property: "Briarwood Lofts", type: "Audit", dueDate: "May 25, 2026", dueIn: "4 days", risk: "high", status: "Documents needed", docs: 5 },
  { id: "c8", title: "Property Tax Filing Q2", property: "All properties", type: "Filing", dueDate: "Jun 15, 2026", dueIn: "25 days", risk: "medium", status: "In progress", docs: 8 },
];

const LEADS = [
  { id: "l1", name: "Olivia Brennan", source: "Zillow", score: 92, agent: "Anita Reyes", followup: "Today, 3:00 PM", interest: "Marlowe Row · 2BR", budget: 2800, commission: 1800, stage: "Tour scheduled", action: "Confirm tour reminder" },
  { id: "l2", name: "Ethan Park", source: "Apartments.com", score: 88, agent: "Daniel Cho", followup: "Tomorrow", interest: "Fenway Outlook · 1BR", budget: 3500, commission: 2200, stage: "Tour scheduled", action: "Send floorplan PDF" },
  { id: "l3", name: "Naomi Frost", source: "Referral", score: 95, agent: "Priya Mehta", followup: "Today, 5:30 PM", interest: "Granite Row · 3BR", budget: 3200, commission: 2400, stage: "Application sent", action: "Follow up on app status" },
  { id: "l4", name: "Liam Walsh", source: "Website", score: 67, agent: "Anita Reyes", followup: "Friday", interest: "Oakhaven · Studio", budget: 1900, commission: 1100, stage: "Nurture", action: "Send neighborhood guide" },
  { id: "l5", name: "Reina Costa", source: "Zillow", score: 81, agent: "Daniel Cho", followup: "Today, 1:00 PM", interest: "Westmoreland · 2BR", budget: 2700, commission: 1700, stage: "Initial contact", action: "Schedule tour" },
  { id: "l6", name: "Joel Akinwumi", source: "Walk-in", score: 76, agent: "Priya Mehta", followup: "Wednesday", interest: "Briarwood Lofts · Loft", budget: 3100, commission: 2000, stage: "Application sent", action: "Verify employment" },
  { id: "l7", name: "Tessa Quinn", source: "Referral", score: 84, agent: "Anita Reyes", followup: "Monday", interest: "Pentland Heights · 2BR", budget: 2900, commission: 1900, stage: "Nurture", action: "Re-engage with promo" },
  { id: "l8", name: "Anders Vidal", source: "Apartments.com", score: 58, agent: "Daniel Cho", followup: "Next week", interest: "Hammond Mews · 3BR", budget: 3300, commission: 2100, stage: "Cold", action: "Drop or re-qualify" },
];

const APP_STAGES = ["New", "Screening", "Review", "Approved", "Declined"];
const LEAD_STAGES = ["Initial contact", "Tour scheduled", "Application sent", "Nurture", "Cold"];

const REVENUE_TREND = [
  { month: "Dec", revenue: 1058200, expense: 421400 },
  { month: "Jan", revenue: 1082300, expense: 418900 },
  { month: "Feb", revenue: 1104800, expense: 432100 },
  { month: "Mar", revenue: 1128400, expense: 425700 },
  { month: "Apr", revenue: 1147900, expense: 438200 },
  { month: "May", revenue: 1158400, expense: 441600 },
];

const OCCUPANCY_TREND = [
  { month: "Dec", rate: 91.2 },
  { month: "Jan", rate: 91.8 },
  { month: "Feb", rate: 92.4 },
  { month: "Mar", rate: 93.1 },
  { month: "Apr", rate: 93.6 },
  { month: "May", rate: 93.9 },
];

const OCCUPANCY_BY_PROPERTY = PROPERTIES.slice(0, 6).map(p => ({
  name: p.name.split(" ")[0],
  occupied: p.occupied,
  vacant: p.units - p.occupied,
}));

const UNIT_BREAKDOWN = [
  { name: "Occupied", value: 322, color: "var(--success)" },
  { name: "Vacant — listed", value: 18, color: "var(--info)" },
  { name: "Vacant — turnover", value: 7, color: "var(--warning)" },
  { name: "Off-market", value: 3, color: "var(--neutral)" },
];

const ACTIVITY = [
  { id: 1, type: "approved", text: "Sofia Cabrera's application approved", time: "12 min ago", icon: "CheckCircle", color: "var(--success)" },
  { id: 2, type: "alert", text: "ADA Compliance Audit due in 4 days at Briarwood Lofts", time: "1 hr ago", icon: "AlertTriangle", color: "var(--danger)" },
  { id: 3, type: "maintenance", text: "Mold inspection assigned to MoldGuard Pros", time: "2 hr ago", icon: "Wrench", color: "var(--warning)" },
  { id: 4, type: "lead", text: "Naomi Frost moved to Application sent", time: "3 hr ago", icon: "Target", color: "var(--info)" },
  { id: 5, type: "ai", text: "Monthly investor summary generated", time: "5 hr ago", icon: "Sparkles", color: "var(--accent-text)" },
];

Object.assign(window, {
  PROPERTIES, APPLICATIONS, MAINTENANCE, COMPLIANCE, LEADS,
  APP_STAGES, LEAD_STAGES,
  REVENUE_TREND, OCCUPANCY_TREND, OCCUPANCY_BY_PROPERTY, UNIT_BREAKDOWN,
  ACTIVITY,
});
