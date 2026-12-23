"use client";

import { useEffect } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  COLOR_PALETTE,
  ORNAMENT_META,
  type OrnamentMessage,
} from "@/types/ornament";
import { OrnamentIcon } from "./OrnamentSvg";

interface MessageModalProps {
  ornament: OrnamentMessage | null;
  currentIndex: number;
  total: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

function formatKoreanDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("ko-KR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function MessageModal({
  ornament,
  currentIndex,
  total,
  onClose,
  onPrev,
  onNext,
}: MessageModalProps) {
  useEffect(() => {
    if (!ornament) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && total > 1) onPrev();
      if (e.key === "ArrowRight" && total > 1) onNext();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [ornament, total, onClose, onPrev, onNext]);

  if (!ornament) return null;

  const meta = ORNAMENT_META[ornament.type];
  const palette = COLOR_PALETTE[ornament.color];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="message-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-md rounded-3xl border border-amber-200/30 bg-[#fbf6ec] p-6 text-slate-800 shadow-2xl shadow-black/60 sm:p-7">
        {/* Decorative top accent line */}
        <div
          className="absolute inset-x-8 top-0 h-1.5 rounded-b-full"
          style={{ backgroundColor: palette.primary }}
        />

        <button
          type="button"
          onClick={onClose}
          aria-label="닫기"
          className="absolute right-4 top-4 rounded-full p-2 text-slate-500 transition hover:bg-slate-200/70 hover:text-slate-800"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Ornament illustration header */}
        <div className="mb-4 flex flex-col items-center text-center">
          <div
            className="mb-3 flex h-24 w-24 items-center justify-center rounded-full shadow-inner ring-1 ring-black/5"
            style={{ backgroundColor: `${palette.primary}1a` }}
          >
            <OrnamentIcon type={ornament.type} color={ornament.color} size={66} />
          </div>

          <span
            className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold"
            style={{
              backgroundColor: `${palette.primary}1f`,
              color: palette.dark,
            }}
          >
            #{currentIndex + 1}번째 장식 · {meta.label}
          </span>
        </div>

        {/* Postcard message content */}
        <div className="rounded-2xl border border-amber-900/10 bg-white/80 px-5 py-5 shadow-sm">
          <p className="min-h-[84px] whitespace-pre-wrap break-words text-[15px] leading-relaxed text-slate-800">
            {ornament.message}
          </p>
        </div>

        <div className="mt-4 flex items-end justify-between gap-3">
          <div>
            <p
              id="message-modal-title"
              className="text-base font-bold text-slate-900"
              style={{ fontFamily: "var(--font-display)" }}
            >
              From. {ornament.author}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              {formatKoreanDate(ornament.createdAt)}
            </p>
          </div>

          {total > 1 && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onPrev}
                aria-label="이전 장식 보기"
                className="rounded-full border border-slate-300 bg-white p-2 text-slate-700 transition hover:bg-amber-50 hover:text-slate-950"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="min-w-[44px] text-center text-xs font-medium text-slate-500">
                {currentIndex + 1} / {total}
              </span>
              <button
                type="button"
                onClick={onNext}
                aria-label="다음 장식 보기"
                className="rounded-full border border-slate-300 bg-white p-2 text-slate-700 transition hover:bg-amber-50 hover:text-slate-950"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
