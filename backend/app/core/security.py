"""Módulo de segurança base (preparado para Argon2 e JWT na Fase 2)."""

from pwdlib import PasswordHash

password_hasher = PasswordHash.recommended()


def hash_password(plain_password: str) -> str:
    """Gera hash Argon2id seguro para senha em texto plano."""
    return password_hasher.hash(plain_password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verifica senha contra hash Argon2id."""
    return password_hasher.verify(plain_password, hashed_password)
