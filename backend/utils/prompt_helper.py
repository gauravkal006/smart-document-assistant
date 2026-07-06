def build_summary_prompt(text: str, language: str = "English") -> str:
    return f"""You are a document analyst. Produce a concise but useful summary in {language}.

Return valid JSON with keys:
- executive_summary
- one_page_summary

Document:
{text}
"""


def build_key_points_prompt(text: str) -> str:
    return f"""Extract the top 10 important insights from the document.
Return valid JSON with key points as an array named points.

Document:
{text}
"""


def build_financial_prompt(text: str) -> str:
    return f"""Extract financial highlights from the document.
Return valid JSON with keys revenue, profit, expenses, growth_percentage, risks, future_guidance.

Document:
{text}
"""


def build_questions_prompt(text: str, include_answers: bool = False) -> str:
    suffix = "with answers" if include_answers else "without answers"
    return f"""Generate interview-style questions {suffix} from the document.
Return valid JSON with an array named questions.

Document:
{text}
"""


def build_actions_prompt(text: str) -> str:
    return f"""Detect tasks, deadlines, responsibilities, and follow-ups.
Return valid JSON with an array named tasks.

Document:
{text}
"""
