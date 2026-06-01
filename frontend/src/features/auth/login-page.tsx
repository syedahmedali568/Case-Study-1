import { useState } from "react"
import { Building2, Loader2, LogIn, Sparkles, UserPlus } from "lucide-react"
import { Btn } from "@/components/ui/primitives"
import { login, register } from "./api"
import { storeToken, useAuth } from "./context"

const DEMO_USERS = [
  { email: "admin@estateops.ai", password: "admin123", role: "Admin" },
  { email: "anita.reyes@estateops.ai", password: "anita123", role: "Ops Manager" },
  { email: "daniel.cho@estateops.ai", password: "daniel123", role: "Property Manager" },
  { email: "priya.mehta@estateops.ai", password: "priya123", role: "Property Manager" },
  { email: "agent@estateops.ai", password: "agent123", role: "Leasing Agent" },
]

const ROLE_OPTIONS = [
  { value: "leasing_agent", label: "Leasing Agent" },
  { value: "property_manager", label: "Property Manager" },
  { value: "ops_manager", label: "Ops Manager" },
  { value: "viewer", label: "Viewer" },
]

type Mode = "signin" | "signup"

export function LoginPage() {
  const { setUser } = useAuth()
  const [mode, setMode] = useState<Mode>("signin")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [name, setName] = useState("")
  const [role, setRole] = useState("leasing_agent")
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [showDemo, setShowDemo] = useState(false)

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      const response =
        mode === "signin"
          ? await login(email.trim(), password)
          : await register({ email: email.trim(), password, name: name.trim(), role })
      storeToken(response.session_token)
      setUser(response.user)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Request failed")
    } finally {
      setSubmitting(false)
    }
  }

  function fillDemo(user: { email: string; password: string }) {
    setMode("signin")
    setEmail(user.email)
    setPassword(user.password)
  }

  function swap(next: Mode) {
    setMode(next)
    setError(null)
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "grid",
        gridTemplateColumns: "1.1fr 1fr",
        background: "var(--bg)",
      }}
    >
      <aside
        style={{
          background: "linear-gradient(135deg, var(--primary-800), var(--primary-500))",
          color: "white",
          padding: "64px 56px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div className="flex items-center gap-3">
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              background: "rgba(255,255,255,0.14)",
              display: "grid",
              placeItems: "center",
            }}
          >
            <Building2 size={20} />
          </div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 600 }}>EstateOps</div>
            <div style={{ fontSize: 12, opacity: 0.75 }}>AI · Operations Platform</div>
          </div>
        </div>

        <div>
          <h1 style={{ fontSize: 38, lineHeight: 1.15, fontWeight: 600, margin: 0 }}>
            Run your portfolio<br />with AI-grounded ops.
          </h1>
          <p style={{ fontSize: 15, lineHeight: 1.6, marginTop: 20, opacity: 0.82, maxWidth: 480 }}>
            EstateOps AI ties properties, applications, maintenance, compliance, and leasing together with a Groq-backed copilot trained on your live data.
          </p>
          <div className="flex gap-3 mt-6" style={{ flexWrap: "wrap" }}>
            <span className="badge" style={{ background: "rgba(255,255,255,0.15)", color: "white", borderColor: "rgba(255,255,255,0.2)" }}>
              <Sparkles size={11} /> Live Groq classifier
            </span>
            <span className="badge" style={{ background: "rgba(255,255,255,0.15)", color: "white", borderColor: "rgba(255,255,255,0.2)" }}>
              <Building2 size={11} /> 12 properties · 80 units
            </span>
          </div>
        </div>

        <div style={{ fontSize: 12, opacity: 0.6 }}>© 2026 EstateOps · Demo deployment</div>
      </aside>

      <section style={{ padding: "64px 56px", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <form
          onSubmit={handleSubmit}
          style={{
            width: "100%",
            maxWidth: 440,
            background: "var(--card)",
            border: "1px solid var(--border)",
            borderRadius: 16,
            padding: 32,
            boxShadow: "var(--shadow-md)",
          }}
        >
          <div
            style={{
              display: "flex",
              background: "var(--bg-2)",
              borderRadius: 8,
              padding: 3,
              marginBottom: 20,
            }}
          >
            <button
              type="button"
              onClick={() => swap("signin")}
              style={{
                flex: 1,
                padding: "8px 12px",
                border: "none",
                borderRadius: 6,
                background: mode === "signin" ? "var(--card)" : "transparent",
                color: mode === "signin" ? "var(--text)" : "var(--text-3)",
                fontWeight: mode === "signin" ? 600 : 500,
                fontSize: 13,
                cursor: "pointer",
                boxShadow: mode === "signin" ? "var(--shadow-xs)" : "none",
              }}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => swap("signup")}
              style={{
                flex: 1,
                padding: "8px 12px",
                border: "none",
                borderRadius: 6,
                background: mode === "signup" ? "var(--card)" : "transparent",
                color: mode === "signup" ? "var(--text)" : "var(--text-3)",
                fontWeight: mode === "signup" ? 600 : 500,
                fontSize: 13,
                cursor: "pointer",
                boxShadow: mode === "signup" ? "var(--shadow-xs)" : "none",
              }}
            >
              Create account
            </button>
          </div>

          <div className="flex items-center gap-2 mb-2">
            {mode === "signin" ? (
              <LogIn size={16} style={{ color: "var(--accent-text)" }} />
            ) : (
              <UserPlus size={16} style={{ color: "var(--accent-text)" }} />
            )}
            <h2 style={{ fontSize: 19, fontWeight: 600, margin: 0 }}>
              {mode === "signin" ? "Welcome back" : "Create your account"}
            </h2>
          </div>
          <p className="text-sub" style={{ fontSize: 13, marginBottom: 20 }}>
            {mode === "signin"
              ? "Sign in to manage your portfolio."
              : "Set up a workspace login. You'll see the same data as existing users."}
          </p>

          {mode === "signup" ? (
            <>
              <div className="field mb-3">
                <label className="field-label">Full name</label>
                <input
                  className="input"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                  autoComplete="name"
                  placeholder="Anita Reyes"
                />
              </div>
              <div className="field mb-3">
                <label className="field-label">Role</label>
                <select className="input" value={role} onChange={(event) => setRole(event.target.value)}>
                  {ROLE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </>
          ) : null}

          <div className="field mb-3">
            <label className="field-label">Email</label>
            <input
              className="input"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              autoComplete="email"
              placeholder="you@company.com"
            />
          </div>

          <div className="field mb-3">
            <label className="field-label">Password</label>
            <input
              className="input"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              minLength={mode === "signup" ? 6 : undefined}
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              placeholder={mode === "signup" ? "At least 6 characters" : ""}
            />
          </div>

          {error ? (
            <div
              style={{
                background: "var(--danger-tint)",
                color: "var(--danger)",
                border: "1px solid var(--danger-soft)",
                borderRadius: 8,
                padding: "8px 10px",
                fontSize: 13,
                marginBottom: 12,
              }}
            >
              {error}
            </div>
          ) : null}

          <Btn variant="primary" type="submit" style={{ width: "100%", justifyContent: "center" }} disabled={submitting}>
            {submitting ? (
              <Loader2 size={14} className="animate-spin" />
            ) : mode === "signin" ? (
              <LogIn size={14} />
            ) : (
              <UserPlus size={14} />
            )}
            {submitting ? "Working…" : mode === "signin" ? "Sign in" : "Create account"}
          </Btn>

          <div style={{ marginTop: 18, fontSize: 12.5, textAlign: "center", color: "var(--text-3)" }}>
            {mode === "signin" ? (
              <>
                No account?{" "}
                <button
                  type="button"
                  onClick={() => swap("signup")}
                  style={{ background: "none", border: "none", color: "var(--accent-text)", cursor: "pointer", fontWeight: 600 }}
                >
                  Create one
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => swap("signin")}
                  style={{ background: "none", border: "none", color: "var(--accent-text)", cursor: "pointer", fontWeight: 600 }}
                >
                  Sign in
                </button>
              </>
            )}
          </div>

          <div style={{ marginTop: 18, borderTop: "1px solid var(--border)", paddingTop: 14 }}>
            <button
              type="button"
              onClick={() => setShowDemo((value) => !value)}
              style={{
                background: "none",
                border: "none",
                color: "var(--text-3)",
                fontSize: 11.5,
                cursor: "pointer",
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                fontWeight: 600,
                padding: 0,
              }}
            >
              {showDemo ? "Hide" : "Show"} demo accounts
            </button>
            {showDemo ? (
              <div className="flex-col mt-2" style={{ display: "flex", gap: 6 }}>
                {DEMO_USERS.map((demo) => (
                  <button
                    type="button"
                    key={demo.email}
                    onClick={() => fillDemo(demo)}
                    className="suggestion"
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "8px 10px",
                      fontSize: 12,
                    }}
                  >
                    <span>
                      <strong>{demo.role}</strong>
                      <span className="text-muted ml-2">{demo.email}</span>
                    </span>
                    <code style={{ fontSize: 11, color: "var(--text-3)" }}>{demo.password}</code>
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        </form>
      </section>
    </div>
  )
}
