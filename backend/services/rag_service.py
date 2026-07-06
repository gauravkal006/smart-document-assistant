from __future__ import annotations

from importlib import import_module

from fastapi import HTTPException

from services.ai_service import ai_service
from services.embedding_service import get_embeddings
from services.vector_service import load_vector_store, save_vector_store
from utils.chunk_helper import split_text


def build_or_load_vectors(document_id: str, text: str) -> str:
    vector_module = import_module("langchain_community.vectorstores")
    documents_module = import_module("langchain_core.documents")
    faiss_class = getattr(vector_module, "FAISS")
    document_class = getattr(documents_module, "Document")

    try:
        load_vector_store(document_id)
        return document_id
    except HTTPException:
        embeddings = get_embeddings()
        chunks = split_text(text)
        documents = [
            document_class(
                page_content=chunk,
                metadata={"document_id": document_id, "chunk_index": index},
            )
            for index, chunk in enumerate(chunks)
        ]
        vector_store = faiss_class.from_documents(documents, embeddings)
        save_vector_store(vector_store, document_id)
        return document_id


def answer_question(document_id: str, question: str, k: int = 4) -> dict:
    vector_store = load_vector_store(document_id)
    matches = vector_store.similarity_search(question, k=k)

    if not matches:
        return {
            "answer": "Information not found in the uploaded document.",
            "sources": [],
        }

    context = "\n\n".join(match.page_content for match in matches)
    prompt = f"""You answer only from the document context.
If the answer is not in the context, reply exactly: Information not found in the uploaded document.

Context:
{context}

Question: {question}
"""
    answer = (
        ai_service.generate_text(prompt).strip()
        or "Information not found in the uploaded document."
    )
    if not answer:
        answer = "Information not found in the uploaded document."

    sources = []
    for match in matches:
        sources.append(
            {
                "page": match.metadata.get("page"),
                "source": match.metadata.get("document_id"),
                "chunk": match.page_content[:240],
            }
        )

    return {"answer": answer, "sources": sources}
