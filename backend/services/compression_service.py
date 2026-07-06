from __future__ import annotations

from pathlib import Path

from fastapi import HTTPException
import pikepdf


def _save_with_profile(
    pdf: pikepdf.Pdf, output_path: Path, compression_level: int
) -> None:
    if compression_level <= 1:
        pdf.save(str(output_path), compress_streams=True, recompress_flate=True)
        return

    if compression_level == 2:
        pdf.save(
            str(output_path),
            compress_streams=True,
            object_stream_mode=pikepdf.ObjectStreamMode.generate,
            normalize_content=True,
            recompress_flate=True,
        )
        return

    pdf.save(
        str(output_path),
        compress_streams=True,
        object_stream_mode=pikepdf.ObjectStreamMode.generate,
        linearize=True,
        normalize_content=True,
        recompress_flate=True,
        static_id=True,
        deterministic_id=True,
        preserve_pdfa=False,
    )


def compress_pdf(
    input_file: str | Path, output_file: str | Path, compression_level: int = 1
) -> str:
    input_path = Path(input_file)
    if not input_path.exists():
        raise HTTPException(status_code=404, detail="Input PDF not found")

    output_path = Path(output_file)
    output_path.parent.mkdir(parents=True, exist_ok=True)

    try:
        pdf = pikepdf.open(str(input_path))
        _save_with_profile(pdf, output_path, compression_level)
        pdf.close()
    except Exception as exc:
        raise HTTPException(
            status_code=400, detail=f"Unable to compress PDF: {exc}"
        ) from exc

    return str(output_path)
