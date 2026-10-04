/**
 * `npm run icons:check`: every technology in src/content/technologies/ and the logo the build will
 * show for it (src/lib/tech-icons.ts: Devicon, then Simple Icons, then a neutral glyph; an icon
 * override wins). Exits 1 if any technology falls back to the glyph or has an override that matches
 * nothing, so it can gate a change; the build itself only warns.
 */
import { readdir, readFile } from 'node:fs/promises';
import { parse } from 'yaml';
import { techCategories } from '../src/data/tech-categories.ts';
import { resolveTechIcon } from '../src/lib/tech-icons.ts';

const dir = new URL('../src/content/technologies/', import.meta.url);
const files = (await readdir(dir)).filter((file) => file.endsWith('.yml')).sort();

const rows = [];
for (const file of files) {
  const data = parse(await readFile(new URL(file, dir), 'utf8')) ?? {};
  const icon = resolveTechIcon(String(data.name ?? ''), data.icon ? String(data.icon) : undefined);
  rows.push({
    file,
    name: String(data.name ?? '(no name)'),
    category: String(data.category ?? ''),
    order: data.order ?? 999,
    visible: data.visible === false ? 'hidden' : '',
    icon: icon.label,
    note:
      (icon.overrideMissed ? `override "${icon.overrideMissed}" matched nothing` : icon.via === 'override' ? `override "${data.icon}"` : '') +
      (icon.set === 'fallback' ? ' NO LOGO: set an icon override' : ''),
    bad: icon.set === 'fallback' || Boolean(icon.overrideMissed),
  });
}

// As the page groups them: by category, then order, then name.
const rank = (category) => (techCategories.includes(category) ? techCategories.indexOf(category) : techCategories.length);
rows.sort((a, b) => rank(a.category) - rank(b.category) || a.order - b.order || a.name.localeCompare(b.name, 'en'));

const columns = ['name', 'category', 'order', 'visible', 'icon', 'note'];
const width = Object.fromEntries(columns.map((c) => [c, Math.max(c.length, ...rows.map((r) => String(r[c]).length))]));
const line = (r) => columns.map((c) => String(r[c]).padEnd(width[c])).join('  ').trimEnd();
console.log(line(Object.fromEntries(columns.map((c) => [c, c]))));
for (const row of rows) console.log(line(row));

const bad = rows.filter((r) => r.bad);
console.log(`\n${rows.length} technologies, ${bad.length} without a matching logo or override.`);
process.exitCode = bad.length ? 1 : 0;
