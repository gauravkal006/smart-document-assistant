"use client";

import { useState } from "react";

import DocumentField from "@/components/document-field";
import SectionCard from "@/components/section-card";
import api from "@/lib/api";

export default function TranslatePage() {
  const [documentId, setDocumentId] = useState("");
  const [language, setLanguage] = useState("English");
  const [result, setResult] = useState<Record<string, string>>({});

  const load = async () => {
    if (!documentId) return;
    const response = await api.get(
      `/translate/${encodeURIComponent(documentId)}`,
      { params: { language } },
    );
    setResult(response.data);
  };

  return (
    <SectionCard
      title="Translate"
      description="Generate a translated summary in English, Hindi, Marathi, or Tamil."
    >
      <div className="space-y-4">
        <DocumentField onChange={setDocumentId} />
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-700">
            Language
          </span>
          <select
            value={language}
            onChange={(event) => setLanguage(event.target.value)}
            className="w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm"
          >
            <option>English</option>
            <option>Hindi</option>
            <option>Marathi</option>
            <option>Tamil</option>
          </select>
        </label>
        <button
          onClick={load}
          className="rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white"
        >
          Translate Summary
        </button>
        {result.executive_summary ? (
          <div className="rounded-3xl bg-white/80 p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-700">
              Translated Summary
            </p>
            <h4 className="mt-3 text-lg font-semibold">Executive Summary</h4>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {result.executive_summary}
            </p>
          </div>
        ) : null}
      </div>
    </SectionCard>
  );
}
