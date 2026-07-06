from __future__ import annotations

import re
from pathlib import Path

from fastapi import HTTPException, UploadFile

from core.config import MAX_UPLOAD_SIZE_BYTES, UPLOADS_DIR, VECTORS_DIR


def ensure_storage_dirs() -> None:
    UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
    VECTORS_DIR.mkdir(parents=True, exist_ok=True)


def sanitize_filename(filename: str) -> str:
    name = Path(filename).name
    name = re.sub(r"[^A-Za-z0-9._-]", "_", name)
    return name or "document.pdf"


async def save_upload_file(upload_file: UploadFile, destination: Path) -> Path:
    ensure_storage_dirs()
    contents = await upload_file.read()
    if len(contents) > MAX_UPLOAD_SIZE_BYTES:
        raise HTTPException(status_code=413, detail="PDF exceeds 50 MB limit")
    destination.write_bytes(contents)
    return destination


def assert_pdf_filename(filename: str) -> None:
    if not filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are allowed")


def resolve_document_path(document_id: str) -> Path:
    path = UPLOADS_DIR / sanitize_filename(document_id)
    if not path.exists():
        raise HTTPException(status_code=404, detail="Uploaded document not found")
    return path


def resolve_upload_path(filename: str) -> Path:
    path = UPLOADS_DIR / sanitize_filename(filename)
    if not path.exists():
        raise HTTPException(status_code=404, detail="File not found")
    return path


def vector_store_path(document_id: str) -> Path:
    return VECTORS_DIR / f"{Path(sanitize_filename(document_id)).stem}.faiss"
