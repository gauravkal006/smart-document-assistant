"use client";

import { useState } from "react";

import DocumentField from "@/components/document-field";
import SectionCard from "@/components/section-card";
import api from "@/lib/api";

export default function KeyPointsPage() {
  const [documentId, setDocumentId] = useState("");
  const [points, setPoints] = useState<string[]>([]);

  const load = async () => {
    if (!documentId) return;
    const response = await api.get(
      `/keypoints/${encodeURIComponent(documentId)}`,
    );
    setPoints(response.data.points ?? []);
  };

  return (
    <SectionCard
      title="Key Points"
      description="Display the top insights in card form."
    >
      <div className="space-y-4">
        <DocumentField onChange={setDocumentId} />
        <button
          onClick={load}
          className="rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white"
        >
          Generate Key Points
        </button>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {points.map((point, index) => (
            <div
              key={`${point}-${index}`}
              className="rounded-3xl border border-slate-200 bg-white/80 p-5 shadow-sm"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-700">
                Insight {index + 1}
              </p>
              <p className="mt-3 text-sm leading-6 text-slate-700">{point}</p>
            </div>
          ))}
        </div>
      </div>
    </SectionCard>
  );
}
