import { useEffect, useMemo, useState } from "react"
import {
  AlertTriangle,
  Check,
  Download,
  FileText,
  Loader2,
  Mail,
  MoreHorizontal,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react"
import { apiDelete, apiGet, apiPost, apiPut } from "@/api/http-client"
import {
  AICard,
  Avatar,
  Badge,
  Btn,
  Empty,
  Field,
  Modal,
  Progress,
  StatusBadge,
  fmtMoney,
  initialsOf,
  useToast,
} from "@/components/ui/primitives"
import { getApplicationReview, runApplicationReview } from "./api"
import type { AIApplicationReview, ApplicationReviewResponse } from "./types"

type ApplicationRow = {
  id: string
  applicant_name: string
  email?: string | null
  phone?: string | null
  property_id?: string | null
  unit_id?: string | null
  monthly_income?: number | null
  employment_status?: string | null
  desired_move_in_date?: string | null
  status: string
  ai_review_status: string
  ai_score?: number | null
  ai_summary?: string | null
  created_at?: string | null
}

type ApplicationInput = {
  applicant_name: string
  email?: string
  phone?: string
  monthly_income?: number | null
  employment_status?: string
  desired_move_in_date?: string
  status?: string
}

const STAGES = ["submitted", "reviewing", "missing_documents", "approved", "rejected"] as const
type Stage = typeof STAGES[number]

const STAGE_LABELS: Record<string, string> = {
  submitted: "New",
  reviewing: "Screening",
  missing_documents: "Missing docs",
  approved: "Approved",
  rejected: "Declined",
}

const emptyForm: ApplicationInput = {
  applicant_name: "",
  email: "",
  phone: "",
  monthly_income: null,
  employment_status: "",
  status: "submitted",
}

function listApplications() {
  return apiGet<ApplicationRow[]>("/api/applications")
}

function createApplication(payload: ApplicationInput) {
  return apiPost<ApplicationRow>("/api/applications", payload)
}

function updateApplication(id: string, payload: Partial<ApplicationInput>) {
  return apiPut<ApplicationRow>(`/api/applications/${id}`, payload)
}

function deleteApplication(id: string) {
  return apiDelete<{ deleted: boolean }>(`/api/applications/${id}`)
}

export function ApplicationsListPage() {
  const [rows, setRows] = useState<ApplicationRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [view, setView] = useState<"list" | "pipeline">("list")
  const [stageFilter, setStageFilter] = useState<"all" | Stage>("all")
  const [search, setSearch] = useState("")
  const [selected, setSelected] = useState<ApplicationRow | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState<ApplicationInput>(emptyForm)
  const [saving, setSaving] = useState(false)
  const [toastUI, showToast] = useToast()
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  async function refresh() {
    setError(null)
    setLoading(true)
    try {
      setRows(await listApplications())
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to load applications")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void refresh()
  }, [])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return rows.filter((row) => {
      if (stageFilter !== "all" && row.status !== stageFilter) return false
      if (!q) return true
      return row.applicant_name.toLowerCase().includes(q) || (row.email ?? "").toLowerCase().includes(q)
    })
  }, [rows, search, stageFilter])

  const stageCounts = useMemo(() => {
    const map: Record<string, ApplicationRow[]> = {}
    STAGES.forEach((stage) => (map[stage] = []))
    rows.forEach((row) => {
      const key = String(row.status)
      if (!map[key]) map[key] = []
      map[key].push(row)
    })
    return map
  }, [rows])

  async function handleSubmit() {
    if (!form.applicant_name.trim()) {
      setError("Applicant name required")
      return
    }
    setSaving(true)
    setError(null)
    try {
      await createApplication({
        ...form,
        monthly_income: form.monthly_income ?? null,
        desired_move_in_date: form.desired_move_in_date || undefined,
      })
      setForm(emptyForm)
      setModalOpen(false)
      showToast("Application created")
      await refresh()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Save failed")
    } finally {
      setSaving(false)
    }
  }

  async function handleStatus(id: string, next: Stage) {
    try {
      await updateApplication(id, { status: next })
      await refresh()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Update failed")
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteApplication(id)
      setSelected(null)
      showToast("Application deleted")
      await refresh()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Delete failed")
    } finally {
      setConfirmDeleteId(null)
    }
  }

  const pendingCount = rows.filter((row) =>
    ["submitted", "reviewing", "missing_documents"].includes(row.status),
  ).length

  return (
    <div className="page-narrow flex-col" style={{ display: "flex", gap: 16 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Tenant Applications</h1>
          <p className="page-subtitle">
            {rows.length} applications · {pendingCount} awaiting action
          </p>
        </div>
        <div className="flex gap-2">
          <div
            className="flex"
            style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, padding: 2 }}
          >
            <button
              className={`btn btn-sm ${view === "list" ? "btn-secondary" : "btn-ghost"}`}
              style={{ borderColor: "transparent", boxShadow: "none" }}
              onClick={() => setView("list")}
            >
              List
            </button>
            <button
              className={`btn btn-sm ${view === "pipeline" ? "btn-secondary" : "btn-ghost"}`}
              style={{ borderColor: "transparent", boxShadow: "none" }}
              onClick={() => setView("pipeline")}
            >
              Pipeline
            </button>
          </div>
          <Btn variant="secondary" icon={<RefreshCw size={14} />} onClick={() => void refresh()}>
            Refresh
          </Btn>
          <Btn variant="secondary" icon={<Download size={14} />}>
            Export
          </Btn>
          <Btn variant="primary" icon={<Plus size={14} />} onClick={() => setModalOpen(true)}>
            New application
          </Btn>
        </div>
      </div>

      <div className="grid grid-cols-5">
        {STAGES.map((stage) => {
          const items = stageCounts[stage] ?? []
          const potential = items.reduce((sum, row) => sum + Number(row.monthly_income ?? 0), 0)
          return (
            <div key={stage} className="card" style={{ padding: 14 }}>
              <div className="text-xs text-muted">{STAGE_LABELS[stage]}</div>
              <div
                className="text-strong tnum"
                style={{ fontSize: 22, letterSpacing: "-0.02em", marginTop: 2 }}
              >
                {items.length}
              </div>
              <div className="text-xs text-muted mt-2">
                {items.length > 0 ? `${fmtMoney(potential, { compact: true })} potential` : "—"}
              </div>
            </div>
          )
        })}
      </div>

      <AICard
        title="AI screening summary"
        subtitle="Across active applications"
        action={
          <Btn size="sm" variant="ghost" icon={<RefreshCw size={13} />} onClick={() => void refresh()}>
            Refresh
          </Btn>
        }
      >
        <div className="grid grid-cols-3" style={{ gap: 14 }}>
          <AIPoint
            tone="warning"
            icon={<AlertTriangle size={14} />}
            title={`${rows.filter((r) => r.status === "missing_documents").length} applications missing documents`}
            body="Chase emails can be drafted from each detail drawer."
          />
          <AIPoint
            tone="info"
            icon={<Sparkles size={14} />}
            title={`${rows.filter((r) => (r.ai_score ?? 0) >= 90).length} applications scored above 90`}
            body="High-scoring applicants are ready for human review."
          />
          <AIPoint
            tone="danger"
            icon={<X size={14} />}
            title={`${rows.filter((r) => (r.ai_score ?? 0) > 0 && (r.ai_score ?? 0) < 55).length} high-risk applicants flagged`}
            body="AI recommends decline with template letter for low-score candidates."
          />
        </div>
      </AICard>

      <div className="card">
        <div className="filter-bar">
          <div className="search-input" style={{ width: 260 }}>
            <Search size={14} />
            <input
              placeholder="Search applicants…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <div className="flex gap-1">
            <button
              className={`filter-chip ${stageFilter === "all" ? "active" : ""}`}
              onClick={() => setStageFilter("all")}
            >
              All
            </button>
            {STAGES.map((stage) => (
              <button
                key={stage}
                className={`filter-chip ${stageFilter === stage ? "active" : ""}`}
                onClick={() => setStageFilter(stage)}
              >
                {STAGE_LABELS[stage]}
              </button>
            ))}
          </div>
          <div style={{ marginLeft: "auto" }} className="text-xs text-muted">
            {filtered.length} of {rows.length}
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
          <Empty
            icon={<FileText size={20} />}
            title="No applications match this filter"
            body="Adjust filters or add a new application."
          />
        ) : view === "list" ? (
          <div className="table-wrap">
            <table className="table table-clickable">
              <thead>
                <tr>
                  <th>Applicant</th>
                  <th className="col-right">Monthly income</th>
                  <th>Submitted</th>
                  <th>AI score</th>
                  <th>Stage</th>
                  <th style={{ width: 40 }} />
                </tr>
              </thead>
              <tbody>
                {filtered.map((row) => (
                  <tr key={row.id} onClick={() => setSelected(row)}>
                    <td>
                      <div className="flex items-center gap-3">
                        <Avatar initials={initialsOf(row.applicant_name)} size={32} />
                        <div>
                          <div className="cell-strong">{row.applicant_name}</div>
                          <div className="cell-sub">{row.email ?? row.phone ?? "—"}</div>
                        </div>
                      </div>
                    </td>
                    <td className="col-right tnum cell-strong">
                      {row.monthly_income ? fmtMoney(Number(row.monthly_income)) : "—"}
                    </td>
                    <td className="text-sub" style={{ fontSize: 12.5 }}>
                      {row.created_at ? new Date(row.created_at).toLocaleDateString() : "—"}
                    </td>
                    <td>
                      <AIScore score={row.ai_score ?? 0} />
                    </td>
                    <td>
                      <StatusBadge status={STAGE_LABELS[row.status] ?? row.status} />
                    </td>
                    <td>
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={(event) => {
                          event.stopPropagation()
                          setConfirmDeleteId(row.id)
                        }}
                        style={{ padding: 5 }}
                      >
                        <MoreHorizontal size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <PipelineView rows={rows} onSelect={setSelected} />
        )}
      </div>

      {selected ? (
        <ApplicationDrawer
          applicant={selected}
          onClose={() => setSelected(null)}
          onStatusChange={(next) => {
            void handleStatus(selected.id, next as Stage)
          }}
        />
      ) : null}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="New application"
        subtitle="Capture applicant details and AI will evaluate after creation"
        size="lg"
        footer={
          <>
            <Btn variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Btn>
            <Btn variant="primary" onClick={() => void handleSubmit()} disabled={saving}>
              {saving ? "Saving…" : "Create application"}
            </Btn>
          </>
        }
      >
        <div className="flex-col" style={{ gap: 12 }}>
          <Field label="Applicant name">
            <input
              className="input"
              value={form.applicant_name}
              onChange={(event) => setForm({ ...form, applicant_name: event.target.value })}
            />
          </Field>
          <div className="grid grid-cols-2" style={{ gap: 12 }}>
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
          </div>
          <div className="grid grid-cols-2" style={{ gap: 12 }}>
            <Field label="Monthly income">
              <input
                className="input"
                type="number"
                value={form.monthly_income ?? ""}
                onChange={(event) =>
                  setForm({
                    ...form,
                    monthly_income: event.target.value === "" ? null : Number(event.target.value),
                  })
                }
              />
            </Field>
            <Field label="Employment status">
              <input
                className="input"
                value={form.employment_status ?? ""}
                onChange={(event) => setForm({ ...form, employment_status: event.target.value })}
              />
            </Field>
          </div>
          <Field label="Desired move-in">
            <input
              className="input"
              type="date"
              value={form.desired_move_in_date ?? ""}
              onChange={(event) => setForm({ ...form, desired_move_in_date: event.target.value })}
            />
          </Field>
          {error ? <div style={{ color: "var(--danger)", fontSize: 13 }}>{error}</div> : null}
        </div>
      </Modal>

      <Modal
        open={Boolean(confirmDeleteId)}
        onClose={() => setConfirmDeleteId(null)}
        title="Delete application?"
        subtitle="This cannot be undone."
        footer={
          <>
            <Btn variant="ghost" onClick={() => setConfirmDeleteId(null)}>
              Cancel
            </Btn>
            <Btn
              variant="primary"
              onClick={() => confirmDeleteId && handleDelete(confirmDeleteId)}
              style={{ background: "var(--danger)", borderColor: "var(--danger)" }}
            >
              Delete
            </Btn>
          </>
        }
      />

      {toastUI}
    </div>
  )
}

function PipelineView({
  rows,
  onSelect,
}: {
  rows: ApplicationRow[]
  onSelect: (row: ApplicationRow) => void
}) {
  return (
    <div style={{ padding: 16 }}>
      <div className="pipeline">
        {STAGES.map((stage) => {
          const items = rows.filter((row) => row.status === stage)
          return (
            <div key={stage} className="pipeline-col">
              <h4>
                <span>{STAGE_LABELS[stage]}</span>
                <span className="text-muted tnum">{items.length}</span>
              </h4>
              {items.map((row) => (
                <button
                  key={row.id}
                  className="pipeline-card"
                  style={{ textAlign: "left", width: "100%", border: "1px solid var(--border)", background: "var(--card)" }}
                  onClick={() => onSelect(row)}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Avatar initials={initialsOf(row.applicant_name)} size={24} />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div className="cell-strong" style={{ fontSize: 12.5 }}>
                        {row.applicant_name}
                      </div>
                      <div className="cell-sub" style={{ fontSize: 11 }}>
                        {row.email ?? "—"}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs text-muted tnum">
                      {row.monthly_income ? fmtMoney(Number(row.monthly_income)) : "—"}
                    </span>
                    <AIScore score={row.ai_score ?? 0} />
                  </div>
                </button>
              ))}
              {items.length === 0 ? (
                <div className="text-xs text-muted" style={{ textAlign: "center", padding: 16 }}>
                  No applications
                </div>
              ) : null}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function ApplicationDrawer({
  applicant,
  onClose,
  onStatusChange,
}: {
  applicant: ApplicationRow
  onClose: () => void
  onStatusChange: (next: string) => void
}) {
  const [review, setReview] = useState<AIApplicationReview | null>(null)
  const [running, setRunning] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setReview(null)
    getApplicationReview(applicant.id)
      .then((response: ApplicationReviewResponse) => {
        if (!cancelled) setReview(response.review)
      })
      .catch((caught: Error) => {
        if (!cancelled) setError(caught.message)
      })
    return () => {
      cancelled = true
    }
  }, [applicant.id])

  async function handleRun() {
    setRunning(true)
    setError(null)
    try {
      const response = await runApplicationReview(applicant.id)
      setReview(response.review)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "AI review failed")
    } finally {
      setRunning(false)
    }
  }

  return (
    <>
      <div className="drawer-backdrop" onClick={onClose} />
      <div className="drawer">
        <div
          style={{ padding: "16px 20px", borderBottom: "1px solid var(--border)" }}
          className="flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <Avatar initials={initialsOf(applicant.applicant_name)} size={38} />
            <div>
              <div className="text-strong" style={{ fontSize: 15 }}>
                {applicant.applicant_name}
              </div>
              <div className="text-xs text-muted">{applicant.email ?? "—"}</div>
            </div>
          </div>
          <button className="icon-btn" onClick={onClose}>
            <X size={14} />
          </button>
        </div>

        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: 20,
            display: "flex",
            flexDirection: "column",
            gap: 16,
          }}
        >
          <div className="flex items-center justify-between gap-3" style={{ flexWrap: "wrap" }}>
            <div>
              <div className="text-xs text-muted">Status</div>
              <select
                className="input"
                value={applicant.status}
                onChange={(event) => onStatusChange(event.target.value)}
              >
                {STAGES.map((stage) => (
                  <option key={stage} value={stage}>
                    {STAGE_LABELS[stage]}
                  </option>
                ))}
              </select>
            </div>
            <div style={{ textAlign: "right" }}>
              <div className="text-xs text-muted">Monthly income</div>
              <div className="text-strong tnum" style={{ fontSize: 14 }}>
                {applicant.monthly_income ? fmtMoney(Number(applicant.monthly_income)) : "—"}
              </div>
            </div>
            <StatusBadge status={STAGE_LABELS[applicant.status] ?? applicant.status} />
          </div>

          <AICard
            title="AI screening report"
            subtitle="Based on credit, income, references and history"
            action={
              <Btn size="sm" variant="primary" icon={running ? <Loader2 className="animate-spin" size={13} /> : <Sparkles size={13} />} onClick={() => void handleRun()} disabled={running}>
                {running ? "Running…" : review ? "Re-run" : "Run review"}
              </Btn>
            }
          >
            {review ? (
              <>
                <div className="flex items-center gap-4 mb-3">
                  <ScoreRing score={review.ai_score} />
                  <div style={{ flex: 1 }}>
                    <div className="text-strong" style={{ fontSize: 13 }}>
                      {review.recommended_decision.replace(/_/g, " ")}
                    </div>
                    <div className="text-xs text-muted mt-1" style={{ lineHeight: 1.5 }}>
                      {review.summary}
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-3" style={{ gap: 8 }}>
                  <ScoreFactor label="Income confidence" value={review.income_review.income_confidence} />
                  <ScoreFactor label="AI score" value={`${review.ai_score}/100`} />
                  <ScoreFactor label="Confidence" value={`${Math.round(review.confidence_score * 100)}%`} />
                </div>
                {review.missing_documents.length > 0 ? (
                  <div className="mt-3">
                    <div className="text-xs text-muted mb-1">Missing documents</div>
                    <ul style={{ paddingLeft: 16, fontSize: 13 }}>
                      {review.missing_documents.map((doc) => (
                        <li key={doc}>{doc}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {review.risk_flags.length > 0 ? (
                  <div className="mt-3">
                    <div className="text-xs text-muted mb-1">Risk flags</div>
                    <ul style={{ paddingLeft: 16, fontSize: 13 }}>
                      {review.risk_flags.map((flag) => (
                        <li key={flag}>{flag}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </>
            ) : (
              <div className="text-sub" style={{ fontSize: 13 }}>
                No AI review yet. Run review to evaluate income, missing documents, and risk flags.
              </div>
            )}
            {error ? <div style={{ color: "var(--danger)", fontSize: 13, marginTop: 8 }}>{error}</div> : null}
          </AICard>
        </div>

        <div
          style={{ padding: "12px 20px", borderTop: "1px solid var(--border)" }}
          className="flex gap-2 justify-end"
        >
          <Btn variant="ghost" onClick={() => onStatusChange("rejected")}>
            Decline
          </Btn>
          <Btn variant="secondary" icon={<Mail size={13} />}>
            Email applicant
          </Btn>
          {applicant.status === "approved" ? (
            <Btn variant="accent" icon={<FileText size={13} />}>
              Generate lease
            </Btn>
          ) : (
            <Btn variant="primary" icon={<Check size={13} />} onClick={() => onStatusChange("approved")}>
              Approve
            </Btn>
          )}
        </div>
      </div>
    </>
  )
}

function ScoreRing({ score }: { score: number }) {
  const tone = score >= 85 ? "var(--success)" : score >= 70 ? "var(--info)" : "var(--warning)"
  return (
    <div
      style={{
        width: 72,
        height: 72,
        borderRadius: "50%",
        background: `conic-gradient(${tone} ${score * 3.6}deg, var(--border) 0deg)`,
        display: "grid",
        placeItems: "center",
      }}
    >
      <div
        style={{
          width: 60,
          height: 60,
          borderRadius: "50%",
          background: "var(--card)",
          display: "grid",
          placeItems: "center",
        }}
      >
        <div className="text-strong tnum" style={{ fontSize: 20 }}>
          {score}
        </div>
      </div>
    </div>
  )
}

function ScoreFactor({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="card" style={{ padding: 10 }}>
      <div className="text-xs text-muted">{label}</div>
      <div className="text-strong" style={{ fontSize: 14, marginTop: 4 }}>
        {value}
      </div>
    </div>
  )
}

function AIPoint({
  tone,
  icon,
  title,
  body,
}: {
  tone: "danger" | "warning" | "success" | "info"
  icon: React.ReactNode
  title: string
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
          {title}
        </div>
      </div>
      <div className="text-sub" style={{ fontSize: 12.5, lineHeight: 1.55 }}>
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
