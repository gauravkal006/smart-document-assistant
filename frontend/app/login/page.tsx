"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  KeyRound,
  ShieldAlert,
  User,
  Lock,
  Loader2,
  Sparkles,
} from "lucide-react";

import SectionCard from "@/components/section-card";
import api from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [role, setRole] = useState<"user" | "admin">("user");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRoleChange = (newRole: "user" | "admin") => {
    setRole(newRole);
    setError("");
    if (newRole === "admin") {
      setUsername("admin");
    } else {
      setUsername("");
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setError("Please fill in all fields.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await api.post("/auth/login", {
        username,
        password,
      });

      // Save session
      localStorage.setItem("session", JSON.stringify(response.data));

      // Redirect to summary page
      router.push("/summary");
    } catch (err: any) {
      const detail =
        err.response?.data?.detail || "Connection to backend failed.";
      setError(detail);
    } finally {
      setLoading(false);
    }
  };

  const buttonText = loading
    ? "Verifying..."
    : `Access Portal as ${role === "admin" ? "Admin" : "User"}`;

  return (
    <div className="mx-auto max-w-lg mt-8">
      <SectionCard
        title="Portal Access Control"
        description="Verify credentials to access secure document analysis and AI insights."
      >
        <div className="space-y-6 mt-2">
          {/* Tab Selector */}
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleRoleChange("user")}
              className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition ${
                role === "user"
                  ? "bg-white text-teal-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              <User className="h-4 w-4" />
              Normal User
            </button>
            <button
              type="button"
              onClick={() => handleRoleChange("admin")}
              className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition ${
                role === "admin"
                  ? "bg-white text-orange-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              <KeyRound className="h-4 w-4" />
              Administrator
            </button>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1.5">
                Username
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <User className="h-4 w-4" />
                </span>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={loading || role === "admin"}
                  placeholder={
                    role === "admin" ? "admin" : "Enter account username"
                  }
                  className="w-full rounded-2xl border border-slate-200 bg-white/70 py-3 pl-10 pr-4 text-sm text-slate-800 placeholder-slate-400 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 disabled:opacity-70"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1.5">
                Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <Lock className="h-4 w-4" />
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  placeholder="••••••••"
                  className="w-full rounded-2xl border border-slate-200 bg-white/70 py-3 pl-10 pr-4 text-sm text-slate-800 placeholder-slate-400 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-900 shadow-sm animate-shake">
                <ShieldAlert className="h-5 w-5 shrink-0 text-red-600 mt-0.5" />
                <div>
                  <p className="font-semibold">Access Denied</p>
                  <p className="mt-0.5 text-xs text-red-700 leading-normal">
                    {error}
                  </p>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${
                role === "admin"
                  ? "bg-orange-600 hover:bg-orange-700"
                  : "bg-teal-700 hover:bg-teal-800"
              }`}
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <KeyRound className="h-4 w-4" />
              )}
              {buttonText}
            </button>
          </form>

          {/* Guidelines notes */}
          <div className="rounded-2xl bg-white/50 border border-slate-100 p-4 text-xs leading-normal space-y-2">
            {role === "user" ? (
              <div className="text-slate-600 flex items-start gap-2">
                <Sparkles className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
                <p>
                  <strong className="text-slate-800">Auto-Registration</strong>:
                  Enter any new username to register automatically. Normal
                  accounts are restricted to{" "}
                  <strong className="text-slate-800">
                    2 API actions per day
                  </strong>
                  . Daily portal access is limited to{" "}
                  <strong className="text-slate-800">5 unique users</strong>.
                </p>
              </div>
            ) : (
              <div className="text-slate-600 flex items-start gap-2">
                <Sparkles className="h-4 w-4 text-orange-600 shrink-0 mt-0.5" />
                <p>
                  <strong className="text-slate-800">
                    Administrator Console
                  </strong>
                  : This page is restricted to authorized administrators. Do not
                  attempt unauthorized access. Administrative privileges on this
                  page bypass user quota locks, page boundaries, and usage count
                  limits. Access is permitted only with valid administrator
                  credentials.
                </p>
              </div>
            )}
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
