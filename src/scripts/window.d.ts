/**
 * Functions the page's scripts share through `window` instead of imports, so every component script
 * stays inline (an import shared by two scripts becomes a separate file and delays the first paint;
 * DESIGN.md 8.12). `window.pointerLoop` is declared in pointer-loop.ts.
 */
interface Window {
  /** Shows these scroll-reveal blocks at once, with no animation (ui/ScrollReveal). */
  revealNow?: (els: Iterable<HTMLElement>) => void;
  /** The scroll lock for the menu and the overlay (Base.astro's head script, DESIGN.md 8.31). */
  scrollLock?: {
    /** The page's position while locked, null otherwise. */
    y: number | null;
    /** Pins the page where it is. */
    hold(): void;
    /** Moves the locked page behind (to a page y). */
    moveTo(y: number): void;
    /** Unpins it and puts it back at y in the same task. */
    release(): void;
  };
}
