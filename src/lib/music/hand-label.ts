export type Hand = 'left' | 'right';

/** Track names can explicitly identify a piano hand even when the part's display name is inferred later. */
export function handFromName(name: string): Hand | undefined {
  const text = name.normalize('NFKC');
  const left = /\b(?:left[\s_-]*hand|l[.\s_-]*h\.?)\b|左手/i.test(text.replaceAll('_', ' '));
  const right = /\b(?:right[\s_-]*hand|r[.\s_-]*h\.?)\b|右手/i.test(text.replaceAll('_', ' '));
  if (left !== right) return left ? 'left' : 'right';
}
