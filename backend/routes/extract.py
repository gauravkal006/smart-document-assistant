from __future__ import annotations

from io import BytesIO

from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse

from models.summary_model import ExtractResponse
from services.pdf_service import extract_text
from utils.file_helper import resolve_document_path

router = APIRouter(tags=["extract"])


@router.get("/extract/{document_id}", response_model=ExtractResponse)
def extract(document_id: str, force_ocr: bool = False):
    path = resolve_document_path(document_id)
    payload = extract_text(path, force_ocr=force_ocr)
    return payload


@router.get("/extract/{document_id}/download")
def download_extracted_text(document_id: str, force_ocr: bool = False):
    path = resolve_document_path(document_id)
    payload = extract_text(path, force_ocr=force_ocr)
    output_name = f"{path.stem}_extracted.txt"
    buffer = BytesIO(payload["text"].encode("utf-8"))
    headers = {"Content-Disposition": f'attachment; filename="{output_name}"'}
    return StreamingResponse(
        buffer, media_type="text/plain; charset=utf-8", headers=headers
    )
