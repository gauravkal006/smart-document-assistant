from __future__ import annotations

from pydantic import BaseModel, Field


class DocumentRef(BaseModel):
    document_id: str = Field(..., description="Uploaded document identifier")


class FileUploadResponse(BaseModel):
    message: str
    filename: str
    document_id: str


class ExtractResponse(BaseModel):
    pages: int
    text: str


class MergeResponse(BaseModel):
    message: str
    file: str
    path: str


class CompressResponse(BaseModel):
    message: str
    file: str
    path: str
    compression_level: int


class SummaryResponse(BaseModel):
    executive_summary: str
    one_page_summary: str


class KeyPointsResponse(BaseModel):
    points: list[str]


class FinancialHighlightsResponse(BaseModel):
    revenue: str | None = None
    profit: str | None = None
    expenses: str | None = None
    growth_percentage: str | None = None
    risks: list[str] = []
    future_guidance: str | None = None


class QuestionItem(BaseModel):
    question: str
    answer: str | None = None


class QuestionsResponse(BaseModel):
    questions: list[QuestionItem]


class QAResponse(BaseModel):
    items: list[QuestionItem]


class ActionItem(BaseModel):
    task: str | None = None
    deadline: str | None = None
    responsibility: str | None = None
    follow_up: str | None = None


class ActionItemsResponse(BaseModel):
    tasks: list[ActionItem]


class TranslationRequest(BaseModel):
    document_id: str = Field(..., description="Uploaded document identifier")
    language: str = Field(..., description="Target language")


class TranslationResponse(BaseModel):
    executive_summary: str
    one_page_summary: str


class SourceReference(BaseModel):
    page: int | None = None
    source: str | None = None
    chunk: str | None = None


class ChatResponseEnvelope(BaseModel):
    answer: str
    sources: list[SourceReference] = []
