/**
 * The All projects menu's technology filter (DESIGN.md 8.21). all-projects.ts is the only importer, so
 * this stays inside Projects.astro's inline script (8.12).
 *
 * - Any number of technologies. A project matches when it uses any of them. Matches glide to the front in
 *   full color and the rest turn grey behind them (`data-dim`); nothing is hidden. No choice: every card in
 *   build order and in color.
 * - The cards move in the DOM, so the tab order and screen readers follow the screen. The glide is FLIP on
 *   transform; a new choice mid-glide starts from where everything is.
 * - The controls (TechFilter.astro) answer at once. New chips push the others over and a removed one's
 *   neighbors slide into its place. If the menu is scrolled, it goes to its top before the cards move, so
 *   the matches are in view.
 * - While anything is chosen, the only controls are the chips and, if it's still open, the checklist: the
 *   button that opens it returns when no technology is left.
 */

export interface Timing {
  fastIn: number;
  baseIn: number;
  baseOut: number;
  slowIn: number;
  slowOut: number;
  stagger: number;
  easeIn: string;
  easeOut: string;
  easeInOut: string;
  /** Eases in, runs, lands slowly: for things the eye follows across the screen. */
  easeMove: string;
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
    baseIn: ms('--dur-base'),
    baseOut: ms('--dur-base-out'),
    slowIn: ms('--dur-slow'),
    slowOut: ms('--dur-slow-out'),
    stagger: ms('--stagger'),
    easeIn: token('--ease-in') || 'ease-in',
    easeOut: token('--ease-out') || 'ease-out',
    easeInOut: token('--ease-in-out') || 'ease-in-out',
    easeMove: token('--ease-entrance') || 'ease-in-out',
  };
}

/** Chips shown whole before the row starts to fade and scroll. */
const WHOLE_CHIPS = 3;
/** How long a match's highlight stays fully on (ms). */
const HOLD = 900;
/** Longest wait for the menu's scroll to its top (ms), and the still frames that end it early. */
const SETTLE_MAX = 1500;
const STILL_FRAMES = 8;

export interface TechFilterOptions {
  /** TechFilter.astro's root. */
  root: HTMLElement;
  /** The <ul> of cards, each <li> with its build order in data-order and its technologies' slugs in data-tags. */
  list: HTMLElement;
  /** A polite live region for what changed. */
  status: HTMLElement;
  /** What scrolls: the dialog. */
  scroller: HTMLElement;
  /** The visitor changed the choice (a checkbox, a chip, a card's tag). */
  onPick: (slugs: readonly string[]) => void;
}

export interface TechFilter {
  readonly names: ReadonlyMap<string, string>;
  /** The chosen technologies, oldest first. */
  readonly selected: readonly string[];
  /** Applies a choice; unknown slugs are dropped. */
  set(slugs: readonly string[], options: { animate: boolean; announce?: boolean }): void;
  /** Chooses a technology as the visitor (a card's tag), when nothing is chosen yet. */
  start(slug: string): void;
  /** Lights up the cards that match. */
  highlight(slugs: readonly string[]): void;
  /** Measures the chip row again (the menu just opened, or its size changed) and ends every glide. */
  refresh(): void;
  /** Closes the checklist; false when it wasn't open. */
  closePanel(options?: { focus?: boolean }): boolean;
}

export function createTechFilter({ root, list, status, scroller, onPick }: TechFilterOptions): TechFilter | undefined {
  const toggleButton = root.querySelector<HTMLButtonElement>('[data-filter-toggle]');
  const panel = root.querySelector<HTMLElement>('[data-filter-panel]');
  const row = root.querySelector<HTMLElement>('[data-filter-chips]');
  const clear = root.querySelector<HTMLButtonElement>('[data-filter-clear]');
  const finished = root.querySelector<HTMLButtonElement>('[data-filter-done]');
  if (!toggleButton || !panel || !row || !clear || !finished) return;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  // In build order: a shared link's first-paint script has moved them already.
  const cards = ([...list.children] as HTMLElement[]).sort((a, b) => Number(a.dataset.order) - Number(b.dataset.order));
  const boxes = new Map([...panel.querySelectorAll<HTMLInputElement>('input')].map((box) => [box.value, box]));
  const chips = new Map([...row.querySelectorAll<HTMLElement>('[data-chip]')].map((chip) => [chip.dataset.chip!, chip]));
  const names = new Map([...boxes].map(([slug, box]) => [slug, box.parentElement!.textContent!.trim()]));
  let selected: string[] = [];
  // Read again as each choice starts, before anything is written.
  let t = readTiming();

  const uses = (card: HTMLElement, slugs: readonly string[]) => {
    const tags = (card.dataset.tags ?? '').split(' ');
    return slugs.some((slug) => tags.includes(slug));
  };

  // ---------- The controls

  /** Which edges of the row have more behind them. */
  const markEdges = () => {
    row.toggleAttribute('data-more-start', row.scrollLeft > 1);
    row.toggleAttribute('data-more-end', row.scrollLeft + row.clientWidth < row.scrollWidth - 1);
  };
  /** From the fourth chip on, the row is as wide as its 4 px padding, three chips and half of the fourth,
   *  whatever is added. */
  const fitRow = () => {
    const shown = selected.map((slug) => chips.get(slug)!);
    const fourth = shown[WHOLE_CHIPS];
    if (fourth && fourth.offsetWidth > 0) {
      row.style.setProperty('--row', `calc(4px + ${fourth.offsetLeft - shown[0].offsetLeft + fourth.offsetWidth / 2}px)`);
      row.style.setProperty('--fade', `${fourth.offsetWidth / 2}px`);
    } else {
      row.style.removeProperty('--row');
      row.style.removeProperty('--fade');
    }
    markEdges();
  };

  // Chips on their way out: out of the row's flow, fading where they were.
  const leaving = new Map<HTMLElement, Animation>();
  const settleLeaving = (chip: HTMLElement) => {
    leaving.get(chip)?.cancel();
    leaving.delete(chip);
    chip.removeAttribute('style');
    chip.inert = false;
    chip.hidden = !selected.includes(chip.dataset.chip!);
  };

  // Slides move a chip with translate and entrances grow it with scale, so one never cuts the other short.
  // Positions are compared by the chips' middles, which a scale leaves alone.
  const slides = new Set<Animation>();
  const middle = (el: Element) => {
    const { left, width } = el.getBoundingClientRect();
    return left + width / 2;
  };

  const showControls = (animate: boolean) => {
    const before = new Map<HTMLElement, number>();
    for (const chip of chips.values()) if (!chip.hidden && !leaving.has(chip)) before.set(chip, middle(chip));
    for (const chip of [...leaving.keys()]) settleLeaving(chip);
    // After the measuring: a new slide starts from where its chip is now, not from under a running one.
    for (const slide of slides) slide.cancel();
    slides.clear();

    root.toggleAttribute('data-active', selected.length > 0);
    for (const [slug, box] of boxes) box.checked = selected.includes(slug);
    for (const [slug, chip] of chips) chip.hidden = !selected.includes(slug);
    // In the order they were chosen.
    selected.forEach((slug, i) => {
      const chip = chips.get(slug)!;
      if (row.children[i] !== chip) row.insertBefore(chip, row.children[i] ?? null);
    });
    for (const button of list.querySelectorAll<HTMLButtonElement>('[data-all-tech-link]')) {
      button.disabled = selected.length > 0;
      button.parentElement!.toggleAttribute('data-on', selected.includes(button.dataset.allTechLink!));
    }
    fitRow();
    if (!animate) return;
    if (selected.length === 0) {
      // The button comes back in the chips' place.
      if (before.size > 0) toggleButton.animate([{ opacity: 0 }, { opacity: 1 }], { duration: t.baseIn, easing: t.easeOut });
      return;
    }

    const box = row.getBoundingClientRect();
    for (const slug of selected) {
      const chip = chips.get(slug)!;
      const from = before.get(chip);
      if (!from) {
        chip.animate([{ opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1 }], { duration: t.slowIn, easing: t.easeOut });
        continue;
      }
      const dx = from - middle(chip);
      if (Math.abs(dx) < 0.5) continue;
      const slide = chip.animate([{ translate: `${dx}px` }, { translate: '0px' }], { duration: t.slowIn, easing: t.easeMove });
      slides.add(slide);
      slide.finished.then(() => slides.delete(slide), () => undefined);
    }
    for (const [chip, from] of before) {
      if (selected.includes(chip.dataset.chip!)) continue;
      chip.hidden = false;
      chip.inert = true;
      Object.assign(chip.style, { position: 'absolute', margin: '0', left: `${from - box.left + row.scrollLeft - chip.offsetWidth / 2}px` });
      row.append(chip);
      const out = chip.animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: 0.9 }], { duration: t.fastIn, easing: t.easeIn, fill: 'forwards' });
      leaving.set(chip, out);
      out.finished.then(() => settleLeaving(chip), () => undefined);
    }
  };

  const isOpen = () => panel.hasAttribute('data-open');
  const closePanel = ({ focus = false } = {}) => {
    if (!isOpen()) return false;
    panel.removeAttribute('data-open');
    toggleButton.setAttribute('aria-expanded', 'false');
    // The button isn't there while something is chosen: the first chip takes its place.
    if (focus) (selected.length > 0 ? chips.get(selected[0])!.querySelector('button')! : toggleButton).focus({ preventScroll: true });
    return true;
  };

  // ---------- The cards

  // Moves the cards into this order. moveBefore keeps hover, focus and running transitions on a moved card.
  // Without it (Safari) a moved card leaves the document for a moment, so the focused element gets focus back
  // (and showCards carries its color over).
  const parent = list as HTMLElement & { moveBefore?: (node: Node, child: Node | null) => void };
  const place = (order: readonly HTMLElement[]) => {
    const active = document.activeElement;
    const focused = active instanceof HTMLElement && list.contains(active) ? active : null;
    order.forEach((card, i) => {
      const at = list.children[i] ?? null;
      if (at === card) return;
      if (parent.moveBefore) parent.moveBefore(card, at);
      else list.insertBefore(card, at);
    });
    if (focused && document.activeElement !== focused) focused.focus({ preventScroll: true });
  };

  const glides = new Set<Animation>();
  const showCards = (animate: boolean) => {
    const matches = cards.filter((card) => uses(card, selected));
    const order = selected.length > 0 ? [...matches, ...cards.filter((card) => !matches.includes(card))] : cards;
    // Every read before any write.
    const first = animate ? order.map((card) => card.getBoundingClientRect()) : [];
    // Without moveBefore a moved card comes back with no fade and nothing to fade from: every card holds the color
    // it has while the new boxes are read, and fades on from it.
    const held = (animate && !parent.moveBefore ? [...list.querySelectorAll<HTMLElement>('.card-body')] : []).map(
      (body) => ({ body, filter: getComputedStyle(body).filter }),
    );
    for (const glide of glides) glide.cancel();
    glides.clear();
    place(order);
    for (const { body, filter } of held) Object.assign(body.style, { transition: 'none', filter });
    const last = animate ? order.map((card) => card.getBoundingClientRect()) : [];
    for (const { body } of held) Object.assign(body.style, { transition: '', filter: '' });
    for (const card of cards) card.toggleAttribute('data-dim', selected.length > 0 && !matches.includes(card));
    if (!animate) return;
    order.forEach((card, i) => {
      const dx = first[i].left - last[i].left;
      const dy = first[i].top - last[i].top;
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
      const glide = card.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], {
        // The color's timing (AllProjects.astro), so a card moves and changes as one.
        duration: t.slowOut,
        easing: t.easeMove,
      });
      glide.id = 'tech-glide';
      // The matches pass over the others.
      card.toggleAttribute('data-lead', matches.includes(card));
      glides.add(glide);
      const end = () => {
        glides.delete(glide);
        if (glides.size === 0) for (const el of cards) el.removeAttribute('data-lead');
      };
      glide.finished.then(end, () => undefined);
    });
  };

  const flashes = new Set<Animation>();
  const highlight = (slugs: readonly string[]) => {
    for (const flash of flashes) flash.cancel();
    flashes.clear();
    const total = t.slowIn + HOLD + t.slowOut;
    [...list.children]
      .filter((card) => uses(card as HTMLElement, slugs))
      .forEach((card, i) => {
        const ring = card.querySelector<HTMLElement>('[data-card-flash]');
        if (!ring) return;
        const flash = reduce.matches
          ? ring.animate([{ opacity: 1 }, { opacity: 1 }], { duration: HOLD })
          : ring.animate(
              [
                { opacity: 0, easing: t.easeOut },
                { opacity: 1, offset: t.slowIn / total },
                { opacity: 1, offset: (t.slowIn + HOLD) / total, easing: t.easeInOut },
                { opacity: 0 },
              ],
              { duration: total, delay: Math.min(i, 5) * t.stagger + t.slowIn / 2 },
            );
        flash.id = 'tech-flash';
        flashes.add(flash);
        const end = () => flashes.delete(flash);
        flash.finished.then(end, end);
      });
  };

  // The menu's scroll to its top, then the cards. A choice made meanwhile joins the wait.
  let waiting = false;
  const toTop = (then: () => void) => {
    if (scroller.scrollTop > 1) scroller.scrollTo({ top: 0, behavior: reduce.matches ? 'instant' : 'smooth' });
    if (waiting) return;
    waiting = true;
    const started = performance.now();
    let last = scroller.scrollTop;
    let still = 0;
    const tick = () => {
      still = scroller.scrollTop === last ? still + 1 : 0;
      last = scroller.scrollTop;
      if (last > 1 && still < STILL_FRAMES && performance.now() - started < SETTLE_MAX) {
        requestAnimationFrame(tick);
        return;
      }
      waiting = false;
      then();
    };
    tick();
  };

  // "Python", "Python or React", "Python, React, or Stripe". By hand: Intl.ListFormat's first use takes longer than
  // all the rest of a choice.
  const either = (list: readonly string[]) =>
    list.length < 3 ? list.join(' or ') : `${list.slice(0, -1).join(', ')}, or ${list.at(-1)}`;
  const say = () => {
    const count = cards.filter((card) => uses(card, selected)).length;
    status.textContent =
      selected.length === 0
        ? 'Showing all projects'
        : `${count} of ${cards.length} projects use ${either(selected.map((slug) => names.get(slug)!))}`;
  };

  const set: TechFilter['set'] = (slugs, { animate, announce = true }) => {
    t = readTiming();
    selected = [...new Set(slugs)].filter((slug) => names.has(slug));
    showControls(animate && !reduce.matches);
    if (animate) toTop(() => showCards(!reduce.matches));
    else showCards(false);
    if (announce) say();
  };

  const pick = (slugs: readonly string[]) => {
    set(slugs, { animate: true });
    onPick(selected);
  };
  const toggle = (slug: string) => {
    const adding = !selected.includes(slug);
    pick(adding ? [...selected, slug] : selected.filter((other) => other !== slug));
  };

  toggleButton.addEventListener('click', () => {
    if (closePanel()) return;
    panel.setAttribute('data-open', '');
    toggleButton.setAttribute('aria-expanded', 'true');
  });
  panel.addEventListener('change', (event) => toggle((event.target as HTMLInputElement).value));
  finished.addEventListener('click', () => closePanel({ focus: true }));
  clear.addEventListener('click', () => {
    pick([]);
    closePanel({ focus: true });
  });
  row.addEventListener('click', (event) => {
    const chip = (event.target as Element).closest<HTMLElement>('[data-chip]');
    if (!chip) return;
    // The chip is going away: focus moves to the next one, the one before it, or the button.
    const at = selected.indexOf(chip.dataset.chip!);
    const next = selected[at + 1] ?? selected[at - 1];
    const hadFocus = chip.contains(document.activeElement);
    toggle(chip.dataset.chip!);
    if (hadFocus) ((next && chips.get(next)?.querySelector('button')) || toggleButton).focus({ preventScroll: true });
  });
  // Esc closes the checklist, not the menu.
  root.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !closePanel({ focus: true })) return;
    event.preventDefault();
    event.stopPropagation();
  });
  // Tab past its end closes it. A press on an option's label moves focus to the menu itself for a moment
  // (it scrolls, so it can take focus): that doesn't count.
  root.addEventListener('focusout', ({ relatedTarget }) => {
    if (relatedTarget instanceof Node && relatedTarget !== scroller && !root.contains(relatedTarget)) closePanel();
  });
  row.addEventListener('scroll', markEdges, { passive: true });
  // Keyboard focus brings a chip clear of the row's faded edges: browsers stop as soon as any of it shows. Not a
  // press, which would move the chip from under the pointer.
  row.addEventListener('focusin', (event) => {
    const button = event.target as HTMLElement;
    const chip = button.closest<HTMLElement>('[data-chip]');
    if (!chip || !button.matches(':focus-visible')) return;
    // Next frame: Safari's own scroll comes after this event and would cancel it.
    requestAnimationFrame(() => {
      const fade = parseFloat(getComputedStyle(row).scrollPaddingLeft) || 0;
      const end = chip.offsetLeft + chip.offsetWidth + fade - row.clientWidth;
      const left = Math.min(Math.max(row.scrollLeft, end), chip.offsetLeft - fade);
      row.scrollTo({ left, behavior: reduce.matches ? 'instant' : 'smooth' });
    });
  });
  // A mouse wheel only turns one way: over the row it scrolls sideways.
  row.addEventListener(
    'wheel',
    (event) => {
      if (row.scrollWidth <= row.clientWidth || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
      event.preventDefault();
      row.scrollLeft += event.deltaY;
    },
    { passive: false },
  );

  return {
    names,
    get selected() {
      return selected;
    },
    set,
    start(slug) {
      if (selected.length === 0) pick([slug]);
    },
    highlight,
    refresh() {
      for (const glide of glides) glide.finish();
      fitRow();
    },
    closePanel,
  };
}
