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
 * Handcrafted ornament illustration centered at (0, 0) with top hook at (0, -24).
 * Designed to fit neatly inside a ~52x58 box.
 */
export function OrnamentGlyph({ type, color }: OrnamentGlyphProps) {
  const p = COLOR_PALETTE[color];

  return (
    <g>
      {/* Hanging loop & golden cap pin */}
      <circle
        cx="0"
        cy="-23"
        r="3.2"
        fill="none"
        stroke="#f5d36b"
        strokeWidth="1.8"
      />
      <line
        x1="0"
        y1="-19.8"
        x2="0"
        y2="-14"
        stroke="#f5d36b"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {type === "stocking" && (
        <g>
          {/* Main stocking body */}
          <path
            d="M -6 -10 L 9 -10 L 9 6 C 9 13 6 19 -1 20 L -11 21 C -15 21 -18 17 -17 13 C -16 9 -12 8 -8 8 L -6 8 Z"
            fill={p.primary}
            stroke={p.dark}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Heel & toe accents */}
          <path
            d="M -11 21 C -15 21 -18 17 -17 13 C -16 9 -13 8 -10 8 L -10 21 Z"
            fill={p.accent}
            opacity="0.92"
          />
          <circle cx="8" cy="11" r="4.5" fill={p.accent} opacity="0.88" />
          {/* Fluffy white cuff */}
          <rect
            x="-8.5"
            y="-14.5"
            width="20"
            height="7.5"
            rx="3.75"
            fill="#faf6ee"
            stroke="#dfd5c3"
            strokeWidth="1.2"
          />
          {/* Stitched sparkle */}
          <circle cx="1.5" cy="1" r="1.4" fill={p.highlight} opacity="0.8" />
          <path
            d="M -2.5 5.5 L 5.5 5.5"
            stroke={p.accent}
            strokeWidth="1.3"
            strokeDasharray="2 2"
            strokeLinecap="round"
          />
        </g>
      )}

      {type === "star" && (
        <g>
          <path
            d="M 0 -17 L 5.1 -5.8 L 17.4 -4.6 L 8.2 3.8 L 10.7 16 L 0 9.8 L -10.7 16 L -8.2 3.8 L -17.4 -4.6 L -5.1 -5.8 Z"
            fill={p.primary}
            stroke={p.dark}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Inner glossy facet */}
          <path
            d="M 0 -11.5 L 3 -4.5 L 10.5 -3.8 L 4.8 1.5 L 6.3 9 L 0 5.4 L -6.3 9 L -4.8 1.5 L -10.5 -3.8 L -3 -4.5 Z"
            fill={p.highlight}
            opacity="0.5"
          />
          <circle cx="0" cy="-1.5" r="2.6" fill={p.accent} opacity="0.9" />
        </g>
      )}

      {type === "candy-cane" && (
        <g transform="rotate(-12 0 2)">
          {/* Base candy cane stroke */}
          <path
            d="M -7 -6 C -7 -15 8 -15 8 -5 L 8 18"
            fill="none"
            stroke="#faf7f2"
            strokeWidth="8.5"
            strokeLinecap="round"
          />
          {/* Colored stripes */}
          <path
            d="M -7 -6 C -7 -15 8 -15 8 -5 L 8 18"
            fill="none"
            stroke={p.primary}
            strokeWidth="8.5"
            strokeLinecap="butt"
            strokeDasharray="4.5 5.2"
          />
          {/* Soft dark outline accent */}
          <path
            d="M -7 -6 C -7 -15 8 -15 8 -5 L 8 18"
            fill="none"
            stroke={p.dark}
            strokeWidth="1.1"
            strokeLinecap="round"
            opacity="0.35"
          />
          {/* Specular gloss */}
          <path
            d="M 6.2 -5 L 6.2 15"
            fill="none"
            stroke="#ffffff"
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.7"
          />
          {/* Festive mini bow */}
          <path
            d="M 8 -2 C 2 -6 0 1 8 0 C 16 1 14 -6 8 -2 Z"
            fill={p.accent}
            stroke={p.dark}
            strokeWidth="0.9"
          />
          <circle cx="8" cy="-1.5" r="1.8" fill={p.primary} />
        </g>
      )}

      {type === "bauble" && (
        <g>
          {/* Gold crown cap */}
          <rect
            x="-5"
            y="-15.5"
            width="10"
            height="4.5"
            rx="1.2"
            fill="#f5d36b"
            stroke="#a87c1e"
            strokeWidth="1.1"
          />
          {/* Sphere */}
          <circle
            cx="0"
            cy="3"
            r="15"
            fill={p.primary}
            stroke={p.dark}
            strokeWidth="1.6"
          />
          {/* Decorative zig-zag band */}
          <path
            d="M -14.2 3 L -9 -1 L -4 5 L 1 -1 L 6 5 L 11 -1 L 14.2 3"
            fill="none"
            stroke={p.accent}
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="-6" cy="-4.5" r="4" fill={p.highlight} opacity="0.65" />
          <circle cx="-7.5" cy="-6" r="1.6" fill="#ffffff" opacity="0.85" />
          <circle cx="6.5" cy="10.5" r="1.6" fill={p.accent} opacity="0.85" />
          <circle cx="-5.5" cy="10.5" r="1.6" fill={p.accent} opacity="0.85" />
        </g>
      )}

      {type === "gift" && (
        <g>
          {/* Ribbon bow */}
          <path
            d="M 0 -9.5 C -7 -17 -13 -11 -6 -8.5 C -3 -7.5 0 -8.5 0 -9.5 Z"
            fill={p.accent}
            stroke={p.dark}
            strokeWidth="1"
          />
          <path
            d="M 0 -9.5 C 7 -17 13 -11 6 -8.5 C 3 -7.5 0 -8.5 0 -9.5 Z"
            fill={p.accent}
            stroke={p.dark}
            strokeWidth="1"
          />
          {/* Box body */}
          <rect
            x="-13"
            y="-4"
            width="26"
            height="21"
            rx="2.6"
            fill={p.primary}
            stroke={p.dark}
            strokeWidth="1.6"
          />
          {/* Lid */}
          <rect
            x="-15"
            y="-9.5"
            width="30"
            height="6.5"
            rx="2"
            fill={p.highlight}
            stroke={p.dark}
            strokeWidth="1.5"
          />
          {/* Vertical & horizontal ribbons */}
          <rect x="-2.6" y="-9.5" width="5.2" height="26.5" fill={p.accent} />
          <rect x="-13" y="4.2" width="26" height="4.4" fill={p.accent} />
        </g>
      )}

      {type === "bell" && (
        <g>
          {/* Clapper */}
          <circle cx="0" cy="16.5" r="3.8" fill={p.dark} />
          {/* Bell dome */}
          <path
            d="M -14 13 C -11 6 -10 -12 0 -12 C 10 -12 11 6 14 13 Z"
            fill={p.primary}
            stroke={p.dark}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Bottom rim */}
          <rect
            x="-15.5"
            y="11"
            width="31"
            height="4.5"
            rx="2.25"
            fill={p.accent}
            stroke={p.dark}
            strokeWidth="1.2"
          />
          {/* Shine */}
          <path
            d="M -5.5 -6 C -7 0 -7.5 6 -9 9.5"
            fill="none"
            stroke={p.highlight}
            strokeWidth="2.6"
            strokeLinecap="round"
            opacity="0.72"
          />
          {/* Mini top bow */}
          <path
            d="M 0 -12 C -5 -16 -9 -12 -4 -10 C -2 -9.2 0 -11 0 -12 Z"
            fill="#d93848"
          />
          <path
            d="M 0 -12 C 5 -16 9 -12 4 -10 C 2 -9.2 0 -11 0 -12 Z"
            fill="#d93848"
          />
          <circle cx="0" cy="-11.5" r="1.8" fill="#f7d060" />
        </g>
      )}

      {type === "gingerbread" && (
        <g>
          {/* Arms & legs silhouette */}
          <rect
            x="-15.5"
            y="-1.5"
            width="31"
            height="7"
            rx="3.5"
            fill="#c68642"
            stroke="#7d4f20"
            strokeWidth="1.5"
          />
          <rect
            x="-9.5"
            y="6"
            width="7.2"
            height="13.5"
            rx="3.6"
            transform="rotate(14 -6 12)"
            fill="#c68642"
            stroke="#7d4f20"
            strokeWidth="1.5"
          />
          <rect
            x="2.3"
            y="6"
            width="7.2"
            height="13.5"
            rx="3.6"
            transform="rotate(-14 6 12)"
            fill="#c68642"
            stroke="#7d4f20"
            strokeWidth="1.5"
          />
          {/* Torso */}
          <ellipse
            cx="0"
            cy="5.5"
            rx="8.5"
            ry="9.5"
            fill="#c68642"
            stroke="#7d4f20"
            strokeWidth="1.5"
          />
          {/* Head */}
          <circle
            cx="0"
            cy="-7.5"
            r="8.2"
            fill="#c68642"
            stroke="#7d4f20"
            strokeWidth="1.5"
          />
          {/* Eyes & smile */}
          <circle cx="-2.8" cy="-8.8" r="1.3" fill="#2d1908" />
          <circle cx="2.8" cy="-8.8" r="1.3" fill="#2d1908" />
          <path
            d="M -3.2 -4.8 Q 0 -2.2 3.2 -4.8"
            fill="none"
            stroke="#fff7ed"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          {/* Colored bowtie & buttons */}
          <path
            d="M 0 -0.2 L -4.2 -2.2 L -4.2 1.8 Z M 0 -0.2 L 4.2 -2.2 L 4.2 1.8 Z"
            fill={p.primary}
          />
          <circle cx="0" cy="-0.2" r="1.2" fill={p.accent} />
          <circle cx="0" cy="5.2" r="1.8" fill={p.primary} />
          <circle cx="0" cy="9.8" r="1.8" fill={p.accent} />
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
      height={Math.round(size * 1.1)}
      viewBox="-24 -28 48 54"
      className={className}
      aria-hidden="true"
    >
      <OrnamentGlyph type={type} color={color} />
    </svg>
  );
}
