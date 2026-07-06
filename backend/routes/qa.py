from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException

from models.summary_model import QAResponse
from routes.auth import get_current_user
from services.auth_service import auth_service
from services.pdf_service import extract_text
from services.qa_service import generate_qa
from utils.file_helper import resolve_document_path

router = APIRouter(tags=["qa"])


@router.get("/qa/{document_id}", response_model=QAResponse)
def qa(document_id: str, current_user: dict = Depends(get_current_user)):
    # Enforce usage limits on normal users
    if not auth_service.check_and_increment_usage(current_user["id"], current_user["role"]):
        raise HTTPException(
            status_code=429,
            detail="Daily usage limit reached. Normal users can only use AI tools 2 times per day."
        )

    path = resolve_document_path(document_id)
    payload = extract_text(path)
    return generate_qa(payload["text"])
