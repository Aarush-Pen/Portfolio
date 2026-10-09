/**
 * Extracts five candidate colors from every project's cover image (src/lib/image-palette.ts: most
 * vibrant, dominant, light vibrant, dark vibrant, muted) into src/data/image-colors.json, keyed by the
 * image's path with a hash of its bytes. Runs before every build (npm "prebuild", after cms:check) and
 * on demand with `npm run colors`. The file is git-ignored; src/lib/card-colors.ts reads it and
 * extracts again any image it doesn't match (a dev server before this has run, a replaced image).
 * An image sharp can't read is reported and skipped, never fatal: cms:check has already failed the
 * build for a missing file, and the card falls back to violet (with a warning) when it has no colors.
 */
import { createHash } from 'node:crypto';
import { readdir, readFile, rename, writeFile } from 'node:fs/promises';
import { parse } from 'yaml';
import { extractPalette } from '../src/lib/image-palette.ts';

const root = new URL('../', import.meta.url);
const dir = new URL('src/content/projects/', root);
const out = new URL('src/data/image-colors.json', root);

const images = {};
for (const file of (await readdir(dir)).filter((f) => f.endsWith('.yml')).sort()) {
  const data = parse(await readFile(new URL(file, dir), 'utf8')) ?? {};
  if (!data.image) continue;
  const url = new URL(String(data.image), new URL(file, dir));
  const path = decodeURIComponent(url.pathname.slice(new URL(root).pathname.length));
  if (images[path]) continue;
  try {
    const bytes = await readFile(url);
    images[path] = { hash: createHash('sha1').update(bytes).digest('hex'), colors: await extractPalette(bytes) };
  } catch (error) {
    console.warn(`[colors] warning: couldn't read ${path} (src/content/projects/${file}): ${error.message}`);
  }
}

await writeFile(new URL('image-colors.json.tmp', out), JSON.stringify(images, null, 2) + '\n');
await rename(new URL('image-colors.json.tmp', out), out);
console.log(`[colors] ${Object.keys(images).length} cover images, 5 colors each → src/data/image-colors.json`);
