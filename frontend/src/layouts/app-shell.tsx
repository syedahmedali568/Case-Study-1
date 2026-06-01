import { type ReactNode, useEffect, useRef, useState } from "react"
import {
  BarChart3,
  Bell,
  Building2,
  ChevronDown,
  DoorOpen,
  ExternalLink,
  FileSearch,
  FileText,
  Home,
  LogOut,
  PanelLeft,
  Paperclip,
  Plus,
  Search,
  Send,
  Settings as SettingsIcon,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  Wrench,
  X,
} from "lucide-react"
import { useAuth } from "@/features/auth/context"
import { sendChat } from "@/features/ai-chat/api"
import { Avatar, BrandMark } from "@/components/ui/primitives"
import type { NavItem, PageId } from "@/types/navigation"

const ROLE_LABEL: Record<string, string> = {
  admin: "Administrator",
  ops_manager: "Ops Manager",
  property_manager: "Property Manager",
  leasing_agent: "Leasing Agent",
  viewer: "Viewer",
}

export const navItems: NavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: Home },
  { id: "properties", label: "Properties", icon: Building2 },
  { id: "units", label: "Units", icon: DoorOpen },
  { id: "applications", label: "Tenant Applications", icon: Users, badge: "4" },
  { id: "documents", label: "Documents", icon: FileText },
  { id: "ai-extraction", label: "AI Extraction", icon: FileSearch },
  { id: "maintenance", label: "Maintenance", icon: Wrench, badge: "2" },
  { id: "compliance", label: "Compliance", icon: ShieldCheck, badge: "3" },
  { id: "leads", label: "Leads & Leasing", icon: Target },
  { id: "reports", label: "Investor Reports", icon: BarChart3 },
  { id: "ai-assistant", label: "AI Assistant", icon: Sparkles },
]

const PAGE_CRUMBS: Record<PageId, string[]> = {
  dashboard: ["Operations", "Overview"],
  properties: ["Portfolio"],
  units: ["Portfolio", "Units"],
  applications: ["Leasing"],
  documents: ["Operations"],
  "ai-extraction": ["Operations", "AI"],
  maintenance: ["Operations"],
  compliance: ["Operations"],
  leads: ["Leasing"],
  reports: ["Reporting"],
  "ai-assistant": ["Workspace"],
}

type AppShellProps = {
  activePage: PageId
  title: string
  onNavigate: (page: PageId) => void
  children: ReactNode
  onNewProperty?: () => void
}

export function AppShell({ activePage, title, onNavigate, children, onNewProperty }: AppShellProps) {
  const [collapsed, setCollapsed] = useState(false)
  const [aiOpen, setAiOpen] = useState(false)
  const crumb = PAGE_CRUMBS[activePage] ?? ["Workspace"]

  return (
    <div className={`app ${collapsed ? "sidebar-collapsed" : ""} ${aiOpen ? "ai-open" : ""}`}>
      <Sidebar activePage={activePage} onNavigate={onNavigate} collapsed={collapsed} />

      <main className="main">
        <Header
          title={title}
          crumb={crumb}
          onCollapseToggle={() => setCollapsed((value) => !value)}
          onNewProperty={onNewProperty ?? (() => onNavigate("properties"))}
          aiOpen={aiOpen}
          onAIToggle={() => setAiOpen((value) => !value)}
        />
        <div className="page" data-screen-label={activePage}>
          {children}
        </div>
      </main>

      {aiOpen ? (
        <AIPanel
          onClose={() => setAiOpen(false)}
          onOpenFullChat={() => {
            setAiOpen(false)
            onNavigate("ai-assistant")
          }}
        />
      ) : null}
    </div>
  )
}

function Sidebar({
  activePage,
  onNavigate,
  collapsed,
}: {
  activePage: PageId
  onNavigate: (page: PageId) => void
  collapsed: boolean
}) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <BrandMark />
        <div className="brand-name-wrap">
          <div className="brand-name">EstateOps</div>
          <div className="brand-sub">AI · Operations Platform</div>
        </div>
      </div>

      <nav className="nav">
        <div className="nav-section-label">Workspace</div>
        <NavButton item={navItems[0]} activePage={activePage} onNavigate={onNavigate} collapsed={collapsed} />

        <div className="nav-section-label">Portfolio</div>
        {navItems.slice(1, 3).map((item) => (
          <NavButton key={item.id} item={item} activePage={activePage} onNavigate={onNavigate} collapsed={collapsed} />
        ))}

        <div className="nav-section-label">Operations</div>
        {navItems.slice(3, 10).map((item) => (
          <NavButton key={item.id} item={item} activePage={activePage} onNavigate={onNavigate} collapsed={collapsed} />
        ))}

        <div className="nav-section-label">Intelligence</div>
        <NavButton item={navItems[10]} activePage={activePage} onNavigate={onNavigate} collapsed={collapsed} />
      </nav>

      <div className="sidebar-footer">
        <button className="nav-item">
          <SettingsIcon size={17} className="nav-icon" />
          <span className="nav-label">Settings</span>
        </button>
      </div>
    </aside>
  )
}

function NavButton({
  item,
  activePage,
  onNavigate,
  collapsed,
}: {
  item: NavItem
  activePage: PageId
  onNavigate: (page: PageId) => void
  collapsed: boolean
}) {
  return (
    <button
      className={`nav-item ${activePage === item.id ? "active" : ""}`}
      onClick={() => onNavigate(item.id)}
      title={collapsed ? item.label : undefined}
    >
      <item.icon size={17} className="nav-icon" />
      <span className="nav-label">{item.label}</span>
      {item.badge ? <span className="nav-badge">{item.badge}</span> : null}
    </button>
  )
}

function Header({
  title,
  crumb,
  onCollapseToggle,
  onNewProperty,
  aiOpen,
  onAIToggle,
}: {
  title: string
  crumb: string[]
  onCollapseToggle: () => void
  onNewProperty: () => void
  aiOpen: boolean
  onAIToggle: () => void
}) {
  return (
    <header className="header">
      <button className="icon-btn" onClick={onCollapseToggle} title="Toggle sidebar">
        <PanelLeft size={16} />
      </button>

      <div className="header-crumb">
        {crumb.map((segment, index) => (
          <span key={`${segment}-${index}`}>
            <span>{segment}</span>
            <span className="crumb-sep">/</span>
          </span>
        ))}
        <span className="header-title">{title}</span>
      </div>

      <div className="header-spacer" />

      <div className="search-input">
        <Search size={14} />
        <input placeholder="Search properties, tenants, units…" />
        <span className="search-kbd">⌘K</span>
      </div>

      <button className="icon-btn" onClick={onNewProperty} title="Quick action — new property">
        <Plus size={16} />
      </button>

      <button className="icon-btn" title="Notifications">
        <Bell size={16} />
        <span className="dot" />
      </button>

      <button
        className={`icon-btn ${aiOpen ? "ai-on" : ""}`}
        onClick={onAIToggle}
        title="Toggle AI panel"
        style={
          aiOpen
            ? {
                background: "var(--accent-soft)",
                color: "var(--accent-text)",
                borderColor: "color-mix(in oklab, var(--accent) 30%, transparent)",
              }
            : undefined
        }
      >
        <Sparkles size={16} />
      </button>

      <div style={{ width: 1, alignSelf: "stretch", background: "var(--border)", margin: "0 4px" }} />

      <UserMenu />
    </header>
  )
}

function UserMenu() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handle(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false)
    }
    if (open) {
      document.addEventListener("mousedown", handle)
      return () => document.removeEventListener("mousedown", handle)
    }
  }, [open])

  if (!user) return null

  const initials = user.initials || user.name.split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase()
  const roleLabel = ROLE_LABEL[user.role] ?? user.role

  return (
    <div ref={ref} style={{ position: "relative" }}>
      <button
        onClick={() => setOpen((value) => !value)}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: 0,
          background: "none",
          border: "none",
          cursor: "pointer",
          color: "inherit",
        }}
      >
        <Avatar initials={initials} size={30} />
        <div style={{ lineHeight: 1.2, textAlign: "left" }}>
          <div style={{ fontSize: 12.5, fontWeight: 600 }}>{user.name}</div>
          <div className="text-xs text-muted">{roleLabel}</div>
        </div>
        <ChevronDown size={14} style={{ color: "var(--text-3)" }} />
      </button>
      {open ? (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 6px)",
            right: 0,
            minWidth: 220,
            background: "var(--card)",
            border: "1px solid var(--border)",
            borderRadius: 10,
            boxShadow: "var(--shadow-lg)",
            padding: 8,
            zIndex: 50,
          }}
        >
          <div style={{ padding: "8px 10px", borderBottom: "1px solid var(--border)", marginBottom: 4 }}>
            <div className="text-strong" style={{ fontSize: 13 }}>{user.name}</div>
            <div className="text-xs text-muted">{user.email}</div>
            <div className="text-xs" style={{ color: "var(--accent-text)", marginTop: 2 }}>{roleLabel}</div>
          </div>
          <button
            onClick={() => {
              setOpen(false)
              logout()
            }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              width: "100%",
              padding: "8px 10px",
              background: "none",
              border: "none",
              borderRadius: 6,
              fontSize: 13,
              color: "var(--danger)",
              cursor: "pointer",
            }}
            onMouseEnter={(event) => (event.currentTarget.style.background = "var(--danger-tint)")}
            onMouseLeave={(event) => (event.currentTarget.style.background = "none")}
          >
            <LogOut size={14} />
            Sign out
          </button>
        </div>
      ) : null}
    </div>
  )
}

type ChatMessage = { role: "user" | "bot"; text: string; refs?: string[] }

function AIPanel({ onClose, onOpenFullChat }: { onClose: () => void; onOpenFullChat: () => void }) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "bot",
      text:
        "I can help you operate your portfolio. Try a question below, or ask anything about properties, tenants, leases, or maintenance.",
    },
  ])
  const [input, setInput] = useState("")
  const [thinking, setThinking] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.parentElement?.scrollTo({ top: 99999, behavior: "smooth" })
  }, [messages, thinking])

  async function send(text: string) {
    if (!text.trim()) return
    setMessages((current) => [...current, { role: "user", text }])
    setInput("")
    setThinking(true)
    try {
      const data = await sendChat(text)
      setMessages((current) => [
        ...current,
        { role: "bot", text: data.answer ?? "(no response)", refs: data.data_sources },
      ])
    } catch (error) {
      setMessages((current) => [
        ...current,
        { role: "bot", text: error instanceof Error ? error.message : "Request failed" },
      ])
    } finally {
      setThinking(false)
    }
  }

  const suggestions = [
    "Which units are vacant?",
    "Which applications are missing documents?",
    "Show high-risk compliance items",
    "Which maintenance requests are urgent?",
    "Generate monthly investor summary",
  ]

  return (
    <div className="ai-panel">
      <div className="ai-panel-h">
        <div className="flex items-center gap-2">
          <div className="ai-avatar">
            <Sparkles size={14} />
          </div>
          <div>
            <div style={{ fontSize: 13.5, fontWeight: 600 }}>EstateOps AI</div>
            <div className="text-xs text-muted" style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--success)" }} />
              Online · grounded in your data
            </div>
          </div>
        </div>
        <div className="flex gap-1">
          <button className="icon-btn" onClick={onOpenFullChat} title="Open in full chat" style={{ width: 30, height: 30 }}>
            <ExternalLink size={14} />
          </button>
          <button className="icon-btn" onClick={onClose} title="Close" style={{ width: 30, height: 30 }}>
            <X size={14} />
          </button>
        </div>
      </div>

      <div className="ai-panel-body">
        {messages.map((message, index) => (
          <div className={`ai-msg ${message.role}`} key={index}>
            {message.role === "bot" ? (
              <div className="ai-avatar">
                <Sparkles size={13} />
              </div>
            ) : null}
            <div>
              <div className={`ai-bubble ${message.role}`}>{message.text}</div>
              {message.refs && message.refs.length > 0 ? (
                <div className="mt-2 flex gap-1" style={{ flexWrap: "wrap" }}>
                  {message.refs.map((ref, refIndex) => (
                    <span key={refIndex} className="badge outline" style={{ fontSize: 11 }}>
                      <Paperclip size={10} />
                      {ref}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        ))}
        {thinking ? (
          <div className="ai-msg">
            <div className="ai-avatar">
              <Sparkles size={13} />
            </div>
            <div className="ai-bubble bot">
              <span className="thinking-dots">
                <span />
                <span />
                <span />
              </span>
            </div>
          </div>
        ) : null}
        {messages.length <= 1 ? (
          <div className="mt-2">
            <div className="text-xs text-muted mb-2">Try one of these:</div>
            {suggestions.map((suggestion, index) => (
              <button className="suggestion" key={index} onClick={() => void send(suggestion)}>
                {suggestion}
              </button>
            ))}
          </div>
        ) : null}
        <div ref={endRef} />
      </div>

      <div className="ai-panel-foot">
        <div className="search-input" style={{ width: "100%" }}>
          <Sparkles size={14} />
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") void send(input)
            }}
            placeholder="Ask EstateOps AI…"
          />
          <button
            className="icon-btn"
            onClick={() => void send(input)}
            style={{ width: 28, height: 28, background: "var(--accent)", color: "white", border: "none" }}
          >
            <Send size={13} />
          </button>
        </div>
      </div>

      <style>{`
        .thinking-dots { display: inline-flex; gap: 3px; }
        .thinking-dots span {
          width: 5px; height: 5px; border-radius: 50%;
          background: var(--text-3);
          animation: bounce 1.2s infinite ease-in-out;
        }
        .thinking-dots span:nth-child(2) { animation-delay: 0.16s; }
        .thinking-dots span:nth-child(3) { animation-delay: 0.32s; }
        @keyframes bounce { 0%, 80%, 100% { opacity: 0.3; transform: scale(0.9); } 40% { opacity: 1; transform: scale(1.1); } }
      `}</style>
    </div>
  )
}
