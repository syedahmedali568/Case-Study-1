import { type ButtonHTMLAttributes, type ReactNode, useEffect, useState } from "react"
import {
  ArrowDown,
  ArrowUp,
  Building2,
  ChevronDown,
  CheckCircle2,
  Paperclip,
  Sparkles,
  X,
} from "lucide-react"

type BtnVariant = "primary" | "secondary" | "ghost" | "accent"
type BtnSize = "sm" | "md" | "lg"

export function Btn({
  variant = "secondary",
  size = "md",
  icon,
  iconRight,
  children,
  className,
  ...rest
}: {
  variant?: BtnVariant
  size?: BtnSize
  icon?: ReactNode
  iconRight?: ReactNode
  children?: ReactNode
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  const variantClass =
    variant === "primary"
      ? "btn-primary"
      : variant === "secondary"
        ? "btn-secondary"
        : variant === "ghost"
          ? "btn-ghost"
          : "btn-accent"
  const sizeClass = size === "sm" ? "btn-sm" : size === "lg" ? "btn-lg" : ""
  return (
    <button className={["btn", variantClass, sizeClass, className].filter(Boolean).join(" ")} {...rest}>
      {icon ? <span className="btn-icon-left">{icon}</span> : null}
      {children}
      {iconRight ? <span style={{ marginLeft: -2 }}>{iconRight}</span> : null}
    </button>
  )
}

type Tone = "neutral" | "success" | "info" | "warning" | "danger"

export function Badge({ tone = "neutral", dot, children }: { tone?: Tone; dot?: boolean; children: ReactNode }) {
  return (
    <span className={`badge ${tone}`}>
      {dot ? <span className="dot" /> : null}
      {children}
    </span>
  )
}

export function statusTone(value: string | null | undefined): Tone {
  const s = String(value ?? "").toLowerCase()
  if (["active", "approved", "completed", "occupied", "healthy", "done", "paid", "converted"].includes(s)) return "success"
  if (
    [
      "screening",
      "review",
      "in review",
      "in progress",
      "in_progress",
      "scheduled",
      "assigned",
      "tour scheduled",
      "application sent",
      "application_started",
      "lease-up",
      "reviewing",
      "contacted",
      "qualified",
      "showing_scheduled",
      "waiting_vendor",
    ].includes(s)
  )
    return "info"
  if (
    [
      "pending",
      "warning",
      "documents needed",
      "missing_documents",
      "new",
      "initial contact",
      "nurture",
      "open",
      "submitted",
      "draft",
    ].includes(s)
  )
    return "warning"
  if (["urgent", "overdue", "risk", "declined", "cold", "high", "critical", "rejected", "lost", "cancelled", "failed"].includes(s)) return "danger"
  return "neutral"
}

export function riskTone(r: string | null | undefined): Tone {
  const s = String(r ?? "").toLowerCase()
  if (s === "high" || s === "critical") return "danger"
  if (s === "medium") return "warning"
  return "success"
}

export function priorityTone(p: string | null | undefined): Tone {
  const s = String(p ?? "").toLowerCase()
  if (s === "urgent" || s === "high") return "danger"
  if (s === "medium") return "warning"
  return "neutral"
}

export function StatusBadge({ status }: { status: string }) {
  return (
    <Badge tone={statusTone(status)} dot>
      {status}
    </Badge>
  )
}

export function Progress({ value, max = 100, tone }: { value: number; max?: number; tone?: string }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100))
  return (
    <div className={`progress ${tone ?? ""}`}>
      <div style={{ width: `${pct}%` }} />
    </div>
  )
}

export function AIMark({ children = "AI" }: { children?: ReactNode }) {
  return (
    <span className="ai-mark">
      <span>{children}</span>
    </span>
  )
}

export function AICard({
  title = "AI insights",
  subtitle,
  action,
  children,
}: {
  title?: ReactNode
  subtitle?: ReactNode
  action?: ReactNode
  children?: ReactNode
}) {
  return (
    <div className="ai-card">
      <div className="flex items-start justify-between mb-3" style={{ gap: 12 }}>
        <div className="flex items-start gap-3" style={{ minWidth: 0 }}>
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: 8,
              background: "linear-gradient(135deg, var(--accent), var(--accent-deep))",
              display: "grid",
              placeItems: "center",
              color: "white",
              flexShrink: 0,
            }}
          >
            <Sparkles size={15} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="flex items-center gap-2" style={{ flexWrap: "wrap" }}>
              <strong style={{ fontSize: 14, letterSpacing: "-0.005em" }}>{title}</strong>
              <AIMark>AI generated</AIMark>
            </div>
            {subtitle ? <div className="text-xs text-muted mt-1">{subtitle}</div> : null}
          </div>
        </div>
        {action}
      </div>
      {children}
    </div>
  )
}

export function KPI({
  label,
  value,
  delta,
  deltaDir = "up",
  icon,
  sparkData,
  tone,
}: {
  label: ReactNode
  value: ReactNode
  delta?: ReactNode
  deltaDir?: "up" | "down" | "flat"
  icon?: ReactNode
  sparkData?: number[]
  tone?: string
}) {
  const arrow =
    deltaDir === "up" ? <ArrowUp size={11} strokeWidth={2.2} /> : deltaDir === "down" ? <ArrowDown size={11} strokeWidth={2.2} /> : null
  return (
    <div className="kpi">
      <div className="kpi-label">
        {icon ? <span className="kpi-icon">{icon}</span> : null}
        <span>{label}</span>
      </div>
      <div className="kpi-value">{value}</div>
      <div className="kpi-meta">
        {delta != null ? (
          <span className={`kpi-delta ${deltaDir}`}>
            {arrow}
            {delta}
          </span>
        ) : null}
        {delta != null ? <span className="text-muted">vs last month</span> : null}
      </div>
      {sparkData ? <Spark data={sparkData} tone={tone} /> : null}
    </div>
  )
}

export function Spark({ data, tone = "var(--accent)" }: { data: number[]; tone?: string }) {
  const w = 88
  const h = 28
  const min = Math.min(...data)
  const max = Math.max(...data)
  const r = max - min || 1
  const pts = data.map((v, i) => [(i / (data.length - 1)) * w, h - ((v - min) / r) * (h - 4) - 2])
  const d = pts.map((p, i) => (i === 0 ? "M" : "L") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ")
  const area = d + ` L${w} ${h} L0 ${h} Z`
  return (
    <svg width={w} height={h} className="kpi-spark" viewBox={`0 0 ${w} ${h}`}>
      <defs>
        <linearGradient id="sparkG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={tone} stopOpacity="0.22" />
          <stop offset="100%" stopColor={tone} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#sparkG)" />
      <path d={d} fill="none" stroke={tone} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function FilterChip({
  active,
  label,
  value,
  onClick,
  icon,
}: {
  active?: boolean
  label: ReactNode
  value?: ReactNode
  onClick?: () => void
  icon?: ReactNode
}) {
  return (
    <button className={`filter-chip ${active ? "active" : ""}`} onClick={onClick}>
      {label}
      {value ? <span className="text-strong">: {value}</span> : null}
      {icon ?? <ChevronDown size={13} />}
    </button>
  )
}

export function Empty({
  icon,
  title,
  body,
  action,
}: {
  icon?: ReactNode
  title: ReactNode
  body?: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="empty">
      <div className="empty-icon">{icon}</div>
      <h4>{title}</h4>
      {body ? <p>{body}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  )
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  size = "md",
}: {
  open: boolean
  onClose: () => void
  title: ReactNode
  subtitle?: ReactNode
  children?: ReactNode
  footer?: ReactNode
  size?: "md" | "lg"
}) {
  useEffect(() => {
    if (!open) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [open, onClose])
  if (!open) return null
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className={"modal " + (size === "lg" ? "lg" : "")}>
        <div className="modal-h">
          <h3>{title}</h3>
          {subtitle ? <div className="modal-sub">{subtitle}</div> : null}
          <button className="icon-btn" onClick={onClose} style={{ marginLeft: "auto" }}>
            <X size={14} />
          </button>
        </div>
        <div className="modal-b">{children}</div>
        {footer ? <div className="modal-f">{footer}</div> : null}
      </div>
    </div>
  )
}

export function Avatar({
  initials,
  size = 28,
  tone,
}: {
  initials: string
  size?: number
  tone?: string
}) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: tone ?? "linear-gradient(135deg, var(--accent), var(--accent-deep))",
        color: "white",
        display: "grid",
        placeItems: "center",
        fontSize: size * 0.42,
        fontWeight: 600,
        flexShrink: 0,
        border: "1px solid var(--border)",
      }}
    >
      {initials}
    </div>
  )
}

export function initialsOf(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: ReactNode }) {
  return (
    <div className="field">
      <label className="field-label">{label}</label>
      {children}
      {hint ? <div className="field-hint">{hint}</div> : null}
    </div>
  )
}

export function Toast({ children }: { children: ReactNode }) {
  return (
    <div className="toast">
      <CheckCircle2 size={15} />
      {children}
    </div>
  )
}

export function useToast() {
  const [active, setActive] = useState<{ id: number; text: ReactNode } | null>(null)
  const show = (text: ReactNode) => {
    const id = Date.now()
    setActive({ id, text })
    window.setTimeout(() => {
      setActive((current) => (current && current.id === id ? null : current))
    }, 2400)
  }
  const ui = active ? <Toast key={active.id}>{active.text}</Toast> : null
  return [ui, show] as const
}

export function fmtMoney(n: number, opts: { compact?: boolean; sign?: boolean } = {}): string {
  const { compact = false, sign = false } = opts
  if (compact && Math.abs(n) >= 1000) {
    if (Math.abs(n) >= 1_000_000) return "$" + (n / 1_000_000).toFixed(1) + "M"
    return "$" + (n / 1000).toFixed(1) + "k"
  }
  const s = "$" + Math.round(n).toLocaleString()
  return sign && n > 0 ? "+" + s : s
}

export function fmtPct(n: number, dp = 1): string {
  return n.toFixed(dp) + "%"
}

export function PaperClipBadge({ label }: { label: string }) {
  return (
    <span className="badge outline" style={{ fontSize: 11 }}>
      <Paperclip size={10} />
      {label}
    </span>
  )
}

export function BrandMark() {
  return (
    <div className="brand-mark">
      <Building2 size={15} />
    </div>
  )
}
