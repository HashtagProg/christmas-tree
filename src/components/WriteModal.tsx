"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Loader2, Save, Shuffle, Sparkles, X } from "lucide-react";
import {
  COLOR_PALETTE,
  ORNAMENT_COLORS,
  ORNAMENT_META,
  ORNAMENT_TYPES,
  type OrnamentColor,
  type OrnamentType,
  type OrnamentView,
} from "@/types/ornament";
import { OrnamentIcon } from "./OrnamentSvg";

interface WriteModalProps {
  open: boolean;
  editingOrnament?: OrnamentView | null;
  onClose: () => void;
  onCreated: (ornament: OrnamentView) => void;
  onUpdated: (ornament: OrnamentView) => void;
}

const MAX_AUTHOR = 16;
const MAX_MESSAGE = 200;

function pickRandom<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function WriteModal({
  open,
  editingOrnament = null,
  onClose,
  onCreated,
  onUpdated,
}: WriteModalProps) {
  const isEditing = Boolean(editingOrnament);

  const [type, setType] = useState<OrnamentType>(
    editingOrnament?.type ?? "tteok"
  );
  const [color, setColor] = useState<OrnamentColor>(
    editingOrnament?.color ?? "ivory"
  );
  const [author, setAuthor] = useState(editingOrnament?.author ?? "");
  const [message, setMessage] = useState(editingOrnament?.message ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, submitting, onClose]);

  if (!open) return null;

  const handleRandomize = () => {
    setType(pickRandom(ORNAMENT_TYPES));
    setColor(pickRandom(ORNAMENT_COLORS));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const trimmedAuthor = author.trim();
    const trimmedMessage = message.trim();

    if (!trimmedAuthor) {
      setError("닉네임을 입력해 주세요.");
      return;
    }
    if (!trimmedMessage) {
      setError("떡국에 담을 새해 메시지를 입력해 주세요.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/ornaments", {
        method: isEditing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          isEditing
            ? {
                id: editingOrnament!.id,
                author: trimmedAuthor,
                message: trimmedMessage,
                type,
                color,
              }
            : {
                author: trimmedAuthor,
                message: trimmedMessage,
                type,
                color,
              }
        ),
      });
      const data = (await res.json()) as {
        ornament?: OrnamentView;
        error?: string;
      };

      if (!res.ok || !data.ornament) {
        setError(
          data.error ||
            (isEditing
              ? "고명을 수정하지 못했어요. 다시 시도해 주세요."
              : "고명을 넣지 못했어요. 다시 시도해 주세요.")
        );
        return;
      }

      if (isEditing) {
        onUpdated(data.ornament);
      } else {
        setAuthor("");
        setMessage("");
        onCreated(data.ornament);
      }
      onClose();
    } catch {
      setError("네트워크 연결을 확인하고 다시 시도해 주세요.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="write-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-amber-200/25 bg-[#121c33]/95 p-5 shadow-2xl shadow-black/60 sm:p-6">
        <button
          type="button"
          onClick={onClose}
          disabled={submitting}
          aria-label="닫기"
          className="absolute right-4 top-4 rounded-full p-2 text-slate-300 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-5 pr-8">
          <h2
            id="write-modal-title"
            className="text-xl font-bold text-amber-100"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {isEditing ? "내 고명 수정하기" : "떡국에 고명 넣기"}
          </h2>
          <p className="mt-1 text-sm text-slate-300">
            {isEditing
              ? "원하는 고명 모양, 빛깔, 새해 인사를 수정할 수 있어요."
              : "넣은 고명 속 메시지는 비밀로 보관되며 본인과 몽피아님만 볼 수 있어요."}
          </p>
        </div>

        {/* Live preview floating in warm broth */}
        <div className="mb-5 flex items-center gap-4 rounded-2xl border border-amber-200/15 bg-slate-950/40 px-4 py-3">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#f5e3b8] to-[#d6b77c] shadow-inner ring-2 ring-[#ebe2d1]/60">
            <OrnamentIcon type={type} color={color} size={56} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-amber-200">
              {ORNAMENT_META[type].label} · {COLOR_PALETTE[color].label}
            </p>
            <p className="mt-0.5 text-xs text-slate-300">
              {ORNAMENT_META[type].description}
            </p>
          </div>
          <button
            type="button"
            onClick={handleRandomize}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-amber-200/25 bg-amber-300/10 px-3 py-2 text-xs font-medium text-amber-100 transition hover:bg-amber-300/20"
          >
            <Shuffle className="h-3.5 w-3.5" />
            랜덤
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <span className="mb-2 block text-xs font-semibold text-slate-300">
              고명 선택
            </span>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
              {ORNAMENT_TYPES.map((item) => {
                const active = type === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setType(item)}
                    className={`flex flex-col items-center gap-1 rounded-xl border p-2 text-[11px] transition ${
                      active
                        ? "border-amber-300 bg-amber-300/15 text-amber-100 shadow-[0_0_12px_rgba(252,211,77,0.25)]"
                        : "border-white/10 bg-white/5 text-slate-300 hover:border-white/25 hover:bg-white/10"
                    }`}
                  >
                    <OrnamentIcon type={item} color={color} size={30} />
                    <span className="truncate whitespace-nowrap">
                      {ORNAMENT_META[item].label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="mb-2 block text-xs font-semibold text-slate-300">
              빛깔
            </span>
            <div className="flex flex-wrap gap-2.5">
              {ORNAMENT_COLORS.map((c) => {
                const palette = COLOR_PALETTE[c];
                const active = color === c;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    title={palette.label}
                    aria-label={`${palette.label} 선택`}
                    aria-pressed={active}
                    className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition ${
                      active
                        ? "scale-110 border-amber-200 ring-2 ring-amber-300/40"
                        : "border-white/20 hover:scale-105"
                    }`}
                    style={{ backgroundColor: palette.primary }}
                  >
                    {active && (
                      <span
                        className="h-2.5 w-2.5 rounded-full shadow"
                        style={{
                          backgroundColor: c === "ivory" ? "#a67517" : "#ffffff",
                        }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="ornament-author"
                className="text-xs font-semibold text-slate-300"
              >
                닉네임
              </label>
              <span className="text-[11px] text-slate-400">
                {author.length}/{MAX_AUTHOR}
              </span>
            </div>
            <input
              id="ornament-author"
              type="text"
              maxLength={MAX_AUTHOR}
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="예: 복을 나누는 친구"
              className="w-full rounded-xl border border-white/15 bg-slate-950/55 px-3.5 py-2.5 text-sm text-white placeholder-slate-400/70 outline-none transition focus:border-amber-300/70 focus:ring-2 focus:ring-amber-300/20"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="ornament-message"
                className="text-xs font-semibold text-slate-300"
              >
                담을 새해 인사
              </label>
              <span className="text-[11px] text-slate-400">
                {message.length}/{MAX_MESSAGE}
              </span>
            </div>
            <textarea
              id="ornament-message"
              rows={4}
              maxLength={MAX_MESSAGE}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="몽피아에게 전하고 싶은 따뜻한 새해 덕담을 적어주세요."
              className="w-full resize-none rounded-xl border border-white/15 bg-slate-950/55 px-3.5 py-2.5 text-sm leading-relaxed text-white placeholder-slate-400/70 outline-none transition focus:border-amber-300/70 focus:ring-2 focus:ring-amber-300/20"
            />
          </div>

          {error && (
            <p className="rounded-xl border border-rose-400/30 bg-rose-500/15 px-3.5 py-2.5 text-xs text-rose-200">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-300 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/25 transition hover:brightness-105 active:scale-[0.98] disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {isEditing ? "저장 중..." : "넣는 중..."}
                </>
              ) : isEditing ? (
                <>
                  <Save className="h-4 w-4" />
                  수정 저장
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  떡국에 넣기
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
