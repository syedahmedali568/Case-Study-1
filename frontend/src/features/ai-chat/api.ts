import { apiPost } from "@/api/http-client"
import type { ChatResponse } from "./types"

export function sendChat(message: string) {
  return apiPost<ChatResponse>("/api/ai/chat", { message })
}
