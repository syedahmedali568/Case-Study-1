import { useEffect, useMemo, useState } from "react"
import {
  AlertTriangle,
  Calendar,
  Check,
  Clock,
  DollarSign,
  Loader2,
  Mail,
  Plus,
  RefreshCw,
  Sparkles,
  Wrench,
  X,
} from "lucide-react"
import {
  AICard,
  Badge,
  Btn,
  Empty,
  Field,
  KPI,
  Modal,
  StatusBadge,
  fmtMoney,
  priorityTone,
  useToast,
} from "@/components/ui/primitives"
import {
  classifyPriority,
  createMaintenance,
  deleteMaintenance,
  listMaintenance,
  updateMaintenance,
} from "./api"
import type {
  MaintenanceInput,
  MaintenancePriority,
  MaintenancePriorityResult,
  MaintenanceRequest,
  MaintenanceStatus,
} from "./types"

const STATUSES: MaintenanceStatus[] = ["open", "in_progress", "waiting_vendor", "completed", "cancelled"]
const PRIORITIES: MaintenancePriority[] = ["low", "medium", "high", "urgent"]

const STATUS_LABEL: Record<MaintenanceStatus, string> = {
  open: "Open",
  in_progress: "In progress",
  waiting_vendor: "Waiting vendor",
  completed: "Completed",
  cancelled: "Cancelled",
}

const emptyForm: MaintenanceInput = {
  title: "",
  description: "",
  category: "",
  priority: "medium",
  status: "open",
  assigned_vendor: "",
  estimated_cost: null,
  requested_by: "",
}

export function MaintenancePage() {
  const [items, setItems] = useState<MaintenanceRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState<"all" | MaintenanceStatus>("all")
  const [priorityFilter, setPriorityFilter] = useState<"all" | MaintenancePriority>("all")
  const [selected, setSelected] = useState<MaintenanceRequest | null>(null)
  const [form, setForm] = useState<MaintenanceInput>(emptyForm)
  const [modalOpen, setModalOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [classifyingId, setClassifyingId] = useState<string | null>(null)
  const [latestAI, setLatestAI] = useState<{ id: string; result: MaintenancePriorityResult } | null>(null)
  const [toastUI, showToast] = useToast()

  async function refresh() {
    setError(null)
    setLoading(true)
    try {
      setItems(await listMaintenance())
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to load maintenance")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void refresh()
  }, [])

  const filtered = useMemo(
    () =>
      items.filter((row) => {
        if (statusFilter !== "all" && row.status !== statusFilter) return false
        if (priorityFilter !== "all" && row.priority !== priorityFilter) return false
        return true
      }),
    [items, statusFilter, priorityFilter],
  )

  const counts = useMemo(() => {
    const open = items.filter((i) => ["open", "in_progress", "waiting_vendor"].includes(i.status)).length
    const urgent = items.filter((i) => i.priority === "urgent").length
    const completed = items.filter((i) => i.status === "completed").length
    const monthlySpend = items.reduce(
      (sum, item) => sum + Number(item.actual_cost ?? item.estimated_cost ?? 0),
      0,
    )
    return { open, urgent, completed, monthlySpend }
  }, [items])

  async function handleSubmit() {
    if (!form.title.trim()) {
      setError("Title required")
      return
    }
    setSaving(true)
    setError(null)
    try {
      await createMaintenance({ ...form, estimated_cost: form.estimated_cost ?? null })
      setForm(emptyForm)
      setModalOpen(false)
      showToast("Work order created")
      await refresh()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Save failed")
    } finally {
      setSaving(false)
    }
  }

  async function handleStatus(id: string, next: MaintenanceStatus) {
    try {
      await updateMaintenance(id, { status: next })
      await refresh()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Update failed")
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete work order?")) return
    try {
      await deleteMaintenance(id)
      setSelected(null)
      showToast("Deleted")
      await refresh()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Delete failed")
    }
  }

  async function handleClassify(id: string) {
    setClassifyingId(id)
    setLatestAI(null)
    try {
      const result = await classifyPriority(id)
      setLatestAI({ id, result })
      showToast("AI priority updated")
      await refresh()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "AI classification failed")
    } finally {
      setClassifyingId(null)
    }
  }

  return (
    <div className="page-narrow flex-col" style={{ display: "flex", gap: 16 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Maintenance</h1>
          <p className="page-subtitle">
            {counts.open} open · {counts.urgent} urgent · {counts.completed} completed
          </p>
        </div>
        <div className="flex gap-2">
          <Btn variant="secondary" icon={<Calendar size={14} />}>
            Schedule
          </Btn>
          <Btn variant="secondary" icon={<RefreshCw size={14} />} onClick={() => void refresh()}>
            Refresh
          </Btn>
          <Btn variant="primary" icon={<Plus size={14} />} onClick={() => setModalOpen(true)}>
            New work order
          </Btn>
        </div>
      </div>

      <div className="grid grid-cols-4">
        <KPI label="Open work orders" value={counts.open.toString()} delta="-2" deltaDir="down" icon={<Wrench size={13} />} tone="var(--warning)" />
        <KPI label="Urgent" value={counts.urgent.toString()} delta="+1" deltaDir="up" icon={<AlertTriangle size={13} />} tone="var(--danger)" />
        <KPI label="SLA breached" value="—" icon={<Clock size={13} />} tone="var(--danger)" />
        <KPI label="Monthly spend" value={fmtMoney(counts.monthlySpend, { compact: true })} delta="-8%" deltaDir="down" icon={<DollarSign size={13} />} tone="var(--success)" />
      </div>

      <AICard
        title="AI urgency classification"
        subtitle="Run AI classifier on any work order to update priority"
        action={<Btn size="sm" variant="ghost" icon={<RefreshCw size={13} />} onClick={() => void refresh()}>Refresh</Btn>}
      >
        {latestAI ? (
          <div className="grid grid-cols-2" style={{ gap: 14 }}>
            <div
              style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 10, padding: 14 }}
            >
              <div className="flex items-center gap-2 mb-2">
                <Badge tone={priorityTone(latestAI.result.priority)} dot>
                  {latestAI.result.priority}
                </Badge>
                <strong style={{ fontSize: 13 }}>AI classification</strong>
              </div>
              <p className="text-sub" style={{ fontSize: 12.5, lineHeight: 1.55 }}>
                {latestAI.result.reason}
              </p>
              <div className="text-xs text-muted mt-2">
                Safety risk: {latestAI.result.safety_risk ? "yes" : "no"} · Tenant impact:{" "}
                {latestAI.result.tenant_impact} · Confidence{" "}
                {(latestAI.result.confidence_score * 100).toFixed(0)}%
              </div>
            </div>
            <div
              style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 10, padding: 14 }}
            >
              <strong style={{ fontSize: 13 }}>Recommended action</strong>
              <p className="text-sub" style={{ fontSize: 12.5, lineHeight: 1.55, marginTop: 4 }}>
                {latestAI.result.recommended_action}
              </p>
            </div>
          </div>
        ) : (
          <p className="text-sub" style={{ fontSize: 13.5, lineHeight: 1.6 }}>
            Click the sparkle icon on any work order row to classify priority via Groq.
          </p>
        )}
      </AICard>

      <div className="card">
        <div className="filter-bar">
          <div className="flex gap-1">
            <button
              className={`filter-chip ${statusFilter === "all" ? "active" : ""}`}
              onClick={() => setStatusFilter("all")}
            >
              All
            </button>
            {STATUSES.map((status) => (
              <button
                key={status}
                className={`filter-chip ${statusFilter === status ? "active" : ""}`}
                onClick={() => setStatusFilter(status)}
              >
                {STATUS_LABEL[status]}
              </button>
            ))}
          </div>
          <div className="divider-y" style={{ height: 18 }} />
          <div className="flex gap-1">
            <button
              className={`filter-chip ${priorityFilter === "all" ? "active" : ""}`}
              onClick={() => setPriorityFilter("all")}
            >
              All priority
            </button>
            {PRIORITIES.map((priority) => (
              <button
                key={priority}
                className={`filter-chip ${priorityFilter === priority ? "active" : ""}`}
                onClick={() => setPriorityFilter(priority)}
                style={{ textTransform: "capitalize" }}
              >
                {priority}
              </button>
            ))}
          </div>
          <div style={{ marginLeft: "auto" }} className="text-xs text-muted">
            {filtered.length} of {items.length}
          </div>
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
        ) : filtered.length === 0 ? (
          <Empty icon={<Wrench size={20} />} title="No work orders" body="Create one to get started." />
        ) : (
          <div className="table-wrap">
            <table className="table table-clickable">
              <thead>
                <tr>
                  <th>Work order</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Vendor</th>
                  <th>Status</th>
                  <th className="col-right">Cost</th>
                  <th style={{ width: 80 }}>AI</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row) => (
                  <tr key={row.id} onClick={() => setSelected(row)}>
                    <td>
                      <div className="cell-strong">{row.title}</div>
                      <div className="cell-sub">{row.description ?? ""}</div>
                    </td>
                    <td>
                      <Badge tone="neutral">{row.category ?? "—"}</Badge>
                    </td>
                    <td>
                      <Badge tone={priorityTone(row.priority)} dot>
                        {row.priority}
                      </Badge>
                    </td>
                    <td className="text-sub" style={{ fontSize: 12.5 }}>
                      {row.assigned_vendor ?? "Unassigned"}
                    </td>
                    <td>
                      <StatusBadge status={STATUS_LABEL[row.status as MaintenanceStatus] ?? row.status} />
                    </td>
                    <td className="col-right tnum cell-strong">
                      {row.estimated_cost ? fmtMoney(Number(row.estimated_cost)) : "—"}
                    </td>
                    <td>
                      <button
                        className="btn btn-secondary btn-sm"
                        style={{ padding: "4px 8px", gap: 4 }}
                        onClick={(event) => {
                          event.stopPropagation()
                          void handleClassify(row.id)
                        }}
                        disabled={classifyingId === row.id}
                        title="Re-classify priority with AI (updates priority + saves reason)"
                      >
                        {classifyingId === row.id ? (
                          <Loader2 size={13} className="animate-spin" />
                        ) : (
                          <Sparkles size={13} />
                        )}
                        <span style={{ fontSize: 11.5 }}>Classify</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected ? (
        <MaintenanceDrawer
          item={selected}
          onClose={() => setSelected(null)}
          onStatusChange={(next) => void handleStatus(selected.id, next)}
          onDelete={() => void handleDelete(selected.id)}
        />
      ) : null}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="New work order"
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
          <Field label="Description">
            <textarea
              className="input"
              rows={2}
              value={form.description ?? ""}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
            />
          </Field>
          <div className="grid grid-cols-2" style={{ gap: 12 }}>
            <Field label="Category">
              <input
                className="input"
                value={form.category ?? ""}
                onChange={(event) => setForm({ ...form, category: event.target.value })}
              />
            </Field>
            <Field label="Priority">
              <select
                className="input"
                value={form.priority ?? "medium"}
                onChange={(event) => setForm({ ...form, priority: event.target.value as MaintenancePriority })}
              >
                {PRIORITIES.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <div className="grid grid-cols-2" style={{ gap: 12 }}>
            <Field label="Vendor">
              <input
                className="input"
                value={form.assigned_vendor ?? ""}
                onChange={(event) => setForm({ ...form, assigned_vendor: event.target.value })}
              />
            </Field>
            <Field label="Estimated cost">
              <input
                className="input"
                type="number"
                value={form.estimated_cost ?? ""}
                onChange={(event) =>
                  setForm({
                    ...form,
                    estimated_cost: event.target.value === "" ? null : Number(event.target.value),
                  })
                }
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

function MaintenanceDrawer({
  item,
  onClose,
  onStatusChange,
  onDelete,
}: {
  item: MaintenanceRequest
  onClose: () => void
  onStatusChange: (next: MaintenanceStatus) => void
  onDelete: () => void
}) {
  return (
    <>
      <div className="drawer-backdrop" onClick={onClose} />
      <div className="drawer">
        <div
          style={{ padding: "16px 20px", borderBottom: "1px solid var(--border)" }}
          className="flex items-center justify-between"
        >
          <div>
            <div className="text-xs text-muted">Work order #{item.id.slice(0, 8)}</div>
            <div className="text-strong" style={{ fontSize: 15, marginTop: 2 }}>
              {item.title}
            </div>
          </div>
          <button className="icon-btn" onClick={onClose}>
            <X size={14} />
          </button>
        </div>

        <div
          style={{ flex: 1, overflowY: "auto", padding: 20, display: "flex", flexDirection: "column", gap: 16 }}
        >
          <div className="flex items-center gap-2">
            <Badge tone={priorityTone(item.priority)} dot>
              {item.priority}
            </Badge>
            <StatusBadge status={STATUS_LABEL[item.status as MaintenanceStatus] ?? item.status} />
            {item.category ? <Badge tone="neutral">{item.category}</Badge> : null}
          </div>

          {item.ai_priority_reason ? (
            <AICard title="AI urgency analysis" subtitle="Auto-classified via Groq">
              <p className="text-sub" style={{ fontSize: 13, lineHeight: 1.6 }}>
                {item.ai_priority_reason}
              </p>
            </AICard>
          ) : null}

          <div className="card">
            <div className="card-h">
              <h3>Details</h3>
            </div>
            <div className="card-b flex-col" style={{ gap: 10 }}>
              <KVRow label="Description" value={item.description ?? "—"} />
              <KVRow label="Vendor" value={item.assigned_vendor ?? "Unassigned"} />
              <KVRow label="Estimated cost" value={item.estimated_cost ? fmtMoney(Number(item.estimated_cost)) : "—"} strong />
              <KVRow label="Actual cost" value={item.actual_cost ? fmtMoney(Number(item.actual_cost)) : "—"} strong />
              <KVRow label="Requested by" value={item.requested_by ?? "—"} />
              <KVRow label="Requested" value={item.requested_date ? new Date(item.requested_date).toLocaleString() : "—"} />
              <KVRow label="Completed" value={item.completed_date ? new Date(item.completed_date).toLocaleString() : "—"} />
            </div>
          </div>

          <Field label="Update status">
            <select
              className="input"
              value={item.status}
              onChange={(event) => onStatusChange(event.target.value as MaintenanceStatus)}
            >
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {STATUS_LABEL[status]}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <div
          style={{ padding: "12px 20px", borderTop: "1px solid var(--border)" }}
          className="flex gap-2 justify-end"
        >
          <Btn variant="ghost" onClick={onDelete} style={{ color: "var(--danger)" }}>
            Delete
          </Btn>
          <Btn variant="secondary" icon={<Mail size={13} />}>
            Message vendor
          </Btn>
          <Btn variant="primary" icon={<Check size={13} />} onClick={() => onStatusChange("completed")}>
            Mark complete
          </Btn>
        </div>
      </div>
    </>
  )
}

function KVRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex justify-between" style={{ fontSize: 13 }}>
      <span className="text-sub">{label}</span>
      <span className={strong ? "text-strong tnum" : "text-sub"}>{value}</span>
    </div>
  )
}
