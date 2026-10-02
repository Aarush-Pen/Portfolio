/**
 * The site icon (DESIGN.md 4.9): "AP" in `text` on a `bg` tile, over a bar in the brand gradient
 * (accent -> accent-2 -> accent-3, DESIGN.md 8.4). Colors come from tokens.css, so the favicon
 * endpoints in src/pages/ rebuild it with the palette. Letters are drawn for this site
 * on a 64 px grid (cap height 28, stems 6.5), not set in a font, so it renders the same everywhere.
 */
import sharp from 'sharp';
import { color } from './tokens';

const LETTERS =
  'M8 42L19 14H23L34 42H27.02L24.66 36H17.34L14.98 42ZM19.11 31.5H22.89L21 26.69Z' +
  'M38 42V14H47A8.5 8.5 0 0 1 47 31H44.5V42ZM44.5 19V26H47A3.5 3.5 0 0 0 47 19Z';

/** The icon as SVG. `rounded: false` gives a full-bleed square (iOS rounds touch icons itself). */
export function iconSvg({ rounded = true } = {}): string {
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">',
    '<defs><linearGradient id="bar" x1="0" x2="1">',
    `<stop offset="0" stop-color="${color('accent')}"/>`,
    `<stop offset=".5" stop-color="${color('accent-2')}"/>`,
    `<stop offset="1" stop-color="${color('accent-3')}"/>`,
    '</linearGradient></defs>',
    `<rect width="64" height="64"${rounded ? ' rx="14"' : ''} fill="${color('bg')}"/>`,
    `<path fill="${color('text')}" fill-rule="evenodd" d="${LETTERS}"/>`,
    '<rect x="8" y="48" width="48" height="4.5" rx="2.25" fill="url(#bar)"/>',
    '</svg>',
  ].join('');
}

/** A short hash of the icon (FNV-1a), added to the icon links as ?v= so browsers drop a cached icon
    when the palette changes. */
export const iconVersion = (() => {
  let hash = 0x811c9dc5;
  for (const ch of iconSvg()) hash = Math.imul(hash ^ ch.charCodeAt(0), 0x01000193);
  return (hash >>> 0).toString(36);
})();

/** The icon as a size x size PNG, drawn at 4x and scaled down for even edges at 16 px. */
export async function iconPng(size: number, options?: { rounded?: boolean }): Promise<Uint8Array<ArrayBuffer>> {
  const svg = new TextEncoder().encode(iconSvg(options));
  const png = await sharp(svg, { density: (72 * size * 4) / 64 })
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toBuffer();
  return new Uint8Array(png);
}

/** A .ico holding one PNG per size (PNG entries: every browser since IE Vista-era reads them). */
export async function iconIco(sizes: number[]): Promise<Uint8Array<ArrayBuffer>> {
  const images = await Promise.all(sizes.map((size) => iconPng(size)));
  const headerSize = 6 + 16 * images.length;
  const ico = new Uint8Array(headerSize + images.reduce((sum, png) => sum + png.length, 0));
  const view = new DataView(ico.buffer);
  view.setUint16(2, 1, true); // type: icon
  view.setUint16(4, images.length, true);
  let offset = headerSize;
  images.forEach((png, i) => {
    const entry = 6 + 16 * i;
    view.setUint8(entry, sizes[i] % 256); // width (0 = 256)
    view.setUint8(entry + 1, sizes[i] % 256); // height
    view.setUint16(entry + 4, 1, true); // color planes
    view.setUint16(entry + 6, 32, true); // bits per pixel
    view.setUint32(entry + 8, png.length, true);
    view.setUint32(entry + 12, offset, true);
    ico.set(png, offset);
    offset += png.length;
  });
  return ico;
}
