from __future__ import annotations

from importlib import import_module
import json
from typing import Any

from fastapi import HTTPException

from core.config import GEMINI_API_KEY, GEMINI_MODEL

try:
    from google import genai
except Exception:  # pragma: no cover
    genai = None


class AIService:
    def __init__(self) -> None:
        self._client = None
        if GEMINI_API_KEY and genai is not None:
            self._client = genai.Client(api_key=GEMINI_API_KEY)

    def _fallback_response(self, prompt: str) -> str:
        return json.dumps(
            {
                "message": "Gemini API key is not configured.",
                "prompt_preview": prompt[:200],
            }
        )

    def generate_text(self, prompt: str) -> str:
        if self._client is None:
            return self._fallback_response(prompt)

        try:
            response = self._client.models.generate_content(
                model=GEMINI_MODEL,
                contents=prompt,
            )
            return getattr(response, "text", "") or ""
        except Exception as exc:  # pragma: no cover
            raise HTTPException(
                status_code=502, detail=f"Gemini request failed: {exc}"
            ) from exc

    def generate_json(self, prompt: str) -> dict[str, Any]:
        raw = self.generate_text(prompt).strip()
        # Strip markdown code fences if present (e.g., ```json ... ```)
        if raw.startswith("```"):
            lines = raw.split("\n")
            # Remove the opening ``` line and closing ``` line
            end = len(lines) - 1
            while end > 0 and lines[end].strip() == "":
                end -= 1
            if end > 0 and lines[end].strip() == "```":
                raw = "\n".join(lines[1:end]).strip()
            else:
                raw = "\n".join(lines[1:]).strip()
        try:
            return json.loads(raw)
        except json.JSONDecodeError:
            return {"raw": raw}

    def transcribe_image(self, image_bytes: bytes, mime_type: str = "image/png") -> str:
        if self._client is None:
            raise HTTPException(
                status_code=502,
                detail="Gemini API key is required for OCR on image-based PDFs.",
            )

        try:
            genai_module = import_module("google.genai")
            types_module = getattr(genai_module, "types")
        except Exception as exc:  # pragma: no cover
            raise HTTPException(
                status_code=502,
                detail=f"Gemini OCR support is unavailable: {exc}",
            ) from exc

        prompt = (
            "You are an OCR engine. Extract all visible text from the image, "
            "preserve line breaks where useful, and return only the transcription."
        )

        try:
            image_part = types_module.Part.from_bytes(
                data=image_bytes, mime_type=mime_type
            )
            response = self._client.models.generate_content(
                model=GEMINI_MODEL,
                contents=[prompt, image_part],
            )
            return getattr(response, "text", "") or ""
        except Exception as exc:  # pragma: no cover
            raise HTTPException(
                status_code=502, detail=f"Gemini OCR request failed: {exc}"
            ) from exc


ai_service = AIService()
