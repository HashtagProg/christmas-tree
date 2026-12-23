import type { OrnamentMessage } from "@/types/ornament";

export const MIN_TIERS = 2;
export const VIEW_WIDTH = 720;
export const CENTER_X = VIEW_WIDTH / 2;
export const TOP_PADDING = 96;
export const TIER_STEP_Y = 92;
export const TIER_HEIGHT = 136;

export interface TierBounds {
  tierIndex: number;
  topY: number;
  bottomY: number;
  width: number;
  leftX: number;
  rightX: number;
  centerX: number;
}

export interface SlotLocation {
  slotIndex: number;
  tierIndex: number;
  indexInTier: number;
  x: number;
  y: number;
}

export interface TrunkRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface TreeMetrics {
  tierCount: number;
  totalCapacity: number;
  usedSlots: number;
  remainingUntilGrowth: number;
  progressPercent: number;
  viewWidth: number;
  viewHeight: number;
  trunkRect: TrunkRect;
  tiers: TierBounds[];
  growthLabel: string;
}

const PRESET_TIER_WIDTHS = [176, 264, 352, 432, 500, 556];

export function getTierCapacity(tierIndex: number): number {
  if (tierIndex <= 0) return 2;
  if (tierIndex === 1) return 4;
  if (tierIndex === 2) return 6;
  if (tierIndex === 3) return 8;
  return Math.min(12, 8 + (tierIndex - 3));
}

export function getTotalCapacity(tierCount: number): number {
  let sum = 0;
  for (let i = 0; i < tierCount; i++) {
    sum += getTierCapacity(i);
  }
  return sum;
}

export function getRequiredTierCount(
  ornaments: ReadonlyArray<Pick<OrnamentMessage, "slotIndex">>
): number {
  if (ornaments.length === 0) return MIN_TIERS;

  let maxSlotIndex = -1;
  for (const item of ornaments) {
    if (item.slotIndex > maxSlotIndex) {
      maxSlotIndex = item.slotIndex;
    }
  }

  const effectiveCount = Math.max(ornaments.length, maxSlotIndex + 1);
  let tierCount = MIN_TIERS;
  while (getTotalCapacity(tierCount) <= effectiveCount) {
    tierCount += 1;
  }
  return tierCount;
}

export function getTierBounds(tierIndex: number): TierBounds {
  const width =
    tierIndex < PRESET_TIER_WIDTHS.length
      ? PRESET_TIER_WIDTHS[tierIndex]
      : Math.min(640, PRESET_TIER_WIDTHS[PRESET_TIER_WIDTHS.length - 1] + (tierIndex - 5) * 16);

  const topY = TOP_PADDING + tierIndex * TIER_STEP_Y;
  const bottomY = topY + TIER_HEIGHT;
  const half = width / 2;

  return {
    tierIndex,
    topY,
    bottomY,
    width,
    leftX: CENTER_X - half,
    rightX: CENTER_X + half,
    centerX: CENTER_X,
  };
}

export function getSlotLocation(slotIndex: number): SlotLocation {
  const safeIndex = Math.max(0, Math.floor(slotIndex));
  let tierIndex = 0;
  let remaining = safeIndex;

  while (remaining >= getTierCapacity(tierIndex)) {
    remaining -= getTierCapacity(tierIndex);
    tierIndex += 1;
  }

  const capacity = getTierCapacity(tierIndex);
  const indexInTier = remaining;
  const bounds = getTierBounds(tierIndex);

  // Visible lower-middle evergreen band (avoiding the area overlapped by the tier above)
  const visibleBandTop = tierIndex === 0 ? bounds.topY + 54 : bounds.topY + 58;
  const visibleBandBottom = bounds.bottomY - 24;
  const midY = (visibleBandTop + visibleBandBottom) / 2;

  // Inner horizontal margin grows proportionally so ornaments sit securely inside the foliage
  const horizontalMargin = Math.max(38, bounds.width * (tierIndex === 0 ? 0.24 : 0.14));
  const usableHalf = Math.max(24, bounds.width / 2 - horizontalMargin);

  let x = CENTER_X;
  let y = midY;

  if (capacity === 1) {
    x = CENTER_X;
    y = midY;
  } else if (capacity <= 4) {
    const t = indexInTier / (capacity - 1);
    x = CENTER_X - usableHalf + t * usableHalf * 2;
    // Slight gentle arc following the scalloped pine edge
    const norm = (t - 0.5) * 2;
    y = midY + (1 - norm * norm) * 8;
  } else {
    // Staggered two-row wave layout for fuller tiers so ornaments never overlap
    const t = indexInTier / (capacity - 1);
    x = CENTER_X - usableHalf + t * usableHalf * 2;
    const isEven = indexInTier % 2 === 0;
    const baseRowY = isEven ? visibleBandTop + 14 : visibleBandBottom - 10;
    const norm = (t - 0.5) * 2;
    y = baseRowY + (1 - norm * norm) * 6;
  }

  return {
    slotIndex: safeIndex,
    tierIndex,
    indexInTier,
    x: Math.round(x * 10) / 10,
    y: Math.round(y * 10) / 10,
  };
}

export function getAllEmptySlots(
  tierCount: number,
  occupiedSlotIndices: ReadonlySet<number>
): SlotLocation[] {
  const total = getTotalCapacity(tierCount);
  const empty: SlotLocation[] = [];
  for (let i = 0; i < total; i++) {
    if (!occupiedSlotIndices.has(i)) {
      empty.push(getSlotLocation(i));
    }
  }
  return empty;
}

export function getGrowthLabel(tierCount: number): string {
  const level = Math.max(1, tierCount - MIN_TIERS + 1);
  if (level === 1) return `Lv.1 아기 트리`;
  if (level === 2) return `Lv.2 자라는 트리`;
  if (level === 3) return `Lv.3 풍성한 트리`;
  if (level === 4) return `Lv.4 반짝이는 큰 트리`;
  return `Lv.${level} 초대형 트리`;
}

export function getTreeMetrics(
  ornaments: ReadonlyArray<Pick<OrnamentMessage, "slotIndex">>
): TreeMetrics {
  const tierCount = getRequiredTierCount(ornaments);
  const totalCapacity = getTotalCapacity(tierCount);
  const usedSlots = ornaments.length;

  let maxSlotIndex = -1;
  for (const item of ornaments) {
    if (item.slotIndex > maxSlotIndex) {
      maxSlotIndex = item.slotIndex;
    }
  }
  const effectiveCount = ornaments.length === 0 ? 0 : Math.max(ornaments.length, maxSlotIndex + 1);
  const prevCapacity = tierCount > MIN_TIERS ? getTotalCapacity(tierCount - 1) : 0;
  const bandSpan = Math.max(1, totalCapacity - prevCapacity);
  const bandUsed = Math.max(0, effectiveCount - prevCapacity);
  const remainingUntilGrowth = Math.max(1, totalCapacity - effectiveCount);
  const progressPercent = Math.min(100, Math.round((bandUsed / bandSpan) * 100));

  const tiers: TierBounds[] = [];
  for (let i = 0; i < tierCount; i++) {
    tiers.push(getTierBounds(i));
  }

  const lastTier = tiers[tiers.length - 1];
  const trunkWidth = Math.min(88, Math.max(46, Math.round(lastTier.width * 0.14)));
  const trunkHeight = Math.min(88, 52 + (tierCount - MIN_TIERS) * 6);
  const trunkRect: TrunkRect = {
    x: CENTER_X - trunkWidth / 2,
    y: lastTier.bottomY - 10,
    width: trunkWidth,
    height: trunkHeight,
  };

  const viewHeight = trunkRect.y + trunkRect.height + 76;

  return {
    tierCount,
    totalCapacity,
    usedSlots,
    remainingUntilGrowth,
    progressPercent,
    viewWidth: VIEW_WIDTH,
    viewHeight,
    trunkRect,
    tiers,
    growthLabel: getGrowthLabel(tierCount),
  };
}
