"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { Download, Loader2 } from "lucide-react";

import DocumentField from "@/components/document-field";
import SectionCard from "@/components/section-card";
import api from "@/lib/api";

type FormValues = { documentId: string; language: string };

export default function SummaryPage() {
  const { handleSubmit, setValue, register } = useForm<FormValues>({
    defaultValues: { language: "English" },
  });
  const [result, setResult] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const onSubmit = handleSubmit(async (values) => {
    if (!values.documentId) return;
    setLoading(true);
    try {
      const response = await api.get(
        `/summary/${encodeURIComponent(values.documentId)}`,
        { params: { language: values.language } },
      );
      setResult(response.data);
    } finally {
      setLoading(false);
    }
  });

  return (
    <SectionCard
      title="Summary"
      description="Generate an executive summary and a one-page summary from the uploaded document."
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <DocumentField onChange={(value) => setValue("documentId", value)} />
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-700">
            Language
          </span>
          <select
            {...register("language")}
            className="w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm"
          >
            <option>English</option>
            <option>Hindi</option>
            <option>Marathi</option>
            <option>Tamil</option>
          </select>
        </label>
        <button className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white">
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Download className="h-4 w-4" />
          )}
          Generate Summary
        </button>
      </form>

      {result.executive_summary ? (
        <div className="mt-6 grid gap-4">
          <article className="rounded-3xl bg-white/80 p-5">
            <h4 className="font-semibold">Executive Summary</h4>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {result.executive_summary}
            </p>
          </article>
          <article className="rounded-3xl bg-white/80 p-5">
            <h4 className="font-semibold">One Page Summary</h4>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {result.one_page_summary}
            </p>
          </article>
        </div>
      ) : null}
    </SectionCard>
  );
}
