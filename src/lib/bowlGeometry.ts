import type { OrnamentView } from "@/types/ornament";

export const MIN_RINGS = 2;
export const STEP_RX = 64;
export const STEP_RY = 46;

export interface SlotLocation {
  slotIndex: number;
  ringIndex: number;
  indexInRing: number;
  x: number;
  y: number;
}

export interface BowlMetrics {
  ringCount: number;
  totalCapacity: number;
  usedSlots: number;
  remainingUntilGrowth: number;
  progressPercent: number;
  brothRx: number;
  brothRy: number;
  outerRx: number;
  outerRy: number;
  bowlDepth: number;
  viewWidth: number;
  viewHeight: number;
  centerX: number;
  centerY: number;
  growthLabel: string;
}

export function getRingCapacity(ringIndex: number): number {
  if (ringIndex <= 0) return 1;
  return 4 * ringIndex + 1;
}

export function getTotalCapacity(ringCount: number): number {
  let sum = 0;
  for (let i = 0; i < ringCount; i++) {
    sum += getRingCapacity(i);
  }
  return sum;
}

export function getRequiredRingCount(
  ornaments: ReadonlyArray<Pick<OrnamentView, "slotIndex">>
): number {
  if (ornaments.length === 0) return MIN_RINGS;

  let maxSlotIndex = -1;
  for (const item of ornaments) {
    if (item.slotIndex > maxSlotIndex) {
      maxSlotIndex = item.slotIndex;
    }
  }

  const effectiveCount = Math.max(ornaments.length, maxSlotIndex + 1);
  let ringCount = MIN_RINGS;
  while (getTotalCapacity(ringCount) <= effectiveCount) {
    ringCount += 1;
  }
  return ringCount;
}

export function getSlotLocation(slotIndex: number): SlotLocation {
  const safeIndex = Math.max(0, Math.floor(slotIndex));
  let ringIndex = 0;
  let remaining = safeIndex;

  while (remaining >= getRingCapacity(ringIndex)) {
    remaining -= getRingCapacity(ringIndex);
    ringIndex += 1;
  }

  const indexInRing = remaining;
  if (ringIndex === 0) {
    return {
      slotIndex: safeIndex,
      ringIndex: 0,
      indexInRing: 0,
      x: 0,
      y: 0,
    };
  }

  const capacity = getRingCapacity(ringIndex);
  const rx = ringIndex * STEP_RX;
  const ry = ringIndex * STEP_RY;
  const phase = ringIndex * 0.45 - Math.PI / 2;
  const angle = phase + (indexInRing / capacity) * Math.PI * 2;

  return {
    slotIndex: safeIndex,
    ringIndex,
    indexInRing,
    x: Math.round(Math.cos(angle) * rx * 10) / 10,
    y: Math.round(Math.sin(angle) * ry * 10) / 10,
  };
}

export function getAllEmptySlots(
  ringCount: number,
  occupiedSlotIndices: ReadonlySet<number>
): SlotLocation[] {
  const total = getTotalCapacity(ringCount);
  const empty: SlotLocation[] = [];
  for (let i = 0; i < total; i++) {
    if (!occupiedSlotIndices.has(i)) {
      empty.push(getSlotLocation(i));
    }
  }
  return empty;
}

export function getGrowthLabel(ringCount: number): string {
  const level = Math.max(1, ringCount - MIN_RINGS + 1);
  if (level === 1) return "Lv.1 작은 떡국";
  if (level === 2) return "Lv.2 곱배기 떡국";
  if (level === 3) return "Lv.3 가족 떡국";
  if (level === 4) return "Lv.4 잔치 떡국";
  return `Lv.${level} 초대형 가마솥 떡국`;
}

export function getBowlMetrics(
  ornaments: ReadonlyArray<Pick<OrnamentView, "slotIndex">>
): BowlMetrics {
  const ringCount = getRequiredRingCount(ornaments);
  const totalCapacity = getTotalCapacity(ringCount);
  const usedSlots = ornaments.length;

  let maxSlotIndex = -1;
  for (const item of ornaments) {
    if (item.slotIndex > maxSlotIndex) {
      maxSlotIndex = item.slotIndex;
    }
  }
  const effectiveCount =
    ornaments.length === 0 ? 0 : Math.max(ornaments.length, maxSlotIndex + 1);
  const prevCapacity =
    ringCount > MIN_RINGS ? getTotalCapacity(ringCount - 1) : 0;
  const bandSpan = Math.max(1, totalCapacity - prevCapacity);
  const bandUsed = Math.max(0, effectiveCount - prevCapacity);
  const remainingUntilGrowth = Math.max(1, totalCapacity - effectiveCount);
  const progressPercent = Math.min(100, Math.round((bandUsed / bandSpan) * 100));

  const brothRx = (ringCount - 1) * STEP_RX + 78;
  const brothRy = (ringCount - 1) * STEP_RY + 58;
  const outerRx = brothRx + 30;
  const outerRy = brothRy + 24;
  const bowlDepth = Math.round(outerRy * 0.56);

  const viewWidth = outerRx * 2 + 160;
  const viewHeight = outerRy * 2 + bowlDepth + 170;

  return {
    ringCount,
    totalCapacity,
    usedSlots,
    remainingUntilGrowth,
    progressPercent,
    brothRx,
    brothRy,
    outerRx,
    outerRy,
    bowlDepth,
    viewWidth,
    viewHeight,
    centerX: viewWidth / 2 - 12,
    centerY: outerRy + 96,
    growthLabel: getGrowthLabel(ringCount),
  };
}
