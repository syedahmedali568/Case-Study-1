import { useEffect, useRef, useState } from "react"
import {
  Building2,
  Download,
  DoorOpen,
  FileText,
  Loader2,
  Paperclip,
  Plus,
  Send,
  Settings as SettingsIcon,
  ShieldCheck,
  Sparkles,
  Users,
  Wrench,
} from "lucide-react"
import { Avatar, Btn } from "@/components/ui/primitives"
import { sendChat } from "./api"

type Message =
  | { role: "user"; text: string }
  | { role: "bot"; text: string; refs?: string[]; actions?: string[] }

const SUGGESTIONS: { q: string; icon: React.ReactNode }[] = [
  { q: "Which units are vacant right now?", icon: <DoorOpen size={14} /> },
  { q: "Which applications are missing documents?", icon: <Users size={14} /> },
  { q: "Show high-risk compliance items for this month", icon: <ShieldCheck size={14} /> },
  { q: "Generate a draft of the May investor summary", icon: <FileText size={14} /> },
  { q: "Which maintenance requests are urgent or overdue?", icon: <Wrench size={14} /> },
  { q: "How is Granite Row performing vs other properties?", icon: <Building2 size={14} /> },
]

const CONVERSATIONS = [
  { id: 1, title: "Vacancy strategy for Granite Row", time: "Today" as const, active: true },
  { id: 2, title: "May investor summary draft", time: "Today" as const },
  { id: 3, title: "Lease renewal pipeline Q3", time: "Yesterday" as const },
  { id: 4, title: "Compliance audit prep — Briarwood", time: "Yesterday" as const },
  { id: 5, title: "Maintenance vendor performance", time: "Earlier" as const },
  { id: 6, title: "Rent comp analysis — Cambridge", time: "Earlier" as const },
]

const INTRO: Message = {
  role: "bot",
  text: "Hi Anita — I'm your EstateOps AI assistant. I have access to your properties, tenants, leases, work orders, compliance items and financials. What would you like to know or do?",
}

export function AIChatPage() {
  const [messages, setMessages] = useState<Message[]>([INTRO])
  const [input, setInput] = useState("")
  const [thinking, setThinking] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" })
  }, [messages, thinking])

  async function send(text: string) {
    const trimmed = text.trim()
    if (!trimmed) return
    setMessages((current) => [...current, { role: "user", text: trimmed }])
    setInput("")
    setThinking(true)
    try {
      const response = await sendChat(trimmed)
      setMessages((current) => [
        ...current,
        {
          role: "bot",
          text: response.answer,
          refs: response.data_sources ?? [],
          actions: response.suggested_actions ?? [],
        },
      ])
    } catch (error) {
      setMessages((current) => [
        ...current,
        { role: "bot", text: error instanceof Error ? error.message : "Request failed" },
      ])
    } finally {
      setThinking(false)
    }
  }

  return (
    <div
      className="page-narrow"
      style={{
        display: "grid",
        gridTemplateColumns: "240px 1fr",
        gap: 16,
        height: "calc(100vh - var(--header-h) - 56px)",
      }}
    >
      <div className="card flex-col" style={{ overflow: "hidden", height: "100%" }}>
        <div style={{ padding: 14, borderBottom: "1px solid var(--border)" }}>
          <Btn
            variant="primary"
            icon={<Plus size={14} />}
            style={{ width: "100%", justifyContent: "center" }}
            onClick={() => setMessages([INTRO])}
          >
            New chat
          </Btn>
        </div>
        <div style={{ flex: 1, overflowY: "auto", padding: 6 }}>
          {(["Today", "Yesterday", "Earlier"] as const).map((group) => (
            <div key={group}>
              <div
                style={{
                  padding: "10px 10px 4px",
                  fontSize: 10.5,
                  fontWeight: 600,
                  color: "var(--text-muted)",
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                }}
              >
                {group}
              </div>
              {CONVERSATIONS.filter((conversation) => conversation.time === group).map((conversation) => (
                <button
                  key={conversation.id}
                  className="nav-item"
                  style={{
                    padding: "7px 10px",
                    fontSize: 12.5,
                    background: conversation.active ? "var(--accent-tint)" : "transparent",
                    color: conversation.active ? "var(--accent-text)" : "var(--text-2)",
                  }}
                >
                  <Sparkles size={13} className="nav-icon" />
                  <span className="nav-label" style={{ fontSize: 12.5 }}>
                    {conversation.title}
                  </span>
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="card flex-col" style={{ overflow: "hidden", height: "100%" }}>
        <div
          style={{ padding: "14px 20px", borderBottom: "1px solid var(--border)" }}
          className="flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="ai-avatar" style={{ width: 34, height: 34 }}>
              <Sparkles size={16} />
            </div>
            <div>
              <div className="text-strong" style={{ fontSize: 14 }}>
                EstateOps AI Assistant
              </div>
              <div className="text-xs text-muted" style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--success)" }} />
                Grounded in your live portfolio data
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Btn variant="ghost" size="sm" icon={<Download size={13} />}>
              Export chat
            </Btn>
            <Btn variant="ghost" size="sm" icon={<SettingsIcon size={13} />}>
              Settings
            </Btn>
          </div>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "24px 32px" }}>
          <div style={{ maxWidth: 740, margin: "0 auto", display: "flex", flexDirection: "column", gap: 16 }}>
            {messages.map((message, index) => (
              <FullMessage key={index} message={message} />
            ))}
            {thinking ? (
              <div className="ai-msg">
                <div className="ai-avatar">
                  <Sparkles size={14} />
                </div>
                <div className="ai-bubble bot">
                  <Loader2 size={14} className="animate-spin" />
                </div>
              </div>
            ) : null}
            {messages.length <= 1 ? (
              <div className="mt-4">
                <div
                  className="text-xs text-muted mb-3"
                  style={{ textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600 }}
                >
                  Suggested questions
                </div>
                <div className="grid grid-cols-2" style={{ gap: 10 }}>
                  {SUGGESTIONS.map((suggestion, index) => (
                    <button
                      key={index}
                      className="suggestion"
                      style={{ display: "flex", alignItems: "center", gap: 10, padding: 14 }}
                      onClick={() => void send(suggestion.q)}
                    >
                      <div
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: 7,
                          background: "var(--accent-soft)",
                          color: "var(--accent-text)",
                          display: "grid",
                          placeItems: "center",
                          flexShrink: 0,
                        }}
                      >
                        {suggestion.icon}
                      </div>
                      <span style={{ fontSize: 13 }}>{suggestion.q}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
            <div ref={endRef} />
          </div>
        </div>

        <div style={{ padding: 16, borderTop: "1px solid var(--border)", background: "var(--card)" }}>
          <div style={{ maxWidth: 740, margin: "0 auto" }}>
            <div
              className="search-input"
              style={{
                width: "100%",
                padding: "10px 14px",
                background: "var(--card)",
                border: "1px solid var(--border-strong)",
              }}
            >
              <Sparkles size={15} style={{ color: "var(--accent-text)" }} />
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault()
                    void send(input)
                  }
                }}
                placeholder="Ask anything about your portfolio…"
                style={{ fontSize: 14 }}
              />
              <button
                className="icon-btn"
                onClick={() => void send(input)}
                disabled={!input.trim()}
                style={{
                  width: 32,
                  height: 32,
                  background: input.trim() ? "var(--accent)" : "var(--border)",
                  color: "white",
                  border: "none",
                  opacity: input.trim() ? 1 : 0.5,
                }}
              >
                <Send size={14} />
              </button>
            </div>
            <div className="flex justify-between mt-2 text-xs text-muted">
              <span>EstateOps AI may produce inaccurate information. Always verify financial outputs.</span>
              <span>Powered by Groq</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function FullMessage({ message }: { message: Message }) {
  if (message.role === "user") {
    return (
      <div className="ai-msg user">
        <div className="ai-bubble user">{message.text}</div>
        <Avatar initials="AR" size={28} />
      </div>
    )
  }
  return (
    <div className="ai-msg">
      <div className="ai-avatar">
        <Sparkles size={14} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="ai-bubble bot" style={{ maxWidth: "100%" }}>
          <div style={{ whiteSpace: "pre-wrap" }}>{message.text}</div>
        </div>
        {(message.refs && message.refs.length > 0) || (message.actions && message.actions.length > 0) ? (
          <div className="flex items-center gap-2 mt-2" style={{ flexWrap: "wrap" }}>
            {(message.refs ?? []).map((ref, index) => (
              <span key={index} className="badge outline" style={{ fontSize: 11 }}>
                <Paperclip size={10} />
                {ref}
              </span>
            ))}
            {(message.actions ?? []).map((action, index) => (
              <button key={index} className="btn btn-secondary btn-sm">
                {action}
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  )
}
