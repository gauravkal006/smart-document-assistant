from services.ai_service import ai_service
from utils.prompt_helper import build_key_points_prompt


def generate_key_points(text: str) -> dict:
    return ai_service.generate_json(build_key_points_prompt(text))
