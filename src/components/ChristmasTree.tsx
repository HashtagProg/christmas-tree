"use client";

import { useEffect, useMemo, useRef } from "react";
import {
  CENTER_X,
  getAllEmptySlots,
  getSlotLocation,
  getTreeMetrics,
  type TierBounds,
} from "@/lib/treeGeometry";
import { ORNAMENT_META, type OrnamentView } from "@/types/ornament";
import { OrnamentGlyph } from "./OrnamentSvg";

interface ChristmasTreeProps {
  ornaments: OrnamentView[];
  zoomMode: "normal" | "fit";
  searchQuery: string;
  newlyAddedId: string | null;
  recentGrowthTierIndex: number | null;
  onSelectOrnament: (ornament: OrnamentView) => void;
  onClickEmptySlot: () => void;
}

function buildTierPath(tier: TierBounds): string {
  const { leftX, rightX, topY, bottomY, centerX, width } = tier;
  const topWidth = tier.tierIndex === 0 ? 0 : width * 0.24;
  const topLeftX = centerX - topWidth / 2;
  const topRightX = centerX + topWidth / 2;
  const midY = topY + (bottomY - topY) * 0.56;

  const w = width / 4;
  const dip = 16;

  if (tier.tierIndex === 0) {
    return [
      `M ${centerX} ${topY}`,
      `Q ${centerX + width * 0.28} ${midY}, ${rightX} ${bottomY - 6}`,
      `Q ${rightX - w * 0.5} ${bottomY + dip}, ${rightX - w} ${bottomY - 2}`,
      `Q ${rightX - w * 1.5} ${bottomY + dip + 2}, ${centerX} ${bottomY - 2}`,
      `Q ${leftX + w * 1.5} ${bottomY + dip + 2}, ${leftX + w} ${bottomY - 2}`,
      `Q ${leftX + w * 0.5} ${bottomY + dip}, ${leftX} ${bottomY - 6}`,
      `Q ${centerX - width * 0.28} ${midY}, ${centerX} ${topY}`,
      "Z",
    ].join(" ");
  }

  return [
    `M ${topLeftX} ${topY}`,
    `L ${topRightX} ${topY}`,
    `Q ${centerX + width * 0.34} ${midY}, ${rightX} ${bottomY - 6}`,
    `Q ${rightX - w * 0.5} ${bottomY + dip}, ${rightX - w} ${bottomY - 2}`,
    `Q ${rightX - w * 1.5} ${bottomY + dip + 3}, ${centerX} ${bottomY - 1}`,
    `Q ${leftX + w * 1.5} ${bottomY + dip + 3}, ${leftX + w} ${bottomY - 2}`,
    `Q ${leftX + w * 0.5} ${bottomY + dip}, ${leftX} ${bottomY - 6}`,
    `Q ${centerX - width * 0.34} ${midY}, ${topLeftX} ${topY}`,
    "Z",
  ].join(" ");
}

function buildGarlandPoints(
  tier: TierBounds
): Array<{ x: number; y: number; color: string; delay: string }> {
  const yStart = tier.topY + (tier.tierIndex === 0 ? 52 : 56);
  const yEnd = tier.bottomY - 20;
  const xStart = tier.leftX + tier.width * 0.16;
  const xEnd = tier.rightX - tier.width * 0.16;
  const count = Math.max(4, Math.min(9, Math.floor(tier.width / 68)));
  const colors = ["#ffe680", "#ff7b89", "#7ce8ff", "#ffd166", "#98f5c1"];

  const pts: Array<{ x: number; y: number; color: string; delay: string }> = [];
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const x = xStart + (xEnd - xStart) * t;
    const sag = Math.sin(t * Math.PI) * 18;
    const y = yStart + (yEnd - yStart) * (0.28 + t * 0.36) + sag * 0.5;
    pts.push({
      x,
      y,
      color: colors[(tier.tierIndex * 3 + i) % colors.length],
      delay: `${((tier.tierIndex * 0.37 + i * 0.45) % 2.4).toFixed(2)}s`,
    });
  }
  return pts;
}

export function ChristmasTree({
  ornaments,
  zoomMode,
  searchQuery,
  newlyAddedId,
  recentGrowthTierIndex,
  onSelectOrnament,
  onClickEmptySlot,
}: ChristmasTreeProps) {
  const nodeRefs = useRef<Record<string, SVGGElement | null>>({});

  const metrics = useMemo(() => getTreeMetrics(ornaments), [ornaments]);

  const occupiedSlots = useMemo(() => {
    const set = new Set<number>();
    for (const o of ornaments) set.add(o.slotIndex);
    return set;
  }, [ornaments]);

  const emptySlots = useMemo(
    () => getAllEmptySlots(metrics.tierCount, occupiedSlots),
    [metrics.tierCount, occupiedSlots]
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchingIds = useMemo(() => {
    if (!normalizedQuery) return null;
    const set = new Set<string>();
    for (const o of ornaments) {
      const authorMatch =
        o.canRead && o.author
          ? o.author.toLowerCase().includes(normalizedQuery)
          : false;
      const messageMatch =
        o.canRead && o.message
          ? o.message.toLowerCase().includes(normalizedQuery)
          : false;
      const typeMatch = ORNAMENT_META[o.type].label.includes(normalizedQuery);
      if (authorMatch || messageMatch || typeMatch) {
        set.add(o.id);
      }
    }
    return set;
  }, [ornaments, normalizedQuery]);

  useEffect(() => {
    if (!newlyAddedId) return;
    const el = nodeRefs.current[newlyAddedId];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [newlyAddedId, metrics.tierCount]);

  useEffect(() => {
    if (!normalizedQuery || !matchingIds || matchingIds.size === 0) return;
    const firstId = matchingIds.values().next().value;
    if (!firstId) return;
    const el = nodeRefs.current[firstId];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [normalizedQuery, matchingIds]);

  const isFit = zoomMode === "fit";
  const crownY = metrics.tiers[0].topY - 8;
  const groundY = metrics.trunkRect.y + metrics.trunkRect.height;

  const tiersBottomUp = [...metrics.tiers].reverse();

  return (
    <div
      className={`relative z-10 mx-auto flex w-full justify-center px-2 pt-24 pb-36 sm:px-4 sm:pt-28 ${
        isFit ? "min-h-screen items-center" : ""
      }`}
    >
      <svg
        viewBox={`0 0 ${metrics.viewWidth} ${metrics.viewHeight}`}
        className={`w-full select-none transition-all duration-500 ${
          isFit
            ? "max-h-[calc(100vh-140px)] max-w-[780px]"
            : "max-w-[760px]"
        }`}
        style={
          isFit ? { width: "auto", maxWidth: "min(100%, 780px)" } : undefined
        }
        role="img"
        aria-label={`현재 ${metrics.growthLabel}, 총 ${ornaments.length}개의 장식이 달린 크리스마스 트리`}
      >
        <defs>
          <linearGradient id="pineGrad0" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1e7a56" />
            <stop offset="52%" stopColor="#145940" />
            <stop offset="100%" stopColor="#0a3326" />
          </linearGradient>
          <linearGradient id="pineGrad1" x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#196b4d" />
            <stop offset="55%" stopColor="#104935" />
            <stop offset="100%" stopColor="#082a20" />
          </linearGradient>
          <linearGradient id="trunkGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#422614" />
            <stop offset="35%" stopColor="#704224" />
            <stop offset="68%" stopColor="#5a341b" />
            <stop offset="100%" stopColor="#351d0e" />
          </linearGradient>
          <radialGradient id="snowGroundGrad" cx="50%" cy="22%" r="72%">
            <stop offset="0%" stopColor="#f8fbff" />
            <stop offset="55%" stopColor="#d7e6f7" />
            <stop offset="100%" stopColor="#8ba9cc" stopOpacity="0.25" />
          </radialGradient>
          <radialGradient id="starAura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff4b3" stopOpacity="0.55" />
            <stop offset="50%" stopColor="#f5c542" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#f5c542" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="ownerAura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffeaa7" stopOpacity="0.45" />
            <stop offset="65%" stopColor="#f5d36b" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#f5d36b" stopOpacity="0" />
          </radialGradient>
          <filter id="tierShadow" x="-15%" y="-15%" width="130%" height="140%">
            <feDropShadow
              dx="0"
              dy="10"
              stdDeviation="8"
              floodColor="#020814"
              floodOpacity="0.5"
            />
          </filter>
        </defs>

        {/* Warm ambient halo behind the crown star */}
        <circle cx={CENTER_X} cy={crownY} r="76" fill="url(#starAura)" />

        {/* Soft snowy hill ground */}
        <ellipse
          cx={CENTER_X}
          cy={groundY + 14}
          rx={Math.min(
            340,
            metrics.tiers[metrics.tiers.length - 1].width * 0.54 + 54
          )}
          ry="44"
          fill="url(#snowGroundGrad)"
        />
        <ellipse
          cx={CENTER_X}
          cy={groundY + 8}
          rx={metrics.trunkRect.width * 1.15}
          ry="11"
          fill="#0a1f36"
          opacity="0.24"
        />

        {/* Wooden trunk */}
        <rect
          x={metrics.trunkRect.x}
          y={metrics.trunkRect.y}
          width={metrics.trunkRect.width}
          height={metrics.trunkRect.height}
          rx="8"
          fill="url(#trunkGrad)"
        />
        <line
          x1={metrics.trunkRect.x + metrics.trunkRect.width * 0.3}
          y1={metrics.trunkRect.y + 8}
          x2={metrics.trunkRect.x + metrics.trunkRect.width * 0.3}
          y2={metrics.trunkRect.y + metrics.trunkRect.height - 6}
          stroke="#2d170b"
          strokeWidth="2"
          opacity="0.4"
        />
        <line
          x1={metrics.trunkRect.x + metrics.trunkRect.width * 0.72}
          y1={metrics.trunkRect.y + 12}
          x2={metrics.trunkRect.x + metrics.trunkRect.width * 0.72}
          y2={metrics.trunkRect.y + metrics.trunkRect.height - 10}
          stroke="#915e38"
          strokeWidth="1.6"
          opacity="0.4"
        />

        {/* Evergreen tiers rendered bottom-to-top */}
        {tiersBottomUp.map((tier) => {
          const isNewTier =
            recentGrowthTierIndex !== null &&
            tier.tierIndex === recentGrowthTierIndex;
          const garlandPts = buildGarlandPoints(tier);
          const garlandPath =
            garlandPts.length >= 2
              ? `M ${garlandPts[0].x} ${garlandPts[0].y} ` +
                garlandPts
                  .slice(1)
                  .map((pt, idx) => {
                    const prev = garlandPts[idx];
                    const cx = (prev.x + pt.x) / 2;
                    const cy = Math.max(prev.y, pt.y) + 8;
                    return `Q ${cx} ${cy}, ${pt.x} ${pt.y}`;
                  })
                  .join(" ")
              : "";

          return (
            <g
              key={`tier-${tier.tierIndex}`}
              className={isNewTier ? "tier-grow-in" : undefined}
              filter="url(#tierShadow)"
            >
              <path
                d={buildTierPath(tier)}
                fill={
                  tier.tierIndex % 2 === 0
                    ? "url(#pineGrad0)"
                    : "url(#pineGrad1)"
                }
                stroke="#0c3d2c"
                strokeWidth="2"
                strokeLinejoin="round"
              />

              <path
                d={`M ${tier.leftX + 4} ${tier.bottomY - 6} Q ${tier.leftX + 18} ${tier.bottomY + 2}, ${tier.leftX + 34} ${tier.bottomY - 2}`}
                fill="none"
                stroke="#e8f3ff"
                strokeWidth="4.5"
                strokeLinecap="round"
                opacity="0.58"
              />
              <path
                d={`M ${tier.rightX - 34} ${tier.bottomY - 2} Q ${tier.rightX - 18} ${tier.bottomY + 2}, ${tier.rightX - 4} ${tier.bottomY - 6}`}
                fill="none"
                stroke="#e8f3ff"
                strokeWidth="4.5"
                strokeLinecap="round"
                opacity="0.58"
              />

              {garlandPath && (
                <path
                  d={garlandPath}
                  fill="none"
                  stroke="#d9b45b"
                  strokeWidth="1.6"
                  opacity="0.52"
                />
              )}
              {garlandPts.map((pt, idx) => (
                <g key={`bulb-${tier.tierIndex}-${idx}`}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="5.5"
                    fill={pt.color}
                    opacity="0.24"
                    className="twinkle-dot"
                    style={{
                      animationDuration: `${(1.8 + (idx % 3) * 0.55).toFixed(2)}s`,
                      animationDelay: pt.delay,
                    }}
                  />
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="2.4"
                    fill={pt.color}
                    className="twinkle-dot"
                    style={{
                      animationDuration: `${(1.8 + (idx % 3) * 0.55).toFixed(2)}s`,
                      animationDelay: pt.delay,
                    }}
                  />
                </g>
              ))}
            </g>
          );
        })}

        {/* Glowing golden crown star at apex */}
        <g
          transform={`translate(${CENTER_X}, ${crownY})`}
          className="crown-star-glow"
        >
          <path
            d="M 0 -30 L 8.6 -10.5 L 29.5 -8.5 L 13.6 5.8 L 18.2 26.5 L 0 15.8 L -18.2 26.5 L -13.6 5.8 L -29.5 -8.5 L -8.6 -10.5 Z"
            fill="#f7ce46"
            stroke="#c48a12"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M 0 -19 L 5.4 -6.6 L 18 -5.4 L 8.4 3.4 L 11.2 16 L 0 9.6 L -11.2 16 L -8.4 3.4 L -18 -5.4 L -5.4 -6.6 Z"
            fill="#fff2a8"
            opacity="0.72"
          />
        </g>

        {/* Empty clickable hook slots */}
        {emptySlots.map((slot) => (
          <g
            key={`empty-${slot.slotIndex}`}
            transform={`translate(${slot.x}, ${slot.y})`}
            onClick={onClickEmptySlot}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClickEmptySlot();
              }
            }}
            role="button"
            tabIndex={0}
            aria-label="빈 자리에 새 장식 달기"
            className="cursor-pointer opacity-75 transition-opacity hover:opacity-100 focus:outline-none"
          >
            <circle r="15" fill="transparent" />
            <circle
              r="7.5"
              fill="#ffeaa7"
              opacity="0.16"
              className="twinkle-dot"
              style={{
                animationDuration: "2.4s",
                animationDelay: `${((slot.slotIndex * 0.25) % 2).toFixed(2)}s`,
              }}
            />
            <circle
              r="3"
              fill="none"
              stroke="#ffeaa7"
              strokeWidth="1.4"
              strokeDasharray="2 2"
            />
          </g>
        ))}

        {/* Placed ornaments */}
        {ornaments.map((ornament) => {
          const slot = getSlotLocation(ornament.slotIndex);
          const x = slot.x + ornament.jitterX;
          const y = slot.y + ornament.jitterY;
          const isMatched =
            matchingIds !== null && matchingIds.has(ornament.id);
          const isDimmed = matchingIds !== null && !isMatched;
          const isNew = newlyAddedId === ornament.id;
          const label = ORNAMENT_META[ornament.type].label;
          const tooltipText =
            ornament.canRead && ornament.author
              ? `${ornament.author} - ${label}${ornament.isOwner ? " (내 장식)" : ""}`
              : `비밀 장식 - ${label}`;

          return (
            <g
              key={ornament.id}
              ref={(el) => {
                nodeRefs.current[ornament.id] = el;
              }}
              transform={`translate(${x}, ${y})`}
              className="ornament-node cursor-pointer focus:outline-none"
              style={{
                opacity: isDimmed ? 0.2 : 1,
                transition: "opacity 0.25s ease",
              }}
              onClick={() => onSelectOrnament(ornament)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectOrnament(ornament);
                }
              }}
              role="button"
              tabIndex={0}
              aria-label={tooltipText}
            >
              <title>{tooltipText}</title>

              {/* Subtle golden aura so visitors can spot their own ornaments */}
              {ornament.isOwner && (
                <g pointerEvents="none">
                  <circle cx="0" cy="2" r="30" fill="url(#ownerAura)" />
                  <circle
                    cx="0"
                    cy="2"
                    r="23"
                    fill="none"
                    stroke="#ffe285"
                    strokeWidth="1.2"
                    strokeDasharray="3 3"
                    opacity="0.72"
                  />
                </g>
              )}

              {isMatched && (
                <circle
                  cx="0"
                  cy="2"
                  r="27"
                  fill="rgba(255, 232, 133, 0.16)"
                  stroke="#ffe285"
                  strokeWidth="2.2"
                  className="match-ring"
                />
              )}

              <g className={isNew ? "ornament-pop-in" : undefined}>
                <g
                  className="ornament-swing-target"
                  transform={`rotate(${ornament.rotation})`}
                >
                  <OrnamentGlyph type={ornament.type} color={ornament.color} />
                </g>
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
