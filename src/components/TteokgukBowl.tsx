"use client";

import { useEffect, useMemo, useRef } from "react";
import {
  getAllEmptySlots,
  getBowlMetrics,
  getSlotLocation,
} from "@/lib/bowlGeometry";
import { ORNAMENT_META, type OrnamentView } from "@/types/ornament";
import { OrnamentGlyph } from "./OrnamentSvg";

interface TteokgukBowlProps {
  ornaments: OrnamentView[];
  zoomMode: "normal" | "fit";
  searchQuery: string;
  newlyAddedId: string | null;
  recentGrowthLevel: number | null;
  onSelectOrnament: (ornament: OrnamentView) => void;
  onClickEmptySlot: () => void;
}

export function TteokgukBowl({
  ornaments,
  zoomMode,
  searchQuery,
  newlyAddedId,
  recentGrowthLevel,
  onSelectOrnament,
  onClickEmptySlot,
}: TteokgukBowlProps) {
  const nodeRefs = useRef<Record<string, SVGGElement | null>>({});

  const metrics = useMemo(() => getBowlMetrics(ornaments), [ornaments]);

  const occupiedSlots = useMemo(() => {
    const set = new Set<number>();
    for (const o of ornaments) set.add(o.slotIndex);
    return set;
  }, [ornaments]);

  const emptySlots = useMemo(
    () => getAllEmptySlots(metrics.ringCount, occupiedSlots),
    [metrics.ringCount, occupiedSlots]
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
  }, [newlyAddedId, metrics.ringCount]);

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
  const { centerX, centerY, outerRx, outerRy, brothRx, brothRy, bowlDepth } =
    metrics;

  // Physically scale bowl width upward as ringCount grows so users feel the Tteokguk getting bigger!
  const normalMaxWidth = Math.min(980, 470 + (metrics.ringCount - 2) * 115);

  const bowlBodyPath = [
    `M ${centerX - outerRx} ${centerY}`,
    `C ${centerX - outerRx * 0.96} ${centerY + outerRy + bowlDepth}, ${centerX - outerRx * 0.42} ${centerY + outerRy + bowlDepth + 24}, ${centerX} ${centerY + outerRy + bowlDepth + 24}`,
    `C ${centerX + outerRx * 0.42} ${centerY + outerRy + bowlDepth + 24}, ${centerX + outerRx * 0.96} ${centerY + outerRy + bowlDepth}, ${centerX + outerRx} ${centerY}`,
    "Z",
  ].join(" ");

  const goldBandPath = [
    `M ${centerX - outerRx * 0.94} ${centerY + outerRy * 0.48}`,
    `Q ${centerX} ${centerY + outerRy * 1.18}, ${centerX + outerRx * 0.94} ${centerY + outerRy * 0.48}`,
  ].join(" ");

  const steamOffsets = [-outerRx * 0.45, -outerRx * 0.14, outerRx * 0.18, outerRx * 0.48];
  const isGrowing = recentGrowthLevel !== null;

  return (
    <div
      className={`relative z-10 mx-auto flex min-h-screen w-full items-center justify-center px-2 pt-20 pb-32 sm:px-4 sm:pt-24 ${
        isFit ? "overflow-hidden" : ""
      }`}
    >
      <svg
        viewBox={`0 0 ${metrics.viewWidth} ${metrics.viewHeight}`}
        className={`w-full select-none transition-all duration-700 ${
          isFit ? "max-h-[calc(100vh-140px)]" : ""
        } ${isGrowing ? "bowl-grow-in" : ""}`}
        style={{
          maxWidth: isFit
            ? "min(100%, 920px)"
            : `min(100%, ${normalMaxWidth}px)`,
        }}
        role="img"
        aria-label={`현재 ${metrics.growthLabel}, 총 ${ornaments.length}개의 고명이 들어간 새해 떡국`}
      >
        <defs>
          <radialGradient id="tableGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#040814" stopOpacity="0.6" />
            <stop offset="68%" stopColor="#040814" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#040814" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="ceramicBody" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fcfaf4" />
            <stop offset="52%" stopColor="#e8dfd0" />
            <stop offset="100%" stopColor="#bfa98c" />
          </linearGradient>
          <linearGradient id="ceramicRim" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="55%" stopColor="#f2eadc" />
            <stop offset="100%" stopColor="#d8ccb6" />
          </linearGradient>
          <radialGradient id="sagolBroth" cx="46%" cy="40%" r="62%">
            <stop offset="0%" stopColor="#fff9e3" />
            <stop offset="54%" stopColor="#f0dcb0" />
            <stop offset="86%" stopColor="#d6ba82" />
            <stop offset="100%" stopColor="#b59457" />
          </radialGradient>
          <linearGradient id="brassSpoon" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fce49a" />
            <stop offset="50%" stopColor="#d9a845" />
            <stop offset="100%" stopColor="#9c701b" />
          </linearGradient>
          <filter id="bowlShadow" x="-15%" y="-15%" width="130%" height="140%">
            <feDropShadow
              dx="0"
              dy="14"
              stdDeviation="12"
              floodColor="#020612"
              floodOpacity="0.48"
            />
          </filter>
        </defs>

        {/* Warm wooden trivet / shadow beneath bowl */}
        <ellipse
          cx={centerX}
          cy={centerY + outerRy + bowlDepth + 24}
          rx={outerRx * 0.96}
          ry={Math.max(28, outerRy * 0.34)}
          fill="url(#tableGlow)"
        />
        <ellipse
          cx={centerX}
          cy={centerY + outerRy + bowlDepth + 16}
          rx={outerRx * 0.44}
          ry={16}
          fill="#c0b097"
          stroke="#968468"
          strokeWidth="1.5"
        />

        {/* Traditional Korean porcelain bowl */}
        <g filter="url(#bowlShadow)">
          {/* Foot base */}
          <path
            d={`M ${centerX - outerRx * 0.4} ${centerY + outerRy + bowlDepth - 8} L ${centerX + outerRx * 0.4} ${centerY + outerRy + bowlDepth - 8} L ${centerX + outerRx * 0.36} ${centerY + outerRy + bowlDepth + 24} Q ${centerX} ${centerY + outerRy + bowlDepth + 36}, ${centerX - outerRx * 0.36} ${centerY + outerRy + bowlDepth + 24} Z`}
            fill="#d4c7b0"
            stroke="#9e8c6f"
            strokeWidth="1.5"
          />

          {/* Main ceramic body */}
          <path
            d={bowlBodyPath}
            fill="url(#ceramicBody)"
            stroke="#a8987b"
            strokeWidth="2"
          />

          {/* Decorative gold & celadon traditional rim line */}
          <path
            d={goldBandPath}
            fill="none"
            stroke="#d4a442"
            strokeWidth="3.2"
            opacity="0.78"
          />
          <path
            d={`M ${centerX - outerRx * 0.88} ${centerY + outerRy * 0.62} Q ${centerX} ${centerY + outerRy * 1.32}, ${centerX + outerRx * 0.88} ${centerY + outerRy * 0.62}`}
            fill="none"
            stroke="#6a95ad"
            strokeWidth="1.8"
            strokeDasharray="6 6"
            opacity="0.45"
          />

          {/* Ceramic top rim */}
          <ellipse
            cx={centerX}
            cy={centerY}
            rx={outerRx}
            ry={outerRy}
            fill="url(#ceramicRim)"
            stroke="#b5a486"
            strokeWidth="2.2"
          />

          {/* Inner bowl wall lip */}
          <ellipse
            cx={centerX}
            cy={centerY}
            rx={brothRx + 7}
            ry={brothRy + 6}
            fill="#ded4c1"
            opacity="0.75"
          />

          {/* Warm creamy beef bone broth (사골 국물) */}
          <ellipse
            cx={centerX}
            cy={centerY + 2}
            rx={brothRx}
            ry={brothRy}
            fill="url(#sagolBroth)"
          />

          {/* Subtle golden broth shimmer droplets */}
          <ellipse
            cx={centerX - brothRx * 0.42}
            cy={centerY - brothRy * 0.34}
            rx="16"
            ry="6"
            fill="#fffdf0"
            opacity="0.42"
          />
          <ellipse
            cx={centerX + brothRx * 0.38}
            cy={centerY + brothRy * 0.44}
            rx="12"
            ry="4.5"
            fill="#fff8dc"
            opacity="0.34"
          />
          <circle
            cx={centerX + brothRx * 0.56}
            cy={centerY - brothRy * 0.25}
            r="4.2"
            fill="#ffe79e"
            opacity="0.45"
          />
          <circle
            cx={centerX - brothRx * 0.62}
            cy={centerY + brothRy * 0.28}
            r="3.2"
            fill="#ffe79e"
            opacity="0.4"
          />
        </g>

        {/* Empty clickable broth ripple slots */}
        {emptySlots.map((slot) => (
          <g
            key={`empty-${slot.slotIndex}`}
            transform={`translate(${centerX + slot.x}, ${centerY + slot.y})`}
            onClick={onClickEmptySlot}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClickEmptySlot();
              }
            }}
            role="button"
            tabIndex={0}
            aria-label="빈 자리에 새 고명 넣기"
            className="cursor-pointer opacity-70 transition-opacity hover:opacity-100 focus:outline-none"
          >
            <circle r="19" fill="transparent" />
            <ellipse
              rx="14"
              ry="10"
              fill="#fffbe8"
              opacity="0.22"
              className="twinkle-dot"
              style={{
                animationDuration: "2.5s",
                animationDelay: `${((slot.slotIndex * 0.28) % 2).toFixed(2)}s`,
              }}
            />
            <ellipse
              rx="8"
              ry="5.5"
              fill="none"
              stroke="#9c7939"
              strokeWidth="1.4"
              strokeDasharray="2.5 2.5"
              opacity="0.7"
            />
          </g>
        ))}

        {/* Placed garnishes floating inside the broth */}
        {ornaments.map((ornament) => {
          const slot = getSlotLocation(ornament.slotIndex);
          const x = centerX + slot.x + ornament.jitterX;
          const y = centerY + slot.y + ornament.jitterY;
          const isMatched =
            matchingIds !== null && matchingIds.has(ornament.id);
          const isDimmed = matchingIds !== null && !isMatched;
          const isNew = newlyAddedId === ornament.id;
          const label = ORNAMENT_META[ornament.type].label;
          const tooltipText =
            ornament.canRead && ornament.author
              ? `${ornament.author} - ${label}${ornament.isOwner ? " (내 고명)" : ""}`
              : `비밀 고명 - ${label}`;

          return (
            <g
              key={ornament.id}
              ref={(el) => {
                nodeRefs.current[ornament.id] = el;
              }}
              transform={`translate(${x}, ${y})`}
              className="garnish-node cursor-pointer focus:outline-none"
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

              {/* Soft golden halo so owners can spot their own garnish */}
              {ornament.isOwner && (
                <g pointerEvents="none">
                  <ellipse
                    cx="0"
                    cy="2"
                    rx="27"
                    ry="20"
                    fill="#ffe082"
                    opacity="0.28"
                  />
                  <ellipse
                    cx="0"
                    cy="2"
                    rx="23"
                    ry="17"
                    fill="none"
                    stroke="#b57a10"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                    opacity="0.82"
                  />
                </g>
              )}

              {isMatched && (
                <ellipse
                  cx="0"
                  cy="2"
                  rx="28"
                  ry="21"
                  fill="rgba(255, 224, 130, 0.24)"
                  stroke="#d98b16"
                  strokeWidth="2.4"
                  className="match-ring"
                />
              )}

              <g className={isNew ? "garnish-drop-in" : undefined}>
                <g
                  className="garnish-bob-target"
                  transform={`rotate(${ornament.rotation})`}
                >
                  <OrnamentGlyph type={ornament.type} color={ornament.color} />
                </g>
              </g>
            </g>
          );
        })}

        {/* Korean golden brass spoon (놋수저) resting beside the bowl */}
        <g
          transform={`translate(${centerX + outerRx + 28}, ${centerY + 12}) rotate(14)`}
          filter="url(#bowlShadow)"
          aria-hidden="true"
        >
          <rect
            x="-4.5"
            y="-48"
            width="9"
            height="128"
            rx="4.5"
            fill="url(#brassSpoon)"
            stroke="#805b16"
            strokeWidth="1.3"
          />
          <ellipse
            cx="0"
            cy="-64"
            rx="16"
            ry="23"
            fill="url(#brassSpoon)"
            stroke="#805b16"
            strokeWidth="1.4"
          />
          <ellipse
            cx="-4"
            cy="-70"
            rx="5"
            ry="10"
            fill="#fff4cf"
            opacity="0.52"
          />
        </g>

        {/* Rising warm steam wisps above the broth */}
        <g pointerEvents="none" aria-hidden="true">
          {steamOffsets.map((dx, idx) => (
            <path
              key={`steam-${idx}`}
              d={`M ${centerX + dx} ${centerY - brothRy * 0.45} C ${centerX + dx - 18} ${centerY - brothRy * 0.9}, ${centerX + dx + 18} ${centerY - brothRy * 1.25}, ${centerX + dx - 4} ${centerY - brothRy * 1.65}`}
              fill="none"
              stroke="#fff8e8"
              strokeWidth="4.5"
              strokeLinecap="round"
              className="steam-wisp"
              style={{
                animationDuration: `${(3.8 + idx * 0.65).toFixed(2)}s`,
                animationDelay: `${(idx * 0.85).toFixed(2)}s`,
              }}
            />
          ))}
        </g>
      </svg>
    </div>
  );
}
