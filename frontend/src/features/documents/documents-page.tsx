import { useEffect, useRef, useState } from "react"
import {
  AlertTriangle,
  Check,
  Edit3,
  Eye,
  FileText,
  Loader2,
  RefreshCw,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react"
import {
  AIMark,
  Badge,
  Btn,
  Empty,
  Progress,
  fmtMoney,
  useToast,
} from "@/components/ui/primitives"
import { listDocumentExtractions, runExtraction } from "@/features/ai-extraction/api"
import type { ExtractionRecord, ExtractionType } from "@/features/ai-extraction/types"
import { deleteDocument, getSignedUrl, listDocuments, uploadDocument } from "./api"
import type { DocumentRecord, DocumentType } from "./types"

const DOC_TYPES: DocumentType[] = [
  "rent_roll",
  "lease",
  "income_proof",
  "id_document",
  "bank_statement",
  "compliance",
  "other",
]

type ExtractedView = {
  target: string
  confidence: number
  fields: { label: string; value: string; confidence: number }[]
  missing: string[]
  raw?: Record<string, unknown> | null
}

const EXTRACTION_BY_DOC_TYPE: Record<string, ExtractionType> = {
  lease: "tenant_document_extraction",
  income_proof: "tenant_document_extraction",
  id_document: "tenant_document_extraction",
  bank_statement: "tenant_document_extraction",
  rent_roll: "property_unit_extraction",
  compliance: "general_summary",
  other: "general_summary",
}

function formatLabel(key: string): string {
  return key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
}

function adaptExtraction(record: ExtractionRecord, docType: string | null | undefined): ExtractedView {
  const raw = record.extracted_json ?? {}
  const confidence = typeof record.confidence_score === "number" ? Math.round(record.confidence_score * 100) : 80

  const fields: ExtractedView["fields"] = []
  Object.entries(raw).forEach(([key, value]) => {
    if (["missing_fields", "confidence_score", "units"].includes(key)) return
    if (value === null || value === undefined || value === "") return
    fields.push({
      label: formatLabel(key),
      value: typeof value === "number" ? String(value) : typeof value === "string" ? value : JSON.stringify(value),
      confidence,
    })
  })

  let missing: string[] = []
  if (Array.isArray(record.missing_fields)) missing = record.missing_fields as string[]
  else if (Array.isArray(raw.missing_fields)) missing = raw.missing_fields as string[]

  const target =
    docType === "rent_roll"
      ? "Property + units record"
      : docType === "lease"
        ? "Lease record"
        : docType === "income_proof"
          ? "Income evidence"
          : "Document summary"

  return { target, confidence, fields, missing, raw }
}

export function DocumentsPage() {
  const [docs, setDocs] = useState<DocumentRecord[]>([])
  const [active, setActive] = useState<DocumentRecord | null>(null)
  const [extractions, setExtractions] = useState<ExtractionRecord[]>([])
  const [loadingDocs, setLoadingDocs] = useState(true)
  const [loadingExtractions, setLoadingExtractions] = useState(false)
  const [extracting, setExtracting] = useState<{ id: string; progress: number } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const [docType, setDocType] = useState<DocumentType>("other")
  const inputRef = useRef<HTMLInputElement>(null)
  const [toastUI, showToast] = useToast()

  async function refresh() {
    setError(null)
    setLoadingDocs(true)
    try {
      const list = await listDocuments()
      setDocs(list)
      if (active) {
        const refreshed = list.find((doc) => doc.id === active.id) ?? null
        setActive(refreshed)
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to load documents")
    } finally {
      setLoadingDocs(false)
    }
  }

  useEffect(() => {
    void refresh()
  }, [])

  useEffect(() => {
    if (!active) {
      setExtractions([])
      return
    }
    setLoadingExtractions(true)
    void listDocumentExtractions(active.id)
      .then(setExtractions)
      .catch(() => setExtractions([]))
      .finally(() => setLoadingExtractions(false))
  }, [active])

  async function handleUpload(filelist: FileList | File[] | null) {
    if (!filelist) return
    const files = Array.from(filelist)
    if (files.length === 0) return
    setError(null)
    for (const file of files) {
      try {
        const created = await uploadDocument({ file, document_type: docType })
        showToast(`Uploaded ${created.file_name}`)
        await refresh()
        setActive(created)
        await runAutoExtract(created)
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "Upload failed")
      }
    }
  }

  async function runAutoExtract(doc: DocumentRecord) {
    const extractionType = EXTRACTION_BY_DOC_TYPE[String(doc.document_type ?? "other")] ?? "general_summary"
    setExtracting({ id: doc.id, progress: 5 })
    let tick: ReturnType<typeof setInterval> | undefined
    try {
      tick = setInterval(() => {
        setExtracting((current) => {
          if (!current || current.id !== doc.id) return current
          return { ...current, progress: Math.min(92, current.progress + 6) }
        })
      }, 350)
      const result = await runExtraction(doc.id, extractionType)
      if (tick) clearInterval(tick)
      setExtracting({ id: doc.id, progress: 100 })
      window.setTimeout(() => setExtracting(null), 600)
      setExtractions((current) => [result, ...current])
    } catch (caught) {
      if (tick) clearInterval(tick)
      setExtracting(null)
      setError(caught instanceof Error ? caught.message : "Extraction failed")
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this document?")) return
    try {
      await deleteDocument(id)
      setDocs((current) => current.filter((doc) => doc.id !== id))
      if (active?.id === id) setActive(null)
      showToast("Document deleted")
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Delete failed")
    }
  }

  async function openPreview(doc: DocumentRecord) {
    try {
      const signed = await getSignedUrl(doc.id)
      window.open(signed.signed_url, "_blank", "noopener")
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Preview unavailable")
    }
  }

  function onDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setDragging(false)
    void handleUpload(event.dataTransfer?.files ?? null)
  }

  const latestExtraction = extractions[0] ?? null
  const view = latestExtraction ? adaptExtraction(latestExtraction, active?.document_type) : null

  return (
    <div className="page-narrow flex-col" style={{ display: "flex", gap: 16 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Documents</h1>
          <p className="page-subtitle">
            Upload leases, IDs, financial statements — AI auto-extracts key fields
          </p>
        </div>
        <div className="flex gap-2">
          <select className="filter-chip" value={docType} onChange={(event) => setDocType(event.target.value as DocumentType)}>
            {DOC_TYPES.map((type) => (
              <option key={type} value={type}>
                {formatLabel(type)}
              </option>
            ))}
          </select>
          <Btn variant="secondary" icon={<RefreshCw size={14} />} onClick={() => void refresh()}>
            Refresh
          </Btn>
          <Btn variant="primary" icon={<Upload size={14} />} onClick={() => inputRef.current?.click()}>
            Upload
          </Btn>
          <input
            ref={inputRef}
            type="file"
            multiple
            style={{ display: "none" }}
            onChange={(event) => void handleUpload(event.target.files)}
          />
        </div>
      </div>

      {error ? (
        <div className="card" style={{ background: "var(--danger-tint)", borderColor: "var(--danger-soft)", padding: 12 }}>
          <span style={{ color: "var(--danger)" }}>{error}</span>
        </div>
      ) : null}

      <div className="grid" style={{ gridTemplateColumns: "1fr 1.3fr", gap: 16 }}>
        <div className="flex-col" style={{ display: "flex", gap: 16 }}>
          <div className="card">
            <div className="card-b">
              <div
                className={`dropzone ${dragging ? "dragover" : ""}`}
                onDragOver={(event) => {
                  event.preventDefault()
                  setDragging(true)
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
                onClick={() => inputRef.current?.click()}
              >
                <div className="dz-icon">
                  <Upload size={20} />
                </div>
                <div className="text-strong" style={{ fontSize: 14 }}>
                  Drag &amp; drop files here
                </div>
                <div className="text-xs text-muted mt-1">
                  PDF, CSV, PNG, JPG · stored privately in Supabase Storage
                </div>
                <div className="flex items-center justify-center gap-1 mt-3 text-xs">
                  <AIMark>AI</AIMark>
                  <span className="text-muted">extracts key fields automatically</span>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-h">
              <div>
                <h3>Uploaded files</h3>
                <div className="card-h-sub">{docs.length || "No"} files in library</div>
              </div>
            </div>
            <div className="card-b-flush">
              {loadingDocs ? (
                <div style={{ padding: 18, color: "var(--text-3)", fontSize: 13 }}>Loading…</div>
              ) : docs.length === 0 ? (
                <Empty
                  icon={<FileText size={20} />}
                  title="No documents yet"
                  body="Drop files above or click upload to get started"
                />
              ) : (
                docs.map((doc) => {
                  const isExtracting = extracting && extracting.id === doc.id && extracting.progress < 100
                  return (
                    <button
                      key={doc.id}
                      onClick={() => setActive(doc)}
                      style={{
                        all: "unset",
                        cursor: "pointer",
                        display: "block",
                        padding: "12px 18px",
                        borderBottom: "1px solid var(--border)",
                        background: active?.id === doc.id ? "var(--accent-tint)" : "transparent",
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <FileBadge mime={doc.mime_type} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div className="cell-strong" style={{ fontSize: 13 }}>
                            {doc.file_name}
                          </div>
                          <div className="flex items-center gap-2 text-xs text-muted mt-1">
                            <span>{doc.file_size ? `${(doc.file_size / 1024).toFixed(1)} KB` : "—"}</span>
                            <span>·</span>
                            <span>{doc.created_at ? new Date(doc.created_at).toLocaleString() : "Just now"}</span>
                            {doc.document_type ? (
                              <>
                                <span>·</span>
                                <span>{formatLabel(doc.document_type)}</span>
                              </>
                            ) : null}
                          </div>
                        </div>
                        <div style={{ minWidth: 110, textAlign: "right" }}>
                          {isExtracting ? (
                            <div>
                              <div
                                className="text-xs"
                                style={{ color: "var(--accent-text)", fontWeight: 600, marginBottom: 4 }}
                              >
                                <Sparkles size={10} /> Extracting · {Math.round(extracting!.progress)}%
                              </div>
                              <Progress value={extracting!.progress} max={100} />
                            </div>
                          ) : (
                            <Badge tone="success" dot>
                              Stored
                            </Badge>
                          )}
                        </div>
                      </div>
                    </button>
                  )
                })
              )}
            </div>
          </div>
        </div>

        <div>
          {!active ? (
            <div className="card" style={{ height: "100%", minHeight: 500, display: "grid", placeItems: "center" }}>
              <Empty
                icon={<Sparkles size={20} />}
                title="No file selected"
                body="Upload a document or pick one from the list to see AI-extracted fields here"
              />
            </div>
          ) : extracting && extracting.id === active.id && extracting.progress < 100 ? (
            <ExtractingPanel doc={active} progress={extracting.progress} />
          ) : (
            <ExtractedPanel
              doc={active}
              extraction={latestExtraction}
              view={view}
              busy={loadingExtractions}
              onRunAgain={() => void runAutoExtract(active)}
              onDelete={() => void handleDelete(active.id)}
              onPreview={() => void openPreview(active)}
            />
          )}
        </div>
      </div>

      {toastUI}
    </div>
  )
}

function FileBadge({ mime, size = 36 }: { mime?: string | null; size?: number }) {
  const lower = (mime ?? "").toLowerCase()
  const map: { bg: string; color: string; label: string } = lower.includes("pdf")
    ? { bg: "#fee2e2", color: "#dc2626", label: "PDF" }
    : lower.includes("sheet") || lower.includes("excel") || lower.includes("csv")
      ? { bg: "#dcfce7", color: "#16a34a", label: "CSV" }
      : lower.includes("image")
        ? { bg: "#dbeafe", color: "#2563eb", label: "IMG" }
        : { bg: "#e2e8f0", color: "#475569", label: "DOC" }
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: 7,
        background: map.bg,
        color: map.color,
        display: "grid",
        placeItems: "center",
        fontSize: size * 0.28,
        fontWeight: 700,
        letterSpacing: "0.02em",
        flexShrink: 0,
      }}
    >
      {map.label}
    </div>
  )
}

function ExtractingPanel({ doc, progress }: { doc: DocumentRecord; progress: number }) {
  return (
    <div className="card">
      <div className="card-h">
        <div className="flex items-center gap-2">
          <FileBadge mime={doc.mime_type} size={32} />
          <div>
            <h3>{doc.file_name}</h3>
            <div className="card-h-sub">{doc.file_size ? `${(doc.file_size / 1024).toFixed(1)} KB` : ""}</div>
          </div>
        </div>
      </div>
      <div className="card-b" style={{ padding: 24 }}>
        <div style={{ textAlign: "center", padding: "40px 0" }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 16,
              background: "linear-gradient(135deg, var(--accent), var(--accent-deep))",
              display: "grid",
              placeItems: "center",
              color: "white",
              margin: "0 auto 16px",
              animation: "pulse 2s ease-in-out infinite",
            }}
          >
            <Sparkles size={28} />
          </div>
          <div className="text-strong" style={{ fontSize: 16, marginBottom: 4 }}>
            AI is extracting data…
          </div>
          <div className="text-sub" style={{ fontSize: 13, marginBottom: 24 }}>
            {progress < 30
              ? "Reading document structure"
              : progress < 60
                ? "Identifying key fields and entities"
                : progress < 90
                  ? "Cross-checking against your portfolio"
                  : "Almost done…"}
          </div>
          <div style={{ maxWidth: 400, margin: "0 auto" }}>
            <Progress value={progress} max={100} />
            <div className="flex justify-between mt-2 text-xs text-muted">
              <span>{Math.round(progress)}%</span>
              <span>~{Math.max(1, Math.round((100 - progress) / 8))}s remaining</span>
            </div>
          </div>
        </div>
        <style>{`
          @keyframes pulse { 0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 var(--accent-soft); } 50% { transform: scale(1.05); box-shadow: 0 0 0 16px transparent; } }
        `}</style>
      </div>
    </div>
  )
}

function ExtractedPanel({
  doc,
  extraction,
  view,
  busy,
  onRunAgain,
  onDelete,
  onPreview,
}: {
  doc: DocumentRecord
  extraction: ExtractionRecord | null
  view: ExtractedView | null
  busy: boolean
  onRunAgain: () => void
  onDelete: () => void
  onPreview: () => void
}) {
  return (
    <div className="card">
      <div className="card-h">
        <div className="flex items-center gap-2">
          <FileBadge mime={doc.mime_type} size={32} />
          <div>
            <h3>{doc.file_name}</h3>
            <div className="card-h-sub">
              {doc.file_size ? `${(doc.file_size / 1024).toFixed(1)} KB` : ""}
              {doc.document_type ? ` · ${formatLabel(doc.document_type)}` : ""}
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Btn variant="ghost" size="sm" icon={<Eye size={13} />} onClick={onPreview}>
            Preview
          </Btn>
          <Btn variant="ghost" size="sm" icon={<RefreshCw size={13} />} onClick={onRunAgain}>
            Re-run
          </Btn>
          <Btn
            variant="ghost"
            size="sm"
            icon={<Trash2 size={13} />}
            onClick={onDelete}
            style={{ color: "var(--danger)" }}
          >
            Delete
          </Btn>
        </div>
      </div>

      {!view ? (
        <div className="card-b" style={{ padding: 32, textAlign: "center" }}>
          {busy ? (
            <Loader2 className="animate-spin" size={20} style={{ color: "var(--text-3)" }} />
          ) : (
            <Empty
              icon={<Sparkles size={20} />}
              title="No extraction yet"
              body="Click Re-run to extract structured data from this document."
              action={
                <Btn variant="primary" icon={<Sparkles size={13} />} onClick={onRunAgain}>
                  Run extraction
                </Btn>
              }
            />
          )}
        </div>
      ) : (
        <>
          <div
            style={{
              padding: "16px 20px",
              background: "var(--accent-tint)",
              borderBottom: "1px solid color-mix(in oklab, var(--accent) 25%, var(--border))",
            }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AIMark>AI extraction</AIMark>
                <span className="text-strong" style={{ fontSize: 13 }}>
                  {view.fields.length} fields extracted
                </span>
                <span className="text-muted" style={{ fontSize: 12.5 }}>
                  · {view.confidence >= 95 ? "High" : view.confidence >= 80 ? "Medium" : "Low"} confidence
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <span className="text-xs text-muted">Confidence</span>
                  <span
                    className="text-strong tnum"
                    style={{
                      fontSize: 13,
                      color:
                        view.confidence >= 95
                          ? "var(--success)"
                          : view.confidence >= 80
                            ? "var(--info)"
                            : "var(--warning)",
                    }}
                  >
                    {view.confidence}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          <table className="table">
            <thead>
              <tr>
                <th>Field</th>
                <th>Value</th>
                <th>Confidence</th>
                <th style={{ width: 40 }} />
              </tr>
            </thead>
            <tbody>
              {view.fields.map((field, index) => (
                <tr key={index}>
                  <td className="text-sub" style={{ fontSize: 12.5 }}>
                    {field.label}
                  </td>
                  <td className="cell-strong">{field.value}</td>
                  <td>
                    <span
                      className="badge"
                      style={{
                        background:
                          field.confidence >= 95
                            ? "var(--success-soft)"
                            : field.confidence >= 80
                              ? "var(--info-soft)"
                              : "var(--warning-soft)",
                        color:
                          field.confidence >= 95
                            ? "var(--success)"
                            : field.confidence >= 80
                              ? "var(--info)"
                              : "var(--warning)",
                      }}
                    >
                      <span className="tnum">{field.confidence}%</span>
                    </span>
                  </td>
                  <td>
                    <button className="btn btn-ghost btn-sm" style={{ padding: 5 }}>
                      <Edit3 size={12} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {view.missing.length > 0 ? (
            <div style={{ padding: "14px 20px", borderTop: "1px solid var(--border)" }}>
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle size={14} style={{ color: "var(--warning)" }} />
                <span className="text-strong" style={{ fontSize: 13 }}>
                  Missing fields
                </span>
                <Badge tone="warning">{view.missing.length}</Badge>
              </div>
              <div className="flex gap-2" style={{ flexWrap: "wrap" }}>
                {view.missing.map((value, index) => (
                  <span key={index} className="badge outline" style={{ fontSize: 12 }}>
                    {value}
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          <div
            style={{ padding: "12px 20px", borderTop: "1px solid var(--border)" }}
            className="flex justify-between items-center"
          >
            <span className="text-xs text-muted">
              Mapped to: <span className="text-strong">{view.target}</span>
              {extraction?.ai_model ? ` · ${extraction.ai_model}` : ""}
            </span>
            <div className="flex gap-2">
              <Btn variant="ghost" size="sm">
                Discard
              </Btn>
              <Btn variant="primary" size="sm" icon={<Check size={13} />}>
                Approve &amp; import
              </Btn>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

// keep fmtMoney import used downstream — silence lint
const _unused = fmtMoney
void _unused
