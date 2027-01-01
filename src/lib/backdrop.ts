/**
 * The crop of a photo behind a card (the education tile, DESIGN.md 4.3), as one line of text, so it can be
 * copied from the crop tool (/cms/education/) and pasted into Pages CMS in one go:
 *   desktop zoom 215 x 20 y -41, phone zoom 125 x 36 y -6, blur 2, dark 55
 * Shared by the content schema, the card and the tool, so all three read it the same way. No imports: it also
 * runs in the browser.
 */

/** Where the photo sits in the card. */
export interface Crop {
  /** The photo's height, in % of the card's. 100: all of it, top to bottom, fits. */
  zoom: number;
  /** Its center from the card's center, in % of the card's width (+ right) and height (+ down). */
  x: number;
  y: number;
}

export interface Backdrop {
  /** From 640 px, where the card is wide. */
  desktop: Crop;
  /** Below 640 px, where it's nearly square. */
  phone: Crop;
  /** px. */
  blur: number;
  /** 0 leaves the photo as it is, 100 is black. */
  dark: number;
}

export const LIMITS = {
  zoom: [50, 500],
  x: [-100, 100],
  y: [-200, 200],
  blur: [0, 12],
  dark: [0, 90],
} as const;

/** The whole photo, centered: where an entry with a photo and no crop starts. */
export const DEFAULT_BACKDROP: Backdrop = {
  desktop: { zoom: 300, x: 0, y: 0 },
  phone: { zoom: 130, x: 0, y: 0 },
  blur: 2,
  dark: 55,
};

const N = '-?\\d+(?:\\.\\d+)?';
const CROP = `zoom ${N} x ${N} y ${N}`;
/** Also the Background crop field's pattern in .pages.yml (cms:check compares them). */
export const BACKDROP_PATTERN = `^desktop ${CROP}, phone ${CROP}, blur ${N}, dark ${N}$`;

const inRange = (value: number, [min, max]: readonly [number, number]) => value >= min && value <= max;

/** The crop a line describes, or what's wrong with it. Extra spaces and capitals don't matter. */
export function parseBackdrop(line: string): Backdrop | { error: string } {
  const text = line.trim().replace(/\s+/g, ' ').replace(/ ,/g, ',').toLowerCase();
  if (!new RegExp(BACKDROP_PATTERN).test(text)) {
    return { error: `Write it as "${formatBackdrop(DEFAULT_BACKDROP)}", or copy it from the crop tool` };
  }
  const [dz, dx, dy, pz, px, py, blur, dark] = text.match(new RegExp(N, 'g'))!.map(Number);
  const backdrop = { desktop: { zoom: dz, x: dx, y: dy }, phone: { zoom: pz, x: px, y: py }, blur, dark };
  for (const [name, crop] of [['desktop', backdrop.desktop], ['phone', backdrop.phone]] as const) {
    for (const key of ['zoom', 'x', 'y'] as const) {
      if (!inRange(crop[key], LIMITS[key])) return { error: `The ${name} ${key} must be from ${LIMITS[key].join(' to ')}` };
    }
  }
  for (const key of ['blur', 'dark'] as const) {
    if (!inRange(backdrop[key], LIMITS[key])) return { error: `The ${key} must be from ${LIMITS[key].join(' to ')}` };
  }
  return backdrop;
}

/** One decimal at most, and no "-0". */
const tidy = (value: number) => String(Math.round(value * 10) / 10 || 0);
const crop = ({ zoom, x, y }: Crop) => `zoom ${tidy(zoom)} x ${tidy(x)} y ${tidy(y)}`;

export function formatBackdrop({ desktop, phone, blur, dark }: Backdrop): string {
  return `desktop ${crop(desktop)}, phone ${crop(phone)}, blur ${tidy(blur)}, dark ${tidy(dark)}`;
}

/** The custom properties EducationBackdrop's CSS reads. */
export function backdropVars({ desktop, phone, blur, dark }: Backdrop): Record<string, string> {
  return {
    '--desktop-zoom': tidy(desktop.zoom),
    '--desktop-x': tidy(desktop.x),
    '--desktop-y': tidy(desktop.y),
    '--phone-zoom': tidy(phone.zoom),
    '--phone-x': tidy(phone.x),
    '--phone-y': tidy(phone.y),
    '--photo-blur': tidy(blur),
    '--photo-dark': tidy(dark),
  };
}
