"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Loader2, MoonStar, X } from "lucide-react";

interface AdminLoginModalProps {
  open: boolean;
  onClose: () => void;
  onLoginSuccess: () => void;
}

export function AdminLoginModal({
  open,
  onClose,
  onLoginSuccess,
}: AdminLoginModalProps) {
  const [id, setId] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, submitting, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!id.trim() || !password) {
      setError("아이디와 비밀번호를 모두 입력해 주세요.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: id.trim(), password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };

      if (!res.ok || !data.ok) {
        setError(data.error || "아이디 또는 비밀번호가 일치하지 않아요.");
        return;
      }

      setId("");
      setPassword("");
      onLoginSuccess();
      onClose();
    } catch {
      setError("네트워크 연결을 확인하고 다시 시도해 주세요.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-login-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div className="relative w-full max-w-sm rounded-3xl border border-amber-200/25 bg-[#0a1830]/95 p-6 shadow-2xl shadow-black/60">
        <button
          type="button"
          onClick={onClose}
          disabled={submitting}
          aria-label="닫기"
          className="absolute right-4 top-4 rounded-full p-2 text-slate-300 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-5 flex items-center gap-3 pr-8">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-amber-300/15 text-amber-200 ring-1 ring-amber-200/30">
            <MoonStar className="h-5 w-5" />
          </div>
          <div>
            <h2
              id="admin-login-title"
              className="text-lg font-bold text-amber-100"
              style={{ fontFamily: "var(--font-display)" }}
            >
              로그인
            </h2>
            <p className="text-xs text-slate-300">
              모든 고명 내용을 확인하려면 로그인해 주세요.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-login-id"
              className="mb-1.5 block text-xs font-semibold text-slate-300"
            >
              아이디
            </label>
            <input
              id="admin-login-id"
              type="text"
              autoComplete="username"
              value={id}
              onChange={(e) => setId(e.target.value)}
              placeholder="아이디 입력"
              autoFocus
              className="w-full rounded-xl border border-white/15 bg-slate-950/55 px-3.5 py-2.5 text-sm text-white placeholder-slate-400/70 outline-none transition focus:border-amber-300/70 focus:ring-2 focus:ring-amber-300/20"
            />
          </div>

          <div>
            <label
              htmlFor="admin-login-pw"
              className="mb-1.5 block text-xs font-semibold text-slate-300"
            >
              비밀번호
            </label>
            <input
              id="admin-login-pw"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="비밀번호 입력"
              className="w-full rounded-xl border border-white/15 bg-slate-950/55 px-3.5 py-2.5 text-sm text-white placeholder-slate-400/70 outline-none transition focus:border-amber-300/70 focus:ring-2 focus:ring-amber-300/20"
            />
          </div>

          {error && (
            <p className="rounded-xl border border-rose-400/30 bg-rose-500/15 px-3.5 py-2 text-xs text-rose-200">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-300 px-5 py-2 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/25 transition hover:brightness-105 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  확인 중...
                </>
              ) : (
                "로그인"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
