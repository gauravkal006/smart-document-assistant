"use client";

import { useEffect, useState } from "react";

import { getStoredDocumentId, setStoredDocumentId } from "@/lib/storage";

export default function DocumentField({
  onChange,
}: {
  onChange?: (value: string) => void;
}) {
  const [documentId, setDocumentId] = useState("");

  useEffect(() => {
    const saved = getStoredDocumentId();
    if (saved) {
      setDocumentId(saved);
      onChange?.(saved);
    }
  }, [onChange]);

  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-slate-700">
        Document ID
      </span>
      <input
        value={documentId}
        onChange={(event) => {
          const value = event.target.value;
          setDocumentId(value);
          setStoredDocumentId(value);
          onChange?.(value);
        }}
        placeholder="uploaded-file.pdf"
        className="w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm outline-none ring-0 transition focus:border-teal-500"
      />
    </label>
  );
}
