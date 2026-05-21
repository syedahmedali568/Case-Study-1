import { AlertCircle, Sparkles } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

type PlaceholderPageProps = {
  title: string
  description: string
}

export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <div className="mx-auto flex max-w-[1480px] flex-col gap-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      <Card>
        <CardHeader>
          <div>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-secondary" />
              Module placeholder
            </CardTitle>
            <CardDescription>This screen is ready for module-specific implementation.</CardDescription>
          </div>
          <Badge variant="info">Coming next</Badge>
        </CardHeader>
        <CardContent>
          <div className="flex min-h-[340px] flex-col items-center justify-center rounded-lg border border-dashed border-border bg-muted/50 text-center">
            <AlertCircle className="mb-3 h-8 w-8 text-muted-foreground" />
            <div className="text-sm font-medium">No records loaded yet</div>
            <div className="mt-1 max-w-md text-sm text-muted-foreground">
              Empty, loading, and error states will be implemented as each module is built against the FastAPI backend.
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
