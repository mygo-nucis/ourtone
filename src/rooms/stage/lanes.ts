export const LANE_COUNTS = [2, 4, 6, 8, 10] as const;
export type LaneCount = typeof LANE_COUNTS[number];
export const DEFAULT_LANE_COUNT: LaneCount = 6;

export const LANE_KEYS: Record<LaneCount, readonly string[]> = {
  2: ['KeyF', 'KeyJ'],
  4: ['KeyD', 'KeyF', 'KeyJ', 'KeyK'],
  6: ['KeyS', 'KeyD', 'KeyF', 'KeyJ', 'KeyK', 'KeyL'],
  8: ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon'],
  10: ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon']
};

export function isLaneCount(count: number): count is LaneCount {
  return LANE_COUNTS.some(value => value === count);
}

export function isWidePlay(count: LaneCount): boolean {
  return count >= 8;
}
