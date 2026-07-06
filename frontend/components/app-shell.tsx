"use client";

import Link from "next/link";
import {
  Menu,
  Sparkles,
  BrainCircuit,
  Languages,
  MessageCircle,
  X,
  Upload,
  ScanText,
  FileArchive,
  Merge,
  FileText,
  FileJson2,
  LogOut,
  User,
  Loader2,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

const navItems = [
  { href: "/upload", label: "Upload PDF", icon: Upload },
  { href: "/extract", label: "PDF Extraction", icon: FileText },
  { href: "/compress", label: "PDF Compression", icon: FileArchive },
  { href: "/merge", label: "PDF Merge", icon: Merge },
  { href: "/summary", label: "Summary", icon: Sparkles },
  { href: "/keypoints", label: "Key Points", icon: BrainCircuit },
  { href: "/qa", label: "Q&A", icon: FileJson2 },
  { href: "/translate", label: "Translate", icon: Languages },
  { href: "/chat", label: "Chat With PDF", icon: MessageCircle },
];

export default function AppShell({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [session, setSession] = useState<{ username: string; role: string; token: string } | null>(null);
  const [loadingSession, setLoadingSession] = useState(true);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Read session from localStorage
  useEffect(() => {
    const sessionStr = localStorage.getItem("session");
    if (sessionStr) {
      try {
        setSession(JSON.parse(sessionStr));
      } catch (e) {
        localStorage.removeItem("session");
        setSession(null);
      }
    } else {
      setSession(null);
    }
    setLoadingSession(false);
  }, [pathname]);

  // Restrict routes
  const isRestricted = ["/summary", "/keypoints", "/qa", "/translate", "/chat"].includes(pathname);

  useEffect(() => {
    if (!loadingSession && isRestricted && !session) {
      router.push("/login");
    }
  }, [pathname, isRestricted, session, loadingSession, router]);

  const title = useMemo(() => {
    const current = navItems.find((item) => item.href === pathname);
    return current?.label ?? "Smart Document Assistant";
  }, [pathname]);

  const handleLogout = () => {
    localStorage.removeItem("session");
    setSession(null);
    router.push("/upload");
  };

  const renderContent = () => {
    if (loadingSession) {
      return (
        <div className="flex items-center justify-center min-h-[50vh]">
          <Loader2 className="h-8 w-8 animate-spin text-teal-700" />
        </div>
      );
    }
    if (isRestricted && !session) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[50vh] text-center space-y-3">
          <Loader2 className="h-8 w-8 animate-spin text-teal-700" />
          <p className="text-sm text-slate-500 font-semibold">Redirecting to login portal...</p>
        </div>
      );
    }
    return children;
  };

  return (
    <div className="min-h-screen text-slate-900">
      <div className="mx-auto flex min-h-screen max-w-[1600px] gap-6 px-4 py-4 sm:px-6 lg:px-8">
        <aside className="hidden w-80 shrink-0 lg:flex lg:flex-col">
          <div className="glass flex-1 sticky top-4 flex h-[calc(100vh-2rem)] flex-col overflow-hidden rounded-[28px] border border-white/60 bg-white/70">
            <div className="border-b border-slate-200/70 px-6 py-6">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-700 text-white shadow-lg shadow-teal-700/20">
                  <ScanText className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-teal-700">
                    Smart Document
                  </p>
                  <h1 className="text-xl font-semibold">Assistant</h1>
                </div>
              </div>
              <p className="mt-4 text-sm leading-6 text-slate-600">
                Upload a PDF, extract intelligence, and chat with grounded
                answers from the document itself.
              </p>
            </div>

            <nav className="flex-1 space-y-1.5 px-4 py-5 overflow-y-auto">
              {navItems.map((item) => {
                const active = pathname === item.href;
                const Icon = item.icon;
                const restricted = ["/summary", "/keypoints", "/qa", "/translate", "/chat"].includes(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center justify-between rounded-2xl px-4 py-2.5 text-sm font-medium transition ${
                      active
                        ? "bg-slate-950 text-white shadow-lg shadow-slate-950/20"
                        : "text-slate-600 hover:bg-white/80 hover:text-slate-950"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </div>
                    {restricted && !session && (
                      <span className="text-[10px] bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full font-semibold border border-amber-200/50">
                        Auth
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>

            <div className="border-t border-slate-200/70 px-4 py-4 space-y-3">
              {session ? (
                <div className="flex items-center justify-between bg-white/50 border border-slate-100 p-3 rounded-2xl shadow-sm">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-semibold text-white ${
                      session.role === "admin" ? "bg-orange-600" : "bg-teal-700"
                    }`}>
                      <User className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-slate-800">{session.username}</p>
                      <p className="text-[10px] capitalize text-slate-500 font-semibold">{session.role}</p>
                    </div>
                  </div>
                  <button
                    onClick={handleLogout}
                    title="Log Out"
                    className="p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 rounded-full transition"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  className="flex items-center justify-center gap-2 w-full rounded-2xl bg-teal-700 hover:bg-teal-800 text-white py-2.5 text-sm font-semibold transition"
                >
                  <User className="h-4 w-4" />
                  Account Login
                </Link>
              )}

              <div className="px-2 text-[10px] text-slate-400 flex flex-wrap gap-x-4 gap-y-1">
                <span>Vector: FAISS</span>
                <span>AI: Gemini</span>
              </div>
            </div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <header className="glass flex items-center justify-between rounded-[28px] px-4 py-4 sm:px-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-teal-700">
                Dashboard
              </p>
              <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
            </div>
            <div className="flex items-center gap-3">
              {session && (
                <span className={`hidden sm:inline-block text-[11px] px-3 py-1 rounded-full font-bold uppercase tracking-wider ${
                  session.role === "admin"
                    ? "bg-orange-50 text-orange-700 border border-orange-200"
                    : "bg-teal-50 text-teal-700 border border-teal-200"
                }`}>
                  {session.role}
                </span>
              )}
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm lg:hidden"
              >
                <Menu className="h-4 w-4" />
                Menu
              </button>
            </div>
          </header>

          <main className="min-h-0 flex-1">{renderContent()}</main>
        </div>
      </div>

      {open ? (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 p-4 backdrop-blur-sm lg:hidden"
          onClick={() => setOpen(false)}
        >
          <div
            className="glass mx-auto max-w-md overflow-hidden rounded-[28px] bg-white"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200/80 px-5 py-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-teal-700">
                  Smart Document
                </p>
                <h3 className="text-xl font-semibold">Assistant</h3>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full p-2 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-1.5 p-4 max-h-[70vh] overflow-y-auto">
              {navItems.map((item) => {
                const active = pathname === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-medium ${
                      active ? "bg-slate-950 text-white" : "bg-slate-50 text-slate-700"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
            <div className="border-t border-slate-100 p-4">
              {session ? (
                <button
                  onClick={handleLogout}
                  className="flex items-center justify-center gap-2 w-full rounded-2xl bg-red-50 text-red-600 hover:bg-red-100 py-3 text-sm font-semibold transition"
                >
                  <LogOut className="h-4 w-4" />
                  Log Out ({session.username})
                </button>
              ) : (
                <Link
                  href="/login"
                  className="flex items-center justify-center gap-2 w-full rounded-2xl bg-teal-700 hover:bg-teal-800 text-white py-3 text-sm font-semibold transition"
                >
                  <User className="h-4 w-4" />
                  Account Login
                </Link>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
