"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import {
  FileUp,
  UploadCloud,
  CheckCircle2,
  Loader2,
  Download,
} from "lucide-react";

import SectionCard from "@/components/section-card";
import api from "@/lib/api";
import { buildApiUrl } from "@/lib/urls";
import { setStoredDocumentId } from "@/lib/storage";

type FormValues = { file: FileList };

export default function UploadPage() {
  const { register, handleSubmit, watch } = useForm<FormValues>();
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState("");
  const file = watch("file")?.[0];

  const isPdf = useMemo(
    () => (file ? file.type === "application/pdf" : true),
    [file],
  );

  const onSubmit = handleSubmit(async ({ file }) => {
    const upload = file?.[0];
    if (!upload) return;
    if (upload.type !== "application/pdf") {
      setMessage("Only PDF files are allowed.");
      return;
    }

    const formData = new FormData();
    formData.append("file", upload);
    setLoading(true);
    setMessage("");
    setProgress(0);

    try {
      const response = await api.post("/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (event) => {
          if (!event.total) return;
          setProgress(Math.round((event.loaded * 100) / event.total));
        },
      });
      setStoredDocumentId(response.data.document_id);
      setUploadedFileName(response.data.filename);
      setMessage(
        `Uploaded ${response.data.filename}. Document ID saved for the rest of the dashboard.`,
      );
    } catch (error) {
      setMessage("Upload failed. Check the backend server and try again.");
    } finally {
      setLoading(false);
    }
  });

  return (
    <div className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
      <SectionCard
        title="Upload PDF"
        description="Drop a PDF to start analysis. The file is validated, stored in the backend uploads folder, and reused by downstream features."
      >
        <form onSubmit={onSubmit} className="space-y-5">
          <label
            className={`flex min-h-64 cursor-pointer flex-col items-center justify-center rounded-[28px] border-2 border-dashed p-6 text-center transition ${isPdf ? "border-teal-300 bg-teal-50/70" : "border-rose-300 bg-rose-50/70"}`}
          >
            <UploadCloud className="h-12 w-12 text-teal-700" />
            <p className="mt-4 text-lg font-semibold">
              Drag and drop your PDF here
            </p>
            <p className="mt-1 text-sm text-slate-600">Maximum size: 50 MB</p>
            <input
              type="file"
              accept="application/pdf"
              className="sr-only"
              {...register("file")}
            />
            {file ? (
              <p className="mt-4 rounded-full bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm">
                {file.name}
              </p>
            ) : null}
          </label>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <FileUp className="h-4 w-4" />
              )}
              {loading ? "Uploading..." : "Upload PDF"}
            </button>
            <div className="h-3 min-w-48 flex-1 overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-gradient-to-r from-teal-600 to-orange-500 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {message ? (
            <div className="flex items-start gap-3 rounded-2xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-900">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{message}</span>
            </div>
          ) : null}
        </form>
      </SectionCard>

      <SectionCard
        title="File Validation & Storage"
        description="The backend validates the PDF, stores it in uploads, and exposes it for download immediately after upload."
      >
        <div className="space-y-4 text-sm leading-6 text-slate-600">
          <div className="rounded-2xl bg-white/70 p-4">
            <p className="font-semibold text-slate-900">Validation</p>
            <p>Only PDF files up to 50 MB are accepted and stored safely.</p>
          </div>
          <div className="rounded-2xl bg-white/70 p-4">
            <p className="font-semibold text-slate-900">Stored File</p>
            <p>{uploadedFileName || "No file uploaded yet."}</p>
          </div>
          {uploadedFileName ? (
            <a
              href={buildApiUrl(
                `download/${encodeURIComponent(uploadedFileName)}`,
              )}
              className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              <Download className="h-4 w-4" />
              Download Stored PDF
            </a>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white/70 p-4 text-slate-500">
              Upload a PDF first to enable download.
            </div>
          )}
        </div>
      </SectionCard>

      <SectionCard
        title="What happens next"
        description="Every route is independent. If a Gemini call or vector search fails, the PDF utility routes still work."
      >
        <div className="space-y-4 text-sm leading-6 text-slate-600">
          <div className="rounded-2xl bg-white/70 p-4">
            <p className="font-semibold text-slate-900">1. Extract</p>
            <p>Text is extracted with pdfplumber for summaries and RAG.</p>
          </div>
          <div className="rounded-2xl bg-white/70 p-4">
            <p className="font-semibold text-slate-900">2. Analyze</p>
            <p>AI features call the shared backend AI service only.</p>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
