/**
 * `npm run icons:check`: every technology in src/content/technologies/ and the logo the build will
 * show for it (src/lib/tech-icons.ts: Devicon, then Simple Icons, then a neutral glyph; an icon
 * override wins). Exits 1 if any technology falls back to the glyph or has an override that matches
 * nothing, so it can gate a change; the build itself only warns.
 */
import { readdir, readFile } from 'node:fs/promises';
import { parse } from 'yaml';
import { resolveTechIcon } from '../src/lib/tech-icons.ts';

/** The .yml files in a content folder, with their data. */
async function load(folder) {
  const dir = new URL(`../src/content/${folder}/`, import.meta.url);
  const files = (await readdir(dir)).filter((file) => file.endsWith('.yml')).sort();
  return Promise.all(files.map(async (file) => [file, parse(await readFile(new URL(file, dir), 'utf8')) ?? {}]));
}

// Tech groups by file name (what a technology's `group` stores), with their place on the page.
const groups = new Map(
  (await load('tech-groups')).map(([file, data]) => [
    file,
    { name: String(data.name ?? file), order: data.order ?? 999, hidden: data.visible === false },
  ]),
);
const groupRank = [...groups]
  .sort(([, a], [, b]) => a.order - b.order || a.name.localeCompare(b.name, 'en'))
  .map(([file]) => file);

const rows = [];
for (const [file, data] of await load('technologies')) {
  const group = groups.get(String(data.group ?? ''));
  const icon = resolveTechIcon(String(data.name ?? ''), data.icon ? String(data.icon) : undefined);
  rows.push({
    file,
    name: String(data.name ?? '(no name)'),
    groupFile: String(data.group ?? ''),
    group: group ? `${group.name}${group.hidden ? ' (hidden)' : ''}` : `${data.group ?? '(none)'}: no such group`,
    order: data.order ?? 999,
    visible: data.visible === false ? 'hidden' : '',
    icon: icon.label,
    note:
      (icon.overrideMissed ? `override "${icon.overrideMissed}" matched nothing` : icon.via === 'override' ? `override "${data.icon}"` : '') +
      (icon.set === 'fallback' ? ' NO LOGO: set an icon override' : ''),
    bad: icon.set === 'fallback' || Boolean(icon.overrideMissed),
  });
}

// As the page groups them: by group (in the groups' order; a missing group last), then order, then name.
const rank = (file) => (groupRank.includes(file) ? groupRank.indexOf(file) : groupRank.length);
rows.sort((a, b) => rank(a.groupFile) - rank(b.groupFile) || a.order - b.order || a.name.localeCompare(b.name, 'en'));

const columns = ['name', 'group', 'order', 'visible', 'icon', 'note'];
const width = Object.fromEntries(columns.map((c) => [c, Math.max(c.length, ...rows.map((r) => String(r[c]).length))]));
const line = (r) => columns.map((c) => String(r[c]).padEnd(width[c])).join('  ').trimEnd();
console.log(line(Object.fromEntries(columns.map((c) => [c, c]))));
for (const row of rows) console.log(line(row));

const bad = rows.filter((r) => r.bad);
console.log(`\n${rows.length} technologies, ${bad.length} without a matching logo or override.`);
process.exitCode = bad.length ? 1 : 0;
