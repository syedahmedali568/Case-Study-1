import { useEffect, useMemo, useState } from "react"
import { AlertTriangle, Calendar, Clock, FileText, Plus, RefreshCw, ShieldCheck } from "lucide-react"
import {
  AICard,
  Badge,
  Btn,
  Empty,
  Field,
  KPI,
  Modal,
  StatusBadge,
  riskTone,
  useToast,
} from "@/components/ui/primitives"
import {
  createCompliance,
  deleteCompliance,
  listCompliance,
  listOverdue,
  listUpcoming,
  updateCompliance,
} from "./api"
import type { ComplianceInput, ComplianceStatus, ComplianceTask, RiskLevel } from "./types"

const RISK_LEVELS: RiskLevel[] = ["low", "medium", "high", "critical"]
const STATUSES: ComplianceStatus[] = ["pending", "in_progress", "completed", "overdue", "waived"]

const STATUS_LABEL: Record<ComplianceStatus, string> = {
  pending: "Pending",
  in_progress: "In progress",
  completed: "Completed",
  overdue: "Overdue",
  waived: "Waived",
}

const emptyForm: ComplianceInput = {
  title: "",
  description: "",
  compliance_type: "",
  due_date: "",
  status: "pending",
  risk_level: "medium",
  assigned_to: "",
}

export function CompliancePage() {
  const [all, setAll] = useState<ComplianceTask[]>([])
  const [upcoming, setUpcoming] = useState<ComplianceTask[]>([])
  const [overdue, setOverdue] = useState<ComplianceTask[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [riskFilter, setRiskFilter] = useState<"all" | RiskLevel>("all")
  const [form, setForm] = useState<ComplianceInput>(emptyForm)
  const [modalOpen, setModalOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [toastUI, showToast] = useToast()

  async function refresh() {
    setError(null)
    setLoading(true)
    try {
      const [a, u, o] = await Promise.all([listCompliance(), listUpcoming(), listOverdue()])
      setAll(a)
      setUpcoming(u)
      setOverdue(o)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to load compliance")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void refresh()
  }, [])

  const filtered = useMemo(
    () => all.filter((task) => riskFilter === "all" || task.risk_level === riskFilter),
    [all, riskFilter],
  )

  const highRisk = all.filter((task) => task.risk_level === "high" || task.risk_level === "critical").length

  async function handleSave() {
    if (!form.title.trim()) {
      setError("Title required")
      return
    }
    setSaving(true)
    setError(null)
    try {
      await createCompliance({ ...form, due_date: form.due_date || undefined })
      setForm(emptyForm)
      setModalOpen(false)
      showToast("Compliance task created")
      await refresh()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Save failed")
    } finally {
      setSaving(false)
    }
  }

  async function handleStatus(id: string, next: ComplianceStatus) {
    try {
      await updateCompliance(id, { status: next })
      await refresh()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Update failed")
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete task?")) return
    try {
      await deleteCompliance(id)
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
          <h1 className="page-title">Compliance</h1>
          <p className="page-subtitle">
            {all.length} active items · {highRisk} high risk · {overdue.length} overdue
          </p>
        </div>
        <div className="flex gap-2">
          <Btn variant="secondary" icon={<RefreshCw size={14} />} onClick={() => void refresh()}>
            Refresh
          </Btn>
          <Btn variant="primary" icon={<Plus size={14} />} onClick={() => setModalOpen(true)}>
            New compliance item
          </Btn>
        </div>
      </div>

      <div className="grid grid-cols-4">
        <KPI label="Total items" value={all.length.toString()} delta="+2" deltaDir="up" icon={<ShieldCheck size={13} />} />
        <KPI label="High risk" value={highRisk.toString()} delta="+1" deltaDir="up" icon={<AlertTriangle size={13} />} tone="var(--danger)" />
        <KPI label="Upcoming (30d)" value={upcoming.length.toString()} delta="+1" deltaDir="up" icon={<Clock size={13} />} />
        <KPI label="Overdue" value={overdue.length.toString()} delta="-1" deltaDir="down" icon={<FileText size={13} />} tone="var(--success)" />
      </div>

      <AICard
        title="AI compliance summary"
        subtitle="Identified risks across your portfolio"
      >
        <p className="text-sub" style={{ fontSize: 13.5, lineHeight: 1.65, marginBottom: 14 }}>
          {highRisk > 0 ? (
            <>
              <strong style={{ color: "var(--danger)" }}>{highRisk} high-risk items</strong> require attention.{" "}
              {overdue.length > 0
                ? `${overdue.length} are already overdue. `
                : ""}
              Prioritize these in your daily standup.
            </>
          ) : (
            "No high-risk items right now. Stay ahead of upcoming deadlines."
          )}
        </p>
      </AICard>

      <div className="grid" style={{ gridTemplateColumns: "1.5fr 1fr", gap: 16 }}>
        <div className="card">
          <div className="card-h">
            <div>
              <h3>Compliance items</h3>
              <div className="card-h-sub">{filtered.length} of {all.length}</div>
            </div>
            <div className="flex gap-1">
              <button className={`filter-chip ${riskFilter === "all" ? "active" : ""}`} onClick={() => setRiskFilter("all")}>
                All
              </button>
              {RISK_LEVELS.map((risk) => (
                <button
                  key={risk}
                  className={`filter-chip ${riskFilter === risk ? "active" : ""}`}
                  onClick={() => setRiskFilter(risk)}
                  style={{ textTransform: "capitalize" }}
                >
                  {risk}
                </button>
              ))}
            </div>
          </div>
          {error ? (
            <div className="card-b" style={{ color: "var(--danger)" }}>
              {error}
            </div>
          ) : null}
          <div className="card-b-flush">
            {loading ? (
              <div style={{ padding: 18, color: "var(--text-3)", fontSize: 13 }}>Loading…</div>
            ) : filtered.length === 0 ? (
              <Empty icon={<ShieldCheck size={20} />} title="No compliance items" body="Create one to track." />
            ) : (
              filtered.map((task) => (
                <div
                  key={task.id}
                  style={{ padding: "14px 18px", borderBottom: "1px solid var(--border)" }}
                  className="flex items-center gap-3"
                >
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 10,
                      background:
                        task.risk_level === "high" || task.risk_level === "critical"
                          ? "var(--danger-soft)"
                          : task.risk_level === "medium"
                            ? "var(--warning-soft)"
                            : "var(--success-soft)",
                      color:
                        task.risk_level === "high" || task.risk_level === "critical"
                          ? "var(--danger)"
                          : task.risk_level === "medium"
                            ? "var(--warning)"
                            : "var(--success)",
                      display: "grid",
                      placeItems: "center",
                      flexShrink: 0,
                    }}
                  >
                    <ShieldCheck size={18} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="cell-strong">{task.title}</span>
                      <Badge tone={riskTone(task.risk_level)}>{task.risk_level}</Badge>
                    </div>
                    <div className="cell-sub">
                      {task.compliance_type ?? "—"} · {task.assigned_to ?? "Unassigned"}
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div className="text-strong tnum" style={{ fontSize: 13 }}>
                      {task.due_date ?? "—"}
                    </div>
                    <select
                      className="filter-chip"
                      value={task.status}
                      onChange={(event) => void handleStatus(task.id, event.target.value as ComplianceStatus)}
                      style={{ marginTop: 4 }}
                    >
                      {STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {STATUS_LABEL[status]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <StatusBadge status={STATUS_LABEL[task.status as ComplianceStatus] ?? task.status} />
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => void handleDelete(task.id)}
                    style={{ color: "var(--danger)", padding: 5 }}
                  >
                    <FileText size={12} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-h">
            <div>
              <h3>Upcoming · next 30 days</h3>
            </div>
          </div>
          <div className="card-b">
            {upcoming.length === 0 ? (
              <Empty icon={<Calendar size={20} />} title="Nothing due in 30 days" />
            ) : (
              <div className="flex-col" style={{ display: "flex", gap: 10 }}>
                {upcoming.slice(0, 8).map((task) => (
                  <div key={task.id} className="flex items-start gap-3">
                    <Badge tone={riskTone(task.risk_level)}>{task.due_date ?? ""}</Badge>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="text-strong" style={{ fontSize: 12.5 }}>
                        {task.title}
                      </div>
                      <div className="text-xs text-muted">{task.compliance_type ?? ""}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="New compliance item"
        size="lg"
        footer={
          <>
            <Btn variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Btn>
            <Btn variant="primary" onClick={() => void handleSave()} disabled={saving}>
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
          <Field label="Description">
            <textarea
              className="input"
              rows={2}
              value={form.description ?? ""}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
            />
          </Field>
          <div className="grid grid-cols-2" style={{ gap: 12 }}>
            <Field label="Compliance type">
              <input
                className="input"
                value={form.compliance_type ?? ""}
                onChange={(event) => setForm({ ...form, compliance_type: event.target.value })}
              />
            </Field>
            <Field label="Due date">
              <input
                className="input"
                type="date"
                value={form.due_date ?? ""}
                onChange={(event) => setForm({ ...form, due_date: event.target.value })}
              />
            </Field>
          </div>
          <div className="grid grid-cols-2" style={{ gap: 12 }}>
            <Field label="Risk level">
              <select
                className="input"
                value={form.risk_level ?? "medium"}
                onChange={(event) => setForm({ ...form, risk_level: event.target.value as RiskLevel })}
              >
                {RISK_LEVELS.map((risk) => (
                  <option key={risk} value={risk}>
                    {risk}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Assigned to">
              <input
                className="input"
                value={form.assigned_to ?? ""}
                onChange={(event) => setForm({ ...form, assigned_to: event.target.value })}
              />
            </Field>
          </div>
          {error ? <div style={{ color: "var(--danger)", fontSize: 13 }}>{error}</div> : null}
        </div>
      </Modal>

      {toastUI}
    </div>
  )
}
