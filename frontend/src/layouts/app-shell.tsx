import type { ReactNode } from "react"
import {
  BarChart3,
  Bell,
  Building2,
  FileSearch,
  FileText,
  Home,
  Inbox,
  MessageSquareText,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  Wrench,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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
  return (
    <div className="grid min-h-screen grid-cols-[260px_1fr]">
      <aside className="border-r border-border bg-primary text-primary-foreground">
        <div className="flex h-16 items-center gap-3 border-b border-white/10 px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary text-white shadow-sm">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <div className="font-semibold">EstateOps AI</div>
            <div className="text-xs text-slate-300">Operations platform</div>
          </div>
        </div>
        <nav className="space-y-1 p-3">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={[
                "flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm transition-colors",
                activePage === item.id
                  ? "bg-white text-primary shadow-sm"
                  : "text-slate-300 hover:bg-white/10 hover:text-white",
              ].join(" ")}
            >
              <item.icon className="h-4 w-4" />
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
              {item.badge ? (
                <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold text-white">{item.badge}</span>
              ) : null}
            </button>
          ))}
        </nav>
      </aside>
      <div className="min-w-0">
        <header className="flex h-16 items-center justify-between border-b border-border bg-card/80 px-6 backdrop-blur">
          <div>
            <div className="text-sm font-semibold">{title}</div>
            <div className="text-xs text-muted-foreground">{subtitle}</div>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative w-[340px]">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input className="pl-9" placeholder="Search properties, tenants, documents..." />
            </div>
            <Button variant="secondary" size="icon" aria-label="Notifications">
              <Bell className="h-4 w-4" />
            </Button>
            <Button>
              <Sparkles className="h-4 w-4" />
              Ask AI
            </Button>
          </div>
        </header>
        <main className="h-[calc(100vh-4rem)] overflow-auto p-6">{children}</main>
      </div>
    </div>
  )
}
