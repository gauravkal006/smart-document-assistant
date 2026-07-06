import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(dotenv_path=BASE_DIR / ".env", override=True)

UPLOADS_DIR = BASE_DIR / "uploads"
VECTORS_DIR = BASE_DIR / "vectors"
MAX_UPLOAD_SIZE_BYTES = 50 * 1024 * 1024
CHUNK_SIZE = 1000
CHUNK_OVERLAP = 200


GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash")
GEMINI_EMBEDDING_MODEL = os.getenv("GEMINI_EMBEDDING_MODEL", "text-embedding-004")

FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:3000")
