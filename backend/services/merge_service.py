from __future__ import annotations

from pathlib import Path

from fastapi import HTTPException
from PyPDF2 import PdfMerger


def merge_pdfs(input_paths: list[str | Path], output_path: str | Path) -> str:
    merger = PdfMerger()
    try:
        if not input_paths:
            raise HTTPException(status_code=400, detail="At least one PDF is required")

        for pdf_path in input_paths:
            path = Path(pdf_path)
            if not path.exists():
                raise HTTPException(
                    status_code=404, detail=f"File not found: {path.name}"
                )
            merger.append(str(path))

        output = Path(output_path)
        output.parent.mkdir(parents=True, exist_ok=True)
        merger.write(str(output))
        return str(output)
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=400, detail=f"Unable to merge PDFs: {exc}"
        ) from exc
    finally:
        merger.close()
