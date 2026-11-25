"""Hash de senhas e tokens JWT de sessão."""

from datetime import datetime, timedelta, timezone
from typing import Any
import uuid
import jwt
from pwdlib import PasswordHash
from app.core.config import Settings

password_hasher = PasswordHash.recommended()


def hash_password(plain_password: str) -> str:
    """Gera hash Argon2id seguro para senha em texto plano."""
    return password_hasher.hash(plain_password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verifica senha contra hash Argon2id."""
    return password_hasher.verify(plain_password, hashed_password)


def create_jwt_token(
    *, subject: str, subject_version: int, token_type: str, settings: Settings, expires_delta: timedelta
) -> tuple[str, str, datetime]:
    now = datetime.now(timezone.utc)
    expires_at = now + expires_delta
    token_id = str(uuid.uuid4())
    token = jwt.encode(
        {
            "sub": subject,
            "token_type": token_type,
            "jti": token_id,
            "iat": now,
            "exp": expires_at,
            "iss": "pokestudy",
            "ver": subject_version,
        },
        settings.jwt_secret_key,
        algorithm=settings.jwt_algorithm,
    )
    return token, token_id, expires_at


def decode_jwt_token(token: str, settings: Settings) -> dict[str, Any]:
    return jwt.decode(
        token,
        settings.jwt_secret_key,
        algorithms=[settings.jwt_algorithm],
        issuer="pokestudy",
        options={"require": ["sub", "token_type", "jti", "iat", "exp", "iss", "ver"]},
    )
