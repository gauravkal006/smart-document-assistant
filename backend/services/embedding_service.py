from __future__ import annotations

from importlib import import_module
from typing import Any

from core.config import GEMINI_API_KEY, GEMINI_EMBEDDING_MODEL


def get_embeddings() -> Any:
    if not GEMINI_API_KEY:
        raise RuntimeError("GEMINI_API_KEY is required for embeddings")
    embeddings_module = import_module("langchain_google_genai")
    embeddings_class = getattr(embeddings_module, "GoogleGenerativeAIEmbeddings")
    return embeddings_class(model=GEMINI_EMBEDDING_MODEL, google_api_key=GEMINI_API_KEY)


def build_documents(text: str, document_id: str) -> list[Any]:
    from utils.chunk_helper import split_text

    documents_module = import_module("langchain_core.documents")
    document_class = getattr(documents_module, "Document")
    chunks = split_text(text)
    return [
        document_class(
            page_content=chunk,
            metadata={"document_id": document_id, "chunk_index": index},
        )
        for index, chunk in enumerate(chunks)
    ]
