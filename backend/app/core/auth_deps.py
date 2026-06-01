"""FastAPI dependencies that resolve the current user + org from bearer sessions."""
from __future__ import annotations

from uuid import UUID

from fastapi import Depends, Header, HTTPException, status

from backend.app.schemas.auth import AppUser
from backend.app.services.auth_service import fetch_user_by_token


def _bearer_token(authorization: str | None) -> str:
    if not authorization:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Authorization header missing")
    scheme, _, token = authorization.partition(" ")
    if scheme.lower() != "bearer" or not token.strip():
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Bearer token required")
    return token.strip()


def current_user(authorization: str | None = Header(default=None)) -> AppUser:
    return fetch_user_by_token(_bearer_token(authorization))


def current_org_id(user: AppUser = Depends(current_user)) -> UUID:
    org_id = getattr(user, "org_id", None)
    if not org_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="User has no org assignment")
    return org_id
