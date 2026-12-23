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
  Sparkles,
  Trees,
  X,
} from "lucide-react";
import { getTreeMetrics } from "@/lib/treeGeometry";
import type { OrnamentView, StorageMode } from "@/types/ornament";
import { AdminLoginModal } from "./AdminLoginModal";
import { ChristmasTree } from "./ChristmasTree";
import { MessageModal } from "./MessageModal";
import { Snowfall } from "./Snowfall";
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
  const [newlyAddedId, setNewlyAddedId] = useState<string | null>(null);
  const [recentGrowthTierIndex, setRecentGrowthTierIndex] = useState<
    number | null
  >(null);
  const [toast, setToast] = useState<string | null>(null);

  const prevTierCountRef = useRef<number>(
    getTreeMetrics(initialOrnaments).tierCount
  );
  const lastMoonTapRef = useRef<number>(0);

  const metrics = useMemo(() => getTreeMetrics(ornaments), [ornaments]);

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
        const nextTiers = getTreeMetrics(data.ornaments).tierCount;
        if (nextTiers > prevTierCountRef.current) {
          setRecentGrowthTierIndex(nextTiers - 1);
          prevTierCountRef.current = nextTiers;
          window.setTimeout(() => setRecentGrowthTierIndex(null), 1800);
        } else {
          prevTierCountRef.current = nextTiers;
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
        const prevTiers = prevTierCountRef.current;
        const nextMetrics = getTreeMetrics(next);
        if (nextMetrics.tierCount > prevTiers) {
          prevTierCountRef.current = nextMetrics.tierCount;
          setRecentGrowthTierIndex(nextMetrics.tierCount - 1);
          showToast(
            `트리가 ${nextMetrics.growthLabel}로 자랐어요! 새 가지가 펼쳐졌습니다.`
          );
          window.setTimeout(() => setRecentGrowthTierIndex(null), 2000);
        } else {
          showToast("트리에 소중한 비밀 장식이 달렸어요!");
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
      showToast("내 장식을 수정했어요!");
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
    showToast("몽피아님, 환영해요! 이제 모든 장식 내용을 볼 수 있어요.");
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

  // Cycle only through readable ornaments (all when admin, owned ones for visitors)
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

  return (
    <div className="relative min-h-screen w-full overflow-x-clip">
      <Snowfall />

      {/* Right-sky Moon (no visible hint — double-click / double-tap opens login) */}
      <div
        role="presentation"
        onDoubleClick={handleMoonActivate}
        onPointerUp={(e) => handleMoonPointerUp(e.pointerType)}
        className="fixed right-[5%] top-[74px] z-20 h-20 w-20 cursor-default select-none rounded-full sm:right-[7%] sm:top-[84px] sm:h-28 sm:w-28"
        style={{
          background:
            "radial-gradient(circle at 38% 36%, #fffbe8 0%, #f5e2a8 48%, rgba(245, 226, 168, 0.14) 72%, transparent 100%)",
          boxShadow: "0 0 64px 20px rgba(255, 236, 173, 0.18)",
        }}
      />

      {/* Floating top HUD */}
      <header className="fixed inset-x-0 top-0 z-30 border-b border-white/10 bg-[#071327]/72 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:px-5 sm:py-3">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-300/30">
              <Trees className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1
                  className="truncate text-base font-bold text-amber-100 sm:text-lg"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  몽피아와 함께 키우는 크리스마스 트리
                </h1>
                <span className="hidden rounded-full border border-amber-300/30 bg-amber-300/15 px-2 py-0.5 text-[11px] font-semibold text-amber-200 sm:inline-flex">
                  {metrics.growthLabel}
                </span>
              </div>

              <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-300">
                <span>
                  장식 <strong className="text-amber-200">{ornaments.length}</strong>개
                </span>
                <span className="text-slate-500">·</span>
                <span>
                  다음 성장까지{" "}
                  <strong className="text-emerald-300">
                    {metrics.remainingUntilGrowth}
                  </strong>
                  개
                </span>
                <div className="hidden h-1.5 w-20 overflow-hidden rounded-full bg-white/10 sm:block">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-amber-300 transition-all duration-500"
                    style={{ width: `${metrics.progressPercent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Shown strictly after logging in */}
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
              aria-label="장식 검색"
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
          <div className="border-t border-white/10 bg-[#071327]/90 px-3 py-2 sm:px-5">
            <div className="mx-auto flex max-w-5xl items-center gap-2">
              <Search className="h-4 w-4 shrink-0 text-amber-200/80" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isAdmin
                    ? "닉네임, 글 내용, 장식 이름(양말, 별...)으로 찾기"
                    : "장식 이름(양말, 별...) 또는 내 장식 내용으로 찾기"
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

      {/* Unconfigured Vercel storage notice */}
      {storageMode === "unconfigured" && (
        <div className="relative z-20 mx-auto max-w-xl px-4 pt-24">
          <div className="flex items-start gap-3 rounded-2xl border border-amber-300/40 bg-amber-500/15 px-4 py-3 text-xs leading-relaxed text-amber-100 backdrop-blur-sm">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <p>
              Vercel 환경에 저장소가 아직 연결되지 않았어요. Vercel 대시보드 →{" "}
              <strong>Storage</strong> 탭에서{" "}
              <strong>Vercel Blob (또는 Upstash Redis)</strong>을 연결하고
              재배포하면 모든 방문자가 함께 트리를 꾸밀 수 있습니다.
            </p>
          </div>
        </div>
      )}

      {/* Celebration / feedback toast */}
      {toast && (
        <div
          role="status"
          className="toast-enter fixed left-1/2 top-20 z-40 flex max-w-[92vw] items-center gap-2 rounded-full border border-amber-200/40 bg-[#0d2240]/95 px-4 py-2.5 text-sm font-medium text-amber-100 shadow-xl shadow-black/40 backdrop-blur-md"
        >
          <Sparkles className="h-4 w-4 shrink-0 text-amber-300" />
          <span className="truncate">{toast}</span>
        </div>
      )}

      {/* Main interactive tree */}
      <main>
        <ChristmasTree
          ornaments={ornaments}
          zoomMode={zoomMode}
          searchQuery={searchQuery}
          newlyAddedId={newlyAddedId}
          recentGrowthTierIndex={recentGrowthTierIndex}
          onSelectOrnament={(item) => setSelectedId(item.id)}
          onClickEmptySlot={handleOpenCreate}
        />

        {ornaments.length === 0 && (
          <div className="pointer-events-none fixed inset-x-0 bottom-24 z-20 flex justify-center px-4">
            <p className="rounded-full border border-white/15 bg-[#091830]/80 px-4 py-2 text-center text-xs text-slate-200 backdrop-blur-md sm:text-sm">
              아직 비어 있는 아기 트리예요! 반짝이는 빈 자리나 아래 버튼을 눌러 첫 비밀 장식을 달아주세요.
            </p>
          </div>
        )}
      </main>

      {storageMode === "local" && (
        <div className="pointer-events-none fixed bottom-6 left-4 z-20 hidden rounded-full border border-white/10 bg-slate-950/55 px-3 py-1 text-[11px] text-slate-300 backdrop-blur-sm sm:block">
          로컬 개발 저장소 (.data/ornaments.json)
        </div>
      )}

      {/* Floating primary CTA */}
      <button
        type="button"
        onClick={handleOpenCreate}
        className="fixed bottom-6 right-5 z-30 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-300 px-5 py-3.5 text-sm font-bold text-slate-950 shadow-[0_8px_30px_rgba(245,197,66,0.42)] transition hover:scale-[1.03] hover:brightness-105 active:scale-[0.98] sm:bottom-7 sm:right-7 sm:px-6 sm:text-base"
      >
        <Plus className="h-5 w-5 stroke-[2.5]" />
        장식 달기
      </button>

      {/* Modals */}
      <WriteModal
        key={editingOrnament ? `edit-${editingOrnament.id}` : writeOpen ? "create-open" : "create-closed"}
        open={writeOpen}
        editingOrnament={editingOrnament}
        onClose={handleCloseWrite}
        onCreated={handleCreated}
        onUpdated={handleUpdated}
      />

      <MessageModal
        ornament={selectedOrnament}
        displayNumber={selectedIndex + 1}
        navIndex={navIndex}
        navTotal={navIndex >= 0 ? readableOrnaments.length : 0}
        onClose={() => setSelectedId(null)}
        onPrev={handlePrev}
        onNext={handleNext}
        onEdit={handleStartEdit}
      />

      <AdminLoginModal
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />
    </div>
  );
}
