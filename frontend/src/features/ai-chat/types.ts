export type ChatResponse = {
  answer: string
  suggested_actions: string[]
  data_sources: string[]
  confidence_score: number
}

export type ChatMessage =
  | { role: "user"; content: string }
  | { role: "assistant"; content: string; meta?: { suggested_actions: string[]; data_sources: string[]; confidence_score: number } }
