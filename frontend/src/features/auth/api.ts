import { apiGet, apiPost } from "@/api/http-client"
import type { AppUser, LoginResponse } from "./types"

export function login(email: string, password: string) {
  return apiPost<LoginResponse>("/api/auth/login", { email, password })
}

export function register(payload: { email: string; password: string; name: string; role: string }) {
  return apiPost<LoginResponse>("/api/auth/register", payload)
}

export function fetchMe() {
  return apiGet<AppUser>("/api/auth/me")
}
