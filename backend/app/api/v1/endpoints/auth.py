"""Cadastro, login e gerenciamento de sessão do usuário."""

from datetime import datetime, timedelta, timezone
import hashlib
import secrets
import uuid
from typing import Annotated
from fastapi import APIRouter, Cookie, Depends, HTTPException, Response, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jwt.exceptions import InvalidTokenError
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.core.config import Settings
from app.core.dependencies import DbSessionDep, SettingsDep
from app.core.security import (
    create_jwt_token,
    decode_jwt_token,
    hash_password,
    verify_password,
)
from app.models.user import AuthSession, User
from app.schemas.auth import (
    AuthResponse,
    LoginRequest,
    PasswordChangeRequest,
    ProfileUpdateRequest,
    RegisterRequest,
    UserResponse,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])
bearer_scheme = HTTPBearer(auto_error=False)
DUMMY_PASSWORD_HASH = hash_password(secrets.token_urlsafe(24))


def _token_hash(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def _issue_auth_response(
    user: User, db: Session, settings: Settings, response: Response
) -> AuthResponse:
    access_token, _, _ = create_jwt_token(
        subject=user.id,
        subject_version=user.auth_version,
        token_type="access",
        settings=settings,
        expires_delta=timedelta(minutes=settings.access_token_expire_minutes),
    )
    refresh_token, session_id, expires_at = create_jwt_token(
        subject=user.id,
        subject_version=user.auth_version,
        token_type="refresh",
        settings=settings,
        expires_delta=timedelta(days=settings.refresh_token_expire_days),
    )
    db.add(
        AuthSession(
            id=session_id,
            user_id=user.id,
            refresh_token_hash=_token_hash(refresh_token),
            expires_at=expires_at,
        )
    )
    db.commit()
    db.refresh(user)
    production = settings.app_env.lower() in {"prod", "production"}
    response.set_cookie(
        key="pokestudy_refresh",
        value=refresh_token,
        httponly=True,
        secure=production,
        samesite="none" if production else "lax",
        max_age=settings.refresh_token_expire_days * 24 * 60 * 60,
        path=f"{settings.api_v1_prefix}/auth",
    )
    return AuthResponse(
        access_token=access_token,
        user=UserResponse.model_validate(user),
    )


def _unauthorized() -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Sessão inválida ou expirada.",
        headers={"WWW-Authenticate": "Bearer"},
    )


@router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def register(
    payload: RegisterRequest, response: Response, db: DbSessionDep, settings: SettingsDep
) -> AuthResponse:
    user = User(
        id=str(uuid.uuid4()),
        name=payload.name,
        email=str(payload.email).lower(),
        course=payload.course,
        institution=payload.institution,
        password_hash=hash_password(payload.password),
    )
    db.add(user)
    try:
        db.flush()
        return _issue_auth_response(user, db, settings, response)
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Já existe uma conta com este e-mail.",
        ) from exc


@router.post("/login", response_model=AuthResponse)
def login(
    payload: LoginRequest, response: Response, db: DbSessionDep, settings: SettingsDep
) -> AuthResponse:
    user = db.scalar(select(User).where(User.email == str(payload.email).lower()))
    if not user:
        verify_password(payload.password, DUMMY_PASSWORD_HASH)
        raise _unauthorized()
    if not verify_password(payload.password, user.password_hash) or not user.is_active:
        raise _unauthorized()
    return _issue_auth_response(user, db, settings, response)


@router.post("/refresh", response_model=AuthResponse)
def refresh_session(
    response: Response,
    db: DbSessionDep,
    settings: SettingsDep,
    refresh_token: Annotated[str | None, Cookie(alias="pokestudy_refresh")] = None,
) -> AuthResponse:
    if not refresh_token:
        raise _unauthorized()
    try:
        claims = decode_jwt_token(refresh_token, settings)
        if claims.get("token_type") != "refresh":
            raise _unauthorized()
        token_session = db.scalar(
            select(AuthSession).where(
                AuthSession.id == claims.get("jti"),
                AuthSession.refresh_token_hash == _token_hash(refresh_token),
                AuthSession.revoked_at.is_(None),
            ).with_for_update()
        )
        if not token_session:
            raise _unauthorized()
        expiry = token_session.expires_at
        if expiry.tzinfo is None:
            expiry = expiry.replace(tzinfo=timezone.utc)
        if expiry <= datetime.now(timezone.utc):
            raise _unauthorized()
        user = db.get(User, claims.get("sub"))
        if not user or not user.is_active or claims.get("ver") != user.auth_version:
            raise _unauthorized()
        token_session.revoked_at = datetime.now(timezone.utc)
        db.flush()
        return _issue_auth_response(user, db, settings, response)
    except InvalidTokenError as exc:
        db.rollback()
        raise _unauthorized() from exc


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(
    response: Response,
    db: DbSessionDep,
    settings: SettingsDep,
    refresh_token: Annotated[str | None, Cookie(alias="pokestudy_refresh")] = None,
) -> None:
    try:
        claims = decode_jwt_token(refresh_token, settings) if refresh_token else {}
        if claims.get("token_type") == "refresh":
            token_session = db.scalar(
                select(AuthSession).where(
                    AuthSession.id == claims.get("jti"),
                    AuthSession.refresh_token_hash == _token_hash(refresh_token),
                    AuthSession.revoked_at.is_(None),
                )
            )
            if token_session:
                token_session.revoked_at = datetime.now(timezone.utc)
                db.commit()
    except InvalidTokenError:
        db.rollback()
    production = settings.app_env.lower() in {"prod", "production"}
    response.delete_cookie(
        key="pokestudy_refresh",
        path=f"{settings.api_v1_prefix}/auth",
        httponly=True,
        secure=production,
        samesite="none" if production else "lax",
    )


def require_current_user(
    credentials: Annotated[
        HTTPAuthorizationCredentials | None, Depends(bearer_scheme)
    ],
    db: DbSessionDep,
    settings: SettingsDep,
) -> User:
    if credentials is None:
        raise _unauthorized()
    try:
        claims = decode_jwt_token(credentials.credentials, settings)
        if claims.get("token_type") != "access":
            raise _unauthorized()
        user = db.get(User, claims.get("sub"))
        if not user or not user.is_active or claims.get("ver") != user.auth_version:
            raise _unauthorized()
        return user
    except InvalidTokenError as exc:
        raise _unauthorized() from exc


CurrentUser = Annotated[User, Depends(require_current_user)]


@router.get("/me", response_model=UserResponse)
def get_me(user: CurrentUser) -> User:
    return user


@router.patch("/me", response_model=UserResponse)
def update_me(
    payload: ProfileUpdateRequest,
    db: DbSessionDep,
    user: CurrentUser,
) -> User:
    for field in ("name", "course", "institution"):
        value = getattr(payload, field)
        if value is not None:
            setattr(user, field, value)
    db.commit()
    db.refresh(user)
    return user


@router.post("/password", status_code=status.HTTP_204_NO_CONTENT)
def change_password(
    payload: PasswordChangeRequest,
    response: Response,
    db: DbSessionDep,
    settings: SettingsDep,
    user: CurrentUser,
) -> None:
    if not verify_password(payload.current_password, user.password_hash):
        raise HTTPException(status_code=400, detail="A senha atual está incorreta.")
    user.password_hash = hash_password(payload.new_password)
    user.auth_version += 1
    now = datetime.now(timezone.utc)
    for session in db.scalars(
        select(AuthSession).where(
            AuthSession.user_id == user.id, AuthSession.revoked_at.is_(None)
        )
    ):
        session.revoked_at = now
    db.commit()
    production = settings.app_env.lower() in {"prod", "production"}
    response.delete_cookie(
        key="pokestudy_refresh",
        path=f"{settings.api_v1_prefix}/auth",
        httponly=True,
        secure=production,
        samesite="none" if production else "lax",
    )
