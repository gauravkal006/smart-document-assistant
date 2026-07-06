from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel

from services.auth_service import auth_service

router = APIRouter(tags=["auth"])
security = HTTPBearer()


class LoginRequest(BaseModel):
    username: str
    password: str


class LoginResponse(BaseModel):
    token: str
    username: str
    role: str


def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> dict:
    token = credentials.credentials
    user = auth_service.get_user_by_token(token)
    if not user:
        raise HTTPException(
            status_code=401, detail="Session expired or invalid token"
        )
    return user


@router.post("/auth/login", response_model=LoginResponse)
def login(request: LoginRequest):
    try:
        user = auth_service.verify_user(request.username, request.password)
    except ValueError as exc:
        raise HTTPException(status_code=401, detail=str(exc))

    # Check unique user login limits for the day
    if not auth_service.check_daily_login_limit(user["id"], user["role"]):
        raise HTTPException(
            status_code=403,
            detail="Daily user login limit exceeded. Only 5 unique normal users can log in per day."
        )

    # Track this login
    auth_service.track_login(user["id"])

    # Create session token
    token = auth_service.create_session(user["id"])

    return {
        "token": token,
        "username": user["username"],
        "role": user["role"],
    }


@router.get("/auth/me")
def get_me(current_user: dict = Depends(get_current_user)):
    return {
        "id": current_user["id"],
        "username": current_user["username"],
        "role": current_user["role"],
    }
