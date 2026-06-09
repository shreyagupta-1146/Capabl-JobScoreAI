"""
Secure upload storage.
Files are stored encrypted at rest (AES via Fernet) and scheduled for deletion after 48h.
"""
import os
import uuid
import asyncio
from pathlib import Path
from cryptography.fernet import Fernet
from app.config import get_settings


def _get_fernet() -> Fernet:
    settings = get_settings()
    # Derive a 32-byte key from the secret (simplified; use proper KDF in prod)
    import base64, hashlib
    key_bytes = hashlib.sha256(settings.secret_key.encode()).digest()
    return Fernet(base64.urlsafe_b64encode(key_bytes))


def save_upload(content: bytes, original_filename: str) -> str:
    settings = get_settings()
    upload_dir = Path(settings.upload_dir)
    upload_dir.mkdir(parents=True, exist_ok=True)

    upload_id = str(uuid.uuid4())
    encrypted = _get_fernet().encrypt(content)
    dest = upload_dir / f"{upload_id}.enc"
    dest.write_bytes(encrypted)
    return upload_id


def load_upload(upload_id: str) -> bytes:
    settings = get_settings()
    path = Path(settings.upload_dir) / f"{upload_id}.enc"
    if not path.exists():
        raise FileNotFoundError(f"Upload {upload_id} not found")
    return _get_fernet().decrypt(path.read_bytes())


def delete_upload(upload_id: str) -> None:
    settings = get_settings()
    path = Path(settings.upload_dir) / f"{upload_id}.enc"
    if path.exists():
        path.unlink()
