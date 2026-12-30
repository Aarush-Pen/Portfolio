/**
 * Puts the projects built with a technology first in the All projects overlay (DESIGN.md 8.19, 8.21).
 * all-projects.ts is the only importer, and Projects.astro's script the only one of that, so this stays
 * inside that inline script (8.12).
 *
 * - The state is an attribute on <html> (`data-all-tech`). Build-generated CSS orders the cards from it, so
 *   a shared link is right from the first paint; this moves the <li>s in the DOM to match, so the tab order
 *   and screen readers follow the screen.
 * - Every card stays, that technology's first.
 * - Motion (FLIP, Web Animations on transform): the cards glide from where they are on screen to their new
 *   places. A new choice mid-glide starts from where everything is.
 */

export interface Timing {
  fastIn: number;
  baseOut: number;
  slowIn: number;
  slowOut: number;
  stagger: number;
  easeOut: string;
  easeInOut: string;
}

/** The motion tokens, read before anything changes (a read after a change forces a style recalc). */
export function readTiming(): Timing {
  const style = getComputedStyle(document.documentElement);
  const token = (name: string) => style.getPropertyValue(name).trim();
  const ms = (name: string) => {
    const value = token(name);
    return (parseFloat(value) || 0) * (value.endsWith('ms') ? 1 : 1000);
  };
  return {
    fastIn: ms('--dur-fast'),
    baseOut: ms('--dur-base-out'),
    slowIn: ms('--dur-slow'),
    slowOut: ms('--dur-slow-out'),
    stagger: ms('--stagger'),
    easeOut: token('--ease-out') || 'ease-out',
    easeInOut: token('--ease-in-out') || 'ease-in-out',
  };
}

/** How long the highlight stays fully on (ms), between its fade in and fade out. */
const HOLD = 900;

export interface TechOrderOptions {
  /** The <ul> of cards, in its build order. */
  list: HTMLElement;
  /** Its TechPill. */
  pill: HTMLElement;
  /** A polite live region for what changed. */
  status: HTMLElement;
  /** What to say when the order goes back. */
  resetMessage: string;
}

export interface TechOrder {
  /** Technology names by slug: every one this list can put first. */
  readonly names: ReadonlyMap<string, string>;
  /** The current choice. */
  readonly state: string | null;
  /** Every card <li>, in build order. */
  readonly cards: readonly HTMLElement[];
  /** Applies a choice: reorders (gliding when `animate`), shows the pill, announces. */
  set(slug: string | null, options: { animate: boolean; announce?: boolean; timing?: Timing }): void;
  /** Lights up the chosen technology's cards as they land (on and off under reduced motion). */
  highlight(slug: string, timing?: Timing): void;
  /** Ends every glide at once (a resize: they aim at boxes measured before it). */
  finish(): void;
}

export function createTechOrder({ list, pill, status, resetMessage }: TechOrderOptions): TechOrder {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const pillName = pill.querySelector<HTMLElement>('[data-pill-name]');
  const clear = pill.querySelector<HTMLButtonElement>('[data-pill-clear]');
  const names = new Map(Object.entries(JSON.parse(pill.dataset.names ?? '{}') as Record<string, string>));
  const cards = [...list.children] as HTMLElement[];

  const uses = (card: HTMLElement, slug: string) => (card.dataset.tags ?? '').split(' ').includes(slug);
  // The cards in a choice's order: that technology's first, then the rest, each group in build order. Same
  // rule as the build's CSS.
  const ordered = (slug: string | null) =>
    slug ? [...cards.filter((card) => uses(card, slug)), ...cards.filter((card) => !uses(card, slug))] : cards;

  // Moves the cards into this order. moveBefore keeps hover, focus and running transitions on a moved
  // card. Without it (Safari) a moved card leaves the document for a moment: the hovered card then never
  // gets its pointerleave, so it stays put and the others move around it, and the focused element gets
  // focus back.
  const place = (order: readonly HTMLElement[]) => {
    const active = document.activeElement;
    const focused = active instanceof HTMLElement && list.contains(active) ? active : null;
    const parent = list as HTMLElement & { moveBefore?: (node: Node, child: Node | null) => void };
    if (parent.moveBefore) {
      order.forEach((card, i) => {
        const at = list.children[i] ?? null;
        if (at !== card) parent.moveBefore?.(card, at);
      });
    } else {
      const pin = order.find((card) => card.matches(':hover'));
      if (pin) {
        // The cards before it go in front of it, the ones after it right after it, each in order.
        const k = order.indexOf(pin);
        let after: Element = pin;
        order.forEach((card, i) => {
          if (i < k) list.insertBefore(card, pin);
          else if (i > k) {
            if (after.nextElementSibling !== card) list.insertBefore(card, after.nextElementSibling);
            after = card;
          }
        });
      } else {
        order.forEach((card, i) => {
          const at = list.children[i] ?? null;
          if (at !== card) list.insertBefore(card, at);
        });
      }
    }
    if (focused && document.activeElement !== focused && focused.isConnected) focused.focus({ preventScroll: true });
  };

  const glides = new Set<Animation>();
  let generation = 0;

  const reorder = (slug: string | null, animate: boolean, t: Timing) => {
    const order = ordered(slug);
    // Every read before any write (a read after a write restyles again).
    const first = new Map(animate ? cards.map((card) => [card, card.getBoundingClientRect()]) : []);

    for (const glide of glides) glide.cancel();
    glides.clear();

    if (slug) root.dataset.allTech = slug;
    else delete root.dataset.allTech;
    place(order);

    const run = ++generation;
    for (const card of cards) card.removeAttribute('data-lead');
    if (!animate) return;

    // The cards moving to the top pass over the others (the frost is translucent, so the order shows).
    if (slug) for (const card of cards) card.toggleAttribute('data-lead', uses(card, slug));
    order.forEach((card, i) => {
      const from = first.get(card);
      if (!from) return;
      const to = card.getBoundingClientRect();
      const dx = from.left - to.left;
      const dy = from.top - to.top;
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
      const glide = card.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], {
        duration: t.slowIn,
        easing: t.easeOut,
        delay: Math.min(i, 5) * t.stagger,
        fill: 'backwards',
      });
      glide.id = 'tech-glide';
      glides.add(glide);
    });

    const done = [...glides].map((glide) => glide.finished.catch(() => undefined));
    void Promise.all(done).then(() => {
      if (run !== generation) return;
      glides.clear();
      for (const card of cards) card.removeAttribute('data-lead');
    });
  };

  // The matching cards' accent ring fades in over --dur-slow as each lands, holds, and fades out over
  // --dur-slow-out: about 1.9 s in all. Reduced motion: on and off, no fade.
  const flashes = new Set<Animation>();
  const highlight = (slug: string, t = readTiming()) => {
    for (const flash of flashes) flash.cancel();
    flashes.clear();
    const fade = !reduce.matches;
    const total = t.slowIn + HOLD + t.slowOut;
    ordered(slug)
      .filter((card) => uses(card, slug))
      .forEach((card, i) => {
        const ring = card.querySelector<HTMLElement>('[data-card-flash]');
        if (!ring) return;
        const flash = fade
          ? ring.animate(
              [
                { opacity: 0, easing: t.easeOut },
                { opacity: 1, offset: t.slowIn / total },
                { opacity: 1, offset: (t.slowIn + HOLD) / total, easing: t.easeInOut },
                { opacity: 0 },
              ],
              { duration: total, delay: Math.min(i, 5) * t.stagger + t.slowIn / 2 },
            )
          : ring.animate([{ opacity: 1 }, { opacity: 1 }], { duration: HOLD });
        flash.id = 'tech-flash';
        flashes.add(flash);
        flash.finished.then(
          () => flashes.delete(flash),
          () => flashes.delete(flash),
        );
      });
  };

  const showPill = (slug: string | null) => {
    if (slug) {
      const name = names.get(slug) ?? slug;
      if (pillName) pillName.textContent = name;
      clear?.setAttribute('aria-label', `Clear ${name} first`);
    }
    pill.dataset.state = slug ? 'shown' : 'hidden';
  };

  const say = (slug: string | null) => {
    if (!slug) {
      status.textContent = resetMessage;
      return;
    }
    const count = cards.filter((card) => uses(card, slug)).length;
    status.textContent = `Showing ${count} ${names.get(slug) ?? slug} project${count === 1 ? '' : 's'} first`;
  };

  let state: string | null = root.dataset.allTech ?? null;
  if (state !== null && !names.has(state)) {
    delete root.dataset.allTech;
    state = null;
  }
  // The CSS already shows this order; the DOM follows, so nothing on screen changes.
  place(ordered(state));
  showPill(state);

  return {
    names,
    cards,
    get state() {
      return state;
    },
    set(slug, { animate, announce = true, timing }) {
      if (slug !== null && !names.has(slug)) slug = null;
      const t = timing ?? readTiming();
      state = slug;
      reorder(slug, animate && !reduce.matches, t);
      showPill(slug);
      if (announce) say(slug);
    },
    highlight,
    finish() {
      for (const glide of glides) glide.finish();
    },
  };
}
