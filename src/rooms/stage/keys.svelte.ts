import { DEFAULT_LANE_COUNT, LANE_COUNTS, LANE_KEYS, type LaneCount } from './lanes';

/* play mode's six keys: S D F J K L unless the player has chosen others. they are kept as physical keys (KeyboardEvent
   code), so a keyboard layout's letters don't move them. only letters, digits and the plain punctuation keys can be
   taken: Space, Esc, the arrows and [ ] keep their own jobs. */
const OK = /^(Key[A-Z]|Digit[0-9]|Numpad[0-9]|Semicolon|Quote|Comma|Period|Slash|Backslash|Minus|Equal|Backquote)$/;
const SIGN: Record<string, string> = { Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', Backslash: '\\', Minus: '-', Equal: '=', Backquote: '`' };
export const keyLabel = (code: string) =>
  code.startsWith('Key') ? code.slice(3) : code.startsWith('Digit') ? code.slice(5) : code.startsWith('Numpad') ? code.slice(6) : SIGN[code] ?? code;

function load(storageKey: string, defaults: readonly string[]): string[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
    if (Array.isArray(v) && v.length === defaults.length && v.every(c => typeof c === 'string' && OK.test(c)) && new Set(v).size === v.length) return v;
  } catch { /* storage blocked, or nothing saved */ }
  return [...defaults];
}

class Keys {
  codes = $state<string[]>([]);
  private storageKey: string;
  private defaults: readonly string[];
  constructor(count: LaneCount) {
    this.storageKey = count === DEFAULT_LANE_COUNT ? 'ut-keys' : `ut-keys-${count}`;
    this.defaults = LANE_KEYS[count];
    this.codes = load(this.storageKey, this.defaults);
  }
  /** the lane a key plays, or -1 */
  lane(code: string) { return this.codes.indexOf(code); }
  label(l: number) { return keyLabel(this.codes[l]); }
  get custom() { return this.codes.some((c, i) => c !== this.defaults[i]); }
  can(code: string) { return OK.test(code); }
  /** gives lane l the key; a lane that had it takes l's old one, so the six stay distinct */
  set(l: number, code: string) {
    const c = [...this.codes], o = c.indexOf(code);
    if (o >= 0) c[o] = c[l];
    c[l] = code;
    this.codes = c; this.save();
  }
  reset() { this.codes = [...this.defaults]; this.save(); }
  private save() {
    try { if (this.custom) localStorage.setItem(this.storageKey, JSON.stringify(this.codes)); else localStorage.removeItem(this.storageKey); } catch { /* storage blocked */ }
  }
}
const layouts = new Map(LANE_COUNTS.map(count => [count, new Keys(count)]));
export const keysFor = (count: LaneCount) => layouts.get(count)!;
