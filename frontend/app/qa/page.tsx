"use client";

import { useState } from "react";
import { MessageSquare, ChevronDown, ChevronUp, Loader2, Sparkles, AlertCircle } from "lucide-react";

import DocumentField from "@/components/document-field";
import SectionCard from "@/components/section-card";
import api from "@/lib/api";

type QAItem = {
  question: string;
  answer: string;
};

export default function QAPage() {
  const [documentId, setDocumentId] = useState("");
  const [items, setItems] = useState<QAItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const load = async () => {
    if (!documentId) return;
    setLoading(true);
    setError("");
    setItems([]);
    setOpenIndex(null);

    try {
      const response = await api.get(`/qa/${encodeURIComponent(documentId)}`);
      setItems(response.data.items ?? []);
      if ((response.data.items ?? []).length === 0) {
        setError("No questions could be generated for this document.");
      }
    } catch (err: any) {
      const msg = err.response?.data?.detail || "Failed to generate Q&A. Please try again.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const toggleAccordion = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
      <SectionCard
        title="Analytical Q&A Generation"
        description="Extract complex questions and detailed answers directly from your document's text using Gemini."
      >
        <div className="space-y-4">
          <DocumentField onChange={setDocumentId} />
          
          <button
            onClick={load}
            disabled={loading || !documentId}
            className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <MessageSquare className="h-4 w-4" />
            )}
            {loading ? "Generating Q&A..." : "Generate Q&A"}
          </button>

          {error && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-orange-200 bg-orange-50 p-4 text-sm text-orange-950 shadow-sm">
              <AlertCircle className="h-5 w-5 shrink-0 text-orange-600 mt-0.5" />
              <div>
                <p className="font-semibold">Action Required</p>
                <p className="mt-0.5 text-xs text-orange-800 leading-normal">{error}</p>
              </div>
            </div>
          )}

          {items.length > 0 && (
            <div className="space-y-3 mt-4">
              <div className="flex items-center gap-2 px-1 text-slate-700">
                <Sparkles className="h-4 w-4 text-teal-700 animate-pulse" />
                <span className="text-sm font-semibold">Gemini Generated Q&A</span>
              </div>

              <div className="space-y-2.5">
                {items.map((item, index) => {
                  const isOpen = openIndex === index;
                  return (
                    <div
                      key={`${item.question}-${index}`}
                      className="rounded-2xl border border-slate-100 bg-white/70 shadow-sm overflow-hidden transition-all duration-300"
                    >
                      <button
                        type="button"
                        onClick={() => toggleAccordion(index)}
                        className="flex w-full items-center justify-between gap-4 p-4 text-left font-semibold text-slate-800 hover:bg-slate-50/50 transition"
                      >
                        <span className="text-sm leading-normal">{item.question}</span>
                        {isOpen ? (
                          <ChevronUp className="h-4 w-4 shrink-0 text-slate-500" />
                        ) : (
                          <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
                        )}
                      </button>

                      <div
                        className={`transition-all duration-300 ease-in-out overflow-hidden ${
                          isOpen ? "max-h-[500px] border-t border-slate-100 bg-white/40 p-4" : "max-h-0"
                        }`}
                      >
                        <p className="text-sm leading-6 text-slate-600 whitespace-pre-wrap">
                          {item.answer}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </SectionCard>

      <SectionCard
        title="Q&A Section Details"
        description="About the analytical Q&A generator."
      >
        <div className="space-y-4 text-sm leading-6 text-slate-600">
          <div className="rounded-2xl bg-white/70 p-4 border border-slate-100">
            <h4 className="font-semibold text-slate-800">What is this section?</h4>
            <p className="mt-1 text-xs">
              Unlike standard chat, this section analyzes the entire document context and automatically synthesizes potential expert questions and detailed grounded answers.
            </p>
          </div>
          <div className="rounded-2xl bg-white/70 p-4 border border-slate-100">
            <h4 className="font-semibold text-slate-800">API Notice</h4>
            <p className="mt-1 text-xs">
              This is a protected tool that requires portal authentication. Normal users have a quota of 2 runs per day, while administrators have unlimited access.
            </p>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
