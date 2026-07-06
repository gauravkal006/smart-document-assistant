"use client";

import { useState, useRef } from "react";
import { Download, Merge, Loader2, Plus, ArrowUp, ArrowDown, Trash2, FileText, RefreshCw } from "lucide-react";

import SectionCard from "@/components/section-card";
import api from "@/lib/api";
import { buildApiUrl } from "@/lib/urls";

export default function MergePage() {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Record<string, string>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const newFiles = Array.from(e.dataTransfer.files).filter(
        (file) => file.type === "application/pdf"
      );
      if (newFiles.length > 0) {
        setSelectedFiles((prev) => [...prev, ...newFiles]);
        setMessage("");
      } else {
        setMessage("Only PDF files are supported.");
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files).filter(
        (file) => file.type === "application/pdf"
      );
      if (newFiles.length > 0) {
        setSelectedFiles((prev) => [...prev, ...newFiles]);
        setMessage("");
      } else {
        setMessage("Only PDF files are supported.");
      }
    }
    e.target.value = "";
  };

  const moveUp = (index: number) => {
    if (index === 0) return;
    setSelectedFiles((prev) => {
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[index - 1];
      copy[index - 1] = temp;
      return copy;
    });
  };

  const moveDown = (index: number) => {
    setSelectedFiles((prev) => {
      if (index === prev.length - 1) return prev;
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[index + 1];
      copy[index + 1] = temp;
      return copy;
    });
  };

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const clearAll = () => {
    setSelectedFiles([]);
    setResult({});
    setMessage("");
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedFiles.length < 2) {
      setMessage("Select at least two PDF files to merge.");
      return;
    }

    const formData = new FormData();
    selectedFiles.forEach((file) => formData.append("files", file));

    setLoading(true);
    setMessage("");

    try {
      const response = await api.post("/merge", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setResult(response.data);
      setMessage("Merge completed successfully.");
    } catch {
      setMessage("Merge failed. Check the backend logs.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
      <SectionCard
        title="PDF Merger"
        description="Upload multiple PDFs, reorder them as desired, and merge them into a single consolidated file."
      >
        <form onSubmit={onSubmit} className="space-y-6">
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-[28px] border-2 border-dashed p-6 text-center transition-all duration-300 ${
              isDragging
                ? "border-orange-500 bg-orange-50/80 scale-[0.99]"
                : "border-slate-200 bg-white/70 hover:border-orange-300 hover:bg-orange-50/40"
            } ${selectedFiles.length > 0 ? "min-h-36" : "min-h-56"}`}
          >
            <Merge className={`h-12 w-12 transition-transform duration-300 ${isDragging ? "scale-110 text-orange-600 animate-pulse" : "text-orange-500"}`} />
            <p className="mt-4 text-lg font-semibold text-slate-800">
              {selectedFiles.length > 0 ? "Add more PDF files" : "Upload two or more PDFs"}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Drag & drop files here, or click to browse.
            </p>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="application/pdf"
              multiple
              className="sr-only"
            />
          </div>

          {selectedFiles.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between px-2">
                <span className="text-sm font-semibold text-slate-700">
                  Queue ({selectedFiles.length} file{selectedFiles.length > 1 ? "s" : ""})
                </span>
                <button
                  type="button"
                  onClick={clearAll}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-600 hover:text-orange-700 transition"
                >
                  <RefreshCw className="h-3 w-3" />
                  Clear All
                </button>
              </div>

              <div className="max-h-[380px] overflow-y-auto rounded-[24px] border border-slate-100 bg-white/50 p-2 space-y-1.5">
                {selectedFiles.map((file, index) => (
                  <div
                    key={`${file.name}-${index}`}
                    className="group flex items-center justify-between gap-3 rounded-2xl bg-white/80 p-3 shadow-sm border border-slate-100/50 hover:border-orange-100 transition duration-200"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600 font-bold text-sm">
                        {index + 1}
                      </div>
                      <FileText className="h-5 w-5 shrink-0 text-slate-400" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-800" title={file.name}>
                          {file.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {formatFileSize(file.size)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveUp(index)}
                        disabled={index === 0}
                        title="Move Up"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30 disabled:hover:bg-transparent transition"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveDown(index)}
                        disabled={index === selectedFiles.length - 1}
                        title="Move Down"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30 disabled:hover:bg-transparent transition"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFile(index)}
                        title="Remove"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-red-50 hover:text-red-600 transition"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading || selectedFiles.length < 2}
            className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Merge className="h-4 w-4" />
            )}
            {loading ? "Merging PDF Files..." : "Merge PDFs"}
          </button>

          {message ? (
            <div className={`rounded-2xl border px-4 py-3 text-sm transition duration-200 ${
              message.includes("completed")
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : "border-orange-200 bg-orange-50 text-orange-900"
            }`}>
              {message}
            </div>
          ) : null}
        </form>
      </SectionCard>

      <SectionCard
        title="Download Output File"
        description="After merging, download the consolidated PDF directly from the backend."
      >
        <div className="space-y-4 text-sm leading-6 text-slate-600">
          <div className="rounded-2xl bg-white/70 p-4 border border-slate-100">
            <p className="font-semibold text-slate-900">File</p>
            <p className="truncate mt-1 text-slate-700 font-mono text-xs">{result.file ? result.file : "No merged file yet."}</p>
          </div>
          <div className="rounded-2xl bg-white/70 p-4 border border-slate-100">
            <p className="font-semibold text-slate-900">Path</p>
            <p className="break-all mt-1 text-slate-700 font-mono text-xs">
              {result.path ? result.path : "Waiting for merge."}
            </p>
          </div>
          {result.file ? (
            <a
              href={buildApiUrl(`download/${encodeURIComponent(result.file)}`)}
              className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              <Download className="h-4 w-4" />
              Download Merged PDF
            </a>
          ) : null}
        </div>
      </SectionCard>
    </div>
  );
}
