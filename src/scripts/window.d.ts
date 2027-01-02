/**
 * Functions the page's scripts share through `window` instead of imports, so every component script
 * stays inline (an import shared by two scripts becomes a separate file and delays the first paint;
 * DESIGN.md 8.12). `window.pointerLoop` is declared in pointer-loop.ts.
 */
interface Window {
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
  /** Downloads Lenis (ui/SmoothScroll.astro). */
  loadLenis?: () => Promise<typeof import('lenis')>;
  /** Lenis, easing the wheel (ui/SmoothScroll.astro, DESIGN.md 8.53). Missing until the page has loaded, and for
      touch and reduced motion. */
  smoothScroll?: import('lenis').default;
  /** How the visitor last acted: a key, or a pointer (mouse, pen or touch). Base.astro's head script. */
  lastInput?: () => 'key' | 'pointer';
  /** Focuses an element with or without the focus ring (DESIGN.md 8.21). Base.astro's head script. */
  focusWith?: (target: HTMLElement, ring: boolean) => void;
  /** Changes the theme, to the other one by default, and remembers it; fires `themechange` on window. Base.astro's head script. */
  setTheme?: (theme?: 'light' | 'dark') => void;
}
