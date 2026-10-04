/**
 * Counts for the page, formatted at build time with plain arithmetic (not Intl), so every build machine
 * writes the same text.
 */

/**
 * A short count like GitHub's: 950, 1.2k, 15.3k, 153k, 1.2M. One decimal under 100 of a unit, none
 * from there. Rounded down, so it never says more than the count.
 */
export function shortCount(n: number): string {
  if (n < 1_000) return String(n);
  if (n < 100_000) return `${Math.floor(n / 100) / 10}k`;
  if (n < 1_000_000) return `${Math.floor(n / 1_000)}k`;
  if (n < 100_000_000) return `${Math.floor(n / 100_000) / 10}M`;
  return `${Math.floor(n / 1_000_000)}M`;
}

/** The exact count with thousands separators: 1,200. */
export function fullCount(n: number): string {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}
