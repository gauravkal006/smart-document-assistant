"use client";

import { useEffect, useRef, useState } from "react";
import { SendHorizonal, Bot, User, Loader2 } from "lucide-react";

import DocumentField from "@/components/document-field";
import SectionCard from "@/components/section-card";
import api from "@/lib/api";

type Message = {
  role: "assistant" | "user";
  content: string;
  sources?: Array<{
    page?: number | null;
    source?: string | null;
    chunk?: string | null;
  }>;
};

export default function ChatPage() {
  const [documentId, setDocumentId] = useState("");
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const historyRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    historyRef.current?.scrollTo({
      top: historyRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  const send = async () => {
    if (!documentId || !question.trim()) return;
    const userMessage: Message = { role: "user", content: question };
    setMessages((current) => [...current, userMessage]);
    setQuestion("");
    setLoading(true);

    try {
      const response = await api.post("/chat", {
        document_id: documentId,
        question,
      });
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: response.data.answer,
          sources: response.data.sources ?? [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SectionCard
      title="Chat With PDF"
      description="Ask grounded questions. If the answer is not in the document, the backend returns a not-found response."
    >
      <div className="space-y-4">
        <DocumentField onChange={setDocumentId} />

        <div
          ref={historyRef}
          className="max-h-[520px] space-y-3 overflow-y-auto rounded-[28px] bg-slate-950/95 p-4 text-white"
        >
          {messages.length === 0 ? (
            <p className="text-sm text-slate-400">
              Ask a question to start the conversation.
            </p>
          ) : null}
          {messages.map((message, index) => (
            <div
              key={`${message.role}-${index}`}
              className={`flex gap-3 ${message.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {message.role === "assistant" ? (
                <Bot className="mt-1 h-5 w-5 text-teal-300" />
              ) : null}
              <div
                className={`max-w-[85%] rounded-3xl px-4 py-3 text-sm leading-6 ${message.role === "user" ? "bg-teal-600 text-white" : "bg-white/10 text-slate-100"}`}
              >
                {message.content}
                {message.sources?.length ? (
                  <div className="mt-3 space-y-2 border-t border-white/10 pt-3 text-xs text-slate-300">
                    <p className="font-semibold uppercase tracking-[0.2em] text-slate-400">
                      Sources
                    </p>
                    {message.sources.map((source, sourceIndex) => (
                      <div
                        key={sourceIndex}
                        className="rounded-2xl bg-white/5 p-3"
                      >
                        <p>Page: {source.page ?? "Unknown"}</p>
                        <p className="mt-1 line-clamp-3">{source.chunk}</p>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
              {message.role === "user" ? (
                <User className="mt-1 h-5 w-5 text-orange-300" />
              ) : null}
            </div>
          ))}
          {loading ? (
            <div className="flex items-center gap-2 text-sm text-slate-300">
              <Loader2 className="h-4 w-4 animate-spin" />
              Thinking...
            </div>
          ) : null}
        </div>

        <div className="flex gap-3">
          <input
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                void send();
              }
            }}
            placeholder="What was revenue growth?"
            className="min-w-0 flex-1 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none"
          />
          <button
            onClick={send}
            className="inline-flex items-center gap-2 rounded-2xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white"
          >
            <SendHorizonal className="h-4 w-4" />
            Send
          </button>
        </div>
      </div>
    </SectionCard>
  );
}
