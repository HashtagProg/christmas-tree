import {
  COLOR_PALETTE,
  type OrnamentColor,
  type OrnamentType,
} from "@/types/ornament";

interface OrnamentGlyphProps {
  type: OrnamentType;
  color: OrnamentColor;
}

/**
 * Handcrafted Korean Tteokguk garnish illustration centered at (0, 0).
 * Designed to float cleanly inside warm creamy beef bone broth (~52x44 box).
 */
export function OrnamentGlyph({ type, color }: OrnamentGlyphProps) {
  const p = COLOR_PALETTE[color];

  return (
    <g>
      {/* Subtle broth ripple shadow underneath each floating garnish */}
      <ellipse cx="0" cy="7" rx="18" ry="9" fill="#9c7e47" opacity="0.24" />

      {type === "tteok" && (
        <g>
          {/* Back slanted rice cake slice */}
          <ellipse
            cx="-6"
            cy="-3"
            rx="13.5"
            ry="8.2"
            transform="rotate(-22 -6 -3)"
            fill={p.primary}
            stroke={p.dark}
            strokeWidth="1.4"
          />
          <ellipse
            cx="-6"
            cy="-3"
            rx="9.5"
            ry="4.8"
            transform="rotate(-22 -6 -3)"
            fill={p.highlight}
            opacity="0.48"
          />
          {/* Front overlapping rice cake slice */}
          <ellipse
            cx="6"
            cy="4"
            rx="14"
            ry="8.5"
            transform="rotate(14 6 4)"
            fill={p.primary}
            stroke={p.dark}
            strokeWidth="1.5"
          />
          <ellipse
            cx="5"
            cy="2.2"
            rx="10"
            ry="4.6"
            transform="rotate(14 5 2.2)"
            fill={p.highlight}
            opacity="0.58"
          />
          {/* Chewy sheen dot */}
          <circle cx="0" cy="1" r="1.8" fill="#ffffff" opacity="0.72" />
        </g>
      )}

      {type === "scallion" && (
        <g>
          {/* 3 crisp chopped green onion rings */}
          <g transform="translate(-8, 3)">
            <ellipse cx="0" cy="0" rx="8.2" ry="6.2" fill="#2f854d" stroke="#1b542f" strokeWidth="1.3" />
            <ellipse cx="0" cy="0" rx="5.1" ry="3.7" fill="#a8e3b9" />
            <ellipse cx="0" cy="0" rx="2.4" ry="1.7" fill={p.accent} />
          </g>
          <g transform="translate(8, 2)">
            <ellipse cx="0" cy="0" rx="8" ry="6" fill="#3a9c5c" stroke="#1b542f" strokeWidth="1.3" />
            <ellipse cx="0" cy="0" rx="4.9" ry="3.5" fill="#bcebc9" />
            <ellipse cx="0" cy="0" rx="2.3" ry="1.6" fill={p.accent} />
          </g>
          <g transform="translate(0, -6)">
            <ellipse cx="0" cy="0" rx="8.6" ry="6.4" fill="#46ab69" stroke="#1d5932" strokeWidth="1.35" />
            <ellipse cx="0" cy="0" rx="5.4" ry="3.8" fill="#d4f5dd" />
            <ellipse cx="0" cy="0" rx="2.5" ry="1.8" fill={p.primary} />
          </g>
        </g>
      )}

      {type === "egg" && (
        <g>
          {/* Layered Korean diamond egg jidan slices */}
          <polygon
            points="-5,-13 10,-2 -5,9 -20,-2"
            fill={color === "ivory" ? "#fff6d6" : p.primary}
            stroke={p.dark}
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <polygon
            points="6,-10 21,2 6,14 -9,2"
            fill={color === "ivory" ? "#f7cb52" : p.highlight}
            stroke={p.dark}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Silky egg highlight stripe */}
          <path
            d="M 1 -4 L 12 2"
            stroke="#fffdf2"
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.72"
          />
          <polygon
            points="-1,-4 5,1 -1,6 -7,1"
            fill="#f7d56b"
            opacity="0.55"
          />
        </g>
      )}

      {type === "mandu" && (
        <g>
          {/* Plump crescent Korean dumpling */}
          <path
            d="M -18 5 C -19 -11, 1 -18, 18 -6 C 21 5, 9 14, -4 13 C -12 12, -17 9, -18 5 Z"
            fill={p.primary}
            stroke={p.dark}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Soft filling shadow */}
          <path
            d="M -11 5 C -8 10, 6 10, 12 3 C 5 4, -5 4, -11 5 Z"
            fill="#c9a87c"
            opacity="0.34"
          />
          {/* Scalloped pleated top crest */}
          <path
            d="M -16 1 Q -12 -6 -8 -2 Q -4 -10 2 -6 Q 6 -12 11 -7 Q 15 -10 17 -4"
            fill="none"
            stroke={p.dark}
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Warm sheen */}
          <ellipse
            cx="-2"
            cy="-1"
            rx="7"
            ry="3.2"
            transform="rotate(-12 -2 -1)"
            fill="#ffffff"
            opacity="0.55"
          />
        </g>
      )}

      {type === "seaweed" && (
        <g>
          {/* Crisscross roasted gim seaweed garnish pile */}
          <rect x="-15" y="-6" width="28" height="4.8" rx="1.6" transform="rotate(-18 0 -3)" fill="#1d2b22" stroke="#0d1711" strokeWidth="1" />
          <rect x="-14" y="1" width="30" height="4.6" rx="1.6" transform="rotate(14 0 3)" fill="#24382b" stroke="#0d1711" strokeWidth="1" />
          <rect x="-12" y="-1" width="25" height="4.4" rx="1.6" transform="rotate(-48 0 1)" fill="#1a261e" stroke="#0d1711" strokeWidth="1" />
          <rect x="-10" y="-4" width="23" height="4" rx="1.4" transform="rotate(38 1 -2)" fill="#294032" stroke="#0d1711" strokeWidth="0.9" />
          {/* Subtle accent ribbon + toasted sesame seeds */}
          <circle cx="-6" cy="-4" r="1.4" fill="#f5dfb0" />
          <circle cx="5" cy="2" r="1.4" fill="#f5dfb0" />
          <circle cx="1" cy="-6" r="1.2" fill="#f5dfb0" />
          <circle cx="-2" cy="7" r="1.3" fill={p.primary} />
        </g>
      )}

      {type === "beef" && (
        <g>
          {/* Braised tender beef yangji strips */}
          <path
            d="M -15 2 C -14 -5, -4 -9, 5 -7 C 13 -5, 16 1, 13 7 C 7 12, -10 11, -15 2 Z"
            fill="#7a4427"
            stroke="#472311"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M -9 -2 C -2 -6, 6 -4, 11 0"
            fill="none"
            stroke="#a8673e"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.78"
          />
          <path
            d="M -10 4 C -3 2, 4 3, 9 6"
            fill="none"
            stroke="#592e18"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity="0.6"
          />
          {/* Small glazed side piece */}
          <ellipse
            cx="6"
            cy="-7"
            rx="7"
            ry="4"
            transform="rotate(20 6 -7)"
            fill="#8c502e"
            stroke="#472311"
            strokeWidth="1.2"
          />
          {/* Sesame seed highlights */}
          <circle cx="-5" cy="-1" r="1.3" fill={p.accent} />
          <circle cx="2" cy="4" r="1.3" fill={p.accent} />
          <circle cx="7" cy="-7" r="1.1" fill="#f7e2b5" />
        </g>
      )}

      {type === "chili" && (
        <g>
          {/* Vibrant sliced red chili rings + sil-gochu threads */}
          <path
            d="M -17 6 Q -6 -12 8 -6 Q 17 -2 15 8"
            fill="none"
            stroke="#d93232"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.82"
          />
          <g transform="translate(-7, 1) rotate(-18)">
            <ellipse cx="0" cy="0" rx="8.8" ry="6.2" fill={color === "ivory" ? "#d93b3b" : p.primary} stroke="#7a1818" strokeWidth="1.3" />
            <ellipse cx="0" cy="0" rx="5.1" ry="3.2" fill="#ffd9c4" />
            <circle cx="-1.8" cy="-0.4" r="1.1" fill="#fff2cc" />
            <circle cx="1.8" cy="0.5" r="1.1" fill="#fff2cc" />
          </g>
          <g transform="translate(8, -1) rotate(20)">
            <ellipse cx="0" cy="0" rx="8.4" ry="5.9" fill="#df4242" stroke="#7a1818" strokeWidth="1.3" />
            <ellipse cx="0" cy="0" rx="4.9" ry="3" fill="#ffdfd0" />
            <circle cx="-1.6" cy="0.3" r="1.1" fill="#fff2cc" />
            <circle cx="1.7" cy="-0.4" r="1.1" fill="#fff2cc" />
          </g>
        </g>
      )}
    </g>
  );
}

interface OrnamentIconProps {
  type: OrnamentType;
  color: OrnamentColor;
  size?: number;
  className?: string;
}

export function OrnamentIcon({
  type,
  color,
  size = 44,
  className,
}: OrnamentIconProps) {
  return (
    <svg
      width={size}
      height={Math.round(size * 0.86)}
      viewBox="-26 -22 52 44"
      className={className}
      aria-hidden="true"
    >
      <OrnamentGlyph type={type} color={color} />
    </svg>
  );
}
