import { useEffect, useState } from "react"
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import {
  AlertTriangle,
  Building2,
  Calendar,
  ChevronRight,
  Clock,
  DollarSign,
  Download,
  DoorOpen,
  PieChart as PieChartIcon,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Users,
  Wrench,
} from "lucide-react"
import { apiPost } from "@/api/http-client"
import {
  AICard,
  Avatar,
  Badge,
  Btn,
  KPI,
  StatusBadge,
  fmtMoney,
  fmtPct,
  initialsOf,
  priorityTone,
  riskTone,
} from "@/components/ui/primitives"
import { getDashboardSummary } from "./api"
import type { DashboardSummary } from "./types"

type Metrics = {
  total_properties: number
  total_units: number
  occupied_units: number
  vacant_units: number
  maintenance_units: number
  occupancy_rate: number
  monthly_rent_potential: number
  open_maintenance_requests: number
  pending_applications: number
  overdue_compliance_count: number
  active_leads: number
  converted_leads: number
}

const DONUT_COLORS = ["#16a34a", "#2563eb", "#f59e0b", "#94a3b8"]

export function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null)
  const [metrics, setMetrics] = useState<Metrics | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  async function refresh() {
    setLoading(true)
    setError(null)
    try {
      const [dash, metricsResponse] = await Promise.all([
        getDashboardSummary(),
        apiPost<{ metrics: Metrics }>("/api/reports/generate-metrics", {}).catch(() => null),
      ])
      setSummary(dash)
      setMetrics(metricsResponse?.metrics ?? null)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to load dashboard")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void refresh()
  }, [])

  const totalUnits = metrics?.total_units ?? 0
  const occupied = metrics?.occupied_units ?? 0
  const vacant = metrics?.vacant_units ?? 0
  const maint = metrics?.maintenance_units ?? 0
  const offMarket = Math.max(totalUnits - occupied - vacant - maint, 0)
  const occRate = metrics?.occupancy_rate ?? 0

  const unitBreakdown = [
    { name: "Occupied", value: occupied },
    { name: "Vacant", value: vacant },
    { name: "Maintenance", value: maint },
    { name: "Off-market", value: offMarket },
  ]

  return (
    <div className="page-narrow flex-col" style={{ display: "flex", gap: 18 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Good morning, Anita</h1>
          <p className="page-subtitle">
            Your portfolio at a glance ·{" "}
            {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
          </p>
        </div>
        <div className="flex gap-2">
          <Btn variant="secondary" icon={<Download size={14} />}>
            Export
          </Btn>
          <Btn variant="secondary" icon={<Calendar size={14} />}>
            Last 30 days
          </Btn>
          <Btn variant="primary" icon={<Plus size={14} />} onClick={() => void refresh()}>
            Refresh
          </Btn>
        </div>
      </div>

      {error ? (
        <div className="ai-card" style={{ borderColor: "var(--danger-soft)", background: "var(--danger-tint)" }}>
          {error}
        </div>
      ) : null}

      <div className="grid grid-cols-4">
        <KPI
          label="Total Properties"
          value={metrics ? metrics.total_properties.toString() : summary?.kpis?.[0]?.value ?? "—"}
          delta={summary?.kpis?.[0]?.delta ?? "+1"}
          deltaDir="up"
          icon={<Building2 size={13} />}
          sparkData={[7, 7, 8, 9, 9, 10, 10]}
        />
        <KPI
          label="Total Units"
          value={metrics ? metrics.total_units.toLocaleString() : summary?.kpis?.[1]?.value ?? "—"}
          delta={summary?.kpis?.[1]?.delta ?? "+12"}
          deltaDir="up"
          icon={<DoorOpen size={13} />}
          sparkData={[336, 340, 344, 346, 348, 350, 350]}
        />
        <KPI
          label="Occupancy Rate"
          value={metrics ? fmtPct(occRate) : summary?.kpis?.[2]?.value ?? "—"}
          delta={summary?.kpis?.[2]?.delta ?? "+0.4%"}
          deltaDir="up"
          icon={<PieChartIcon size={13} />}
          sparkData={[91.2, 91.8, 92.4, 93.1, 93.6, 93.9, 93.9]}
          tone="var(--success)"
        />
        <KPI
          label="Monthly Rent Potential"
          value={
            metrics
              ? fmtMoney(metrics.monthly_rent_potential, { compact: true })
              : summary?.kpis?.[3]?.value ?? "—"
          }
          delta={summary?.kpis?.[3]?.delta ?? "+2.4%"}
          deltaDir="up"
          icon={<DollarSign size={13} />}
          sparkData={summary?.revenue_trend.map((r) => r.revenue) ?? []}
        />
      </div>

      <div className="grid grid-cols-4">
        <KPI
          label="Pending Applications"
          value={metrics ? metrics.pending_applications.toString() : "—"}
          delta="+3"
          deltaDir="up"
          icon={<Users size={13} />}
          sparkData={[2, 3, 4, 3, 5, 4, 5]}
        />
        <KPI
          label="Open Work Orders"
          value={metrics ? metrics.open_maintenance_requests.toString() : "—"}
          delta="-2"
          deltaDir="down"
          icon={<Wrench size={13} />}
          sparkData={[12, 11, 10, 8, 9, 8, 7]}
          tone="var(--warning)"
        />
        <KPI
          label="Compliance Alerts"
          value={metrics ? metrics.overdue_compliance_count.toString() : "—"}
          delta="+1"
          deltaDir="up"
          icon={<ShieldCheck size={13} />}
          sparkData={[2, 2, 3, 3, 3, 3, 3]}
          tone="var(--danger)"
        />
        <KPI
          label="Active Leads"
          value={metrics ? metrics.active_leads.toString() : "—"}
          delta="+5"
          deltaDir="up"
          icon={<Target size={13} />}
          sparkData={[3, 4, 4, 5, 6, 6, 7]}
        />
      </div>

      <AICard
        title={`AI operations summary — ${new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        })}`}
        subtitle="Updated moments ago · grounded in your live data"
        action={
          <Btn size="sm" variant="ghost" icon={<RefreshCw size={13} />} onClick={() => void refresh()}>
            Refresh
          </Btn>
        }
      >
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginTop: 4 }}>
          {(summary?.ai_summary ?? []).slice(0, 3).map((point, index) => {
            const tones = ["danger", "warning", "success"] as const
            const icons = [
              <AlertTriangle size={14} key="a" />,
              <Clock size={14} key="b" />,
              <TrendingUp size={14} key="c" />,
            ]
            return <AIPoint key={index} tone={tones[index]} icon={icons[index]} body={point} />
          })}
        </div>
      </AICard>

      <div className="grid grid-cols-3">
        <div className="card span-2">
          <div className="card-h">
            <div>
              <h3>Revenue &amp; Expense Trend</h3>
              <div className="card-h-sub">Last 6 months · all properties</div>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <LegendDot color="var(--accent)" label="Revenue" />
              <LegendDot color="var(--warning)" label="Expense" />
            </div>
          </div>
          <div className="card-b">
            <div className="chart-wrap">
              <ResponsiveContainer>
                <AreaChart data={summary?.revenue_trend ?? []} margin={{ top: 6, right: 8, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="grad1" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.32} />
                      <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="grad2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--warning)" stopOpacity={0.2} />
                      <stop offset="100%" stopColor="var(--warning)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v: number) => "$" + (v / 1000).toFixed(0) + "k"}
                  />
                  <Tooltip formatter={(value) => fmtMoney(Number(value))} />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    name="Revenue"
                    stroke="var(--accent)"
                    strokeWidth={2}
                    fill="url(#grad1)"
                  />
                  <Area
                    type="monotone"
                    dataKey="expense"
                    name="Expense"
                    stroke="var(--warning)"
                    strokeWidth={2}
                    fill="url(#grad2)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-h">
            <div>
              <h3>Unit Breakdown</h3>
              <div className="card-h-sub">{totalUnits} units total</div>
            </div>
          </div>
          <div className="card-b" style={{ position: "relative" }}>
            <div className="chart-wrap" style={{ height: 196 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={unitBreakdown}
                    dataKey="value"
                    innerRadius={56}
                    outerRadius={86}
                    paddingAngle={2}
                    stroke="var(--card)"
                    strokeWidth={2}
                  >
                    {unitBreakdown.map((_entry, index) => (
                      <Cell key={index} fill={DONUT_COLORS[index]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div
              style={{
                position: "absolute",
                top: 96,
                left: 0,
                right: 0,
                pointerEvents: "none",
                textAlign: "center",
              }}
            >
              <div className="donut-value tnum">{fmtPct(occRate, 1)}</div>
              <div className="donut-label">occupied</div>
            </div>
            <div className="mt-2 flex-col" style={{ gap: 6 }}>
              {unitBreakdown.map((entry, index) => (
                <div key={entry.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span style={{ width: 8, height: 8, borderRadius: 2, background: DONUT_COLORS[index] }} />
                    <span className="text-sub">{entry.name}</span>
                  </div>
                  <span className="text-strong tnum">{entry.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3">
        <DashboardCard title="Maintenance priorities" subtitle="Top urgent items" icon={<Wrench size={13} />}>
          {(summary?.maintenance_priorities ?? []).slice(0, 4).map((row, index) => (
            <div
              key={index}
              style={{ padding: "12px 18px", borderBottom: "1px solid var(--border)" }}
              className="flex items-start justify-between gap-3"
            >
              <div style={{ minWidth: 0 }}>
                <div className="flex items-center gap-2 mb-2">
                  <Badge tone={priorityTone(row.priority)} dot>
                    {row.priority}
                  </Badge>
                  <span className="text-xs text-muted">{row.due_in}</span>
                </div>
                <div className="text-strong" style={{ fontSize: 13, marginBottom: 2 }}>
                  {row.title}
                </div>
                <div className="text-xs text-muted">{row.property}</div>
              </div>
              <ChevronRight size={14} style={{ color: "var(--text-3)", flexShrink: 0, marginTop: 2 }} />
            </div>
          ))}
        </DashboardCard>

        <DashboardCard title="Recent applications" subtitle="Latest submissions" icon={<Users size={13} />}>
          {(summary?.recent_applications ?? []).slice(0, 4).map((row, index) => (
            <div
              key={index}
              style={{ padding: "12px 18px", borderBottom: "1px solid var(--border)" }}
              className="flex items-center gap-3"
            >
              <Avatar initials={initialsOf(row.applicant)} size={32} />
              <div style={{ minWidth: 0, flex: 1 }}>
                <div className="text-strong" style={{ fontSize: 13 }}>
                  {row.applicant}
                </div>
                <div className="text-xs text-muted">{row.unit}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div className="flex items-center gap-1 mb-1" style={{ justifyContent: "flex-end" }}>
                  <AIScore score={row.ai_score} />
                </div>
                <StatusBadge status={row.status} />
              </div>
            </div>
          ))}
        </DashboardCard>

        <DashboardCard title="Compliance deadlines" subtitle="Next 30 days" icon={<ShieldCheck size={13} />}>
          {(summary?.compliance_deadlines ?? []).slice(0, 4).map((row, index) => {
            const risk = row.risk.toLowerCase()
            return (
              <div
                key={index}
                style={{ padding: "12px 18px", borderBottom: "1px solid var(--border)" }}
                className="flex items-start gap-3"
              >
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 8,
                    background:
                      risk === "high"
                        ? "var(--danger-soft)"
                        : risk === "medium"
                          ? "var(--warning-soft)"
                          : "var(--success-soft)",
                    color:
                      risk === "high"
                        ? "var(--danger)"
                        : risk === "medium"
                          ? "var(--warning)"
                          : "var(--success)",
                    display: "grid",
                    placeItems: "center",
                    flexShrink: 0,
                  }}
                >
                  <ShieldCheck size={16} />
                </div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div className="text-strong" style={{ fontSize: 13 }}>
                    {row.title}
                  </div>
                  <div className="text-xs text-muted">{row.property}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <Badge tone={riskTone(row.risk)}>{row.due_in}</Badge>
                </div>
              </div>
            )
          })}
        </DashboardCard>
      </div>

      {loading ? <div style={{ color: "var(--text-3)", fontSize: 13 }}>Refreshing…</div> : null}
    </div>
  )
}

function DashboardCard({
  title,
  subtitle,
  icon,
  children,
}: {
  title: string
  subtitle?: string
  icon?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="card">
      <div className="card-h">
        <div>
          <h3 className="flex items-center gap-2">
            {icon}
            {title}
          </h3>
          {subtitle ? <div className="card-h-sub">{subtitle}</div> : null}
        </div>
        <Btn variant="ghost" size="sm" iconRight={<ChevronRight size={13} />}>
          View all
        </Btn>
      </div>
      <div className="card-b-flush">{children}</div>
    </div>
  )
}

function AIPoint({
  tone,
  icon,
  body,
}: {
  tone: "danger" | "warning" | "success"
  icon: React.ReactNode
  body: string
}) {
  return (
    <div
      style={{
        background: "var(--card)",
        border: "1px solid var(--border)",
        borderRadius: 10,
        padding: 14,
      }}
    >
      <div className="flex items-center gap-2 mb-2">
        <div
          style={{
            width: 26,
            height: 26,
            borderRadius: 6,
            background: `var(--${tone}-soft)`,
            color: `var(--${tone})`,
            display: "grid",
            placeItems: "center",
          }}
        >
          {icon}
        </div>
        <div className="text-strong" style={{ fontSize: 13 }}>
          AI insight
        </div>
      </div>
      <div className="text-sub" style={{ fontSize: 12.5, lineHeight: 1.55, marginBottom: 8 }}>
        {body}
      </div>
    </div>
  )
}

function AIScore({ score }: { score: number }) {
  if (!score) {
    return (
      <span className="badge neutral" style={{ fontSize: 10.5 }}>
        <Sparkles size={9} /> N/A
      </span>
    )
  }
  const tone = score >= 85 ? "success" : score >= 70 ? "info" : score >= 55 ? "warning" : "danger"
  return (
    <span className={`badge ${tone}`} style={{ fontSize: 10.5, paddingLeft: 5 }}>
      <Sparkles size={9} />
      <span className="tnum">{score}</span>
    </span>
  )
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-2 text-xs text-sub">
      <span style={{ width: 8, height: 8, borderRadius: 2, background: color }} />
      {label}
    </span>
  )
}
