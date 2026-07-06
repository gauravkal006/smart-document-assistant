from services.ai_service import ai_service


def translate_summary(text: str, language: str) -> dict:
    prompt = f"""Translate the document summary into {language}.
Return valid JSON with keys executive_summary and one_page_summary.

Document:
{text}
"""
    return ai_service.generate_json(prompt)
