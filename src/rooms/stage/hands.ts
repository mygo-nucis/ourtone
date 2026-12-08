import { handFromName, type Hand } from '../../lib/music/hand-label';
import type { Part } from '../../lib/music/song';

const PIANO_PRESETS = new Set(['piano', 'egrand', 'epiano']);
const BEAM_WIDTH = 24;
const COMFORTABLE_SPAN = 10;

export function handOfPart(part: Part): Hand | undefined {
  const { hand, name } = part.data;
  if (hand === 'left' || hand === 'right') return hand;
  return handFromName(`${name.en} ${name.zh}`);
}

export function supportsHandSeparation(parts: Part[]): boolean {
  if (!parts.length || parts.some(p => p.drums || p.audio)) return false;
  if (parts.length > 1) return parts.every(p => handOfPart(p));
  const p = parts[0];
  return !!handOfPart(p) || p.data.role === 'piano' || PIANO_PRESETS.has(p.data.preset);
}

interface Position { pitch: number; time: number }
interface State {
  cost: number;
  left: Position | null;
  right: Position | null;
  prev: State | null;
  cut: number;
  crossed: boolean;
}
interface Range { pitch: number; span: number; size: number }

function motion(range: Range | null, prev: Position | null, time: number, home: number): number {
  if (!range) return 0;
  // Make register a soft preference. A longer rest gives the hand time to move further.
  const move = prev ? Math.abs(range.pitch - prev.pitch) / (1 + 3 * (time - prev.time)) : 0;
  return Math.abs(range.pitch - home) * .2 + move * .65 +
    Math.max(0, range.span - COMFORTABLE_SPAN) * .9 + Math.max(0, range.size - 5) * 2;
}

/** Keep the cheapest paths across onsets so a line that crosses middle C can stay with the same hand. */
export function splitHands(part: Part, onsets: number[][]): { left: number[]; right: number[] } {
  const pitches = part.pitch.slice().sort();
  const leftHome = pitches[Math.floor(pitches.length * .2)], rightHome = pitches[Math.floor(pitches.length * .8)];
  const groups = onsets.map(g => [...g].sort((a, b) => part.pitch[a] - part.pitch[b] || a - b));
  let beam: State[] = [{ cost: 0, left: null, right: null, prev: null, cut: 0, crossed: false }];
  for (let g = 0; g < groups.length; g++) {
    const group = groups[g], time = part.start[onsets[g][0]];
    const range = (a: number, b: number): Range | null => a === b ? null : {
      pitch: (part.pitch[group[(a + b - 1) >> 1]] + part.pitch[group[(a + b) >> 1]]) / 2,
      span: part.pitch[group[b - 1]] - part.pitch[group[a]], size: b - a
    };
    const next = new Map<string, State>();
    for (let cut = 0; cut <= group.length; cut++) {
      if (cut > 0 && cut < group.length && part.pitch[group[cut - 1]] === part.pitch[group[cut]]) continue;
      const low = range(0, cut), high = range(cut, group.length);
      const directions = low && high ? [false, true] : [false];
      for (const crossed of directions) {
        const left = crossed ? high : low, right = crossed ? low : high;
        const leftPos = left && { pitch: left.pitch, time }, rightPos = right && { pitch: right.pitch, time };
        const crossing = crossed && left && right ? 1 + (left.pitch - right.pitch) * .2 : 0;
        for (const prev of beam) {
          const l = leftPos ?? prev.left, r = rightPos ?? prev.right;
          const cost = prev.cost + motion(left, prev.left, time, leftHome) + motion(right, prev.right, time, rightHome) + crossing;
          // Future transitions depend only on the last position of each hand.
          const key = `${l?.pitch}:${l?.time}/${r?.pitch}:${r?.time}`;
          const incumbent = next.get(key);
          if (!incumbent || cost < incumbent.cost) next.set(key, { cost, left: l, right: r, prev, cut, crossed });
        }
      }
    }
    beam = [...next.values()].sort((a, b) => a.cost - b.cost).slice(0, BEAM_WIDTH);
  }
  const left: number[] = [], right: number[] = [];
  let state = beam[0];
  for (let i = groups.length - 1; i >= 0 && state.prev; i--, state = state.prev) {
    groups[i].forEach((note, j) => ((j < state.cut) !== state.crossed ? left : right).push(note));
  }
  // buildChart uses original time order and note identities to coordinate with the backing track.
  return { left: left.sort((a, b) => a - b), right: right.sort((a, b) => a - b) };
}
