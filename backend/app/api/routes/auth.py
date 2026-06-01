from fastapi import APIRouter, Depends, Header

from backend.app.schemas.auth import AppUser, LoginRequest, LoginResponse, RegisterRequest
from backend.app.core.auth_deps import current_user
from backend.app.services import auth_service

router = APIRouter(tags=["auth"])


@router.post("/auth/login", response_model=LoginResponse)
def login(payload: LoginRequest) -> LoginResponse:
    return auth_service.authenticate(payload.email, payload.password)


@router.post("/auth/register", response_model=LoginResponse, status_code=201)
def register(payload: RegisterRequest) -> LoginResponse:
    return auth_service.register(payload.email, payload.password, payload.name, payload.role)


@router.get("/auth/me", response_model=AppUser)
def me(user: AppUser = Depends(current_user)) -> AppUser:
    return user


@router.post("/auth/logout")
def logout(authorization: str | None = Header(default=None)) -> dict[str, bool]:
    token = ""
    if authorization:
        scheme, _, value = authorization.partition(" ")
        token = value if scheme.lower() == "bearer" else ""
    return auth_service.revoke_session(token)
