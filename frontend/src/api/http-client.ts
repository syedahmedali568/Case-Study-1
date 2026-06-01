const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000"
const TOKEN_KEY = "estateops_token"

function currentToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

function authHeaders(base?: HeadersInit): HeadersInit | undefined {
  const token = currentToken()
  if (!token) return base
  const merged = new Headers(base ?? {})
  merged.set("Authorization", `Bearer ${token}`)
  return merged
}

export async function apiGet<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, { headers: authHeaders() })

  if (!response.ok) {
    const message = await response.text()
    throw new Error(message || `GET ${path} failed with status ${response.status}`)
  }

  return (await response.json()) as T
}

export async function apiPost<T>(path: string, body?: unknown): Promise<T> {
  const headers = body === undefined ? authHeaders() : authHeaders({ "Content-Type": "application/json" })
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  if (!response.ok) {
    const message = await response.text()
    throw new Error(message || `POST ${path} failed with status ${response.status}`)
  }

  return (await response.json()) as T
}

export async function apiPut<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "PUT",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    const message = await response.text()
    throw new Error(message || `PUT ${path} failed with status ${response.status}`)
  }

  return (await response.json()) as T
}

export async function apiDelete<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "DELETE",
    headers: authHeaders(),
  })

  if (!response.ok) {
    const message = await response.text()
    throw new Error(message || `DELETE ${path} failed with status ${response.status}`)
  }

  return (await response.json()) as T
}

export function authHeadersForFormData(): Headers {
  const token = currentToken()
  const headers = new Headers()
  if (token) headers.set("Authorization", `Bearer ${token}`)
  return headers
}
