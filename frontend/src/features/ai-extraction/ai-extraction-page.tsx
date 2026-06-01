import { useEffect, useState } from "react"
import { FileSearch, Loader2, RefreshCw, Sparkles } from "lucide-react"
import { listDocuments } from "@/features/documents/api"
import type { DocumentRecord } from "@/features/documents/types"
import {
  AICard,
  AIMark,
  Badge,
  Btn,
  Empty,
  Field,
  StatusBadge,
} from "@/components/ui/primitives"
import { listDocumentExtractions, runExtraction } from "./api"
import type { ExtractionRecord, ExtractionType } from "./types"

const EXTRACTION_TYPES: { value: ExtractionType; label: string }[] = [
  { value: "property_unit_extraction", label: "Property + units (rent roll)" },
  { value: "tenant_document_extraction", label: "Tenant document" },
  { value: "income_review", label: "Income review" },
  { value: "general_summary", label: "General summary" },
]

export function AIExtractionPage() {
  const [docs, setDocs] = useState<DocumentRecord[]>([])
  const [selected, setSelected] = useState<string>("")
  const [type, setType] = useState<ExtractionType>("general_summary")
  const [rawText, setRawText] = useState("")
  const [running, setRunning] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [extractions, setExtractions] = useState<ExtractionRecord[]>([])
  const [loadingDocs, setLoadingDocs] = useState(true)
  const [latest, setLatest] = useState<ExtractionRecord | null>(null)

  async function refreshDocs() {
    setLoadingDocs(true)
    try {
      const list = await listDocuments()
      setDocs(list)
      if (list.length > 0 && !selected) setSelected(list[0].id)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to load documents")
    } finally {
      setLoadingDocs(false)
    }
  }

  useEffect(() => {
    void refreshDocs()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!selected) {
      setExtractions([])
      return
    }
    void listDocumentExtractions(selected)
      .then(setExtractions)
      .catch(() => setExtractions([]))
  }, [selected])

  async function handleRun() {
    if (!selected) {
      setError("Select a document first")
      return
    }
    setError(null)
    setRunning(true)
    try {
      const result = await runExtraction(selected, type, rawText.trim() || undefined)
      setLatest(result)
      setExtractions(await listDocumentExtractions(selected))
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Extraction failed")
    } finally {
      setRunning(false)
    }
  }

  return (
    <div className="page-narrow flex-col" style={{ display: "flex", gap: 16 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">AI Extraction</h1>
          <p className="page-subtitle">
            Run Groq-backed extractions against uploaded documents. Choose a template, run, review.
          </p>
        </div>
        <div className="flex gap-2">
          <Btn variant="secondary" icon={<RefreshCw size={14} />} onClick={() => void refreshDocs()}>
            Refresh
          </Btn>
        </div>
      </div>

      <AICard
        title="New extraction"
        subtitle="Choose a document and template, then run AI processing."
        action={<AIMark>Groq</AIMark>}
      >
        <div className="grid grid-cols-2" style={{ gap: 12 }}>
          <Field label="Document">
            <select
              className="input"
              value={selected}
              onChange={(event) => setSelected(event.target.value)}
              disabled={loadingDocs}
            >
              {docs.length === 0 ? <option value="">No documents available</option> : null}
              {docs.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  {doc.file_name} · {doc.document_type ?? "untyped"}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Extraction type">
            <select
              className="input"
              value={type}
              onChange={(event) => setType(event.target.value as ExtractionType)}
            >
              {EXTRACTION_TYPES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <div className="mt-3">
          <Field label="Raw text override (optional — useful for PDFs without OCR)">
            <textarea
              className="input"
              rows={3}
              value={rawText}
              onChange={(event) => setRawText(event.target.value)}
              placeholder="Paste pasted text here when storage cannot extract."
            />
          </Field>
        </div>
        <div className="mt-3 flex gap-2">
          <Btn variant="primary" icon={running ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} />} onClick={() => void handleRun()} disabled={running || !selected}>
            {running ? "Running…" : "Run extraction"}
          </Btn>
        </div>
        {error ? (
          <div style={{ color: "var(--danger)", fontSize: 13, marginTop: 8 }}>{error}</div>
        ) : null}
      </AICard>

      {latest ? (
        <div className="card">
          <div className="card-h">
            <div>
              <h3 className="flex items-center gap-2">
                <Sparkles size={14} style={{ color: "var(--accent-text)" }} /> Latest result
              </h3>
              <div className="card-h-sub">
                {latest.extraction_type} · <StatusBadge status={latest.status} />{" "}
                {typeof latest.confidence_score === "number"
                  ? `· confidence ${(latest.confidence_score * 100).toFixed(0)}%`
                  : ""}
              </div>
            </div>
          </div>
          <div className="card-b">
            {latest.error_message ? (
              <div style={{ color: "var(--danger)", fontSize: 13 }}>{latest.error_message}</div>
            ) : (
              <pre
                style={{
                  background: "#0b1220",
                  color: "#d1e0ff",
                  padding: 14,
                  borderRadius: 10,
                  fontSize: 12.5,
                  fontFamily: "ui-monospace, SFMono-Regular, monospace",
                  overflow: "auto",
                  maxHeight: 340,
                  margin: 0,
                }}
              >
                {JSON.stringify(latest.extracted_json, null, 2)}
              </pre>
            )}
            {Array.isArray(latest.missing_fields) && latest.missing_fields.length > 0 ? (
              <div className="mt-3">
                <strong style={{ fontSize: 13 }}>Missing fields</strong>
                <div className="flex gap-2 mt-1" style={{ flexWrap: "wrap" }}>
                  {(latest.missing_fields as string[]).map((field) => (
                    <Badge key={field} tone="warning">
                      {field}
                    </Badge>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className="card">
        <div className="card-h">
          <div>
            <h3 className="flex items-center gap-2">
              <FileSearch size={14} style={{ color: "var(--accent-text)" }} /> Extraction history
            </h3>
            <div className="card-h-sub">{extractions.length} runs for the selected document</div>
          </div>
        </div>
        <div className="card-b-flush">
          {extractions.length === 0 ? (
            <Empty icon={<FileSearch size={20} />} title="No extractions yet" body="Run extraction to see results." />
          ) : (
            <table className="table table-clickable">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Confidence</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {extractions.map((entry) => (
                  <tr key={entry.id} onClick={() => setLatest(entry)}>
                    <td>{entry.extraction_type}</td>
                    <td>
                      <StatusBadge status={entry.status} />
                    </td>
                    <td>
                      {typeof entry.confidence_score === "number"
                        ? `${(entry.confidence_score * 100).toFixed(0)}%`
                        : "—"}
                    </td>
                    <td className="text-sub" style={{ fontSize: 12.5 }}>
                      {entry.created_at ? new Date(entry.created_at).toLocaleString() : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}
