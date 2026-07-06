from fastapi import APIRouter, Depends, HTTPException

from models.summary_model import TranslationResponse
from routes.auth import get_current_user
from services.auth_service import auth_service
from services.pdf_service import extract_text
from services.translation_service import translate_summary
from utils.file_helper import resolve_document_path

router = APIRouter(tags=["translate"])


@router.get("/translate/{document_id}", response_model=TranslationResponse)
def translate(document_id: str, language: str = "English", current_user: dict = Depends(get_current_user)):
    if not auth_service.check_and_increment_usage(current_user["id"], current_user["role"]):
        raise HTTPException(
            status_code=429,
            detail="Daily usage limit reached. Normal users can only use AI tools 2 times per day."
        )
    path = resolve_document_path(document_id)
    payload = extract_text(path)
    return translate_summary(payload["text"], language)
