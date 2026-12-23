import type { CSSProperties } from "react";

function seeded(index: number, salt: number): number {
  const x = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

const STARS = Array.from({ length: 46 }, (_, i) => ({
  id: i,
  left: `${(seeded(i, 1) * 100).toFixed(2)}%`,
  top: `${(seeded(i, 2) * 72).toFixed(2)}%`,
  size: `${(1.5 + seeded(i, 3) * 2.6).toFixed(1)}px`,
  duration: `${(2.6 + seeded(i, 4) * 3.8).toFixed(2)}s`,
  delay: `${(seeded(i, 5) * 4).toFixed(2)}s`,
}));

const FLAKES = Array.from({ length: 34 }, (_, i) => {
  const size = 2.5 + seeded(i, 10) * 5;
  const drift = Math.round((seeded(i, 11) - 0.5) * 90);
  const opacity = (0.35 + seeded(i, 12) * 0.55).toFixed(2);
  return {
    id: i,
    left: `${(seeded(i, 13) * 100).toFixed(2)}%`,
    size: `${size.toFixed(1)}px`,
    duration: `${(9 + seeded(i, 14) * 11).toFixed(2)}s`,
    delay: `${(-seeded(i, 15) * 18).toFixed(2)}s`,
    opacity,
    drift: `${drift}px`,
  };
});

export function Snowfall() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Twinkling background stars */}
      {STARS.map((star) => (
        <span
          key={`star-${star.id}`}
          className="twinkle-dot absolute rounded-full bg-amber-100/90"
          style={{
            left: star.left,
            top: star.top,
            width: star.size,
            height: star.size,
            boxShadow: "0 0 6px rgba(255, 240, 190, 0.75)",
            animationDuration: star.duration,
            animationDelay: star.delay,
          }}
        />
      ))}

      {/* Falling snowflakes */}
      {FLAKES.map((flake) => {
        const style = {
          left: flake.left,
          top: "-10px",
          width: flake.size,
          height: flake.size,
          animationDuration: flake.duration,
          animationDelay: flake.delay,
          "--flake-opacity": flake.opacity,
          "--flake-drift": flake.drift,
        } as CSSProperties;

        return (
          <span
            key={`flake-${flake.id}`}
            className="snow-flake absolute rounded-full bg-white/95"
            style={{
              ...style,
              filter: "blur(0.4px)",
            }}
          />
        );
      })}
    </div>
  );
}
