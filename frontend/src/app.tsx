import { useMemo, useState } from "react"
import { AppShell } from "@/layouts/app-shell"
import { ApplicationDetailPage } from "@/pages/application-detail-page"
import { DashboardPage } from "@/pages/dashboard-page"
import { PlaceholderPage } from "@/pages/placeholder-page"
import type { PageId } from "@/types/navigation"
import { usePageTitle } from "@/hooks/use-page-title"

const pageMeta: Record<PageId, { title: string; subtitle: string; description: string }> = {
  dashboard: {
    title: "Dashboard",
    subtitle: "Portfolio command center",
    description: "Portfolio KPIs, AI insights, and operational priorities.",
  },
  properties: {
    title: "Properties",
    subtitle: "Property management",
    description: "Manage property records, filters, and portfolio-level details.",
  },
  units: {
    title: "Units",
    subtitle: "Unit inventory",
    description: "Track unit status, rent, tenant assignment, and lease timing.",
  },
  applications: {
    title: "Tenant Applications",
    subtitle: "Application pipeline",
    description: "Review applicant details, document status, and AI review signals.",
  },
  documents: {
    title: "Documents",
    subtitle: "Document library",
    description: "Upload and manage leases, rent rolls, IDs, and compliance files.",
  },
  "ai-extraction": {
    title: "AI Extraction",
    subtitle: "Document intelligence",
    description: "Extract structured data from uploaded documents through backend AI workflows.",
  },
  maintenance: {
    title: "Maintenance",
    subtitle: "Work orders",
    description: "Prioritize requests, assign vendors, and track costs.",
  },
  compliance: {
    title: "Compliance",
    subtitle: "Deadlines and risk",
    description: "Monitor requirements, documents, risk levels, and due dates.",
  },
  reports: {
    title: "Reports",
    subtitle: "Investor reporting",
    description: "Generate operating reports, charts, and export-ready summaries.",
  },
  "ai-assistant": {
    title: "AI Assistant",
    subtitle: "Operations copilot",
    description: "Ask questions and generate summaries using backend AI services.",
  },
}

export function App() {
  const [activePage, setActivePage] = useState<PageId>("dashboard")
  const meta = pageMeta[activePage]
  usePageTitle(meta.title)

  const page = useMemo(() => {
    if (activePage === "dashboard") return <DashboardPage />
    if (activePage === "applications") return <ApplicationDetailPage />
    return <PlaceholderPage title={meta.title} description={meta.description} />
  }, [activePage, meta.description, meta.title])

  return (
    <AppShell activePage={activePage} title={meta.title} subtitle={meta.subtitle} onNavigate={setActivePage}>
      {page}
    </AppShell>
  )
}
