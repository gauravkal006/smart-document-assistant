const CURRENT_DOCUMENT_KEY = "smart-document-assistant.documentId";

export function getStoredDocumentId() {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(CURRENT_DOCUMENT_KEY) ?? "";
}

export function setStoredDocumentId(documentId: string) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(CURRENT_DOCUMENT_KEY, documentId);
}
