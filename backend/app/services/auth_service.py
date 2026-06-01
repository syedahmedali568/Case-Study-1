"""Simple email + password auth backed by app_users table."""
from __future__ import annotations

import base64
import hashlib
import hmac
import json
import os
import time
from typing import Any

import bcrypt
from fastapi import HTTPException, status

from backend.app.core.config import settings
from backend.app.db.supabase import get_supabase_client
from backend.app.schemas.auth import AppUser, LoginResponse


VALID_ROLES = {"admin", "ops_manager", "property_manager", "leasing_agent", "viewer"}


def register(email: str, password: str, name: str, role: str) -> LoginResponse:
    if not email or not password or not name:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="email, password, name required")
    if len(password) < 6:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Password must be at least 6 characters")
    if role not in VALID_ROLES:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=f"role must be one of {sorted(VALID_ROLES)}")

    try:
        supabase = get_supabase_client()
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc

    email_clean = email.lower().strip()
    existing = supabase.table("app_users").select("id").eq("email", email_clean).execute().data
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="An account with this email already exists")

    # Each signup creates its own org -> empty workspace
    org_name = f"{name.strip()}'s Workspace"
    org_response = supabase.table("organizations").insert({"name": org_name, "is_demo": False}).execute()
    if not org_response.data:
        raise HTTPException(status_code=400, detail="Organization could not be created")
    org_id = org_response.data[0]["id"]

    password_hash = bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()
    initials = "".join(part[0] for part in name.split() if part)[:2].upper() or "U"

    response = (
        supabase.table("app_users")
        .insert(
            {
                "email": email_clean,
                "password_hash": password_hash,
                "name": name.strip(),
                "role": role,
                "initials": initials,
                "is_active": True,
                "org_id": org_id,
            }
        )
        .execute()
    )
    if not response.data:
        raise HTTPException(status_code=400, detail="Account could not be created")

    user = response.data[0]
    supabase.table("app_users").update({"last_login_at": "now()"}).eq("id", user["id"]).execute()
    token = _create_token(user["id"])
    return LoginResponse(user=_to_user(user), session_token=token)


def authenticate(email: str, password: str) -> LoginResponse:
    if not email or not password:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Email and password required")

    try:
        supabase = get_supabase_client()
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc

    response = (
        supabase.table("app_users")
        .select("*")
        .eq("email", email.lower().strip())
        .single()
        .execute()
    )
    user = response.data
    if not user or not user.get("is_active"):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")

    if not bcrypt.checkpw(password.encode(), str(user["password_hash"]).encode()):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")

    user = _ensure_user_org(supabase, user)
    supabase.table("app_users").update({"last_login_at": "now()"}).eq("id", user["id"]).execute()

    token = _create_token(user["id"])
    return LoginResponse(user=_to_user(user), session_token=token)


def fetch_user_by_token(token: str) -> AppUser:
    if not token:
        raise HTTPException(status_code=401, detail="Missing bearer token")
    try:
        supabase = get_supabase_client()
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc

    user_id = _verify_token(token)

    response = (
        supabase.table("app_users")
        .select("*")
        .eq("id", user_id)
        .single()
        .execute()
    )
    user = response.data
    if not user or not user.get("is_active"):
        raise HTTPException(status_code=401, detail="User not found")
    return _to_user(user)


def revoke_session(token: str) -> dict[str, bool]:
    # Tokens are stateless and expire automatically. Client-side logout removes
    # the token; server-side revocation can be added later with a denylist.
    return {"revoked": True}


def _create_token(user_id: str) -> str:
    now = int(time.time())
    payload = {
        "sub": user_id,
        "iat": now,
        "exp": now + 60 * 60 * 12,
        "nonce": _b64(os.urandom(12)),
    }
    body = _b64(json.dumps(payload, separators=(",", ":")).encode())
    return f"{body}.{_sign(body)}"


def _verify_token(token: str) -> str:
    body, sep, signature = token.partition(".")
    if not sep or not hmac.compare_digest(_sign(body), signature):
        raise HTTPException(status_code=401, detail="Invalid session token")
    try:
        payload = json.loads(_b64decode(body))
    except (ValueError, json.JSONDecodeError) as exc:
        raise HTTPException(status_code=401, detail="Invalid session token") from exc
    if int(payload.get("exp") or 0) < int(time.time()):
        raise HTTPException(status_code=401, detail="Session expired")
    user_id = payload.get("sub")
    if not isinstance(user_id, str) or not user_id:
        raise HTTPException(status_code=401, detail="Invalid session token")
    return user_id


def _hash_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def _sign(body: str) -> str:
    secret = settings.session_secret or settings.supabase_service_key
    if not secret:
        raise HTTPException(status_code=503, detail="Session signing is not configured")
    digest = hmac.new(secret.encode(), body.encode(), hashlib.sha256).digest()
    return _b64(digest)


def _b64(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).decode().rstrip("=")


def _b64decode(value: str) -> str:
    padded = value + "=" * (-len(value) % 4)
    return base64.urlsafe_b64decode(padded.encode()).decode()


def _ensure_user_org(supabase: Any, user: dict[str, Any]) -> dict[str, Any]:
    if user.get("org_id"):
        return user
    org_response = supabase.table("organizations").insert(
        {"name": f"{user.get('name') or user.get('email')}'s Workspace", "is_demo": False}
    ).execute()
    if not org_response.data:
        raise HTTPException(status_code=400, detail="Organization could not be created")
    org_id = org_response.data[0]["id"]
    updated = supabase.table("app_users").update({"org_id": org_id}).eq("id", user["id"]).execute()
    if not updated.data:
        raise HTTPException(status_code=400, detail="User organization could not be assigned")
    return dict(updated.data[0])


def _to_user(row: dict[str, Any]) -> AppUser:
    return AppUser(
        id=row["id"],
        org_id=row["org_id"],
        email=row["email"],
        name=row["name"],
        role=row["role"],
        initials=row.get("initials"),
        avatar_url=row.get("avatar_url"),
        is_active=bool(row.get("is_active", True)),
        last_login_at=row.get("last_login_at"),
    )

