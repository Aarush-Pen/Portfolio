/**
 * The color wave between the items of a horizontal group of ColorWaveLabel hosts (DESIGN.md 8.9).
 *
 * One front slides along the bar, at one speed, in the direction of travel: moving right, the old item
 * drains left to right and the new one fills left to right; moving left, both run right to left. Items
 * in between stay unlit. Each letter animates its own color (Web Animations) from the color it shows
 * now to its new one, starting when the front reaches its center, so the drain flows straight into the
 * fill. A change mid-wave starts from the letters' current colors and the front's current position, so
 * nothing snaps or flickers. `null` is "before the first item" (the hero): the color enters and leaves
 * the bar at its start.
 */

interface LetterWave {
  animation: Animation;
  /** The color it's heading to, and when it starts heading there. */
  to: string;
  start: number;
}

interface Flight {
  t0: number;
  origin: number;
  dir: number;
  travel: number;
  speed: number;
  from: HTMLElement | null;
  until: number;
}

const running = new Map<HTMLElement, LetterWave>();
let flight: Flight | null = null;
let generation = 0;

/** A time token in ms. The build minifies "150ms" to ".15s", so both units are handled. */
function ms(style: CSSStyleDeclaration, name: string): number {
  const value = style.getPropertyValue(name).trim();
  const n = parseFloat(value) || 0;
  return value.endsWith('ms') ? n : n * 1000;
}

function stop(items: readonly HTMLElement[]) {
  generation++;
  for (const { animation } of running.values()) animation.cancel();
  running.clear();
  flight = null;
  for (const item of items) delete item.dataset.wave;
}

/**
 * Moves the active item from `from` to `to`. `apply` makes the change (aria-current); the colors
 * each state gets stay in ColorWaveLabel's CSS.
 */
export function wave(items: readonly HTMLElement[], from: HTMLElement | null, to: HTMLElement | null, apply: () => void) {
  if (from === to) return apply();
  // One style read per wave for the tokens: a read right after a state change forces a style recalc.
  const style = getComputedStyle(document.documentElement);
  const duration = ms(style, '--dur-fast');
  const sweep = ms(style, '--wave-sweep');
  const groups = items.map((item) => [...item.querySelectorAll<HTMLElement>('.wave-letter')]);
  const letters = groups.flat();
  const rects = letters.map((letter) => letter.getBoundingClientRect());
  // Reduced motion (the tokens are ~0) or the nav hidden (below 768): an instant swap.
  if (duration < 1 || sweep < 1 || !rects[0]?.width) {
    stop(items);
    return apply();
  }

  const now = performance.now();
  const centers = rects.map((r) => r.left + r.width / 2);
  const index = new Map(letters.map((letter, i) => [letter, i]));
  const extent = (item: HTMLElement) => {
    const group = groups[items.indexOf(item)];
    return [centers[index.get(group[0])!], centers[index.get(group.at(-1)!)!]];
  };
  const middle = (item: HTMLElement) => (extent(item)[0] + extent(item)[1]) / 2;
  // One speed for the whole bar: the front crosses it, first letter to last, in --wave-sweep.
  const speed = (centers.at(-1)! - centers[0]) / sweep;

  // Where the color is now: the moving front mid-wave.
  const live = flight && now < flight.until ? flight : null;
  const front = live ? live.origin + live.dir * Math.min((now - live.t0) * live.speed, live.travel) : 0;
  let dir: number;
  if (!to) dir = -1;
  else if (live) dir = live.from === to ? -live.dir : Math.sign(middle(to) - front) || live.dir;
  else dir = !from || middle(to) > middle(from) ? 1 : -1;

  // The colors shown now (mid-transition included), then the colors of the new state with every
  // transition off on the hosts that change, so they're read as they'll end.
  const before = letters.map((letter) => getComputedStyle(letter).color);
  const old = letters.map((letter) => running.get(letter));
  items.forEach((item, i) => {
    if (item === from || item === to || groups[i].some((letter) => running.has(letter))) item.dataset.wave = '';
  });
  for (const { animation } of running.values()) animation.cancel();
  running.clear();
  apply();
  const after = letters.map((letter) => getComputedStyle(letter).color);

  // A letter already on its way to its new color keeps going at once; every other letter that changes
  // waits for the front, which starts at the trailing end of what has to change (or where it is now).
  const changed = letters.map((_, i) => before[i] !== after[i]);
  const continuing = letters.map((_, i) => changed[i] && !!old[i] && old[i]!.start <= now && old[i]!.to === after[i]);
  const points = letters.flatMap((_, i) => (changed[i] && !continuing[i] ? [centers[i]] : []));
  if (live) points.push(front);
  const origin = points.length ? (dir > 0 ? Math.min(...points) : Math.max(...points)) : 0;

  const easing = style.getPropertyValue('--ease-out').trim() || 'ease-out';
  let travel = 0;
  letters.forEach((letter, i) => {
    if (!changed[i]) return;
    const distance = continuing[i] ? 0 : Math.max(0, dir * (centers[i] - origin));
    travel = Math.max(travel, distance);
    const delay = distance / speed;
    // Backwards fill: the letter holds its current color until the front reaches it.
    const animation = letter.animate({ color: [before[i], after[i]] }, { duration, delay, easing, fill: 'backwards' });
    running.set(letter, { animation, to: after[i], start: now + delay });
  });

  flight = { t0: now, origin, dir, travel, speed, from, until: now + travel / speed + duration };
  // Hover and focus timing come back once every letter has arrived. A later wave cancels these
  // animations (their promises reject) and waits for its own.
  const mine = ++generation;
  Promise.all([...running.values()].map(({ animation }) => animation.finished)).then(
    () => mine === generation && stop(items),
    () => {},
  );
}
