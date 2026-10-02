/**
 * One requestAnimationFrame loop for every pointer-driven effect (DESIGN.md 8.12): the background's
 * grid glow now, card tilt and magnetic links in M9b.
 *
 * - Passive listeners only: pointer moves (mouse and pen), the pointer leaving the window, scroll.
 *   Each one wakes the loop; it sleeps again once every subscriber's frame() says it has settled, so
 *   an idle pointer costs nothing. It never runs while the tab is hidden.
 * - measure() is where a subscriber reads layout (sizes, positions) and caches it: on subscribe,
 *   when the pointer enters its element, and whenever the page changes size. Never in frame().
 * - frame() reads the cached numbers and the pointer, and writes only CSS custom properties and
 *   transforms.
 * - The background's script is the only one that imports this module, and it publishes it as
 *   `window.pointerLoop`. Other components' scripts (the project cards) use that instead of importing
 *   it: a script with imports can't be inlined, and external component scripts cost the page's first
 *   paint (M9a: FCP 1.2 s to 1.7 s; M9b: to 1.6 s). Module scripts run in document order and the
 *   background comes first in <body>, so it's there when theirs run.
 */

export interface PointerState {
  /** Pointer position in viewport (client) pixels. */
  x: number;
  y: number;
  /** False until the first move, and after the pointer leaves the window. */
  inside: boolean;
  /** Page scroll, kept up to date from scroll events (reading it in a frame could force layout). */
  scrollX: number;
  scrollY: number;
}

export interface Subscriber {
  /** Its measure() also runs when the pointer enters this element. */
  element?: Element;
  /** Reads and caches layout. */
  measure?: () => void;
  /** One frame. `dt` is the time since the last frame in ms (capped at 100). Return true to get
      another frame without a new event, e.g. while a value is still easing toward its target. */
  frame: (pointer: Readonly<PointerState>, dt: number) => boolean;
}

const state: PointerState = { x: 0, y: 0, inside: false, scrollX: 0, scrollY: 0 };
const subscribers = new Set<Subscriber>();
let raf = 0;
let last = 0;
let listening = false;

function tick(now: number) {
  raf = 0;
  const dt = last ? Math.min(now - last, 100) : 1000 / 60;
  last = now;
  let again = false;
  for (const subscriber of subscribers) if (subscriber.frame(state, dt)) again = true;
  if (again) raf = requestAnimationFrame(tick);
  else last = 0;
}

/** Asks for a frame. Cheap to call often: it schedules at most one. */
export function wake() {
  if (!raf && subscribers.size > 0 && !document.hidden) raf = requestAnimationFrame(tick);
}

function measureAll() {
  state.scrollX = window.scrollX;
  state.scrollY = window.scrollY;
  for (const subscriber of subscribers) subscriber.measure?.();
  wake();
}

function listen() {
  listening = true;
  const passive = { passive: true } as const;

  addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType === 'touch') return;
      state.x = event.clientX;
      state.y = event.clientY;
      state.inside = true;
      wake();
    },
    passive,
  );

  // relatedTarget is null when the pointer leaves the window itself.
  document.addEventListener(
    'pointerout',
    (event) => {
      if (event.relatedTarget || event.pointerType === 'touch') return;
      state.inside = false;
      wake();
    },
    passive,
  );

  addEventListener(
    'scroll',
    () => {
      state.scrollX = window.scrollX;
      state.scrollY = window.scrollY;
      wake();
    },
    passive,
  );

  // Fires after layout whenever the page's size changes: window resizes, fonts swapping in.
  new ResizeObserver(measureAll).observe(document.documentElement);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
    } else {
      wake();
    }
  });
}

/** Adds an effect to the loop. Returns a function that removes it. */
export function subscribe(subscriber: Subscriber): () => void {
  if (!listening) listen();
  subscribers.add(subscriber);
  state.scrollX = window.scrollX;
  state.scrollY = window.scrollY;
  subscriber.measure?.();

  const onEnter = () => {
    subscriber.measure?.();
    wake();
  };
  subscriber.element?.addEventListener('pointerenter', onEnter, { passive: true });
  wake();

  return () => {
    subscribers.delete(subscriber);
    subscriber.element?.removeEventListener('pointerenter', onEnter);
  };
}

export interface PointerLoop {
  subscribe: typeof subscribe;
  wake: typeof wake;
}

declare global {
  interface Window {
    /** The page's one pointer loop, for scripts that can't import it (see above). */
    pointerLoop?: PointerLoop;
  }
}

window.pointerLoop = { subscribe, wake };
