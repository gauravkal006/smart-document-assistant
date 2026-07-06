from __future__ import annotations

import mimetypes

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse

from utils.file_helper import resolve_upload_path

router = APIRouter(tags=["download"])


@router.get("/download/{filename}")
def download_file(filename: str):
    path = resolve_upload_path(filename)
    content_type = mimetypes.guess_type(path.name)[0] or "application/octet-stream"
    return FileResponse(path=str(path), media_type=content_type, filename=path.name)
