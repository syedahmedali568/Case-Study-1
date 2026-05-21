import { useState, type ReactNode } from "react"
import {
  BarChart3,
  Bell,
  Building2,
  ChevronDown,
  FileSearch,
  FileText,
  Home,
  Inbox,
  PanelLeft,
  Plus,
  MessageSquareText,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  Wrench,
} from "lucide-react"
import type { NavItem, PageId } from "@/types/navigation"

export const navItems: NavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: Home },
  { id: "properties", label: "Properties", icon: Building2 },
  { id: "units", label: "Units", icon: Inbox },
  { id: "applications", label: "Tenant Applications", icon: Users },
  { id: "documents", label: "Documents", icon: FileText },
  { id: "ai-extraction", label: "AI Extraction", icon: FileSearch },
  { id: "maintenance", label: "Maintenance", icon: Wrench },
  { id: "compliance", label: "Compliance", icon: ShieldCheck },
  { id: "reports", label: "Reports", icon: BarChart3 },
  { id: "ai-assistant", label: "AI Assistant", icon: MessageSquareText },
]

type AppShellProps = {
  activePage: PageId
  title: string
  subtitle: string
  onNavigate: (page: PageId) => void
  children: ReactNode
}

export function AppShell({ activePage, title, subtitle, onNavigate, children }: AppShellProps) {
  const [collapsed, setCollapsed] = useState(false)
  const crumbs = subtitle.includes("Portfolio")
    ? ["Portfolio"]
    : subtitle.includes("Application")
      ? ["Leasing"]
      : subtitle.includes("report")
        ? ["Reporting"]
        : ["Operations"]

  return (
    <div className={`eo-app accent-emerald ${collapsed ? "sidebar-collapsed" : ""}`}>
      <aside className="eo-sidebar">
        <div className="eo-sidebar-brand">
          <div className="eo-brand-mark">
            <Building2 className="h-4 w-4" />
          </div>
          <div className="eo-brand-copy">
            <div className="eo-brand-name">EstateOps</div>
            <div className="eo-brand-sub">AI / Operations Platform</div>
          </div>
        </div>

        <nav className="eo-nav">
          <div className="eo-nav-section">Workspace</div>
          <NavButton item={navItems[0]} activePage={activePage} onNavigate={onNavigate} />

          <div className="eo-nav-section">Portfolio</div>
          {navItems.slice(1, 3).map((item) => (
            <NavButton key={item.id} item={item} activePage={activePage} onNavigate={onNavigate} />
          ))}

          <div className="eo-nav-section">Operations</div>
          {navItems.slice(3, 9).map((item) => (
            <NavButton key={item.id} item={item} activePage={activePage} onNavigate={onNavigate} />
          ))}

          <div className="eo-nav-section">Intelligence</div>
          <NavButton item={navItems[9]} activePage={activePage} onNavigate={onNavigate} />
        </nav>

        <div className="eo-sidebar-footer">
          <div className="eo-usage-card">
            <div className="eo-usage-title">AI usage this month</div>
            <div className="eo-usage-row">
              <span>6.4k of 10k credits</span>
              <strong>64%</strong>
            </div>
            <div className="eo-usage-bar"><div /></div>
            <div className="eo-usage-row">Resets May 31</div>
          </div>
        </div>
      </aside>

      <div className="eo-main">
        <header className="eo-header">
          <button className="eo-icon-btn" onClick={() => setCollapsed((value) => !value)} title="Toggle sidebar">
            <PanelLeft className="h-4 w-4" />
          </button>

          <div className="eo-header-crumb">
            {crumbs.map((crumb) => (
              <span key={crumb}>{crumb}</span>
            ))}
            <span>/</span>
            <span className="eo-header-title">{title}</span>
          </div>

          <div className="eo-header-spacer" />

          <div className="eo-search">
            <Search className="h-3.5 w-3.5" />
            <input placeholder="Search properties, tenants, units..." />
            <span className="eo-search-kbd">Ctrl K</span>
          </div>

          <button className="eo-icon-btn" title="Quick action - new property">
            <Plus className="h-4 w-4" />
          </button>

          <button className="eo-icon-btn" title="Notifications">
            <Bell className="h-4 w-4" />
            <span className="eo-dot" />
          </button>

          <button className="eo-icon-btn" title="Toggle AI panel">
            <Sparkles className="h-4 w-4" />
          </button>

          <div style={{ width: 1, alignSelf: "stretch", background: "var(--border)", margin: "0 4px" }} />

          <div className="flex cursor-pointer items-center gap-2">
            <div className="eo-avatar">AR</div>
            <div style={{ lineHeight: 1.2 }}>
              <div style={{ fontSize: 12.5, fontWeight: 600 }}>Anita Reyes</div>
              <div style={{ color: "var(--text-3)", fontSize: 11.5 }}>Ops Manager</div>
            </div>
            <ChevronDown className="h-3.5 w-3.5" style={{ color: "var(--text-3)" }} />
          </div>
        </header>
        <main className="eo-page">{children}</main>
      </div>
    </div>
  )
}

function NavButton({
  item,
  activePage,
  onNavigate,
}: {
  item: NavItem
  activePage: PageId
  onNavigate: (page: PageId) => void
}) {
  return (
    <button
      onClick={() => onNavigate(item.id)}
      className={`eo-nav-item ${activePage === item.id ? "active" : ""}`}
      title={item.label}
    >
      <item.icon className="eo-nav-icon" />
      <span className="eo-nav-label">{item.label}</span>
      {item.badge ? <span className="eo-nav-badge">{item.badge}</span> : null}
    </button>
  )
}
