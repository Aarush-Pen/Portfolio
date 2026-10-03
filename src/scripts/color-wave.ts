/**
 * The color wave between two items of a horizontal group of ColorWaveLabel hosts (DESIGN.md 8.9).
 * Call it just before moving the state attribute (aria-current, aria-pressed...) from `from` to
 * `to`; the CSS in ColorWaveLabel does the rest.
 *
 * The old item drains starting from its side nearest the new one; the new item fills from its side
 * nearest the old one, starting once half the old label has drained. `null` stands for "before the
 * first item" (nothing active). A wave that starts mid-wave retargets every letter from the color it
 * has, so nothing is left half-colored.
 *
 * The header's script imports this module and it publishes `wave` as `window.colorWave`, so other
 * scripts (the project filter chips) use it without importing it and stay inline (DESIGN.md 8.12).
 */

const timers = new WeakMap<HTMLElement, number>();

/** A time token in ms. The build minifies "20ms" to ".02s", so both units are handled. */
function ms(style: CSSStyleDeclaration, name: string): number {
  const value = style.getPropertyValue(name).trim();
  const n = parseFloat(value) || 0;
  return value.endsWith('ms') ? n : n * 1000;
}

const letterCount = (host: HTMLElement) => host.querySelectorAll('.wave-letter').length;

function mark(host: HTMLElement, rtl: boolean, startMs: number, step: number, fast: number) {
  host.style.setProperty('--rtl', rtl ? '1' : '0');
  host.style.setProperty('--wave-start', `${startMs}ms`);
  host.dataset.wave = '';
  // Back to the hover timing once the wave is surely over (start + letters + one transition).
  window.clearTimeout(timers.get(host));
  const done = startMs + letterCount(host) * step + fast + 100;
  timers.set(host, window.setTimeout(() => delete host.dataset.wave, done));
}

export function wave(items: readonly HTMLElement[], from: HTMLElement | null, to: HTMLElement | null) {
  if (from === to) return;
  const at = (item: HTMLElement | null) => (item ? items.indexOf(item) : -1);
  const forward = at(to) > at(from);
  // One style read per wave: a read right after a state change forces a style recalc.
  const style = getComputedStyle(document.documentElement);
  const step = ms(style, '--wave-step');
  const fast = ms(style, '--dur-fast');
  if (from) mark(from, forward, 0, step, fast);
  if (to) mark(to, !forward, from ? Math.round(((letterCount(from) - 1) * step) / 2) : 0, step, fast);
}

window.colorWave = wave;
