from __future__ import annotations

from pathlib import Path

from fastapi import APIRouter, File, Form, UploadFile

from core.config import UPLOADS_DIR
from models.summary_model import MergeResponse
from services.merge_service import merge_pdfs
from utils.file_helper import assert_pdf_filename, sanitize_filename, save_upload_file

router = APIRouter(tags=["merge"])


@router.post("/merge", response_model=MergeResponse)
async def merge(files: list[UploadFile] = File(...)):
    saved_files: list[Path] = []
    for file in files:
        assert_pdf_filename(file.filename or "")
        filename = sanitize_filename(file.filename or "document.pdf")
        destination = UPLOADS_DIR / filename
        await save_upload_file(file, destination)
        saved_files.append(destination)

    output = UPLOADS_DIR / "merged.pdf"
    merged_path = merge_pdfs(saved_files, output)
    return {
        "message": "PDFs merged successfully",
        "file": Path(merged_path).name,
        "path": merged_path,
    }
