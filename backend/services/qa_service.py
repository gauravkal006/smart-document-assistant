from __future__ import annotations

from services.ai_service import ai_service
from utils.prompt_helper import build_questions_prompt


def generate_qa(text: str) -> dict:
    # Use prompt with answers enabled
    data = ai_service.generate_json(build_questions_prompt(text, include_answers=True))
    
    # Map questions list to items to match QAResponse model
    return {"items": data.get("questions", [])}
