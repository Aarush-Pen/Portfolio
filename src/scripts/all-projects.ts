/**
 * The All projects overlay (DESIGN.md 8.21). Projects.astro's script is the only importer, so this
 * stays inside that inline script (8.12).
 *
 * - The URL drives it: #all-projects opens it, #all-projects?tech=<slug> with that technology's projects
 *   first. "View all projects" is an ordinary link there (without JS it goes to /projects), so the
 *   browser adds the history entry; Back closes the overlay and Forward opens it again. A shared link
 *   opens it from the first paint (the inline script after the dialog).
 * - X, Esc and a click on the backdrop close it through one path: back to the entry before it when a
 *   link opened it, or the hash dropped from the URL when the visitor landed on it. The X and Esc press
 *   the X and collapse it as it closes (polish 2f).
 * - The page behind is held by the scroll lock (Base.astro) from open until close() (polish 2b3).
 * - showModal() makes the page inert and keeps focus inside; it starts on the close button (its ring only
 *   after a keyboard open, polish 2f) and goes back to "View all projects" on close, with its ring only
 *   after a keyboard close (polish 2d).
 *   html[data-overlay] tells the cursor glow to fade out.
 * - Motion is CSS (AllProjects.astro): data-state="open" after the closed state is styled, and removed
 *   on close, which waits for the transitions before close(). Reduced motion: instant.
 * - Tags inside choose a technology here: buttons (polish 2b: no link preview); the URL is replaced
 *   (Back still closes), the overlay scrolls to its top, then the cards move (tech-order.ts) and light
 *   up.
 * - One choice everywhere (polish 2e): it opens with the grid's technology ("View all projects" and
 *   "View all N <Tech> projects" link to #all-projects?tech=<slug>), tells the grid whatever it chooses
 *   or clears, and closing it keeps the choice (the page's entry takes it: Projects.astro).
 */
import { createTechOrder, readTiming } from './tech-order';

const HASH = /^#all-projects(?:\?tech=([a-z0-9-]+))?$/;
/** Longest wait for the overlay's scroll to its top to end (ms). */
const SETTLE_MAX = 1500;
/** Frames without scrolling that count as the scroll having ended. */
const STILL_FRAMES = 8;
/** At most this many cards rise in as it opens (the first screen's). */
const ENTERING = 6;
/** The X's press shows for this share of --dur-fast before it collapses (90 ms: closing waits that at most). */
const PRESS = 0.6;

/** How the visitor got into the overlay's history entry: a link from the page, or landing on the URL. */
type Arrival = 'pushed' | 'landed';

export interface AllProjects {
  /** The grid chose: the overlay takes it (while closed) and its links open with it. */
  follow(slug: string | null): void;
  isOpen(): boolean;
  /** Whether the URL just left the overlay (Back, or a close); reading it resets it. */
  takeLeft(): boolean;
}

/**
 * `openers`: the links that open it ("View all projects" first, the fallback for focus on close).
 * `onChoice`: told every technology it puts first, or null.
 */
export function setUpAllProjects(
  dialog: HTMLDialogElement,
  openers: readonly HTMLAnchorElement[],
  onChoice?: (slug: string | null) => void,
): AllProjects | undefined {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const panel = dialog.querySelector<HTMLElement>('[data-ap-panel]');
  const list = dialog.querySelector<HTMLElement>('[data-all-cards]');
  const pill = dialog.querySelector<HTMLElement>('[data-tech-pill="all"]');
  const status = dialog.querySelector<HTMLElement>('[data-tech-status="all"]');
  const heading = dialog.querySelector<HTMLElement>('h2');
  const closeButton = dialog.querySelector<HTMLButtonElement>('[data-ap-close]');
  const clear = pill?.querySelector<HTMLButtonElement>('[data-pill-clear]');
  if (!panel || !list || !pill || !status) return;

  // Every opener links to the overlay with the current choice.
  const linkTo = (slug: string | null) => {
    for (const link of openers) link.href = slug ? `#all-projects?tech=${slug}` : '#all-projects';
  };

  const order = createTechOrder({
    list,
    pill,
    status,
    attribute: 'allTech',
    resetMessage: 'Projects back in the usual order',
    onChange: (slug) => {
      linkTo(slug);
      onChoice?.(slug);
    },
  });

  for (const link of openers) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-controls', dialog.id);
  }
  linkTo(order.state);
  // Focus goes back to the link that opened it, or "View all projects" when that one has gone.
  let opened: HTMLAnchorElement | undefined;
  for (const link of openers) link.addEventListener('click', () => (opened = link));
  const returnTarget = () => (opened?.isConnected && opened.getClientRects().length > 0 ? opened : openers[0]);

  // The cards' tags lead to their technology inside the overlay (on /projects they stay text).
  for (const tag of list.querySelectorAll<HTMLElement>('[data-tag]')) {
    const slug = tag.dataset.tag;
    if (!slug || !order.names.has(slug)) continue;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tag-filter';
    button.dataset.allTechLink = slug;
    button.setAttribute('aria-describedby', 'all-tech-link-hint');
    button.textContent = tag.textContent;
    tag.replaceChildren(button);
  }

  const fromUrl = () => {
    const match = HASH.exec(location.hash);
    return match ? { slug: match[1] ?? null } : null;
  };
  const arrival = () => (history.state as { overlay?: Arrival } | null)?.overlay;
  const remember = (overlay: Arrival) => history.replaceState({ ...(history.state ?? {}), overlay }, '');
  const onScreen = (el: Element) => {
    const r = el.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight;
  };

  // How the visitor last acted, so focus goes back to "View all projects" with the ring after a keyboard
  // close (Esc, Enter or Space on the X) and without it after a pointer close (X, backdrop): a ring nobody
  // asked for looks stuck. Browser Back counts as whatever came last.
  let lastInput: 'key' | 'pointer' = 'pointer';
  addEventListener('keydown', () => (lastInput = 'key'), { capture: true, passive: true });
  addEventListener('pointerdown', () => (lastInput = 'pointer'), { capture: true, passive: true });

  // Focus with the ring only when asked. Already focused (close() may have put focus back on the opener,
  // Chrome focuses a clicked link; showModal() focuses the X) with whatever ring that had, focusing it
  // again would change nothing.
  const focusWith = (target: HTMLElement, ring: boolean) => {
    if (document.activeElement === target) target.blur();
    let supported = false;
    target.focus({
      preventScroll: true,
      // Read only by browsers that know the option.
      get focusVisible() {
        supported = true;
        return ring;
      },
    });
    if (supported || ring) return;
    // Older browsers (WebKit rings every script focus): data-quiet-focus hides the ring and the focus
    // style until the next key press or blur (global.css).
    target.dataset.quietFocus = '';
    const done = new AbortController();
    const end = () => {
      delete target.dataset.quietFocus;
      done.abort();
    };
    addEventListener('keydown', end, { capture: true, signal: done.signal });
    target.addEventListener('blur', end, { signal: done.signal });
  };

  const returnFocus = () => {
    const opener = returnTarget();
    if (opener) focusWith(opener, lastInput === 'key');
  };

  let closing = false;
  let closeTimer: number | undefined;
  let enterTimer: number | undefined;
  let collapseTimer: number | undefined;
  // The X back at rest (closed, or opened again mid-close).
  const resetX = () => {
    window.clearTimeout(collapseTimer);
    if (closeButton) delete closeButton.dataset.x;
  };
  // Set while our own close() is pending: its close event needs no bookkeeping.
  let ownClose = false;

  // The cards on the first screen rise in, one --stagger apart; the rest are in place already.
  // Every position is read before anything is written: a read after a write restyles again.
  const markEntering = () => {
    const bottom = dialog.clientHeight;
    const first = [...list.children]
      .slice(0, ENTERING)
      .filter((card) => card.getBoundingClientRect().top < bottom) as HTMLElement[];
    first.forEach((card, i) => {
      card.toggleAttribute('data-enter', true);
      card.style.setProperty('--enter-i', String(i));
    });
  };
  const clearEntering = () => {
    for (const card of list.querySelectorAll<HTMLElement>('[data-enter]')) {
      card.removeAttribute('data-enter');
      card.style.removeProperty('--enter-i');
    }
  };

  const show = (slug: string | null) => {
    window.clearTimeout(closeTimer);
    const t = readTiming();
    if (!dialog.open) {
      // Fresh: in this order from the start, at the top.
      order.set(slug, { animate: false, announce: false, timing: t });
      window.scrollLock?.hold();
      dialog.showModal();
      // showModal() focused the X. WebKit rings every script focus, which would leave the X in its hover
      // look after a tap: the ring (and that look) only after a keyboard open.
      if (closeButton) focusWith(closeButton, lastInput === 'key');
      dialog.scrollTop = 0;
      root.toggleAttribute('data-overlay', true);
      if (!reduce.matches) markEntering();
      // The closed state has to be styled before the open one, or there's nothing to transition from.
      void getComputedStyle(panel).opacity;
      if (slug) order.highlight(slug, t);
    } else if (slug !== order.state) {
      // Open already (or closing, and opened again): the cards move to the new order.
      order.set(slug, { animate: true, timing: t });
    }
    closing = false;
    resetX();
    dialog.dataset.state = 'open';
    window.clearTimeout(enterTimer);
    enterTimer = window.setTimeout(clearEntering, t.slowIn + (ENTERING + 1) * t.stagger + 50);
  };

  // Everything is back in place after the visitor's last look: the page is live again and focus goes
  // back to "View all projects".
  const closed = () => {
    window.clearTimeout(enterTimer);
    clearEntering();
    resetX();
    order.finish();
    dialog.removeAttribute('data-state');
    root.removeAttribute('data-overlay');
    window.scrollLock?.release();
    returnFocus();
  };

  const hide = () => {
    if (!dialog.open || closing) return;
    closing = true;
    const t = readTiming();
    // A visitor who landed on the overlay has the page at its top: bring "View all projects" on screen
    // under the fading backdrop, so focus goes back to something they can see.
    // The page is locked: move it behind the frost (centered, like scrollIntoView's block: 'center').
    const opener = returnTarget();
    if (opener && !onScreen(opener)) {
      const lock = window.scrollLock;
      const r = opener.getBoundingClientRect();
      if (lock && lock.y !== null) lock.moveTo(lock.y + r.top + r.height / 2 - innerHeight / 2);
      else opener.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
    delete dialog.dataset.state;
    closeTimer = window.setTimeout(() => {
      closing = false;
      ownClose = true;
      dialog.close();
      closed();
    }, t.baseOut + 30);
  };

  // Set when the URL leaves the overlay, for the grid's history listener (which runs after this one's).
  let left = false;

  // Leaves the overlay's URL: back to the entry before it when a link opened it (the grid gives that
  // entry the choice), or the hash dropped (a visitor who landed on it would otherwise leave the site),
  // keeping the choice: #projects?tech=<slug>.
  const leaveUrl = () => {
    if (!fromUrl()) return;
    if (arrival() === 'pushed') {
      left = true;
      history.back();
      return;
    }
    const slug = order.state;
    history.replaceState(
      { ...(history.state ?? {}), overlay: null, tech: slug },
      '',
      location.pathname + location.search + (slug ? `#projects?tech=${slug}` : ''),
    );
  };

  const requestClose = () => {
    if (!dialog.open || closing) return;
    leaveUrl();
    hide();
  };

  // The URL changed (a link, Back, Forward, a typed hash): the overlay follows it.
  const sync = () => {
    const want = fromUrl();
    if (want) {
      if (!dialog.open || closing) {
        // A link from the page added this entry, so closing goes back to it.
        if (!arrival()) remember('pushed');
        show(want.slug);
      } else if (want.slug !== order.state) {
        order.set(want.slug, { animate: true });
      }
    } else if (dialog.open) {
      left = true;
      hide();
    }
  };
  addEventListener('hashchange', sync);
  addEventListener('popstate', sync);

  // The X's close (polish 2f): pressed (data-x="press", scale .88), then its strokes un-draw toward the
  // center while it turns on (data-x="collapse"), and the overlay's close starts with the un-draw. The
  // press counts from when the X went down (a held click or Space has shown it already), so closing
  // waits PRESS of --dur-fast at most. Reduced motion: no press or collapse, it closes at once.
  let pressedAt: number | null = null;
  /** `held`: how long the press has shown already (ms). */
  const collapse = (held: number) => {
    if (!dialog.open || closing || closeButton?.dataset.x) return;
    if (!closeButton || reduce.matches) {
      requestClose();
      return;
    }
    closeButton.dataset.x = 'press';
    collapseTimer = window.setTimeout(
      () => {
        closeButton.dataset.x = 'collapse';
        requestClose();
      },
      Math.max(0, readTiming().fastIn * PRESS - held),
    );
  };
  closeButton?.addEventListener('pointerdown', () => (pressedAt = performance.now()), { passive: true });
  closeButton?.addEventListener('keydown', (event) => {
    if ((event.key === 'Enter' || event.key === ' ') && !event.repeat) pressedAt = performance.now();
  });
  closeButton?.addEventListener('click', () => {
    const held = pressedAt === null ? 0 : performance.now() - pressedAt;
    pressedAt = null;
    collapse(held);
  });

  // Esc. When the browser won't let it be cancelled (a second Esc with no click in between), it closes
  // the dialog itself and the close event below does the rest.
  dialog.addEventListener('cancel', (event) => {
    if (!event.cancelable) return;
    event.preventDefault();
    collapse(0);
  });

  dialog.addEventListener('close', () => {
    if (ownClose) {
      ownClose = false;
      return;
    }
    window.clearTimeout(closeTimer);
    closing = false;
    leaveUrl();
    closed();
  });

  // The backdrop: the overlay's empty area around and below the grid, not the gaps between cards, the
  // bar or the scrollbar. The press has to start there too, so a drag out of a card doesn't close it.
  const onBackdrop = (event: MouseEvent) =>
    event.target instanceof Element &&
    !event.target.closest('[data-all-cards], [data-ap-bar]') &&
    event.clientX < dialog.clientWidth;
  let pressedBackdrop = false;
  dialog.addEventListener('pointerdown', (event) => (pressedBackdrop = onBackdrop(event)), { passive: true });
  dialog.addEventListener('click', (event) => {
    if (pressedBackdrop && onBackdrop(event)) requestClose();
    pressedBackdrop = false;
  });

  // A tag inside: replace the URL (shareable, and Back still closes), scroll to the top, then reorder.
  let wanted: string | null = order.state;
  let waiting = false;
  const apply = () => {
    waiting = false;
    const t = readTiming();
    if (wanted !== order.state) order.set(wanted, { animate: true, timing: t });
    if (wanted) order.highlight(wanted, t);
  };
  const settle = (then: () => void) => {
    const started = performance.now();
    let last = dialog.scrollTop;
    let still = 0;
    const tick = () => {
      still = dialog.scrollTop === last ? still + 1 : 0;
      last = dialog.scrollTop;
      if (last <= 1 || still >= STILL_FRAMES || performance.now() - started > SETTLE_MAX) then();
      else requestAnimationFrame(tick);
    };
    tick();
  };
  list.addEventListener('click', (event) => {
    const slug = (event.target as Element).closest<HTMLButtonElement>('button[data-all-tech-link]')?.dataset.allTechLink;
    if (!slug) return;
    history.replaceState(history.state, '', `#all-projects?tech=${slug}`);
    wanted = slug;
    if (dialog.scrollTop > 1) dialog.scrollTo({ top: 0, behavior: reduce.matches ? 'instant' : 'smooth' });
    if (!waiting) {
      waiting = true;
      settle(apply);
    }
  });

  clear?.addEventListener('click', () => {
    const hadFocus = document.activeElement === clear;
    history.replaceState(history.state, '', '#all-projects');
    wanted = null;
    order.set(null, { animate: true });
    // The button is going away: focus moves to the title, so Tab goes on into the cards.
    if (hadFocus) heading?.focus({ preventScroll: true });
  });

  // The glides aim at boxes measured before the resize: finish them at once.
  addEventListener('resize', () => order.finish(), { passive: true });

  // A shared link: the inline script after the dialog opened it at the first paint, with no motion.
  // Closing it drops the hash. (A reload of an opened overlay counts as landing too.)
  if (dialog.open) {
    remember('landed');
    root.toggleAttribute('data-overlay', true);
    requestAnimationFrame(() => requestAnimationFrame(() => dialog.removeAttribute('data-instant')));
  } else if (fromUrl()) {
    remember('landed');
    show(fromUrl()?.slug ?? null);
  }

  return {
    follow(slug) {
      if (slug !== null && !order.names.has(slug)) slug = null;
      linkTo(slug);
      // Open, its URL holds the choice (the grid follows it, not the other way round).
      if (!dialog.open && slug !== order.state) order.set(slug, { animate: false, announce: false });
    },
    isOpen: () => dialog.open,
    takeLeft() {
      const was = left;
      left = false;
      return was;
    },
  };
}
