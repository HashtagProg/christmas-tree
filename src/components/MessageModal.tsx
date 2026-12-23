"use client";

import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Lock,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import {
  COLOR_PALETTE,
  ORNAMENT_META,
  type OrnamentView,
} from "@/types/ornament";
import { OrnamentIcon } from "./OrnamentSvg";

interface MessageModalProps {
  ornament: OrnamentView | null;
  displayNumber: number;
  navIndex: number;
  navTotal: number;
  canDelete?: boolean;
  deleting?: boolean;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onEdit?: (ornament: OrnamentView) => void;
  onDelete?: (ornament: OrnamentView) => void;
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
  displayNumber,
  navIndex,
  navTotal,
  canDelete = false,
  deleting = false,
  onClose,
  onPrev,
  onNext,
  onEdit,
  onDelete,
}: MessageModalProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  useEffect(() => {
    if (!ornament) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !deleting) onClose();
      if (e.key === "ArrowLeft" && navTotal > 1 && !deleting) onPrev();
      if (e.key === "ArrowRight" && navTotal > 1 && !deleting) onNext();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [ornament, navTotal, deleting, onClose, onPrev, onNext]);

  if (!ornament) return null;

  const meta = ORNAMENT_META[ornament.type];
  const palette = COLOR_PALETTE[ornament.color];
  const isLocked = !ornament.canRead;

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
        <div
          className="absolute inset-x-8 top-0 h-1.5 rounded-b-full"
          style={{
            backgroundColor:
              ornament.color === "ivory" ? "#d4a442" : palette.primary,
          }}
        />

        <button
          type="button"
          onClick={onClose}
          aria-label="닫기"
          className="absolute right-4 top-4 rounded-full p-2 text-slate-500 transition hover:bg-slate-200/70 hover:text-slate-800"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Garnish illustration header */}
        <div className="mb-4 flex flex-col items-center text-center">
          <div className="mb-3 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-b from-[#f7e7bf] to-[#dec189] shadow-inner ring-2 ring-[#e5dac6]">
            <OrnamentIcon
              type={ornament.type}
              color={ornament.color}
              size={66}
            />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <span
              className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold"
              style={{
                backgroundColor:
                  ornament.color === "ivory"
                    ? "rgba(212, 164, 66, 0.18)"
                    : `${palette.primary}1f`,
                color: ornament.color === "ivory" ? "#7a5812" : palette.dark,
              }}
            >
              #{displayNumber}번째 {isLocked ? "비밀 " : ""}고명 · {meta.label}
            </span>
            {ornament.isOwner && (
              <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-300/70">
                내 고명
              </span>
            )}
          </div>
        </div>

        {isLocked ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-amber-900/10 bg-white/80 px-5 py-7 text-center shadow-sm">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
              <Lock className="h-5 w-5" />
            </div>
            <p
              id="message-modal-title"
              className="text-base font-bold text-slate-800"
              style={{ fontFamily: "var(--font-display)" }}
            >
              비밀 고명이에요
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
              고명을 넣은 본인이나 로그인한 몽피아님만 내용을 볼 수 있어요.
            </p>
          </div>
        ) : (
          <div className="rounded-2xl border border-amber-900/10 bg-white/80 px-5 py-5 shadow-sm">
            <p className="min-h-[84px] whitespace-pre-wrap break-words text-[15px] leading-relaxed text-slate-800">
              {ornament.message}
            </p>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            {!isLocked && (
              <p
                id="message-modal-title"
                className="text-base font-bold text-slate-900"
                style={{ fontFamily: "var(--font-display)" }}
              >
                From. {ornament.author}
              </p>
            )}
            <p className="mt-0.5 text-xs text-slate-500">
              {formatKoreanDate(ornament.createdAt)}
              {!isLocked && ornament.updatedAt ? " · 수정됨" : ""}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2">
            {canDelete && onDelete && !confirmingDelete && (
              <button
                type="button"
                onClick={() => setConfirmingDelete(true)}
                disabled={deleting}
                className="inline-flex items-center gap-1.5 rounded-full border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                삭제
              </button>
            )}

            {canDelete && onDelete && confirmingDelete && (
              <div className="inline-flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onDelete(ornament)}
                  disabled={deleting}
                  className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
                >
                  {deleting ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" />
                  )}
                  정말 삭제
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(false)}
                  disabled={deleting}
                  className="rounded-full border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
                >
                  취소
                </button>
              </div>
            )}

            {ornament.canEdit && onEdit && !confirmingDelete && (
              <button
                type="button"
                onClick={() => onEdit(ornament)}
                disabled={deleting}
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/70 bg-amber-100 px-3.5 py-1.5 text-xs font-semibold text-amber-900 transition hover:bg-amber-200 disabled:opacity-50"
              >
                <Pencil className="h-3.5 w-3.5" />
                수정하기
              </button>
            )}

            {navTotal > 1 && navIndex >= 0 && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onPrev}
                  aria-label="이전 고명 보기"
                  className="rounded-full border border-slate-300 bg-white p-2 text-slate-700 transition hover:bg-amber-50 hover:text-slate-950"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="min-w-[44px] text-center text-xs font-medium text-slate-500">
                  {navIndex + 1} / {navTotal}
                </span>
                <button
                  type="button"
                  onClick={onNext}
                  aria-label="다음 고명 보기"
                  className="rounded-full border border-slate-300 bg-white p-2 text-slate-700 transition hover:bg-amber-50 hover:text-slate-950"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
