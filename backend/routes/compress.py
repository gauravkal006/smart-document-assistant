from __future__ import annotations

from pathlib import Path

from fastapi import APIRouter, File, Query, UploadFile

from core.config import UPLOADS_DIR
from models.summary_model import CompressResponse
from services.compression_service import compress_pdf
from utils.file_helper import assert_pdf_filename, sanitize_filename, save_upload_file

router = APIRouter(tags=["compress"])


@router.post("/compress", response_model=CompressResponse)
async def compress(
    file: UploadFile = File(...), compression_level: int = Query(1, ge=1, le=3)
):
    assert_pdf_filename(file.filename or "")
    filename = sanitize_filename(file.filename or "document.pdf")
    input_path = UPLOADS_DIR / filename
    await save_upload_file(file, input_path)
    output_path = (
        UPLOADS_DIR / f"{Path(filename).stem}_compressed_l{compression_level}.pdf"
    )
    compressed = compress_pdf(
        input_path, output_path, compression_level=compression_level
    )
    return {
        "message": "Compression completed",
        "file": Path(compressed).name,
        "path": compressed,
        "compression_level": compression_level,
    }
