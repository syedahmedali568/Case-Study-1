import { AlertCircle, Sparkles } from "lucide-react"

type PlaceholderPageProps = {
  title: string
  description: string
}

export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <div className="eo-page-narrow">
      <div className="eo-page-header">
        <div>
          <h1 className="eo-page-title">{title}</h1>
          <p className="eo-page-subtitle">{description}</p>
        </div>
      </div>
      <div className="eo-card">
        <div className="eo-card-h">
          <div>
            <h3 className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-secondary" />
              Module placeholder
            </h3>
            <div className="eo-card-sub">This screen is ready for module-specific implementation.</div>
          </div>
          <span className="eo-badge info">Coming next</span>
        </div>
        <div className="eo-card-b">
          <div className="eo-empty">
            <AlertCircle className="h-8 w-8" />
            <div className="eo-placeholder-title">No records loaded yet</div>
            <div className="mt-1 max-w-md text-sm">
              Empty, loading, and error states will be implemented as each module is built against the FastAPI backend.
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
