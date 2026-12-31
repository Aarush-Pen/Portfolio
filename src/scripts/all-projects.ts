/**
 * The All projects overlay (DESIGN.md 8.21). Projects.astro's script is the only importer, so this
 * stays inside that inline script (8.12).
 *
 * - The URL drives it: #all-projects opens it, #all-projects?tech=<slug>,<slug> filtered by those
 *   technologies. "View all projects" is an ordinary link there (without JS it goes to /projects) and always
 *   opens it with no filter; a tech tile or a featured card's tag goes to its technology's URL (open()). Either
 *   way the browser adds the history entry; Back closes the overlay and Forward opens it again. A shared link
 *   opens it from the first paint (the inline script after the dialog).
 * - X, Esc and a click on the backdrop close it through one path: back to the entry before it when a
 *   link opened it, or the hash dropped from the URL when the visitor landed on it. The X and Esc press
 *   the X first.
 * - The page behind is held by the scroll lock (Base.astro) from open until close() (polish 2b3), so closing
 *   leaves the visitor exactly where they were. Only one who landed on the overlay's URL is taken to "View
 *   all projects".
 * - showModal() makes the page inert and keeps focus inside; it starts on the close button (its ring only
 *   after a keyboard open, polish 2f) and goes back to what opened it on close (the link, tile or tag), with
 *   its ring only after a keyboard close (polish 2d).
 *   html[data-overlay] tells the cursor glow to fade out.
 * - Motion is CSS (AllProjects.astro): data-state="open" after the closed state is styled, then "closing",
 *   and close() once that's over (its own transitionend): the projects go up like a blind. The title bar
 *   turns from the page's header into the menu's as it opens, and back as it closes (turnBar()). Reduced motion: instant.
 * - The filter (tech-filter.ts) replaces the URL on every choice (Back still closes). While nothing is chosen, a
 *   card's tag starts it: buttons (polish 2b: no link preview). With its checklist open, Esc and a press
 *   outside close only that.
 */
import { createTechFilter, readTiming } from './tech-filter';

const HASH = /^#all-projects(?:\?tech=([a-z0-9,-]+))?$/;
const hashFor = (slugs: readonly string[]) => (slugs.length > 0 ? `#all-projects?tech=${slugs.join(',')}` : '#all-projects');
/** At most this many cards rise in as it opens (the first screen's). */
const ENTERING = 6;
/** The X's press shows for this share of --dur-fast before it collapses (60 ms: closing waits that at most). */
const PRESS = 0.4;
/** A close that hasn't started by now (ms) never will. */
const GIVE_UP = 1000;
/** How far the title bar's parts roll as they change places (px). */
const ROLL = 12;

/** How the visitor got into the overlay's history entry: from the page, or landing on the URL. */
type Arrival = 'pushed' | 'landed';

export interface AllProjects {
  /** Technology names by slug: every one it can open with. */
  readonly names: ReadonlyMap<string, string>;
  /** Opens it filtered by a technology; `from` gets focus back on close. */
  open(slug: string, from: HTMLElement): void;
}

/** `opener`: "View all projects", which opens it with every project in the usual order. */
export function setUpAllProjects(dialog: HTMLDialogElement, opener: HTMLAnchorElement): AllProjects | undefined {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const panel = dialog.querySelector<HTMLElement>('[data-ap-panel]');
  const list = dialog.querySelector<HTMLElement>('[data-all-cards]');
  const filterRoot = dialog.querySelector<HTMLElement>('[data-tech-filter]');
  const status = dialog.querySelector<HTMLElement>('[data-filter-status]');
  const closeButton = dialog.querySelector<HTMLButtonElement>('[data-ap-close]');
  const veil = dialog.querySelector<HTMLElement>('[data-ap-veil]');
  const cut = dialog.querySelector<HTMLElement>('[data-ap-cut]');
  if (!panel || !list || !filterRoot || !status || !veil || !cut) return;

  const filter = createTechFilter({
    root: filterRoot,
    list,
    status,
    scroller: dialog,
    // Replaced, not pushed: the link stays shareable and Back still closes. Not once it's closing: the URL is
    // the page's again.
    onPick: (slugs) => {
      if (!closing) history.replaceState(history.state, '', hashFor(slugs));
    },
  });
  if (!filter) return;

  opener.href = '#all-projects';
  opener.setAttribute('aria-haspopup', 'dialog');
  opener.setAttribute('aria-controls', dialog.id);
  // Focus goes back to what opened it: this link, a tech tile or a featured card's tag.
  let opened: HTMLElement = opener;
  opener.addEventListener('click', () => (opened = opener));

  // The cards' tags start the filter (on /projects they stay text). While one is on, it switches them off.
  for (const tag of list.querySelectorAll<HTMLElement>('[data-tag]')) {
    const slug = tag.dataset.tag;
    if (!slug || !filter.names.has(slug)) continue;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tag-filter';
    button.dataset.allTechLink = slug;
    button.setAttribute('aria-describedby', 'all-tech-link-hint');
    button.textContent = tag.textContent;
    tag.replaceChildren(button);
  }

  /** The technologies in the overlay's URL ([] for none), or null when it's the page's. */
  const fromUrl = (): string[] | null => {
    const match = HASH.exec(location.hash);
    return match ? (match[1]?.split(',') ?? []) : null;
  };
  const arrival = () => (history.state as { overlay?: Arrival } | null)?.overlay;
  const remember = (overlay: Arrival) => history.replaceState({ ...(history.state ?? {}), overlay }, '');
  // Whether the visitor landed on the overlay's URL (until it closes): only then does closing move the page.
  let landed = false;
  const land = () => {
    remember('landed');
    landed = true;
  };
  const onScreen = (el: Element) => {
    const r = el.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight;
  };

  // Focus goes back to what opened it with the ring after a keyboard close (Esc, Enter or Space on
  // the X) and without it after a pointer close (X, backdrop): a ring nobody asked for looks stuck.
  // Browser Back counts as whatever came last. Both helpers live in Base.astro's head script, shared
  // with the mobile menu.
  const lastInput = () => window.lastInput?.() ?? 'pointer';
  const focusWith = (target: HTMLElement, ring: boolean) =>
    window.focusWith ? window.focusWith(target, ring) : target.focus({ preventScroll: true });

  const returnFocus = () => focusWith(opened, lastInput() === 'key');

  let closing = false;
  let closeTimer: number | undefined;
  let enterTimer: number | undefined;
  let collapseTimer: number | undefined;
  let backTimer: number | undefined;
  // The X back at rest (closed, or opened again mid-close).
  const resetX = () => {
    window.clearTimeout(collapseTimer);
    if (closeButton) delete closeButton.dataset.x;
  };
  // Set while our own close() is pending: its close event needs no bookkeeping.
  let ownClose = false;

  // The cards on the first screen rise in, one --stagger apart; the rest are in place already.
  // Every position is read before anything is written: a read after a write restyles again. From the menu's own
  // top: after a real click, WebKit still counts the scroll of the page that has just been locked in both.
  const markEntering = () => {
    const bottom = dialog.getBoundingClientRect().top + dialog.clientHeight;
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

  const show = (slugs: readonly string[]) => {
    window.clearTimeout(closeTimer);
    const t = readTiming();
    if (!dialog.open) {
      // Fresh: with this choice from the start, at the top.
      filter.set(slugs, { animate: false, announce: false });
      window.scrollLock?.hold();
      dialog.showModal();
      // showModal() focused the X. WebKit rings every script focus, which would leave the X in its hover
      // look after a tap: the ring (and that look) only after a keyboard open.
      if (closeButton) focusWith(closeButton, lastInput() === 'key');
      dialog.scrollTop = 0;
      root.toggleAttribute('data-overlay', true);
      // The chips have a size only now.
      filter.refresh();
      if (!reduce.matches) markEntering();
      // The closed state has to be styled before the open one, or there's nothing to transition from. The cards
      // too: reading one part's style leaves the others' waiting, and they'd skip their rise.
      dialog.toggleAttribute('data-turning', !reduce.matches);
      for (const part of [cut, ...list.querySelectorAll('[data-enter]'), ...dialog.querySelectorAll('.ap-bar-glass, .ap-scrim')]) {
        void getComputedStyle(part).opacity;
      }
      if (!reduce.matches) {
        turnBar(true);
        window.clearTimeout(backTimer);
        // Turned: the frost slides in behind the bar, over the page's header, which can come back then.
        backTimer = window.setTimeout(() => {
          dialog.removeAttribute('data-turning');
          backTimer = window.setTimeout(endExit, t.baseIn + 50);
        }, turnTime(true) + 50);
      }
      if (filter.selected.length > 0) filter.highlight(filter.selected);
    } else if (hashFor(slugs) !== hashFor(filter.selected)) {
      // Open already (or closing, and opened again): the cards move to the new choice.
      filter.set(slugs, { animate: true });
    }
    // Opened again before it had gone: it comes back down, then the exit's styles go.
    if (closing) {
      turnBack();
      backTimer = window.setTimeout(endExit, t.slowOut + 100);
    }
    closing = false;
    resetX();
    dialog.dataset.state = 'open';
    window.clearTimeout(enterTimer);
    // Not before the last card is in (--open-rise in AllProjects.astro).
    enterTimer = window.setTimeout(clearEntering, t.slowOut + (ENTERING + 1) * t.stagger + 50);
  };

  // Everything is back in place after the visitor's last look: the page is live again and focus goes
  // back to what opened it.
  const closed = () => {
    window.clearTimeout(enterTimer);
    clearEntering();
    resetX();
    filter.closePanel();
    filter.refresh();
    dialog.removeAttribute('data-state');
    endExit();
    root.removeAttribute('data-overlay');
    window.scrollLock?.release();
    returnFocus();
    landed = false;
  };

  // The close (AllProjects.astro) moves the menu's bottom edge up to the title bar and cuts the list there, so the list has
  // to know how much of it is past the bar and below the screen. Every part is styled at its start before it's told to go.
  const startExit = () => {
    window.clearTimeout(backTimer);
    if (reduce.matches) return;
    const above = dialog.scrollTop;
    const below = panel.offsetHeight - above - dialog.clientHeight;
    cut.style.setProperty('--above', `${above}px`);
    cut.style.setProperty('--below', `${below}px`);
    dialog.toggleAttribute('data-exit', true);
    if (closeButton) closeButton.dataset.x = 'collapse';
    for (const part of [cut, veil, ...veil.children]) void getComputedStyle(part).opacity;
    if (bar.length > 0) turnBack();
    else turnBar(false);
  };
  const endExit = () => {
    window.clearTimeout(backTimer);
    dialog.removeAttribute('data-exit');
    dialog.removeAttribute('data-turning');
    cut.style.removeProperty('--above');
    cut.style.removeProperty('--below');
    for (const move of bar) move.cancel();
    bar = [];
    unseen = [];
  };
  const exiting = () => cut.getAnimations().filter((a) => (a as CSSTransition).transitionProperty === '--exit');

  /** How long the title bar's turn takes (AllProjects.astro, ms): as long as the close, or quicker as the menu opens. */
  const turnTime = (opening: boolean) => {
    const value = getComputedStyle(dialog).getPropertyValue(opening ? '--turn-time' : '--exit-time').trim();
    return parseFloat(value) * (value.endsWith('ms') ? 1 : 1000) || 0;
  };

  // The title bar and the page's header, right behind it, turn into each other. Closing: once the X is on its way, the
  // title and the filter roll up and out, and the name and the links roll in one after another. The title and the name have
  // the same type and height, so each also slides the distance between them. All of it ends with the blind. Opening is
  // the same thing backwards, the X last, and quicker.
  let bar: Animation[] = [];
  /** The moves that haven't been drawn yet. */
  let unseen: Animation[] = [];
  // From wherever it is, the other way.
  const turnBack = () => {
    unseen = [];
    for (const move of bar) move.reverse();
  };
  const turnBar = (opening: boolean) => {
    // The clock starts with the first frame, as it does by itself in Chrome and Firefox (still unset here). WebKit's has
    // started at the last frame before the click, so with the work of opening the menu in between, most of the turn
    // was over before any of it was drawn.
    requestAnimationFrame(() => {
      for (const move of unseen) if (move.startTime !== null) move.startTime = performance.now();
      unseen = [];
    });
    const time = turnTime(opening);
    const easing = readTiming().easeMove;
    const title = dialog.querySelector<HTMLElement>('.ap-title');
    const name = document.querySelector<HTMLElement>('[data-home-link]');
    // The links, then Resume and the menu button: whichever show at this width.
    const items = [...document.querySelectorAll<HTMLElement>('.site-header nav li, .site-header nav ~ *')].filter(
      (item) => item.getClientRects().length > 0,
    );
    const across = title && name ? name.getBoundingClientRect().left - title.getBoundingClientRect().left : 0;
    /** One part's move while the menu closes, `from` and `to` shares of the time. Opening mirrors it. */
    const go = (el: Element | null, frames: [Keyframe, Keyframe], from: number, to: number) => {
      if (!el) return;
      const [start, end] = opening ? [1 - to, 1 - from] : [from, to];
      const options = { duration: (end - start) * time, delay: start * time, easing, fill: 'both' as const };
      const move = el.animate(opening ? [frames[1], frames[0]] : frames, options);
      bar.push(move);
      unseen.push(move);
    };
    const here = { opacity: 1, translate: '0px 0px' };
    const away = (x: number, y: number) => ({ opacity: 0, translate: `${x}px ${y}px` });
    go(title, [here, away(across, -ROLL)], 0.24, 0.72);
    go(dialog.querySelector('.ap-filter'), [here, away(0, -ROLL)], 0.08, 0.42);
    go(name, [away(-across, ROLL), here], 0.22, 0.7);
    items.forEach((item, i) =>
      go(item, [away(0, ROLL), here], 0.26 + (i / items.length) * 0.16, 0.76 + ((i + 1) / items.length) * 0.16),
    );
    // The X's own part: closing, it's CSS (data-x="collapse"), so it can follow the press.
    if (!opening || !closeButton) return;
    // Below 768 the page's menu button has the same ring in the same place, so this one only fades.
    const small = matchMedia('(max-width: 47.99rem)').matches ? 1 : 0.6;
    go(closeButton, [{ opacity: 1, scale: 1 }, { opacity: 0, scale: small }], 0.2, 0.6);
    go(closeButton.querySelector('.ap-close-x'), [{ transform: 'rotate(0deg)' }, { transform: 'rotate(45deg)' }], 0, 0.4);
    for (const stroke of closeButton.querySelectorAll('.ap-close-x path')) {
      go(stroke, [{ strokeDashoffset: 0 }, { strokeDashoffset: 9.5 }], 0, 0.4);
    }
  };

  const hide = () => {
    if (!dialog.open || closing) return;
    closing = true;
    // A visitor who landed on the overlay has the page at its top: bring "View all projects" on screen
    // behind the frost, so focus goes back to something they can see.
    // The page is locked: move it behind the frost (centered, like scrollIntoView's block: 'center').
    // Opened from the page, it never moves.
    if (landed && !onScreen(opener)) {
      const lock = window.scrollLock;
      const r = opener.getBoundingClientRect();
      if (lock && lock.y !== null) lock.moveTo(lock.y + r.top + r.height / 2 - innerHeight / 2);
      else opener.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
    startExit();
    dialog.dataset.state = 'closing';
    closeTimer = window.setTimeout(giveUp, reduce.matches ? 0 : GIVE_UP);
  };

  // Only for an exit that never runs: one a busy phone started late gets to finish first.
  const giveUp = () => {
    if (!reduce.matches && exiting().length > 0) closeTimer = window.setTimeout(giveUp, 200);
    else finish();
  };

  // It's gone. By its own end, not a timer: a busy phone starts it late, and a timer would cut it short.
  const finish = () => {
    if (!closing) return;
    window.clearTimeout(closeTimer);
    closing = false;
    ownClose = true;
    dialog.close();
    closed();
  };
  cut.addEventListener('transitionend', (event) => {
    if (event.target === cut && event.propertyName === '--exit') finish();
  });

  // Leaves the overlay's URL: back to the entry before it when the page opened it, or the hash dropped (a
  // visitor who landed on it would otherwise leave the site).
  const leaveUrl = () => {
    if (!fromUrl()) return;
    if (arrival() === 'pushed') history.back();
    else history.replaceState({ ...(history.state ?? {}), overlay: null }, '', location.pathname + location.search);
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
        // The page added this entry, so closing goes back to the one before it.
        if (!arrival()) remember('pushed');
        show(want);
      } else if (hashFor(want) !== hashFor(filter.selected)) {
        filter.set(want, { animate: true });
      }
    } else if (dialog.open) {
      // Back to an entry of the page (an opened overlay that was reloaded counts as landed): it has its own
      // place, which Base.astro has just put back.
      landed = false;
      hide();
    }
  };
  addEventListener('hashchange', sync);
  addEventListener('popstate', sync);

  // The X's close (polish 2f): pressed (data-x="press", scale .88), then the menu's close starts, which un-draws
  // the X's strokes toward the center, turning (data-x="collapse"), however it was closed. The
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
      requestClose,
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
    if (filter.closePanel({ focus: true })) return;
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
  // bar or the scrollbar. The press has to start there too, so a drag out of a card doesn't close it. With the
  // filter's checklist open, a press outside its controls (the empty part of its row counts) closes only that.
  const onBackdrop = (event: MouseEvent) =>
    event.target instanceof Element &&
    !event.target.closest('[data-all-cards], [data-ap-bar]') &&
    event.clientX < dialog.clientWidth;
  let pressedBackdrop = false;
  dialog.addEventListener(
    'pointerdown',
    (event) => {
      const onFilter = (event.target as Element).closest('[data-filter-toggle], [data-chip], [data-filter-panel]');
      pressedBackdrop = !(!onFilter && filter.closePanel()) && onBackdrop(event);
    },
    { passive: true },
  );
  dialog.addEventListener('click', (event) => {
    if (pressedBackdrop && onBackdrop(event)) requestClose();
    pressedBackdrop = false;
  });

  // A tag inside, while nothing is chosen: filter by it, light its projects up, and put focus on its chip (the
  // tag is switched off).
  list.addEventListener('click', (event) => {
    const slug = (event.target as Element).closest<HTMLButtonElement>('button[data-all-tech-link]')?.dataset.allTechLink;
    if (!slug) return;
    filter.start(slug);
    filter.highlight([slug]);
    const chip = filterRoot.querySelector<HTMLElement>(`[data-chip="${slug}"] button`);
    if (chip) focusWith(chip, lastInput() === 'key');
  });

  // The glides aim at boxes measured before the resize, and the chips' row is sized from them.
  addEventListener('resize', () => dialog.open && filter.refresh(), { passive: true });

  // A shared link: the inline script after the dialog opened it at the first paint, with no motion.
  // Closing it drops the hash. (A reload of an opened overlay counts as landing too.)
  if (dialog.open) {
    land();
    filter.set(fromUrl() ?? [], { animate: false, announce: false });
    filter.refresh();
    root.toggleAttribute('data-overlay', true);
    requestAnimationFrame(() => requestAnimationFrame(() => dialog.removeAttribute('data-instant')));
  } else if (fromUrl()) {
    land();
    show(fromUrl() ?? []);
  }

  return {
    names: filter.names,
    // The same route as the link: a new history entry, so Back closes the overlay.
    open(slug, from) {
      opened = from;
      location.hash = hashFor([slug]);
    },
  };
}
