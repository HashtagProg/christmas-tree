"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  LogOut,
  Maximize2,
  Minimize2,
  Plus,
  RefreshCw,
  Search,
  Soup,
  Sparkles,
  X,
} from "lucide-react";
import { getBowlMetrics } from "@/lib/bowlGeometry";
import type { OrnamentView, StorageMode } from "@/types/ornament";
import { AdminLoginModal } from "./AdminLoginModal";
import { MessageModal } from "./MessageModal";
import { NewYearSunrise } from "./NewYearSunrise";
import { TteokgukBowl } from "./TteokgukBowl";
import { WriteModal } from "./WriteModal";

interface TreeAppProps {
  initialOrnaments: OrnamentView[];
  initialStorageMode: StorageMode;
  initialIsAdmin: boolean;
}

export function TreeApp({
  initialOrnaments,
  initialStorageMode,
  initialIsAdmin,
}: TreeAppProps) {
  const [ornaments, setOrnaments] = useState<OrnamentView[]>(initialOrnaments);
  const [storageMode, setStorageMode] =
    useState<StorageMode>(initialStorageMode);
  const [isAdmin, setIsAdmin] = useState<boolean>(initialIsAdmin);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [writeOpen, setWriteOpen] = useState(false);
  const [editingOrnament, setEditingOrnament] = useState<OrnamentView | null>(
    null
  );
  const [loginOpen, setLoginOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [zoomMode, setZoomMode] = useState<"normal" | "fit">("normal");
  const [refreshing, setRefreshing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [newlyAddedId, setNewlyAddedId] = useState<string | null>(null);
  const [recentGrowthLevel, setRecentGrowthLevel] = useState<number | null>(
    null
  );
  const [toast, setToast] = useState<string | null>(null);

  const prevRingCountRef = useRef<number>(
    getBowlMetrics(initialOrnaments).ringCount
  );
  const lastMoonTapRef = useRef<number>(0);

  const metrics = useMemo(() => getBowlMetrics(ornaments), [ornaments]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((curr) => (curr === message ? null : curr));
    }, 4200);
  }, []);

  const syncOrnaments = useCallback(async (silent = false) => {
    if (!silent) setRefreshing(true);
    try {
      const res = await fetch("/api/ornaments", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        ornaments?: OrnamentView[];
        storageMode?: StorageMode;
        isAdmin?: boolean;
      };
      if (Array.isArray(data.ornaments)) {
        setOrnaments(data.ornaments);
        const nextRings = getBowlMetrics(data.ornaments).ringCount;
        if (nextRings > prevRingCountRef.current) {
          setRecentGrowthLevel(nextRings);
          prevRingCountRef.current = nextRings;
          window.setTimeout(() => setRecentGrowthLevel(null), 1800);
        } else {
          prevRingCountRef.current = nextRings;
        }
      }
      if (data.storageMode) setStorageMode(data.storageMode);
      if (typeof data.isAdmin === "boolean") setIsAdmin(data.isAdmin);
    } catch {
      // Silent background refresh failure can be ignored
    } finally {
      if (!silent) setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      void syncOrnaments(true);
    }, 30_000);
    return () => window.clearInterval(id);
  }, [syncOrnaments]);

  const handleCreated = useCallback(
    (ornament: OrnamentView) => {
      setOrnaments((prev) => {
        const next = [...prev, ornament];
        const prevRings = prevRingCountRef.current;
        const nextMetrics = getBowlMetrics(next);
        if (nextMetrics.ringCount > prevRings) {
          prevRingCountRef.current = nextMetrics.ringCount;
          setRecentGrowthLevel(nextMetrics.ringCount);
          showToast(
            `떡국이 ${nextMetrics.growthLabel}으로 커졌어요! 더 많은 고명을 넣을 수 있어요.`
          );
          window.setTimeout(() => setRecentGrowthLevel(null), 2000);
        } else {
          showToast("떡국에 따뜻한 비밀 고명을 퐁당 넣었어요!");
        }
        return next;
      });
      setNewlyAddedId(ornament.id);
      window.setTimeout(() => {
        setNewlyAddedId((curr) => (curr === ornament.id ? null : curr));
      }, 2400);
    },
    [showToast]
  );

  const handleUpdated = useCallback(
    (updated: OrnamentView) => {
      setOrnaments((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      showToast("내 고명을 수정했어요!");
    },
    [showToast]
  );

  const handleMoonActivate = useCallback(() => {
    if (isAdmin) {
      showToast("이미 몽피아 계정으로 로그인되어 있어요.");
      return;
    }
    setLoginOpen(true);
  }, [isAdmin, showToast]);

  const handleMoonPointerUp = useCallback(
    (pointerType: string) => {
      if (pointerType !== "touch") return;
      const now = Date.now();
      if (now - lastMoonTapRef.current < 380) {
        lastMoonTapRef.current = 0;
        handleMoonActivate();
      } else {
        lastMoonTapRef.current = now;
      }
    },
    [handleMoonActivate]
  );

  const handleLoginSuccess = useCallback(() => {
    setIsAdmin(true);
    showToast("몽피아님, 환영해요! 이제 모든 고명 내용을 볼 수 있어요.");
    void syncOrnaments(false);
  }, [showToast, syncOrnaments]);

  const handleLogout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Ignore network errors and refresh state
    }
    setIsAdmin(false);
    setSelectedId(null);
    setEditingOrnament(null);
    setWriteOpen(false);
    showToast("로그아웃되었어요.");
    void syncOrnaments(false);
  }, [showToast, syncOrnaments]);

  const selectedIndex = useMemo(() => {
    if (!selectedId) return -1;
    return ornaments.findIndex((o) => o.id === selectedId);
  }, [ornaments, selectedId]);

  const selectedOrnament = selectedIndex >= 0 ? ornaments[selectedIndex] : null;

  const readableOrnaments = useMemo(
    () => ornaments.filter((o) => o.canRead),
    [ornaments]
  );

  const navIndex = useMemo(() => {
    if (!selectedOrnament || !selectedOrnament.canRead) return -1;
    return readableOrnaments.findIndex((o) => o.id === selectedOrnament.id);
  }, [readableOrnaments, selectedOrnament]);

  const handlePrev = useCallback(() => {
    if (readableOrnaments.length === 0) return;
    setSelectedId((curr) => {
      const idx = readableOrnaments.findIndex((o) => o.id === curr);
      if (idx < 0) return curr;
      const prevIdx =
        (idx - 1 + readableOrnaments.length) % readableOrnaments.length;
      return readableOrnaments[prevIdx].id;
    });
  }, [readableOrnaments]);

  const handleNext = useCallback(() => {
    if (readableOrnaments.length === 0) return;
    setSelectedId((curr) => {
      const idx = readableOrnaments.findIndex((o) => o.id === curr);
      if (idx < 0) return curr;
      const nextIdx = (idx + 1) % readableOrnaments.length;
      return readableOrnaments[nextIdx].id;
    });
  }, [readableOrnaments]);

  const handleOpenCreate = useCallback(() => {
    setEditingOrnament(null);
    setWriteOpen(true);
  }, []);

  const handleStartEdit = useCallback((ornament: OrnamentView) => {
    setSelectedId(null);
    setEditingOrnament(ornament);
    setWriteOpen(true);
  }, []);

  const handleCloseWrite = useCallback(() => {
    setWriteOpen(false);
    setEditingOrnament(null);
  }, []);

  const handleDeleteOrnament = useCallback(
    async (ornament: OrnamentView) => {
      setDeleting(true);
      try {
        const res = await fetch(
          `/api/ornaments?id=${encodeURIComponent(ornament.id)}`,
          { method: "DELETE" }
        );
        if (!res.ok) {
          const data = (await res.json().catch(() => ({}))) as {
            error?: string;
          };
          showToast(data.error || "고명을 삭제하지 못했어요.");
          return;
        }
        setOrnaments((prev) => prev.filter((item) => item.id !== ornament.id));
        setSelectedId(null);
        showToast("고명을 삭제했어요.");
        void syncOrnaments(true);
      } catch {
        showToast("네트워크 연결을 확인하고 다시 시도해 주세요.");
      } finally {
        setDeleting(false);
      }
    },
    [showToast, syncOrnaments]
  );

  return (
    <div className="relative min-h-screen w-full overflow-x-clip">
      <NewYearSunrise />

      {/* Right-sky Full Moon with Moon Rabbit pounding rice-cake mortar (double-click / double-tap opens login) */}
      <div
        role="presentation"
        onDoubleClick={handleMoonActivate}
        onPointerUp={(e) => handleMoonPointerUp(e.pointerType)}
        className="fixed right-[5%] top-[76px] z-20 h-24 w-24 cursor-default select-none rounded-full sm:right-[6.5%] sm:top-[84px] sm:h-32 sm:w-32"
        style={{
          filter:
            "drop-shadow(0 0 18px rgba(255, 244, 210, 0.5)) drop-shadow(0 0 42px rgba(255, 232, 175, 0.28))",
        }}
      >
        <svg viewBox="0 0 120 120" className="h-full w-full" aria-hidden="true">
          <defs>
            <radialGradient id="moonSurface" cx="42%" cy="36%" r="64%">
              <stop offset="0%" stopColor="#fffef8" />
              <stop offset="56%" stopColor="#f8edd2" />
              <stop offset="100%" stopColor="#e5cfa0" />
            </radialGradient>
            <clipPath id="moonClip">
              <circle cx="60" cy="60" r="54" />
            </clipPath>
          </defs>

          {/* Full Moon disc */}
          <circle cx="60" cy="60" r="54" fill="url(#moonSurface)" />

          {/* Traditional moon craters & shadow texture */}
          <g clipPath="url(#moonClip)" fill="#d8bf8c" opacity="0.28">
            <circle cx="28" cy="36" r="14" />
            <circle cx="90" cy="88" r="16" />
            <circle cx="48" cy="24" r="7" />
          </g>

          {/* Moon Rabbit pounding rice-cake mortar (달토끼 절구질) */}
          <g clipPath="url(#moonClip)" fill="#8c6d42" opacity="0.72">
            {/* Ground ridge arc */}
            <path d="M 8 92 Q 60 80, 112 94 L 116 116 L 4 116 Z" opacity="0.65" />

            {/* Soft pounded rice cake mound inside mortar */}
            <g className="tteok-squish">
              <ellipse cx="42" cy="67" rx="10.5" ry="5.5" fill="#fffaf0" opacity="0.92" />
            </g>

            {/* Hourglass-shaped Korean wooden mortar (절구통) */}
            <path
              d="M 28 66 L 56 66 C 54 74, 49 77, 49 80 C 49 83, 55 87, 56 94 L 28 94 C 29 87, 35 83, 35 80 C 35 77, 30 74, 28 66 Z"
              stroke="#6e532e"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <rect x="26.5" y="64" width="31" height="4.2" rx="2" fill="#7a5d36" />

            {/* Animated pestle + front paws */}
            <g className="rabbit-pound">
              {/* Wooden pestle (절구공이) held diagonally into the mortar */}
              <path
                d="M 41 66 L 69 40 L 74 44 L 46 70 C 43 72, 39 69, 41 66 Z"
                fill="#70532c"
              />
              {/* Rabbit front paws gripping the pestle */}
              <ellipse cx="64" cy="54" rx="5.5" ry="3.2" transform="rotate(-38 64 54)" />
              <ellipse cx="67" cy="58" rx="5.2" ry="3" transform="rotate(-24 67 58)" />
              {/* Rabbit forelimbs connecting torso to paws */}
              <path d="M 73 66 Q 68 62, 65 56" stroke="#8c6d42" strokeWidth="6" strokeLinecap="round" fill="none" />
            </g>

            {/* Seated plump Moon Rabbit body */}
            <ellipse cx="79" cy="76" rx="13" ry="15" transform="rotate(-10 79 76)" />
            {/* Haunch / hind leg */}
            <ellipse cx="74" cy="87" rx="10" ry="6.2" />
            {/* Fluffy round tail */}
            <circle cx="93" cy="82" r="5.2" />

            {/* Rabbit head */}
            <circle cx="75" cy="54" r="9.6" />
            {/* Subtle eye highlight */}
            <circle cx="70.5" cy="52.5" r="1.4" fill="#fff7e6" opacity="0.85" />

            {/* Long upright rabbit ears */}
            <g className="rabbit-ears">
              <ellipse
                cx="76"
                cy="34"
                rx="3.8"
                ry="13.5"
                transform="rotate(8 76 34)"
              />
              <ellipse
                cx="84"
                cy="36"
                rx="3.6"
                ry="12.5"
                transform="rotate(24 84 36)"
              />
              {/* Faint warm inner ear glint */}
              <ellipse
                cx="76"
                cy="34"
                rx="1.6"
                ry="8"
                transform="rotate(8 76 34)"
                fill="#f5e3be"
                opacity="0.4"
              />
            </g>
          </g>
        </svg>
      </div>

      {/* Floating top HUD */}
      <header className="fixed inset-x-0 top-0 z-30 border-b border-amber-200/20 bg-[#161a32]/72 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:px-5 sm:py-3">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-400/20 text-amber-200 ring-1 ring-amber-200/35">
              <Soup className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1
                  className="truncate text-base font-bold text-amber-100 sm:text-lg"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  몽피아와 함께 끓이는 새해 떡국
                </h1>
                <span className="hidden rounded-full border border-amber-300/30 bg-amber-300/15 px-2 py-0.5 text-[11px] font-semibold text-amber-200 sm:inline-flex">
                  {metrics.growthLabel}
                </span>
              </div>

              <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-300">
                <span>
                  고명 <strong className="text-amber-200">{ornaments.length}</strong>개
                </span>
                <span className="text-slate-500">·</span>
                <span>
                  그릇 커짐까지{" "}
                  <strong className="text-amber-300">
                    {metrics.remainingUntilGrowth}
                  </strong>
                  개
                </span>
                <div className="hidden h-1.5 w-20 overflow-hidden rounded-full bg-white/10 sm:block">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-200 to-amber-400 transition-all duration-500"
                    style={{ width: `${metrics.progressPercent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {isAdmin && (
              <div className="mr-1 inline-flex items-center gap-1.5 rounded-xl border border-amber-300/35 bg-amber-300/15 px-2.5 py-1.5 text-xs font-semibold text-amber-100">
                <span>몽피아</span>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  aria-label="로그아웃"
                  title="로그아웃"
                  className="rounded-md p-0.5 text-amber-200/80 transition hover:bg-amber-200/20 hover:text-amber-100"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setSearchOpen((prev) => !prev);
                if (searchOpen) setSearchQuery("");
              }}
              aria-label="고명 검색"
              className={`rounded-xl border p-2 text-xs transition ${
                searchOpen
                  ? "border-amber-300/50 bg-amber-300/20 text-amber-100"
                  : "border-white/10 bg-white/5 text-slate-200 hover:bg-white/15"
              }`}
            >
              <Search className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() =>
                setZoomMode((prev) => (prev === "normal" ? "fit" : "normal"))
              }
              aria-label={zoomMode === "normal" ? "전체 보기" : "기본 크기"}
              title={zoomMode === "normal" ? "전체 보기" : "기본 크기"}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-2.5 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/15"
            >
              {zoomMode === "normal" ? (
                <>
                  <Minimize2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">전체 보기</span>
                </>
              ) : (
                <>
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">기본 크기</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => void syncOrnaments(false)}
              disabled={refreshing}
              aria-label="새로고침"
              title="새로고침"
              className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-200 transition hover:bg-white/15 disabled:opacity-50"
            >
              <RefreshCw
                className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
              />
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="border-t border-amber-200/15 bg-[#161a32]/88 px-3 py-2 sm:px-5">
            <div className="mx-auto flex max-w-5xl items-center gap-2">
              <Search className="h-4 w-4 shrink-0 text-amber-200/80" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isAdmin
                    ? "닉네임, 글 내용, 고명 이름(떡, 파, 계란, 만두...)으로 찾기"
                    : "고명 이름(떡, 파, 계란, 만두...) 또는 내 고명 내용으로 찾기"
                }
                autoFocus
                className="w-full bg-transparent text-sm text-white placeholder-slate-400 outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="rounded-full p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                  aria-label="검색어 지우기"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {storageMode === "unconfigured" && (
        <div className="relative z-20 mx-auto max-w-xl px-4 pt-24">
          <div className="flex items-start gap-3 rounded-2xl border border-amber-300/40 bg-amber-500/15 px-4 py-3 text-xs leading-relaxed text-amber-100 backdrop-blur-sm">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <p>
              Vercel 환경에 저장소가 아직 연결되지 않았어요. Vercel 대시보드 →{" "}
              <strong>Storage</strong> 탭에서{" "}
              <strong>Vercel Blob (또는 Upstash Redis)</strong>을 연결하고
              재배포하면 모두가 함께 떡국을 끓일 수 있습니다.
            </p>
          </div>
        </div>
      )}

      {toast && (
        <div
          role="status"
          className="toast-enter fixed left-1/2 top-20 z-40 flex max-w-[92vw] items-center gap-2 rounded-full border border-amber-200/40 bg-[#14203b]/95 px-4 py-2.5 text-sm font-medium text-amber-100 shadow-xl shadow-black/40 backdrop-blur-md"
        >
          <Sparkles className="h-4 w-4 shrink-0 text-amber-300" />
          <span className="truncate">{toast}</span>
        </div>
      )}

      <main>
        <TteokgukBowl
          ornaments={ornaments}
          zoomMode={zoomMode}
          searchQuery={searchQuery}
          newlyAddedId={newlyAddedId}
          recentGrowthLevel={recentGrowthLevel}
          onSelectOrnament={(item) => setSelectedId(item.id)}
          onClickEmptySlot={handleOpenCreate}
        />

        {ornaments.length === 0 && (
          <div className="pointer-events-none fixed inset-x-0 bottom-24 z-20 flex justify-center px-4">
            <p className="rounded-full border border-amber-200/25 bg-[#161d36]/82 px-4 py-2 text-center text-xs text-amber-50 backdrop-blur-md sm:text-sm">
              아직 국물만 보글보글 끓고 있어요! 빈 자리나 아래 버튼을 눌러 첫 고명을 넣어주세요.
            </p>
          </div>
        )}
      </main>

      {storageMode === "local" && (
        <div className="pointer-events-none fixed bottom-6 left-4 z-20 hidden rounded-full border border-white/10 bg-slate-950/55 px-3 py-1 text-[11px] text-slate-300 backdrop-blur-sm sm:block">
          로컬 개발 저장소 (.data/ornaments.json)
        </div>
      )}

      <button
        type="button"
        onClick={handleOpenCreate}
        className="fixed bottom-6 right-5 z-30 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-300 px-5 py-3.5 text-sm font-bold text-slate-950 shadow-[0_8px_30px_rgba(245,197,66,0.42)] transition hover:scale-[1.03] hover:brightness-105 active:scale-[0.98] sm:bottom-7 sm:right-7 sm:px-6 sm:text-base"
      >
        <Plus className="h-5 w-5 stroke-[2.5]" />
        고명 넣기
      </button>

      <WriteModal
        key={
          editingOrnament
            ? `edit-${editingOrnament.id}`
            : writeOpen
              ? "create-open"
              : "create-closed"
        }
        open={writeOpen}
        editingOrnament={editingOrnament}
        onClose={handleCloseWrite}
        onCreated={handleCreated}
        onUpdated={handleUpdated}
      />

      <MessageModal
        key={selectedOrnament?.id ?? "none"}
        ornament={selectedOrnament}
        displayNumber={selectedIndex + 1}
        navIndex={navIndex}
        navTotal={navIndex >= 0 ? readableOrnaments.length : 0}
        canDelete={isAdmin}
        deleting={deleting}
        onClose={() => setSelectedId(null)}
        onPrev={handlePrev}
        onNext={handleNext}
        onEdit={handleStartEdit}
        onDelete={handleDeleteOrnament}
      />

      <AdminLoginModal
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />
    </div>
  );
}
