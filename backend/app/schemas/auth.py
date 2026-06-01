from datetime import datetime
from uuid import UUID

from pydantic import BaseModel


class LoginRequest(BaseModel):
    email: str
    password: str


class RegisterRequest(BaseModel):
    email: str
    password: str
    name: str
    role: str = "leasing_agent"


class AppUser(BaseModel):
    id: UUID
    org_id: UUID
    email: str
    name: str
    role: str
    initials: str | None = None
    avatar_url: str | None = None
    is_active: bool = True
    last_login_at: datetime | None = None


class LoginResponse(BaseModel):
    user: AppUser
    session_token: str
