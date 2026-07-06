"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { Download, FileArchive, Loader2, Sparkles } from "lucide-react";

import SectionCard from "@/components/section-card";
import api from "@/lib/api";
import { buildApiUrl } from "@/lib/urls";

type FormValues = {
  file: FileList;
  compressionLevel: "1" | "2" | "3";
};

const compressionProfiles = [
  {
    level: "1",
    title: "Layer 1 - Standard",
    description: "Fast, safe compression with stream recompression only.",
  },
  {
    level: "2",
    title: "Layer 2 - Balanced",
    description: "Adds object stream generation for stronger size reduction.",
  },
  {
    level: "3",
    title: "Layer 3 - Aggressive",
    description: "Optimized for the smallest output and linearized delivery.",
  },
];

export default function CompressPage() {
  const { register, handleSubmit, watch } = useForm<FormValues>({
    defaultValues: { compressionLevel: "1" },
  });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Record<string, string | number>>({});
  const file = watch("file")?.[0];
  const compressionLevel = watch("compressionLevel");

  const selectedProfile = useMemo(
    () =>
      compressionProfiles.find((profile) => profile.level === compressionLevel),
    [compressionLevel],
  );

  const onSubmit = handleSubmit(async ({ file, compressionLevel }) => {
    const upload = file?.[0];
    if (!upload) {
      setMessage("Choose a PDF first.");
      return;
    }

    const formData = new FormData();
    formData.append("file", upload);

    setLoading(true);
    setMessage("");

    try {
      const response = await api.post("/compress", formData, {
        params: { compression_level: compressionLevel },
        headers: { "Content-Type": "multipart/form-data" },
      });
      setResult(response.data);
      setMessage("Compression completed successfully.");
    } catch {
      setMessage("Compression failed. Check the backend logs.");
    } finally {
      setLoading(false);
    }
  });

  return (
    <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
      <SectionCard
        title="PDF Compression"
        description="Pick one of three compression layers and generate a smaller PDF copy without leaving the dashboard."
      >
        <form onSubmit={onSubmit} className="space-y-5">
          <label className="flex min-h-56 cursor-pointer flex-col items-center justify-center rounded-[28px] border-2 border-dashed border-slate-200 bg-white/70 p-6 text-center transition hover:border-teal-300 hover:bg-teal-50/60">
            <FileArchive className="h-12 w-12 text-teal-700" />
            <p className="mt-4 text-lg font-semibold">
              Upload a PDF to compress
            </p>
            <p className="mt-1 text-sm text-slate-600">
              The file is compressed in the backend and saved as a new copy.
            </p>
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

          <div className="grid gap-3 md:grid-cols-3">
            {compressionProfiles.map((profile) => {
              const active = profile.level === compressionLevel;
              return (
                <label
                  key={profile.level}
                  className={`cursor-pointer rounded-3xl border p-4 transition ${active ? "border-teal-500 bg-teal-50 shadow-sm" : "border-slate-200 bg-white/80 hover:border-slate-300"}`}
                >
                  <input
                    type="radio"
                    value={profile.level}
                    {...register("compressionLevel")}
                    className="sr-only"
                  />
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {profile.title}
                      </p>
                      <p className="mt-2 text-xs leading-5 text-slate-600">
                        {profile.description}
                      </p>
                    </div>
                    <Sparkles
                      className={`h-4 w-4 shrink-0 ${active ? "text-teal-700" : "text-slate-400"}`}
                    />
                  </div>
                </label>
              );
            })}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <FileArchive className="h-4 w-4" />
            )}
            {loading ? "Compressing..." : "Compress PDF"}
          </button>

          {message ? (
            <div className="rounded-2xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-900">
              {message}
            </div>
          ) : null}
        </form>
      </SectionCard>

      <SectionCard
        title="Download Output File"
        description="After compression, download the generated PDF directly from the backend."
      >
        <div className="space-y-4 text-sm leading-6 text-slate-600">
          <div className="rounded-2xl bg-white/70 p-4">
            <p className="font-semibold text-slate-900">Selected Layer</p>
            <p>{selectedProfile?.title ?? "Layer 1 - Standard"}</p>
          </div>
          <div className="rounded-2xl bg-white/70 p-4">
            <p className="font-semibold text-slate-900">Generated File</p>
            <p>
              {result.file ? String(result.file) : "No file generated yet."}
            </p>
          </div>
          <div className="rounded-2xl bg-white/70 p-4">
            <p className="font-semibold text-slate-900">Saved Path</p>
            <p className="break-all">
              {result.path ? String(result.path) : "Waiting for compression."}
            </p>
          </div>
          {result.file ? (
            <a
              href={buildApiUrl(
                `download/${encodeURIComponent(String(result.file))}`,
              )}
              className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              <Download className="h-4 w-4" />
              Download Compressed PDF
            </a>
          ) : null}
        </div>
      </SectionCard>
    </div>
  );
}
