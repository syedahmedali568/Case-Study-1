import { useEffect, useState } from "react"
import { AlertTriangle, CheckCircle2, FileText, Loader2, Sparkles, UserRound } from "lucide-react"
import { getApplicationReview, runApplicationReview } from "@/features/applications/api"
import type { AIApplicationReview, ApplicationReviewResponse, TenantApplication } from "@/features/applications/types"
import { formatMoney } from "@/lib/utils"

const demoApplication: TenantApplication = {
  id: "demo-application-1",
  applicant_name: "Maya Patel",
  email: "maya.patel@gmail.com",
  phone: "(617) 555-0142",
  property_name: "Marlowe Row",
  unit_number: "#214",
  monthly_income: 9200,
  employment_status: "Full-time",
  desired_move_in_date: "2026-06-15",
  status: "reviewing",
}

export function ApplicationDetailPage() {
  const [review, setReview] = useState<AIApplicationReview | null>(null)
  const [status, setStatus] = useState("not_reviewed")
  const [loading, setLoading] = useState(true)
  const [running, setRunning] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true
    setLoading(true)
    getApplicationReview(demoApplication.id)
      .then((response: ApplicationReviewResponse) => {
        if (!mounted) return
        setReview(response.review)
        setStatus(response.ai_review_status)
      })
      .catch((err: Error) => {
        if (!mounted) return
        setError(err.message)
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })

    return () => {
      mounted = false
    }
  }, [])

  async function handleRunReview() {
    setRunning(true)
    setError(null)
    try {
      const response = await runApplicationReview(demoApplication.id)
      setReview(response.review)
      setStatus(response.ai_review_status)
    } catch (err) {
      setError(err instanceof Error ? err.message : "AI review failed")
      setStatus("failed")
    } finally {
      setRunning(false)
    }
  }

  return (
    <div className="eo-page-narrow flex flex-col gap-[18px]">
      <section className="eo-page-header">
        <div>
          <h1 className="eo-page-title">Tenant Application</h1>
          <p className="eo-page-subtitle">Human-reviewed application workspace with AI recommendation support.</p>
        </div>
        <button className="eo-btn eo-btn-primary" onClick={handleRunReview} disabled={running}>
          {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          Run AI Review
        </button>
      </section>

      <section className="eo-grid eo-grid-3">
        <div className="eo-card eo-span-2">
          <div className="eo-card-h">
            <div>
              <h3 className="flex items-center gap-2">
                <UserRound className="h-4 w-4 text-secondary" />
                {demoApplication.applicant_name}
              </h3>
              <div className="eo-card-sub">{demoApplication.property_name} · Unit {demoApplication.unit_number}</div>
            </div>
            <span className="eo-badge info">{demoApplication.status}</span>
          </div>
          <div className="eo-card-b eo-grid eo-grid-3">
            <InfoBlock label="Email" value={demoApplication.email} />
            <InfoBlock label="Phone" value={demoApplication.phone} />
            <InfoBlock label="Move-in" value={demoApplication.desired_move_in_date} />
            <InfoBlock label="Monthly income" value={formatMoney(demoApplication.monthly_income)} />
            <InfoBlock label="Employment" value={demoApplication.employment_status} />
            <InfoBlock label="Review status" value={status.replaceAll("_", " ")} />
          </div>
        </div>

        <div className="eo-card">
          <div className="eo-card-h">
            <div>
              <h3>Attached documents</h3>
              <div className="eo-card-sub">Used as review context</div>
            </div>
          </div>
          <div>
            {["Income proof", "Bank statement", "ID document"].map((doc) => (
              <div className="eo-list-row" key={doc}>
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-secondary" />
                  <span className="text-sm font-medium">{doc}</span>
                </div>
                <span className="eo-badge success">Uploaded</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <AIReviewPanel review={review} loading={loading} running={running} error={error} onRunReview={handleRunReview} />
    </div>
  )
}

function AIReviewPanel({
  review,
  loading,
  running,
  error,
  onRunReview,
}: {
  review: AIApplicationReview | null
  loading: boolean
  running: boolean
  error: string | null
  onRunReview: () => void
}) {
  if (loading) {
    return (
      <div className="eo-card">
        <div className="eo-card-b flex items-center gap-3 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading AI review...
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="eo-card">
        <div className="eo-card-h">
          <div>
            <h3 className="flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-red-600" />Review failed</h3>
            <div className="eo-card-sub">The application decision was not changed.</div>
          </div>
          <button className="eo-btn eo-btn-secondary" onClick={onRunReview} disabled={running}>Try again</button>
        </div>
        <div className="eo-card-b text-sm text-muted-foreground">{error}</div>
      </div>
    )
  }

  if (!review) {
    return (
      <div className="eo-card">
        <div className="eo-card-b">
          <div className="eo-empty">
            <Sparkles className="h-8 w-8" />
            <div className="eo-placeholder-title">No AI review yet</div>
            <div className="mt-1 max-w-md text-sm">Run AI Review to generate a recommendation. AI will not approve or reject automatically.</div>
            <button className="eo-btn eo-btn-primary mt-4" onClick={onRunReview} disabled={running}>
              {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              Run AI Review
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <section className="eo-ai-card">
      <div className="eo-card-h">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-secondary" />
            <h3>AI tenant application review</h3>
          </div>
          <div className="eo-card-sub">Recommendation only · final decision remains human-controlled</div>
        </div>
        <DecisionBadge decision={review.recommended_decision} />
      </div>
      <div className="eo-card-b eo-grid eo-grid-3">
        <div className="eo-kpi">
          <div className="eo-kpi-label">
            <span className="eo-kpi-icon"><Sparkles className="h-3.5 w-3.5" /></span>
            <span>AI Score</span>
          </div>
          <div className="eo-kpi-value">{review.ai_score}</div>
          <div className="eo-kpi-meta">
            <span className="eo-badge success">{Math.round(review.confidence_score * 100)}% confidence</span>
          </div>
        </div>

        <div className="eo-ai-point eo-span-2">
          <div className="eo-ai-point-title">Application summary</div>
          <p className="eo-ai-point-body">{review.summary}</p>
        </div>

        <div className="eo-card">
          <div className="eo-card-h">
            <div>
              <h3>Income review</h3>
              <div className="eo-card-sub">{review.income_review.income_confidence} confidence</div>
            </div>
            <span className="eo-badge info">{formatMoney(review.income_review.monthly_income ?? 0)}</span>
          </div>
          <div className="eo-card-b text-sm text-muted-foreground">{review.income_review.notes}</div>
        </div>

        <ReviewList title="Missing documents" items={review.missing_documents} emptyText="No missing documents flagged." tone="warning" />
        <ReviewList title="Risk flags" items={review.risk_flags} emptyText="No major risk flags found." tone="danger" />
      </div>
    </section>
  )
}

function InfoBlock({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 text-sm font-semibold">{value}</div>
    </div>
  )
}

function DecisionBadge({ decision }: { decision: string }) {
  const tone = decision === "likely_qualified" ? "success" : decision === "high_risk" ? "danger" : "warning"
  return <span className={`eo-badge ${tone}`}>{decision.replaceAll("_", " ")}</span>
}

function ReviewList({ title, items, emptyText, tone }: { title: string; items: string[]; emptyText: string; tone: string }) {
  return (
    <div className="eo-card">
      <div className="eo-card-h">
        <h3>{title}</h3>
        <span className={`eo-badge ${tone}`}>{items.length}</span>
      </div>
      <div>
        {items.length ? (
          items.map((item) => (
            <div className="eo-list-row" key={item}>
              <span className="text-sm">{item}</span>
              <AlertTriangle className="h-4 w-4 text-amber-600" />
            </div>
          ))
        ) : (
          <div className="eo-card-b flex items-center gap-2 text-sm text-muted-foreground">
            <CheckCircle2 className="h-4 w-4 text-green-600" />
            {emptyText}
          </div>
        )}
      </div>
    </div>
  )
}
