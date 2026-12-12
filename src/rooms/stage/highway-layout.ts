export type HighwayStyle = 'classic' | 'split';

export interface Rail {
  x: number;
  w: number;
  laneStart: number;
  firstLane: number;
  lastLane: number;
}

interface HighwayLayout {
  rails: Rail[];
  laneWidth: number;
  frame: number;
}

export function highwayLayout(bounds: { x: number; w: number }, lanes: number, margin: number, style: HighwayStyle, compact: boolean): HighwayLayout {
  if (style === 'classic') {
    const rails = [{ ...bounds, laneStart: bounds.x + margin, firstLane: 0, lastLane: lanes - 1 }];
    return { rails, laneWidth: (bounds.w - 2 * margin) / lanes, frame: 0 };
  }
  // Bring the rails inward without changing the width of either playable group.
  const referenceGap = bounds.w * (compact ? .11 : .15);
  const gap = referenceGap * .5;
  const frame = compact ? 5 : 7, half = lanes / 2, span = (bounds.w - referenceGap) / 2;
  const w = span - 2 * frame, inset = margin * (compact ? .45 : .35);
  const left = bounds.x + (referenceGap - gap) / 2 + frame, right = left + span + gap;
  const rails = [
    { x: left, w, laneStart: left + inset, firstLane: 0, lastLane: half - 1 },
    { x: right, w, laneStart: right + inset, firstLane: half, lastLane: lanes - 1 }
  ];
  return { rails, laneWidth: (w - 2 * inset) / half, frame };
}

export function laneCenter(highway: HighwayLayout, lane: number): number {
  const [left, right] = highway.rails;
  const rail = right && lane >= right.firstLane ? right : left;
  return rail.laneStart + (lane - rail.firstLane + .5) * highway.laneWidth;
}

/** 小数部分保留滑动余量，触屏和鼠标可沿用同一套换轨阈值。 */
export function lanePosition(highway: HighwayLayout, x: number): number | null {
  const [left, right] = highway.rails;
  if (!right) return (x - left.laneStart) / highway.laneWidth;
  const rail = x <= left.x + left.w + highway.frame ? left : x >= right.x - highway.frame ? right : null;
  if (!rail) return null;
  // 两侧的边框仍属于各自最近的轨道，内侧边框的点击也不能跨到另一组。
  const lane = rail.firstLane + (x - rail.laneStart) / highway.laneWidth;
  return Math.max(rail.firstLane, Math.min(rail.lastLane + .5, lane));
}
