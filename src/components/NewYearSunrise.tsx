import type { CSSProperties } from "react";

const SUN_CX = 720;
const SUN_CY = 265;

function seeded(index: number, salt: number): number {
  const x = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

// Fading pre-dawn stars in the upper indigo sky
const DAWN_STARS = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  left: `${(seeded(i, 1) * 100).toFixed(2)}%`,
  top: `${(2 + seeded(i, 2) * 24).toFixed(2)}%`,
  size: `${(1.4 + seeded(i, 3) * 2.2).toFixed(1)}px`,
  duration: `${(2.8 + seeded(i, 4) * 3.8).toFixed(2)}s`,
  delay: `${(seeded(i, 5) * 4).toFixed(2)}s`,
}));

// Warm floating golden sunrise light motes
const DAWN_MOTES = Array.from({ length: 24 }, (_, i) => {
  const size = 2.5 + seeded(i, 10) * 4.2;
  const driftX = Math.round((seeded(i, 11) - 0.5) * 60);
  const opacity = (0.28 + seeded(i, 12) * 0.45).toFixed(2);
  return {
    id: i,
    left: `${(seeded(i, 13) * 100).toFixed(2)}%`,
    top: `${(36 + seeded(i, 14) * 52).toFixed(2)}%`,
    size: `${size.toFixed(1)}px`,
    duration: `${(8 + seeded(i, 15) * 9).toFixed(2)}s`,
    delay: `${(-seeded(i, 16) * 14).toFixed(2)}s`,
    opacity,
    driftX: `${driftX}px`,
  };
});

// Alternating golden sunbeam wedge paths radiating from (SUN_CX, SUN_CY)
const RAY_COUNT = 16;
const SUN_RAYS = Array.from({ length: RAY_COUNT }, (_, i) => {
  const angle1 = (i / RAY_COUNT) * Math.PI * 2;
  const angle2 = angle1 + (Math.PI * 2) / (RAY_COUNT * 2.6);
  const r = 640;
  const x1 = (SUN_CX + Math.cos(angle1) * r).toFixed(1);
  const y1 = (SUN_CY + Math.sin(angle1) * r).toFixed(1);
  const x2 = (SUN_CX + Math.cos(angle2) * r).toFixed(1);
  const y2 = (SUN_CY + Math.sin(angle2) * r).toFixed(1);
  return `M ${SUN_CX} ${SUN_CY} L ${x1} ${y1} L ${x2} ${y2} Z`;
});

function KoreanCloud({
  x,
  y,
  scale = 1,
  flip = false,
  className,
  delay = "0s",
}: {
  x: number;
  y: number;
  scale?: number;
  flip?: boolean;
  className?: string;
  delay?: string;
}) {
  const sx = flip ? -scale : scale;
  return (
    /* Outer <g> owns SVG positioning; inner <g> owns CSS drift animation */
    <g transform={`translate(${x}, ${y}) scale(${sx}, ${scale})`}>
      <g className={className} style={{ animationDelay: delay }}>
        <path
          d="M -118 22 L 96 22 C 118 22, 128 8, 114 -4 C 102 -14, 84 -8, 76 0 C 74 -18, 56 -32, 34 -30 C 16 -28, 2 -14, -4 -2 C -12 -24, -36 -38, -62 -32 C -86 -26, -98 -6, -96 10 C -112 8, -124 14, -118 22 Z"
          fill="url(#cloudGrad)"
          stroke="#e9bc65"
          strokeWidth="1.6"
          strokeLinejoin="round"
          opacity="0.9"
        />
        <path
          d="M -68 6 C -68 -8, -50 -16, -38 -8 C -28 -2, -32 10, -44 10"
          fill="none"
          stroke="#e0aa4c"
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.72"
        />
        <path
          d="M 18 4 C 22 -10, 42 -14, 52 -4 C 60 4, 54 14, 42 14"
          fill="none"
          stroke="#e0aa4c"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.68"
        />
      </g>
    </g>
  );
}

function CraneSilhouette({
  x,
  y,
  scale = 1,
  delay = "0s",
}: {
  x: number;
  y: number;
  scale?: number;
  delay?: string;
}) {
  return (
    /* Outer <g> owns SVG positioning; inner <g> owns CSS soar animation */
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <g className="crane-soar" style={{ animationDelay: delay }}>
        <path
          d="M -26 4 C -16 -6, -6 -8, 2 -1 C 10 -12, 22 -15, 34 -10 C 20 -6, 12 0, 5 5 C 12 6, 18 8, 24 11 C 14 10, 6 9, -2 6 C -10 10, -18 11, -26 4 Z"
          fill="#fff6e0"
          opacity="0.86"
        />
      </g>
    </g>
  );
}

function PineTree({
  x,
  y,
  scale = 1,
}: {
  x: number;
  y: number;
  scale?: number;
}) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`} fill="#0f1b2b">
      <path d="M -5 0 C -4 -22, 6 -44, 0 -76 L 7 -76 C 14 -42, 4 -22, 6 0 Z" />
      <ellipse cx="4" cy="-84" rx="28" ry="11" />
      <ellipse cx="-16" cy="-64" rx="24" ry="9" />
      <ellipse cx="22" cy="-58" rx="22" ry="8.5" />
      <ellipse cx="0" cy="-74" rx="18" ry="8" />
    </g>
  );
}

export function NewYearSunrise() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Pre-dawn fading stars in the upper sky */}
      {DAWN_STARS.map((star) => (
        <span
          key={`star-${star.id}`}
          className="twinkle-dot absolute rounded-full bg-amber-100/85"
          style={{
            left: star.left,
            top: star.top,
            width: star.size,
            height: star.size,
            boxShadow: "0 0 6px rgba(255, 240, 190, 0.65)",
            animationDuration: star.duration,
            animationDelay: star.delay,
          }}
        />
      ))}

      {/* Main Korean New Year Sunrise SVG landscape */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        <defs>
          <radialGradient
            id="sunriseAura"
            cx={SUN_CX}
            cy={SUN_CY}
            r="460"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#fff4bd" stopOpacity="0.86" />
            <stop offset="30%" stopColor="#ffb852" stopOpacity="0.48" />
            <stop offset="60%" stopColor="#e8684d" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#9c4352" stopOpacity="0" />
          </radialGradient>

          {/* Soft fading radial gradient so sunbeams never show hard outer cutoffs */}
          <radialGradient
            id="sunRayGrad"
            cx={SUN_CX}
            cy={SUN_CY}
            r="600"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="12%" stopColor="#ffefb3" stopOpacity="0.32" />
            <stop offset="48%" stopColor="#ffd788" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#ffd788" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="sunDisc" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fff6c7" />
            <stop offset="38%" stopColor="#ffc34d" />
            <stop offset="76%" stopColor="#f26b3a" />
            <stop offset="100%" stopColor="#d93f3b" />
          </linearGradient>

          <linearGradient id="cloudGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fff9eb" />
            <stop offset="58%" stopColor="#fae0c0" />
            <stop offset="100%" stopColor="#eab088" />
          </linearGradient>

          <linearGradient id="farMountainGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#855169" stopOpacity="0.94" />
            <stop offset="100%" stopColor="#4c3857" stopOpacity="0.98" />
          </linearGradient>

          <linearGradient id="midMountainGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#355169" />
            <stop offset="100%" stopColor="#1e3145" />
          </linearGradient>

          <linearGradient id="frontMountainGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1c2d42" />
            <stop offset="100%" stopColor="#0f1b2b" />
          </linearGradient>

          <linearGradient id="dawnMist" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffd796" stopOpacity="0" />
            <stop offset="55%" stopColor="#f7bc7c" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#f7c888" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Wide glowing sunrise aura */}
        <circle cx={SUN_CX} cy={SUN_CY} r="460" fill="url(#sunriseAura)" />

        {/* Softly fading slowly rotating golden dawn rays */}
        <g className="sun-rays-spin">
          {SUN_RAYS.map((d, i) => (
            <path key={`ray-${i}`} d={d} fill="url(#sunRayGrad)" />
          ))}
        </g>

        {/* Traditional concentric rings + rising sun disc */}
        <g className="sun-breathe">
          <circle
            cx={SUN_CX}
            cy={SUN_CY}
            r="168"
            fill="none"
            stroke="#ffe6a1"
            strokeWidth="1.5"
            opacity="0.28"
          />
          <circle
            cx={SUN_CX}
            cy={SUN_CY}
            r="138"
            fill="none"
            stroke="#ffdfa1"
            strokeWidth="2"
            strokeDasharray="6 8"
            opacity="0.38"
          />
          <circle cx={SUN_CX} cy={SUN_CY} r="112" fill="url(#sunDisc)" />
          <circle
            cx={SUN_CX}
            cy={SUN_CY}
            r="112"
            fill="none"
            stroke="#fff3c4"
            strokeWidth="2.4"
            opacity="0.55"
          />
        </g>

        {/* Distant soaring cranes near the morning sun */}
        <CraneSilhouette x={338} y={248} scale={1.02} delay="0s" />
        <CraneSilhouette x={402} y={214} scale={0.74} delay="1.4s" />
        <CraneSilhouette x={1048} y={272} scale={0.86} delay="2.6s" />

        {/* Upper traditional Korean swirling clouds flanking the sun */}
        <KoreanCloud
          x={255}
          y={336}
          scale={1.08}
          className="cloud-drift-right"
          delay="0s"
        />
        <KoreanCloud
          x={1185}
          y={350}
          scale={1.04}
          flip
          className="cloud-drift-left"
          delay="-2s"
        />

        {/* Layer 1: Distant misty plum-rose mountain ridge (extends cleanly to y=900) */}
        <path
          d="M 0 900 L 0 515 Q 160 448, 340 492 Q 520 536, 665 452 Q 748 412, 840 456 Q 1005 524, 1185 452 Q 1320 402, 1440 468 L 1440 900 Z"
          fill="url(#farMountainGrad)"
        />

        {/* Soft golden sunrise mist band */}
        <rect x="0" y="458" width="1440" height="120" fill="url(#dawnMist)" />

        {/* Mid-layer traditional clouds weaving across the ridges */}
        <KoreanCloud
          x={435}
          y={496}
          scale={0.78}
          className="cloud-drift-left"
          delay="-3.5s"
        />
        <KoreanCloud
          x={1015}
          y={508}
          scale={0.82}
          flip
          className="cloud-drift-right"
          delay="-1.8s"
        />

        {/* Layer 2: Mid-ground celadon-indigo peaks (extends cleanly to y=900) */}
        <path
          d="M 0 900 L 0 562 Q 150 492, 310 554 Q 455 612, 608 534 Q 720 486, 842 544 Q 980 612, 1140 534 Q 1290 472, 1440 546 L 1440 900 Z"
          fill="url(#midMountainGrad)"
        />
        {/* Warm golden sunlit rim highlights along mid mountain crests */}
        <path
          d="M 0 562 Q 150 492, 310 554 Q 455 612, 608 534 Q 720 486, 842 544 Q 980 612, 1140 534 Q 1290 472, 1440 546"
          fill="none"
          stroke="#f5ba78"
          strokeWidth="2.4"
          opacity="0.48"
        />

        {/* Layer 3: Foreground deep pine-indigo hills (solid to y=900) */}
        <path
          d="M 0 900 L 0 688 Q 200 622, 430 698 Q 620 758, 760 718 Q 960 662, 1180 638 Q 1330 622, 1440 662 L 1440 900 Z"
          fill="url(#frontMountainGrad)"
        />

        {/* Graceful Korean pine silhouettes on foreground flanks */}
        <PineTree x={118} y={678} scale={1.18} />
        <PineTree x={196} y={690} scale={0.82} />
        <PineTree x={1315} y={652} scale={1.12} />
        <PineTree x={1238} y={656} scale={0.78} />

        {/* Subtle golden low horizon sheen */}
        <rect
          x="0"
          y="760"
          width="1440"
          height="140"
          fill="url(#dawnMist)"
          opacity="0.18"
        />
      </svg>

      {/* Warm golden dawn light motes */}
      {DAWN_MOTES.map((mote) => {
        const style = {
          left: mote.left,
          top: mote.top,
          width: mote.size,
          height: mote.size,
          animationDuration: mote.duration,
          animationDelay: mote.delay,
          "--mote-opacity": mote.opacity,
          "--mote-drift-x": mote.driftX,
        } as CSSProperties;

        return (
          <span
            key={`mote-${mote.id}`}
            className="dawn-mote absolute rounded-full bg-amber-200/90"
            style={{
              ...style,
              boxShadow: "0 0 10px rgba(255, 224, 140, 0.72)",
            }}
          />
        );
      })}
    </div>
  );
}
