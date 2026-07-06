from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes.auth import router as auth_router
from routes.chat import router as chat_router
from routes.compress import router as compress_router
from routes.download import router as download_router
from routes.extract import router as extract_router
from routes.keypoints import router as keypoints_router
from routes.merge import router as merge_router
from routes.qa import router as qa_router
from routes.summary import router as summary_router
from routes.translate import router as translate_router
from routes.upload import router as upload_router

app = FastAPI(
    title="Smart Document Assistant API",
    version="1.0.0",
    description="AI-powered document upload, PDF utilities, and RAG chat API.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router, prefix="/api")
app.include_router(upload_router, prefix="/api")
app.include_router(download_router, prefix="/api")
app.include_router(extract_router, prefix="/api")
app.include_router(merge_router, prefix="/api")
app.include_router(compress_router, prefix="/api")
app.include_router(summary_router, prefix="/api")
app.include_router(keypoints_router, prefix="/api")
app.include_router(qa_router, prefix="/api")
app.include_router(translate_router, prefix="/api")
app.include_router(chat_router, prefix="/api")


@app.get("/health")
def health_check():
    return {"status": "ok"}
