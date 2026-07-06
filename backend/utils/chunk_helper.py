from core.config import CHUNK_OVERLAP, CHUNK_SIZE


def split_text(text: str) -> list[str]:
    clean_text = text.strip()
    if not clean_text:
        return []

    chunks: list[str] = []
    start = 0
    text_length = len(clean_text)

    while start < text_length:
        end = min(start + CHUNK_SIZE, text_length)

        if end < text_length:
            split_at = clean_text.rfind("\n\n", start, end)
            if split_at == -1:
                split_at = clean_text.rfind("\n", start, end)
            if split_at == -1:
                split_at = clean_text.rfind(". ", start, end)
            if split_at != -1 and split_at > start:
                end = split_at + 2

        chunk = clean_text[start:end].strip()
        if chunk:
            chunks.append(chunk)

        if end >= text_length:
            break

        start = max(end - CHUNK_OVERLAP, start + 1)

    return chunks
