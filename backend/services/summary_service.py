from services.ai_service import ai_service
from utils.prompt_helper import build_summary_prompt


def generate_summary(text: str, language: str = "English") -> dict:
    return ai_service.generate_json(build_summary_prompt(text, language))
