from __future__ import annotations

from io import BytesIO
from pathlib import Path

import pypdfium2 as pdfium
import pdfplumber
from fastapi import HTTPException

from services.ai_service import ai_service


def extract_text(pdf_path: str | Path, force_ocr: bool = False) -> dict:
    path = Path(pdf_path)
    if not path.exists():
        raise HTTPException(status_code=404, detail="PDF not found")

    pages = 0
    text_parts: list[str] = []

    try:
        with pdfplumber.open(path) as pdf:
            pages = len(pdf.pages)
            for index, page in enumerate(pdf.pages):
                if force_ocr:
                    ocr_text = _ocr_page(path, index)
                    if ocr_text:
                        text_parts.append(ocr_text)
                    continue

                page_text = page.extract_text() or ""
                if page_text:
                    text_parts.append(page_text)
                    continue

                ocr_text = _ocr_page(path, index)
                if ocr_text:
                    text_parts.append(ocr_text)
    except Exception as exc:
        raise HTTPException(
            status_code=400, detail=f"Unable to read PDF: {exc}"
        ) from exc

    text = "\n".join(text_parts).strip()
    if not text:
        raise HTTPException(
            status_code=422, detail="No extractable text found in the PDF"
        )

    return {"pages": pages, "text": text}


def _ocr_page(pdf_path: Path, page_index: int) -> str:
    try:
        document = pdfium.PdfDocument(str(pdf_path))
        page = document[page_index]
        bitmap = page.render(scale=2.0)
        image = bitmap.to_pil()
        buffer = BytesIO()
        image.save(buffer, format="PNG")
        return ai_service.transcribe_image(
            buffer.getvalue(), mime_type="image/png"
        ).strip()
    except Exception:
        return ""
