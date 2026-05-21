import { useEffect, useState } from "react"
import {
  AlertTriangle,
  Building2,
  CalendarDays,
  DollarSign,
  Download,
  FileWarning,
  PieChart,
  Sparkles,
  Users,
  Wrench,
} from "lucide-react"
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { formatMoney } from "@/lib/utils"
import { getDashboardSummary } from "./api"
import type { DashboardSummary } from "./types"

export function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null)

  useEffect(() => {
    void getDashboardSummary().then(setSummary)
  }, [])

  if (!summary) {
    return <DashboardSkeleton />
  }

  return (
    <div className="eo-page-narrow flex flex-col gap-[18px]">
      <section className="eo-page-header">
        <div>
          <h1 className="eo-page-title">Good morning, Anita</h1>
          <p className="eo-page-subtitle">Your portfolio at a glance · Thursday, May 21</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="eo-btn eo-btn-secondary">
            <Download className="h-4 w-4" />
            Export
          </button>
          <button className="eo-btn eo-btn-secondary">
            <CalendarDays className="h-4 w-4" />
            Last 30 days
          </button>
          <button className="eo-btn eo-btn-primary">
            <Building2 className="h-4 w-4" />
            New property
          </button>
        </div>
      </section>

      <section className="eo-grid eo-grid-4">
        {summary.kpis.map((kpi, index) => (
          <KpiCard key={kpi.label} label={kpi.label} value={kpi.value} delta={kpi.delta} index={index} />
        ))}
        <KpiCard label="Pending Applications" value="5" delta="+3" index={4} />
        <KpiCard label="Open Work Orders" value="7" delta="-2" index={5} />
        <KpiCard label="Compliance Alerts" value="3" delta="+1" index={6} />
        <KpiCard label="Active Leads" value="7" delta="+5" index={7} />
      </section>

      <section className="eo-ai-card">
        <div className="eo-card-h">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-secondary" />
              <h3>AI operations summary</h3>
            </div>
            <div className="eo-card-sub">Updated 4 minutes ago · grounded in your live data</div>
          </div>
          <button className="eo-btn eo-btn-ghost">Refresh</button>
        </div>
        <div className="eo-card-b eo-grid eo-grid-3">
          {summary.ai_summary.map((item, index) => (
            <div key={item} className="eo-ai-point">
              <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-md bg-teal-100 text-secondary">
                {index === 0 ? <AlertTriangle className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
              </div>
              <div className="eo-ai-point-title">
                {index === 0 ? "Granite Row needs attention" : index === 1 ? "3 compliance items due" : "Revenue trending up"}
              </div>
              <p className="eo-ai-point-body">{item}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="eo-grid eo-grid-3">
        <div className="eo-card eo-span-2">
          <div className="eo-card-h">
            <div>
              <h3>Revenue & Expense Trend</h3>
              <div className="eo-card-sub">Last 6 months · all properties</div>
            </div>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-sm bg-secondary" />Revenue</span>
              <span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-sm bg-gold" />Expense</span>
            </div>
          </div>
          <div className="eo-card-b">
            <div className="h-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={summary.revenue_trend} margin={{ left: 8, right: 8, top: 10 }}>
                  <defs>
                    <linearGradient id="revenue" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#0f766e" stopOpacity={0.28} />
                      <stop offset="100%" stopColor="#0f766e" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} tickFormatter={(value) => formatMoney(Number(value), true)} />
                  <Tooltip formatter={(value) => formatMoney(Number(value))} />
                  <Area dataKey="revenue" stroke="#0f766e" strokeWidth={2} fill="url(#revenue)" type="monotone" />
                  <Area dataKey="expense" stroke="#d97706" strokeWidth={2} fill="transparent" type="monotone" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="eo-card">
          <div className="eo-card-h">
            <div>
              <h3>Unit Breakdown</h3>
              <div className="eo-card-sub">360 units total</div>
            </div>
          </div>
          <div className="eo-card-b space-y-4">
            {[
              ["Occupied", 322, "bg-success"],
              ["Vacant - listed", 18, "bg-info"],
              ["Vacant - turnover", 7, "bg-warning"],
              ["Off-market", 3, "bg-slate-400"],
            ].map(([label, value, color]) => (
              <div key={label as string}>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <span className={`h-2 w-2 rounded-sm ${color}`} />
                    {label}
                  </span>
                  <span className="font-medium">{value}</span>
                </div>
                <div className="h-2 rounded-full bg-muted">
                  <div className={`h-2 rounded-full ${color}`} style={{ width: `${(Number(value) / 360) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="eo-grid eo-grid-3">
        <ListCard title="Maintenance priorities" description="Top urgent items">
          {summary.maintenance_priorities.map((item) => (
            <Row key={item.title} title={item.title} subtitle={`${item.property} · due ${item.due_in}`}>
              <StatusPill tone={priorityTone(item.priority)}>{item.priority}</StatusPill>
            </Row>
          ))}
        </ListCard>
        <ListCard title="Recent applications" description="Latest submissions">
          {summary.recent_applications.map((item) => (
            <Row key={item.applicant} title={item.applicant} subtitle={item.unit}>
              <div className="text-right">
                <div className="text-xs font-semibold text-secondary">AI {item.ai_score}</div>
                <StatusPill tone={statusTone(item.status)}>{item.status}</StatusPill>
              </div>
            </Row>
          ))}
        </ListCard>
        <ListCard title="Compliance deadlines" description="Next 30 days">
          {summary.compliance_deadlines.map((item) => (
            <Row key={item.title} title={item.title} subtitle={`${item.property} · ${item.due_in}`}>
              <StatusPill tone={priorityTone(item.risk)}>{item.risk}</StatusPill>
            </Row>
          ))}
        </ListCard>
      </section>
    </div>
  )
}

function KpiCard({ label, value, delta, index }: { label: string; value: string; delta: string; index: number }) {
  const icons = [Building2, Users, PieChart, DollarSign, Users, Wrench, FileWarning, Sparkles]
  const Icon = icons[index] ?? Sparkles

  return (
    <div className="eo-kpi">
      <div className="eo-kpi-label">
        <span className="eo-kpi-icon"><Icon className="h-3.5 w-3.5" /></span>
        <span>{label}</span>
      </div>
      <div className="eo-kpi-value">{value}</div>
      <div className="eo-kpi-meta">
        <span className={`eo-badge ${delta.startsWith("-") ? "danger" : "success"}`}>{delta}</span>
        <span>vs last month</span>
      </div>
    </div>
  )
}

function ListCard({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <div className="eo-card">
      <div className="eo-card-h">
        <div>
          <h3>{title}</h3>
          <div className="eo-card-sub">{description}</div>
        </div>
        <button className="eo-btn eo-btn-ghost">View all</button>
      </div>
      <div>{children}</div>
    </div>
  )
}

function Row({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="eo-list-row">
      <div className="min-w-0">
        <div className="truncate text-sm font-medium">{title}</div>
        <div className="truncate text-xs text-muted-foreground">{subtitle}</div>
      </div>
      {children}
    </div>
  )
}

function DashboardSkeleton() {
  return (
    <div className="eo-grid eo-grid-4">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="eo-kpi animate-pulse" />
      ))}
    </div>
  )
}

function priorityTone(value: string) {
  const normalized = value.toLowerCase()
  if (normalized.includes("urgent") || normalized.includes("high")) return "danger"
  if (normalized.includes("medium")) return "warning"
  return "info"
}

function statusTone(value: string) {
  if (value === "Approved") return "success"
  if (value === "Screening") return "info"
  if (value === "New") return "warning"
  return "info"
}

function StatusPill({ tone, children }: { tone: string; children: React.ReactNode }) {
  return <span className={`eo-badge ${tone}`}>{children}</span>
}
