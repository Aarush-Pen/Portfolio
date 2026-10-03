/**
 * The color names a project's content file (and M10b's Pages CMS form) can use (DESIGN.md 8.15).
 * One vocabulary for both fields; every name is a palette token. No CSS imports here, so
 * content.config.ts can read it too.
 */

/** A card's `accent`: tints its glare, ring and tags. No blue (Live demo, LinkedIn), green or yellow. */
export const projectAccents = ['violet', 'pink', 'aqua', 'orange', 'rose'] as const;
export type ProjectAccent = (typeof projectAccents)[number];

/**
 * The title shimmer's two band colors (`shimmerFrom`, `shimmerTo`): the accent names plus blue, each
 * mapped to its --color-* token. The build warns when a pair drops under 4.5:1 (src/lib/shimmer.ts).
 */
export const shimmerTokens = {
  violet: 'accent',
  blue: 'accent-2',
  aqua: 'accent-3',
  pink: 'accent-4',
  orange: 'project-orange',
  rose: 'project-rose',
} as const;
export type ShimmerName = keyof typeof shimmerTokens;
export const shimmerNames = Object.keys(shimmerTokens) as [ShimmerName, ...ShimmerName[]];
