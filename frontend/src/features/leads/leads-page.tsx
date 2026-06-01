import { useEffect, useMemo, useState } from "react"
import {
  ArrowRight,
  Calendar,
  DollarSign,
  FileText,
  Loader2,
  Mail,
  Plus,
  RefreshCw,
  Sparkles,
  Target,
  Trash2,
} from "lucide-react"
import {
  AICard,
  Avatar,
  Badge,
  Btn,
  Empty,
  Field,
  KPI,
  Modal,
  fmtMoney,
  initialsOf,
  useToast,
} from "@/components/ui/primitives"
import { createLead, deleteLead, listLeads, scoreLead, updateLead } from "./api"
import type { Lead, LeadInput, LeadScoreResult, LeadStatus, LeadType } from "./types"

const STATUSES: LeadStatus[] = [
  "new",
  "contacted",
  "qualified",
  "showing_scheduled",
  "application_started",
  "converted",
  "lost",
]

const STATUS_LABEL: Record<LeadStatus, string> = {
  new: "New",
  contacted: "Contacted",
  qualified: "Qualified",
  showing_scheduled: "Tour scheduled",
  application_started: "Application sent",
  converted: "Converted",
  lost: "Lost",
}

const empty: LeadInput = {
  lead_name: "",
  email: "",
  phone: "",
  lead_type: "renter",
  source: "",
  status: "new",
  assigned_agent: "",
  notes: "",
}

export function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [stageFilter, setStageFilter] = useState<"all" | LeadStatus>("all")
  const [form, setForm] = useState<LeadInput>(empty)
  const [modalOpen, setModalOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [scoringId, setScoringId] = useState<string | null>(null)
  const [latest, setLatest] = useState<{ id: string; result: LeadScoreResult } | null>(null)
  const [toastUI, showToast] = useToast()

  async function refresh() {
    setError(null)
    setLoading(true)
    try {
      setLeads(await listLeads())
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to load leads")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void refresh()
  }, [])

  const filtered = useMemo(
    () => leads.filter((lead) => stageFilter === "all" || lead.status === stageFilter),
    [leads, stageFilter],
  )

  const commission = leads.reduce((sum, lead) => sum + Number(lead.commission_amount ?? 0), 0)
  const tours = leads.filter((lead) => lead.status === "showing_scheduled").length
  const apps = leads.filter((lead) => lead.status === "application_started").length
  const active = leads.filter((lead) => lead.status !== "lost").length

  async function handleSubmit() {
    if (!form.lead_name.trim()) {
      setError("Name required")
      return
    }
    setSaving(true)
    setError(null)
    try {
      await createLead({
        ...form,
        budget: form.budget ?? null,
        desired_move_in_date: form.desired_move_in_date || undefined,
        follow_up_date: form.follow_up_date || undefined,
      })
      setForm(empty)
      setModalOpen(false)
      showToast("Lead created")
      await refresh()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Save failed")
    } finally {
      setSaving(false)
    }
  }

  async function handleStatus(id: string, next: LeadStatus) {
    try {
      await updateLead(id, { status: next })
      await refresh()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Update failed")
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete lead?")) return
    try {
      await deleteLead(id)
      showToast("Deleted")
      await refresh()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Delete failed")
    }
  }

  async function handleScore(id: string) {
    setScoringId(id)
    setLatest(null)
    try {
      const result = await scoreLead(id)
      setLatest({ id, result })
      showToast("AI score updated")
      await refresh()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "AI scoring failed")
    } finally {
      setScoringId(null)
    }
  }

  return (
    <div className="page-narrow flex-col" style={{ display: "flex", gap: 16 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Leads &amp; Leasing</h1>
          <p className="page-subtitle">
            {leads.length} active leads · {fmtMoney(commission, { compact: true })} commission pipeline
          </p>
        </div>
        <div className="flex gap-2">
          <Btn variant="secondary" icon={<RefreshCw size={14} />} onClick={() => void refresh()}>
            Refresh
          </Btn>
          <Btn variant="secondary" icon={<Mail size={14} />}>
            Bulk email
          </Btn>
          <Btn variant="primary" icon={<Plus size={14} />} onClick={() => setModalOpen(true)}>
            New lead
          </Btn>
        </div>
      </div>

      <div className="grid grid-cols-4">
        <KPI label="Active leads" value={active.toString()} delta="+5" deltaDir="up" icon={<Target size={13} />} />
        <KPI label="Tours scheduled" value={tours.toString()} delta="+1" deltaDir="up" icon={<Calendar size={13} />} />
        <KPI label="Apps in flight" value={apps.toString()} delta="+2" deltaDir="up" icon={<FileText size={13} />} />
        <KPI label="Commission pipeline" value={fmtMoney(commission, { compact: true })} delta="+12%" deltaDir="up" icon={<DollarSign size={13} />} />
      </div>

      <div className="grid" style={{ gridTemplateColumns: "2fr 1fr", gap: 16 }}>
        <div className="card">
          <div className="filter-bar">
            <div className="flex gap-1">
              <button
                className={`filter-chip ${stageFilter === "all" ? "active" : ""}`}
                onClick={() => setStageFilter("all")}
              >
                All
              </button>
              {STATUSES.map((status) => (
                <button
                  key={status}
                  className={`filter-chip ${stageFilter === status ? "active" : ""}`}
                  onClick={() => setStageFilter(status)}
                >
                  {STATUS_LABEL[status]}
                </button>
              ))}
            </div>
            <div style={{ marginLeft: "auto" }} className="text-xs text-muted">
              {filtered.length} of {leads.length}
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
            <Empty icon={<Target size={20} />} title="No leads" body="Capture your first lead to start the pipeline." />
          ) : (
            <div className="table-wrap">
              <table className="table table-clickable">
                <thead>
                  <tr>
                    <th>Lead</th>
                    <th>Interest</th>
                    <th>Source</th>
                    <th>Score</th>
                    <th>Agent</th>
                    <th>Follow-up</th>
                    <th className="col-right">Commission</th>
                    <th style={{ width: 60 }} />
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((lead) => (
                    <tr key={lead.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <Avatar initials={initialsOf(lead.lead_name)} size={30} />
                          <div>
                            <div className="cell-strong">{lead.lead_name}</div>
                            <div className="cell-sub">{STATUS_LABEL[lead.status as LeadStatus] ?? lead.status}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="text-sub" style={{ fontSize: 12.5 }}>
                          {lead.lead_type ?? "—"}
                        </div>
                        <div className="cell-sub tnum">
                          {lead.budget ? `Budget ${fmtMoney(Number(lead.budget))}` : "—"}
                        </div>
                      </td>
                      <td>
                        <Badge tone="neutral">{lead.source ?? "—"}</Badge>
                      </td>
                      <td>
                        <AIScore score={Number(lead.lead_score ?? 0)} />
                      </td>
                      <td className="text-sub" style={{ fontSize: 12.5 }}>
                        {lead.assigned_agent ?? "—"}
                      </td>
                      <td>
                        <span className="text-strong" style={{ fontSize: 12.5 }}>
                          {lead.follow_up_date ?? "—"}
                        </span>
                      </td>
                      <td className="col-right tnum cell-strong">
                        {lead.commission_amount ? fmtMoney(Number(lead.commission_amount)) : "—"}
                      </td>
                      <td className="flex gap-1 justify-end">
                        <button
                          className="btn btn-ghost btn-sm"
                          style={{ padding: 5 }}
                          onClick={() => void handleScore(lead.id)}
                          disabled={scoringId === lead.id}
                          title="AI score"
                        >
                          {scoringId === lead.id ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
                        </button>
                        <button
                          className="btn btn-ghost btn-sm"
                          style={{ padding: 5, color: "var(--danger)" }}
                          onClick={() => void handleDelete(lead.id)}
                          title="Delete"
                        >
                          <Trash2 size={12} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <AICard title="AI recommended next actions" subtitle="Per lead, based on signal and stage">
          <div className="flex-col" style={{ display: "flex", gap: 10 }}>
            {leads.slice(0, 5).map((lead) => (
              <div
                key={lead.id}
                className="flex items-start gap-3"
                style={{
                  padding: 10,
                  background: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: 8,
                }}
              >
                <Avatar initials={initialsOf(lead.lead_name)} size={28} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="flex items-center gap-2">
                    <span className="cell-strong" style={{ fontSize: 12.5 }}>
                      {lead.lead_name}
                    </span>
                    <AIScore score={Number(lead.lead_score ?? 0)} />
                  </div>
                  <div className="text-xs text-sub mt-1">
                    {STATUS_LABEL[lead.status as LeadStatus] ?? lead.status} ·{" "}
                    {lead.notes?.slice(0, 80) ?? "Run AI to get next-best-action."}
                  </div>
                </div>
                <button
                  className="btn btn-ghost btn-sm"
                  style={{ padding: 4 }}
                  title="Score"
                  onClick={() => void handleScore(lead.id)}
                >
                  <ArrowRight size={13} />
                </button>
              </div>
            ))}
            {leads.length === 0 ? (
              <div className="text-xs text-muted">Add leads to see AI recommendations.</div>
            ) : null}
          </div>
          {latest ? (
            <div
              className="mt-3"
              style={{ padding: 10, background: "var(--accent-tint)", borderRadius: 8, fontSize: 12.5 }}
            >
              <div className="flex items-center gap-2 mb-1">
                <Sparkles size={13} style={{ color: "var(--accent-text)" }} />
                <strong>Last AI score</strong>
              </div>
              Score <strong>{latest.result.lead_score}</strong> · Quality {latest.result.quality} · Urgency{" "}
              {latest.result.urgency}
              <div className="text-sub mt-1">{latest.result.recommended_action}</div>
            </div>
          ) : null}
        </AICard>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="New lead"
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
          <div className="grid grid-cols-2" style={{ gap: 12 }}>
            <Field label="Name">
              <input
                className="input"
                value={form.lead_name}
                onChange={(event) => setForm({ ...form, lead_name: event.target.value })}
              />
            </Field>
            <Field label="Lead type">
              <select
                className="input"
                value={form.lead_type ?? "renter"}
                onChange={(event) => setForm({ ...form, lead_type: event.target.value as LeadType })}
              >
                <option value="renter">Renter</option>
                <option value="buyer">Buyer</option>
                <option value="seller">Seller</option>
                <option value="investor">Investor</option>
              </select>
            </Field>
            <Field label="Email">
              <input
                className="input"
                value={form.email ?? ""}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
              />
            </Field>
            <Field label="Phone">
              <input
                className="input"
                value={form.phone ?? ""}
                onChange={(event) => setForm({ ...form, phone: event.target.value })}
              />
            </Field>
            <Field label="Source">
              <input
                className="input"
                value={form.source ?? ""}
                onChange={(event) => setForm({ ...form, source: event.target.value })}
              />
            </Field>
            <Field label="Budget">
              <input
                className="input"
                type="number"
                value={form.budget ?? ""}
                onChange={(event) =>
                  setForm({ ...form, budget: event.target.value === "" ? null : Number(event.target.value) })
                }
              />
            </Field>
            <Field label="Assigned agent">
              <input
                className="input"
                value={form.assigned_agent ?? ""}
                onChange={(event) => setForm({ ...form, assigned_agent: event.target.value })}
              />
            </Field>
            <Field label="Follow-up date">
              <input
                className="input"
                type="date"
                value={form.follow_up_date ?? ""}
                onChange={(event) => setForm({ ...form, follow_up_date: event.target.value })}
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

// also use functions to keep imports clean
void STATUS_LABEL
