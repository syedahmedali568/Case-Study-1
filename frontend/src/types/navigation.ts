import type { ComponentType } from "react"
import type { LucideProps } from "lucide-react"

export type PageId =
  | "dashboard"
  | "properties"
  | "units"
  | "applications"
  | "documents"
  | "ai-extraction"
  | "maintenance"
  | "compliance"
  | "reports"
  | "ai-assistant"

export type NavItem = {
  id: PageId
  label: string
  icon: ComponentType<LucideProps>
  badge?: string
}
