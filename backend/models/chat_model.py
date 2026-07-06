from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    document_id: str = Field(..., description="Uploaded document identifier")
    question: str = Field(..., min_length=1, description="User question")


class ChatSource(BaseModel):
    page: int | None = None
    source: str | None = None
    chunk: str | None = None


class ChatResponse(BaseModel):
    answer: str
    sources: list[ChatSource] = []
