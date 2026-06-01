export type AppUser = {
  id: string
  org_id: string
  email: string
  name: string
  role: "admin" | "ops_manager" | "property_manager" | "leasing_agent" | "viewer" | string
  initials?: string | null
  avatar_url?: string | null
  is_active?: boolean
  last_login_at?: string | null
}

export type LoginResponse = {
  user: AppUser
  session_token: string
}
