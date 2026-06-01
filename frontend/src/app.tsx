import { useMemo, useState } from "react"
import { AppShell } from "@/layouts/app-shell"
import { AIChatPage } from "@/features/ai-chat/ai-chat-page"
import { AIExtractionPage } from "@/features/ai-extraction/ai-extraction-page"
import { ApplicationsListPage } from "@/features/applications/applications-page"
import { useAuth } from "@/features/auth/context"
import { LoginPage } from "@/features/auth/login-page"
import { CompliancePage } from "@/features/compliance/compliance-page"
import { DashboardPage } from "@/pages/dashboard-page"
import { DocumentsPage } from "@/features/documents/documents-page"
import { LeadsPage } from "@/features/leads/leads-page"
import { MaintenancePage } from "@/features/maintenance/maintenance-page"
import { PropertiesPage } from "@/pages/properties-page"
import { ReportsPage } from "@/features/reports/reports-page"
import { UnitsPage } from "@/features/units/units-page"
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
  leads: {
    title: "Leads & Leasing",
    subtitle: "Leasing pipeline",
    description: "Manage renter, buyer, seller, and investor leads with AI scoring.",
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
  const { user } = useAuth()
  const [activePage, setActivePage] = useState<PageId>("dashboard")
  const meta = pageMeta[activePage]
  usePageTitle(user ? meta.title : "Sign in")

  const page = useMemo(() => {
    switch (activePage) {
      case "dashboard":
        return <DashboardPage />
      case "properties":
        return <PropertiesPage />
      case "units":
        return <UnitsPage />
      case "applications":
        return <ApplicationsListPage />
      case "documents":
        return <DocumentsPage />
      case "ai-extraction":
        return <AIExtractionPage />
      case "maintenance":
        return <MaintenancePage />
      case "compliance":
        return <CompliancePage />
      case "leads":
        return <LeadsPage />
      case "reports":
        return <ReportsPage />
      case "ai-assistant":
        return <AIChatPage />
    }
  }, [activePage])

  if (!user) return <LoginPage />

  return (
    <AppShell activePage={activePage} title={meta.title} onNavigate={setActivePage}>
      {page}
    </AppShell>
  )
}
