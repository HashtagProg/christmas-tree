export type OrnamentType =
  | "tteok"
  | "scallion"
  | "egg"
  | "mandu"
  | "seaweed"
  | "beef"
  | "chili";

export type OrnamentColor =
  | "ivory"
  | "gold"
  | "emerald"
  | "crimson"
  | "rose"
  | "royal";

export type StorageMode = "blob" | "redis" | "local" | "unconfigured";

export interface OrnamentMetaItem {
  type: OrnamentType;
  label: string;
  description: string;
}

export interface ColorPaletteItem {
  id: OrnamentColor;
  label: string;
  primary: string;
  dark: string;
  accent: string;
  highlight: string;
}

/**
 * Server-side stored garnish record.
 * NEVER send authorTokenHash to the client.
 */
export interface OrnamentRecord {
  id: string;
  author: string;
  message: string;
  type: OrnamentType | string;
  color: OrnamentColor | string;
  slotIndex: number;
  jitterX: number;
  jitterY: number;
  rotation: number;
  createdAt: string;
  updatedAt?: string;
  authorTokenHash?: string;
}

/**
 * Sanitized client-facing DTO returned by SSR and API routes.
 * When canRead is false, author and message are strictly null.
 */
export interface OrnamentView {
  id: string;
  author: string | null;
  message: string | null;
  type: OrnamentType;
  color: OrnamentColor;
  slotIndex: number;
  jitterX: number;
  jitterY: number;
  rotation: number;
  createdAt: string;
  updatedAt?: string;
  isOwner: boolean;
  canRead: boolean;
  canEdit: boolean;
}

export type OrnamentMessage = OrnamentView;

export interface CreateOrnamentInput {
  author: string;
  message: string;
  type: OrnamentType;
  color: OrnamentColor;
}

export interface UpdateOrnamentInput {
  id: string;
  author: string;
  message: string;
  type: OrnamentType;
  color: OrnamentColor;
}

export const ORNAMENT_TYPES: OrnamentType[] = [
  "tteok",
  "scallion",
  "egg",
  "mandu",
  "seaweed",
  "beef",
  "chili",
];

export const ORNAMENT_COLORS: OrnamentColor[] = [
  "ivory",
  "gold",
  "emerald",
  "crimson",
  "rose",
  "royal",
];

export const ORNAMENT_META: Record<OrnamentType, OrnamentMetaItem> = {
  tteok: {
    type: "tteok",
    label: "떡",
    description: "쫄깃하고 담백한 가래떡",
  },
  scallion: {
    type: "scallion",
    label: "파",
    description: "향긋하게 송송 썬 대파",
  },
  egg: {
    type: "egg",
    label: "계란",
    description: "고소한 황금빛 계란 지단",
  },
  mandu: {
    type: "mandu",
    label: "만두",
    description: "속이 꽉 찬 통통한 왕만두",
  },
  seaweed: {
    type: "seaweed",
    label: "김",
    description: "바삭하고 고소한 구운 김 가루",
  },
  beef: {
    type: "beef",
    label: "소고기",
    description: "진한 풍미를 더하는 양지 소고기",
  },
  chili: {
    type: "chili",
    label: "홍고추",
    description: "새해 복을 부르는 붉은 홍고추",
  },
};

export const COLOR_PALETTE: Record<OrnamentColor, ColorPaletteItem> = {
  ivory: {
    id: "ivory",
    label: "백옥",
    primary: "#f7f1e3",
    dark: "#a8987b",
    accent: "#fffcf5",
    highlight: "#ffffff",
  },
  gold: {
    id: "gold",
    label: "황금",
    primary: "#f2c14e",
    dark: "#a67517",
    accent: "#fff5d1",
    highlight: "#ffe89e",
  },
  emerald: {
    id: "emerald",
    label: "비취",
    primary: "#439962",
    dark: "#1f5934",
    accent: "#c5ebd1",
    highlight: "#84cc9e",
  },
  crimson: {
    id: "crimson",
    label: "홍매",
    primary: "#d64545",
    dark: "#8a1e1e",
    accent: "#ffd9c9",
    highlight: "#f28585",
  },
  rose: {
    id: "rose",
    label: "연분홍",
    primary: "#e685a3",
    dark: "#99415e",
    accent: "#fff0f4",
    highlight: "#ffbfd3",
  },
  royal: {
    id: "royal",
    label: "청자",
    primary: "#5b89a6",
    dark: "#2d5169",
    accent: "#d9ecf7",
    highlight: "#9fc6de",
  },
};

const LEGACY_TYPE_MAP: Record<string, OrnamentType> = {
  stocking: "tteok",
  star: "egg",
  "candy-cane": "scallion",
  bauble: "mandu",
  gift: "seaweed",
  bell: "beef",
  gingerbread: "chili",
};

export function isValidOrnamentType(value: unknown): value is OrnamentType {
  return (
    typeof value === "string" && ORNAMENT_TYPES.includes(value as OrnamentType)
  );
}

export function isValidOrnamentColor(value: unknown): value is OrnamentColor {
  return (
    typeof value === "string" &&
    ORNAMENT_COLORS.includes(value as OrnamentColor)
  );
}

export function normalizeOrnamentType(value: unknown): OrnamentType {
  if (isValidOrnamentType(value)) return value;
  if (typeof value === "string" && value in LEGACY_TYPE_MAP) {
    return LEGACY_TYPE_MAP[value];
  }
  return "tteok";
}

export function normalizeOrnamentColor(value: unknown): OrnamentColor {
  if (isValidOrnamentColor(value)) return value;
  return "ivory";
}
