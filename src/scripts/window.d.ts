/**
 * Functions the page's scripts share through `window` instead of imports, so every component script
 * stays inline (an import shared by two scripts becomes a separate file and delays the first paint;
 * DESIGN.md 8.12). `window.pointerLoop` is declared in pointer-loop.ts.
 */
interface Window {
  /** Shows these scroll-reveal blocks at once, with no animation (ui/ScrollReveal). */
  revealNow?: (els: Iterable<HTMLElement>) => void;
}
