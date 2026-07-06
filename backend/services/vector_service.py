from __future__ import annotations

from importlib import import_module
from pathlib import Path
from typing import Any

from fastapi import HTTPException

from core.config import VECTORS_DIR
from services.embedding_service import get_embeddings


def _get_faiss_class() -> Any:
    vector_module = import_module("langchain_community.vectorstores")
    return getattr(vector_module, "FAISS")


def save_vector_store(vector_store: Any, document_id: str) -> str:
    VECTORS_DIR.mkdir(parents=True, exist_ok=True)
    target_dir = VECTORS_DIR / Path(document_id).stem
    vector_store.save_local(str(target_dir))
    return str(target_dir)


def load_vector_store(document_id: str) -> Any:
    target_dir = VECTORS_DIR / Path(document_id).stem
    if not target_dir.exists():
        raise HTTPException(
            status_code=404, detail="Vector database not found for this document"
        )

    embeddings = get_embeddings()
    faiss_class = _get_faiss_class()
    return faiss_class.load_local(
        str(target_dir), embeddings, allow_dangerous_deserialization=True
    )
