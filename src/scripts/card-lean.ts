/**
 * The featured cards' lean (DESIGN.md 4.4). Projects.astro's script is the only importer (8.12).
 *
 * One row of cards is in focus: the last one whose top part has risen a third of the way up the screen, with the row
 * above it on its way out under the header. This
 * marks every <li> with where it is from there, in data-lean, and the CSS (Projects.astro) springs the card
 * between the four poses:
 *   now    straight and in full color
 *   next   below it: leaning, a little faded
 *   later  further down: leaning the other way, lower and fainter, so it swings into `next`
 *   past   above it: leaning slightly the other way
 * The pose changes at a point in the scroll and plays by itself, so a card is never left half straight.
 * Moving the pointer onto a card, or tabbing into it, straightens it until the page scrolls on.
 */
const LINE = 2 / 3;
/** The row above gives up the focus once its top is this near the screen's top (px): at the header's lower edge. */
const LEAVING = 64;
/** A tall card counts by this much of its top (px), so it's straight by the time it can be read. */
const HEAD = 140;
/** How far past the line (px) a card goes before it changes back, so resting on it can't flicker. */
const SLACK = 24;
/** How far the page scrolls (px) before it takes the focus back from the pointer or the keyboard. */
const RELEASE = 40;
/** How long (ms) the browser may take to scroll a link into view when it gets the keyboard focus. */
const FOLLOW = 1000;

/**
 * A pose that changes during the card's entrance turns the entrance's fade (ScrollReveal). Left alone, the fade
 * would start over at its full length, and the card could reach the header before it's done. So it gets the time it
 * had left, or a pose's own time if that's longer.
 */
function keepEntranceTime(item: HTMLElement): void {
  const lean = item.querySelector<HTMLElement>('.card-lean');
  const fade = item
    .querySelector('.card-glass')
    ?.getAnimations()
    .find((animation) => animation instanceof CSSTransition && animation.transitionProperty === 'opacity');
  const left = fade ? Number(fade.effect?.getComputedTiming().endTime ?? 0) - Number(fade.currentTime ?? 0) : 0;
  lean?.style.setProperty('--reveal-fade', `max(${Math.max(left, 0).toFixed()}ms, var(--dur-slow))`);
  lean?.style.setProperty('--reveal-delay', '0ms');
}

export function setUpCardLean(list: HTMLElement): void {
  const items = [...list.children] as HTMLElement[];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if (items.length < 2) return;

  let reached = -1;
  let held: { index: number; y: number; follow: number } | null = null;
  let frame = 0;

  const paint = () => {
    const focus = held?.index ?? reached;
    // Cards side by side share a pose.
    const row = items[focus]?.offsetTop ?? -1;
    const below = items.find((item) => item.offsetTop > row)?.offsetTop;
    for (const item of items) {
      const top = item.offsetTop;
      const lean = focus >= 0 && top === row ? 'now' : top < row ? 'past' : top === below ? 'next' : 'later';
      if (item.dataset.lean === lean) continue;
      if (item.dataset.revealState === 'shown') keepEntranceTime(item);
      item.dataset.lean = lean;
    }
  };

  const update = () => {
    frame = 0;
    if (reduce.matches) {
      for (const item of items) delete item.dataset.lean;
      return;
    }
    // In the list's own coordinates (it is the cards' offsetParent). Not the cards' boxes on screen: leaning
    // must not move the point where they change.
    const listTop = list.getBoundingClientRect().top;
    const line = window.innerHeight * LINE - listTop;
    const head = (item: HTMLElement) => item.offsetTop + Math.min(item.offsetHeight / 2, HEAD);
    /** The top of the row above this card; the first row has none. */
    const above = (item: HTMLElement) => items.findLast((other) => other.offsetTop < item.offsetTop)?.offsetTop ?? -Infinity;
    const due = (item: HTMLElement, slack = 0) => head(item) <= line + slack && above(item) <= LEAVING - listTop + slack;
    while (reached + 1 < items.length && due(items[reached + 1])) reached += 1;
    while (reached >= 0 && !due(items[reached], SLACK)) reached -= 1;
    if (held && performance.now() < held.follow) held.y = window.scrollY;
    if (held && Math.abs(window.scrollY - held.y) > RELEASE) held = null;
    paint();
  };
  const schedule = () => (frame ||= requestAnimationFrame(update));

  const hold = (target: EventTarget | null, follow = 0) => {
    const index = items.findIndex((item) => item.contains(target as Node));
    if (index < 0 || reduce.matches) return;
    held = { index, y: window.scrollY, follow: performance.now() + follow };
    paint();
  };
  // Real pointer moves only: scrolling under a still pointer also sends them, from the same spot. By position,
  // not movementX/Y, which WebKit can leave at 0.
  let at: { x: number; y: number } | null = null;
  addEventListener(
    'pointermove',
    (event) => {
      const moved = at !== null && (event.clientX !== at.x || event.clientY !== at.y);
      at = { x: event.clientX, y: event.clientY };
      if (moved && event.pointerType === 'mouse') hold(event.target);
    },
    { passive: true },
  );
  list.addEventListener('pointerleave', () => {
    held = null;
    schedule();
  });
  list.addEventListener('focusin', (event) => {
    if ((event.target as Element).matches(':focus-visible')) hold(event.target, FOLLOW);
  });

  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule, { passive: true });
  reduce.addEventListener('change', schedule);
  update();
}
