/**
 * First-scroll entrances (DESIGN.md 8.39, polish 2i). Every section plays the same opening: its eyebrow
 * at 0, its heading one --stagger-intro later, and the rest from two steps in (BODY). Each piece's start
 * within its section is a `--reveal-at` style written from the motion tokens; ui/ScrollReveal.astro
 * plays a section's pieces that arrive together from the earliest one's start.
 */

/** Where a section's body starts: after the eyebrow and the heading. */
export const BODY = 'var(--stagger-intro) * 2';

/** Steps past this share the last one's start, so a long list never drags (9c's eight steps). */
export const MAX_STEPS = 8;

/** The style giving a piece its start, e.g. revealAt(BODY, 'var(--stagger-card) * 2'). */
export const revealAt = (...terms: string[]) => `--reveal-at: calc(${terms.join(' + ')})`;
