import { useEffect, useState } from "react"
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import {
  BarChart3,
  Download,
  Loader2,
  PieChart,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
  TrendingUp,
  Wrench,
} from "lucide-react"
import {
  AICard,
  AIMark,
  Btn,
  Empty,
  Field,
  KPI,
  Modal,
  StatusBadge,
  fmtMoney,
  useToast,
} from "@/components/ui/primitives"
import {
  createReport,
  deleteReport,
  generateMetrics,
  generateSummary,
  listReports,
  updateReport,
} from "./api"
import type { Report, ReportInput, ReportSummaryResult, ReportType } from "./types"

const TYPES: { value: ReportType; label: string }[] = [
  { value: "monthly_performance", label: "Monthly performance" },
  { value: "occupancy", label: "Occupancy" },
  { value: "maintenance_cost", label: "Maintenance cost" },
  { value: "leasing_activity", label: "Leasing activity" },
  { value: "compliance_summary", label: "Compliance summary" },
]

const empty: ReportInput = {
  report_type: "monthly_performance",
  title: "",
  period_start: "",
  period_end: "",
  summary: "",
}

const SAMPLE_TREND = [
  { month: "Dec", revenue: 1058200, expense: 421400 },
  { month: "Jan", revenue: 1082300, expense: 418900 },
  { month: "Feb", revenue: 1104800, expense: 432100 },
  { month: "Mar", revenue: 1128400, expense: 425700 },
  { month: "Apr", revenue: 1147900, expense: 438200 },
  { month: "May", revenue: 1158400, expense: 441600 },
].map((row) => ({ ...row, noi: row.revenue - row.expense }))

const OCCUPANCY_TREND = [
  { month: "Dec", rate: 91.2 },
  { month: "Jan", rate: 91.8 },
  { month: "Feb", rate: 92.4 },
  { month: "Mar", rate: 93.1 },
  { month: "Apr", rate: 93.6 },
  { month: "May", rate: 93.9 },
]

export function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [form, setForm] = useState<ReportInput>(empty)
  const [modalOpen, setModalOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [aiResult, setAiResult] = useState<{ id: string; result: ReportSummaryResult } | null>(null)
  const [toastUI, showToast] = useToast()

  async function refresh() {
    setError(null)
    setLoading(true)
    try {
      setReports(await listReports())
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to load reports")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void refresh()
  }, [])

  async function handleSubmit() {
    if (!form.title.trim()) {
      setError("Title required")
      return
    }
    setSaving(true)
    setError(null)
    try {
      await createReport({
        ...form,
        period_start: form.period_start || undefined,
        period_end: form.period_end || undefined,
      })
      setForm(empty)
      setModalOpen(false)
      showToast("Report drafted")
      await refresh()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Save failed")
    } finally {
      setSaving(false)
    }
  }

  async function handleGenerateMetrics(report: Report) {
    setBusyId(report.id)
    try {
      const response = await generateMetrics(report.property_id ?? undefined)
      await updateReport(report.id, { metrics: response.metrics })
      showToast("Metrics refreshed")
      await refresh()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Metrics failed")
    } finally {
      setBusyId(null)
    }
  }

  async function handleGenerateSummary(report: Report) {
    setBusyId(report.id)
    setAiResult(null)
    try {
      const result = await generateSummary(report.id)
      setAiResult({ id: report.id, result })
      showToast("AI summary generated")
      await refresh()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "AI summary failed")
    } finally {
      setBusyId(null)
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete report?")) return
    try {
      await deleteReport(id)
      showToast("Deleted")
      await refresh()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Delete failed")
    }
  }

  return (
    <div className="page-narrow flex-col" style={{ display: "flex", gap: 16 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Investor Reports</h1>
          <p className="page-subtitle">Monthly performance, NOI, occupancy &amp; maintenance cost insights</p>
        </div>
        <div className="flex gap-2">
          <Btn variant="secondary" icon={<RefreshCw size={14} />} onClick={() => void refresh()}>
            Refresh
          </Btn>
          <Btn variant="secondary" icon={<Download size={14} />}>
            Export PDF
          </Btn>
          <Btn variant="accent" icon={<Sparkles size={14} />} onClick={() => setModalOpen(true)}>
            Draft new report
          </Btn>
        </div>
      </div>

      <div className="grid grid-cols-4">
        <KPI label="Net Operating Income" value="$716.8k" delta="+3.4%" deltaDir="up" icon={<TrendingUp size={13} />} sparkData={[640, 660, 672, 690, 705, 712, 716]} tone="var(--success)" />
        <KPI label="Cap Rate" value="6.42%" delta="+0.12pp" deltaDir="up" icon={<PieChart size={13} />} />
        <KPI label="Avg Occupancy YTD" value="92.7%" delta="+1.1pp" deltaDir="up" icon={<BarChart3 size={13} />} />
        <KPI label="Maintenance variance" value="-8.2%" delta="-8%" deltaDir="down" icon={<Wrench size={13} />} tone="var(--success)" />
      </div>

      <div className="grid" style={{ gridTemplateColumns: "2fr 1fr", gap: 16 }}>
        <div className="card">
          <div className="card-h">
            <div>
              <h3>Revenue, Expense &amp; NOI</h3>
              <div className="card-h-sub">Trailing 6 months · portfolio-wide</div>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <LegendDot color="var(--accent)" label="Revenue" />
              <LegendDot color="var(--warning)" label="Expense" />
              <LegendDot color="var(--primary-700)" label="NOI" />
            </div>
          </div>
          <div className="card-b">
            <div className="chart-wrap" style={{ height: 280 }}>
              <ResponsiveContainer>
                <ComposedChart data={SAMPLE_TREND} margin={{ top: 6, right: 8, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v: number) => "$" + (v / 1000).toFixed(0) + "k"}
                  />
                  <Tooltip formatter={(value) => fmtMoney(Number(value))} />
                  <Bar dataKey="revenue" name="Revenue" fill="var(--accent)" radius={[4, 4, 0, 0]} barSize={18} />
                  <Bar dataKey="expense" name="Expense" fill="var(--warning)" radius={[4, 4, 0, 0]} barSize={18} />
                  <Line type="monotone" dataKey="noi" name="NOI" stroke="var(--primary-700)" strokeWidth={2.4} dot={{ r: 3, fill: "var(--primary-700)" }} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-h">
            <div>
              <h3>Occupancy trend</h3>
            </div>
          </div>
          <div className="card-b">
            <div className="chart-wrap" style={{ height: 200 }}>
              <ResponsiveContainer>
                <LineChart data={OCCUPANCY_TREND} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} />
                  <YAxis domain={[88, 96]} axisLine={false} tickLine={false} tickFormatter={(v: number) => v + "%"} />
                  <Tooltip formatter={(value) => `${Number(value)}%`} />
                  <Line type="monotone" dataKey="rate" name="Occupancy" stroke="var(--success)" strokeWidth={2.4} dot={{ r: 3, fill: "var(--success)" }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 mt-3 text-xs">
              <div>
                <div className="text-muted">Current</div>
                <div className="text-strong tnum" style={{ fontSize: 18 }}>
                  93.9%
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div className="text-muted">6mo change</div>
                <div className="text-strong tnum" style={{ fontSize: 18, color: "var(--success)" }}>
                  +2.7pp
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-h">
          <div>
            <h3>Generated reports</h3>
            <div className="card-h-sub">{reports.length} reports · AI-augmented summaries available</div>
          </div>
          <Btn size="sm" variant="ghost" icon={<Plus size={13} />} onClick={() => setModalOpen(true)}>
            New report
          </Btn>
        </div>
        {error ? (
          <div className="card-b" style={{ color: "var(--danger)" }}>
            {error}
          </div>
        ) : null}
        {loading ? (
          <div className="card-b" style={{ color: "var(--text-3)", fontSize: 13 }}>
            Loading…
          </div>
        ) : reports.length === 0 ? (
          <Empty icon={<BarChart3 size={20} />} title="No reports yet" body="Draft your first report to get started." />
        ) : (
          <div style={{ padding: 16, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
            {reports.map((report) => (
              <div key={report.id} className="card" style={{ padding: 14 }}>
                <div className="flex items-start justify-between mb-2">
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 7,
                      background: "#fee2e2",
                      color: "#dc2626",
                      display: "grid",
                      placeItems: "center",
                      fontSize: 11,
                      fontWeight: 700,
                    }}
                  >
                    PDF
                  </div>
                  <AIMark>AI</AIMark>
                </div>
                <div className="cell-strong" style={{ fontSize: 13, marginTop: 4 }}>
                  {report.title}
                </div>
                <div className="cell-sub mt-1">
                  {report.report_type} · {report.period_start ?? "—"} → {report.period_end ?? "—"}
                </div>
                {report.ai_summary ? (
                  <div className="mt-2 text-xs text-sub" style={{ lineHeight: 1.5 }}>
                    {report.ai_summary.slice(0, 120)}
                    {report.ai_summary.length > 120 ? "…" : ""}
                  </div>
                ) : null}
                {report.metrics ? (
                  <div className="grid grid-cols-2 mt-2 text-xs">
                    {Object.entries(report.metrics)
                      .slice(0, 4)
                      .map(([key, value]) => (
                        <div key={key}>
                          <div className="text-muted">{key.replace(/_/g, " ")}</div>
                          <div className="text-strong tnum" style={{ fontSize: 12.5 }}>
                            {typeof value === "number" ? value.toLocaleString() : String(value)}
                          </div>
                        </div>
                      ))}
                  </div>
                ) : null}
                <div className="flex justify-between items-center mt-3">
                  <StatusBadge status={report.status === "generated" ? "Generated" : "Draft"} />
                  <div className="flex gap-1">
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => void handleGenerateMetrics(report)}
                      disabled={busyId === report.id}
                      title="Refresh metrics"
                    >
                      {busyId === report.id ? <Loader2 size={12} className="animate-spin" /> : <RefreshCw size={12} />}
                    </button>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => void handleGenerateSummary(report)}
                      disabled={busyId === report.id}
                      title="AI summary"
                    >
                      <Sparkles size={12} />
                    </button>
                    <button
                      className="btn btn-ghost btn-sm"
                      style={{ color: "var(--danger)" }}
                      onClick={() => void handleDelete(report.id)}
                      title="Delete"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {aiResult ? (
        <AICard title="Latest AI generated summary" subtitle={`Report ${aiResult.id.slice(0, 8)}…`}>
          <p className="text-sub" style={{ fontSize: 13.5, lineHeight: 1.65 }}>
            <strong>Executive:</strong> {aiResult.result.executive_summary}
          </p>
          <p className="text-sub" style={{ fontSize: 13, marginTop: 8 }}>
            <strong>Investor-friendly:</strong> {aiResult.result.investor_friendly_summary}
          </p>
          {aiResult.result.risks.length > 0 ? (
            <div className="mt-3">
              <strong style={{ fontSize: 12.5 }}>Risks</strong>
              <ul style={{ paddingLeft: 16, fontSize: 13 }}>
                {aiResult.result.risks.map((risk) => (
                  <li key={risk}>{risk}</li>
                ))}
              </ul>
            </div>
          ) : null}
          {aiResult.result.opportunities.length > 0 ? (
            <div className="mt-3">
              <strong style={{ fontSize: 12.5 }}>Opportunities</strong>
              <ul style={{ paddingLeft: 16, fontSize: 13 }}>
                {aiResult.result.opportunities.map((opportunity) => (
                  <li key={opportunity}>{opportunity}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </AICard>
      ) : null}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Draft new report"
        size="lg"
        footer={
          <>
            <Btn variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Btn>
            <Btn variant="primary" onClick={() => void handleSubmit()} disabled={saving}>
              {saving ? "Saving…" : "Create"}
            </Btn>
          </>
        }
      >
        <div className="flex-col" style={{ gap: 12 }}>
          <Field label="Title">
            <input
              className="input"
              value={form.title}
              onChange={(event) => setForm({ ...form, title: event.target.value })}
            />
          </Field>
          <Field label="Report type">
            <select
              className="input"
              value={form.report_type}
              onChange={(event) => setForm({ ...form, report_type: event.target.value as ReportType })}
            >
              {TYPES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </Field>
          <div className="grid grid-cols-2" style={{ gap: 12 }}>
            <Field label="Period start">
              <input
                className="input"
                type="date"
                value={form.period_start ?? ""}
                onChange={(event) => setForm({ ...form, period_start: event.target.value })}
              />
            </Field>
            <Field label="Period end">
              <input
                className="input"
                type="date"
                value={form.period_end ?? ""}
                onChange={(event) => setForm({ ...form, period_end: event.target.value })}
              />
            </Field>
          </div>
          <Field label="Summary">
            <textarea
              className="input"
              rows={2}
              value={form.summary ?? ""}
              onChange={(event) => setForm({ ...form, summary: event.target.value })}
            />
          </Field>
          {error ? <div style={{ color: "var(--danger)", fontSize: 13 }}>{error}</div> : null}
        </div>
      </Modal>

      {toastUI}
    </div>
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
