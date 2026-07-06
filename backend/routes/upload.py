from __future__ import annotations

from pathlib import Path

from fastapi import APIRouter, File, HTTPException, UploadFile

from core.config import UPLOADS_DIR
from models.summary_model import ExtractResponse, FileUploadResponse
from services.pdf_service import extract_text
from utils.file_helper import assert_pdf_filename, sanitize_filename, save_upload_file

router = APIRouter(tags=["upload"])


@router.post("/upload", response_model=FileUploadResponse)
async def upload_pdf(file: UploadFile = File(...)):
    assert_pdf_filename(file.filename or "")
    
    # Size check: 25MB limit
    MAX_SIZE = 25 * 1024 * 1024
    content = await file.read()
    if len(content) > MAX_SIZE:
        raise HTTPException(
            status_code=400,
            detail="File size exceeds the 25MB limit."
        )
    await file.seek(0)

    filename = sanitize_filename(file.filename or "document.pdf")
    destination = UPLOADS_DIR / filename
    await save_upload_file(file, destination)

    # Page count check: 50 pages limit
    try:
        import pypdfium2 as pdfium
        doc = pdfium.PdfDocument(str(destination))
        num_pages = len(doc)
        doc.close()
        
        if num_pages > 50:
            destination.unlink()
            raise HTTPException(
                status_code=400,
                detail=f"PDF exceeds the 50-page limit (contains {num_pages} pages)."
            )
    except HTTPException:
        raise
    except Exception as exc:
        if destination.exists():
            destination.unlink()
        raise HTTPException(
            status_code=400,
            detail=f"Failed to validate PDF: {exc}"
        )

    return {
        "message": "PDF uploaded successfully",
        "filename": filename,
        "document_id": filename,
    }


@router.get("/documents/{document_id}", response_model=ExtractResponse)
def inspect_document(document_id: str):
    path = UPLOADS_DIR / sanitize_filename(document_id)
    if not path.exists():
        raise HTTPException(status_code=404, detail="Document not found")
    payload = extract_text(path)
    return {"document_id": path.name, **payload}
