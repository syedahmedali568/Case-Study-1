import { useEffect, useState } from "react"
import { AlertTriangle, ArrowUpRight, Building2, CalendarDays, Download, Sparkles, Wrench } from "lucide-react"
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { Badge, type BadgeProps } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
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
    <div className="mx-auto flex max-w-[1480px] flex-col gap-5">
      <section className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Good morning, Anita</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Your portfolio at a glance · Thursday, May 21
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary">
            <Download className="h-4 w-4" />
            Export
          </Button>
          <Button variant="secondary">
            <CalendarDays className="h-4 w-4" />
            Last 30 days
          </Button>
          <Button>
            <Building2 className="h-4 w-4" />
            New property
          </Button>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {summary.kpis.map((kpi) => (
          <KpiCard key={kpi.label} label={kpi.label} value={kpi.value} delta={kpi.delta} />
        ))}
      </section>

      <Card className="border-teal-200 bg-gradient-to-r from-teal-50 to-white">
        <CardHeader className="border-teal-100">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-secondary" />
              <CardTitle>AI operations summary</CardTitle>
            </div>
            <CardDescription>Grounded in portfolio data and operational deadlines</CardDescription>
          </div>
          <Button variant="secondary" size="sm">Refresh</Button>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          {summary.ai_summary.map((item, index) => (
            <div key={item} className="rounded-lg border border-teal-100 bg-white/80 p-4">
              <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-md bg-teal-100 text-secondary">
                {index === 0 ? <AlertTriangle className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
              </div>
              <p className="text-sm leading-6 text-slate-700">{item}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      <section className="grid gap-4 xl:grid-cols-[2fr_1fr]">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Revenue & Expense Trend</CardTitle>
              <CardDescription>Last 6 months · all properties</CardDescription>
            </div>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-sm bg-secondary" />Revenue</span>
              <span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-sm bg-gold" />Expense</span>
            </div>
          </CardHeader>
          <CardContent>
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
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Unit Breakdown</CardTitle>
              <CardDescription>360 units total</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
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
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        <ListCard title="Maintenance priorities" description="Top urgent items">
          {summary.maintenance_priorities.map((item) => (
            <Row key={item.title} title={item.title} subtitle={`${item.property} · due ${item.due_in}`}>
              <Badge variant={priorityVariant(item.priority)}>{item.priority}</Badge>
            </Row>
          ))}
        </ListCard>
        <ListCard title="Recent applications" description="Latest submissions">
          {summary.recent_applications.map((item) => (
            <Row key={item.applicant} title={item.applicant} subtitle={item.unit}>
              <div className="text-right">
                <div className="text-xs font-semibold text-secondary">AI {item.ai_score}</div>
                <Badge variant={statusVariant(item.status)}>{item.status}</Badge>
              </div>
            </Row>
          ))}
        </ListCard>
        <ListCard title="Compliance deadlines" description="Next 30 days">
          {summary.compliance_deadlines.map((item) => (
            <Row key={item.title} title={item.title} subtitle={`${item.property} · ${item.due_in}`}>
              <Badge variant={priorityVariant(item.risk)}>{item.risk}</Badge>
            </Row>
          ))}
        </ListCard>
      </section>
    </div>
  )
}

function KpiCard({ label, value, delta }: { label: string; value: string; delta: string }) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">{label}</p>
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-accent text-accent-foreground">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
        <div className="mt-4 flex items-end justify-between">
          <div className="text-2xl font-semibold tracking-tight">{value}</div>
          <Badge variant="success">{delta}</Badge>
        </div>
      </CardContent>
    </Card>
  )
}

function ListCard({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
        <Button variant="ghost" size="sm">View all</Button>
      </CardHeader>
      <CardContent className="divide-y divide-border p-0">{children}</CardContent>
    </Card>
  )
}

function Row({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 px-5 py-4">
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
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, index) => (
        <Card key={index} className="h-32 animate-pulse bg-muted" />
      ))}
    </div>
  )
}

function priorityVariant(value: string): BadgeProps["variant"] {
  const normalized = value.toLowerCase()
  if (normalized.includes("urgent") || normalized.includes("high")) return "danger"
  if (normalized.includes("medium")) return "warning"
  return "default"
}

function statusVariant(value: string): BadgeProps["variant"] {
  if (value === "Approved") return "success"
  if (value === "Screening") return "info"
  if (value === "New") return "warning"
  return "default"
}
