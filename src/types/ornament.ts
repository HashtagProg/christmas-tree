export type OrnamentType =
  | "stocking"
  | "star"
  | "candy-cane"
  | "bauble"
  | "gift"
  | "bell"
  | "gingerbread";

export type OrnamentColor =
  | "crimson"
  | "gold"
  | "emerald"
  | "royal"
  | "rose"
  | "ivory";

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
 * Server-side stored ornament record.
 * NEVER send authorTokenHash to the client.
 */
export interface OrnamentRecord {
  id: string;
  author: string;
  message: string;
  type: OrnamentType;
  color: OrnamentColor;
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
  "stocking",
  "star",
  "candy-cane",
  "bauble",
  "gift",
  "bell",
  "gingerbread",
];

export const ORNAMENT_COLORS: OrnamentColor[] = [
  "crimson",
  "gold",
  "emerald",
  "royal",
  "rose",
  "ivory",
];

export const ORNAMENT_META: Record<OrnamentType, OrnamentMetaItem> = {
  stocking: {
    type: "stocking",
    label: "양말",
    description: "소원을 담는 포근한 양말",
  },
  star: {
    type: "star",
    label: "별",
    description: "밤하늘처럼 반짝이는 별",
  },
  "candy-cane": {
    type: "candy-cane",
    label: "지팡이 사탕",
    description: "달콤한 줄무늬 막대 사탕",
  },
  bauble: {
    type: "bauble",
    label: "오너먼트 볼",
    description: "반짝이는 크리스마스 구슬",
  },
  gift: {
    type: "gift",
    label: "선물 상자",
    description: "리본을 묶은 깜짝 선물",
  },
  bell: {
    type: "bell",
    label: "황금 종",
    description: "기쁜 소식을 알리는 종",
  },
  gingerbread: {
    type: "gingerbread",
    label: "진저브레드",
    description: "귀여운 쿠키 인형 장식",
  },
};

export const COLOR_PALETTE: Record<OrnamentColor, ColorPaletteItem> = {
  crimson: {
    id: "crimson",
    label: "크림슨 레드",
    primary: "#d93848",
    dark: "#921b28",
    accent: "#f7d060",
    highlight: "#ff8c96",
  },
  gold: {
    id: "gold",
    label: "골드",
    primary: "#f2b830",
    dark: "#b07410",
    accent: "#fff3c4",
    highlight: "#ffe48a",
  },
  emerald: {
    id: "emerald",
    label: "에메랄드",
    primary: "#1fa173",
    dark: "#0e5e43",
    accent: "#f5d36b",
    highlight: "#6fe0b6",
  },
  royal: {
    id: "royal",
    label: "로얄 블루",
    primary: "#3674d9",
    dark: "#1d428a",
    accent: "#e5f0ff",
    highlight: "#89b7ff",
  },
  rose: {
    id: "rose",
    label: "로즈 핑크",
    primary: "#e06299",
    dark: "#9c305e",
    accent: "#ffe6a8",
    highlight: "#ffa6cd",
  },
  ivory: {
    id: "ivory",
    label: "스노우 아이보리",
    primary: "#f2ece1",
    dark: "#bfb29c",
    accent: "#d93848",
    highlight: "#ffffff",
  },
};

export function isValidOrnamentType(value: unknown): value is OrnamentType {
  return (
    typeof value === "string" &&
    ORNAMENT_TYPES.includes(value as OrnamentType)
  );
}

export function isValidOrnamentColor(value: unknown): value is OrnamentColor {
  return (
    typeof value === "string" &&
    ORNAMENT_COLORS.includes(value as OrnamentColor)
  );
}
