from fastapi import APIRouter, Depends, HTTPException

from models.chat_model import ChatRequest
from models.summary_model import ChatResponseEnvelope
from routes.auth import get_current_user
from services.auth_service import auth_service
from services.pdf_service import extract_text
from services.rag_service import answer_question, build_or_load_vectors
from utils.file_helper import resolve_document_path

router = APIRouter(tags=["chat"])


@router.post("/chat", response_model=ChatResponseEnvelope)
def chat(request: ChatRequest, current_user: dict = Depends(get_current_user)):
    if not auth_service.check_and_increment_usage(current_user["id"], current_user["role"]):
        raise HTTPException(
            status_code=429,
            detail="Daily usage limit reached. Normal users can only use AI tools 2 times per day."
        )
    path = resolve_document_path(request.document_id)
    payload = extract_text(path)
    build_or_load_vectors(request.document_id, payload["text"])
    return answer_question(request.document_id, request.question)
