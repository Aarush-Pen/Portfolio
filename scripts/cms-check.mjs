/**
 * `npm run cms:check`, also the first step of every build (npm "prebuild"). Fails the build, naming the
 * file and field, when the Pages CMS forms (.pages.yml) and the site disagree:
 * 1. A select's options differ from the list the code uses: metric types (src/data/metric-types.ts),
 *    card colors (the presets in tokens.css), image focus and frame, and logo options
 *    (src/data/content-options.ts). A select's default isn't an option.
 * 2. A reference points at a file that doesn't exist (a deleted technology still listed on a project
 *    or role, a deleted tech group a technology is still in), or a reference field doesn't store the
 *    file name.
 * 3. A content file has a field .pages.yml doesn't (the next save in the CMS would delete it).
 * 4. An image or file field points at a file that isn't there.
 * 5. Project colors (polish 2g): a color select's labels differ from the code's (a renamed preset), a
 *    preset name clashes with a fixed choice, a custom hex isn't # and six hex digits, or a field set to
 *    Custom hex has no hex.
 * 6. The Background crop field's pattern differs from the code's (src/lib/backdrop.ts).
 * The content schemas themselves (src/content.config.ts) are checked by the build that follows.
 * It also prints, without failing (polish 2n): a note listing the technologies a hidden tech group
 * leaves out of the Tech stack, and a warning when two tech groups have the same name.
 */
import { access, readdir, readFile } from 'node:fs/promises';
import { parse } from 'yaml';
import { imageFocusOptions, imageFrameOptions, logoBackgroundOptions, logoFitOptions } from '../src/data/content-options.ts';
import { BACKDROP_PATTERN } from '../src/lib/backdrop.ts';
import { metricTypeOptions } from '../src/data/metric-types.ts';
import { CUSTOM, HEX_PATTERN, accentChoices, choiceLabel, colorFields, presetNames, shimmerChoices } from '../src/lib/project-colors.ts';

const root = new URL('../', import.meta.url);
const problems = [];
const problem = (where, message) => problems.push(`${where}: ${message}`);

// The project color presets: the --color-project-<name> tokens (src/lib/project-colors.ts).
const projectPresets = presetNames(await readFile(new URL('src/styles/tokens.css', root), 'utf8'));
for (const name of projectPresets.filter((n) => accentChoices([]).concat(shimmerChoices([])).includes(n))) {
  problem('src/styles/tokens.css', `the preset --color-project-${name} clashes with a fixed color choice; rename it`);
}

const config = parse(await readFile(new URL('.pages.yml', root), 'utf8'));
const components = config.components ?? {};
/** A field with its component's settings filled in (the field's own keys win, as in Pages CMS). */
const resolve = (field) => (field.component ? { ...components[field.component], ...field } : field);
const entries = (config.content ?? []).flatMap(function flat(entry) {
  return entry.type === 'group' ? entry.items.flatMap(flat) : [entry];
});
const entryByName = new Map(entries.map((entry) => [entry.name, entry]));

// 1. Selects: the options must be exactly the code's list.
const selectSources = {
  'projects.metrics.type': [metricTypeOptions, 'src/data/metric-types.ts'],
  'projects.imageFocus': [imageFocusOptions, 'src/data/content-options.ts'],
  'projects.imageFrame': [imageFrameOptions, 'src/data/content-options.ts'],
  'projects.accent': [accentChoices(projectPresets), 'src/lib/project-colors.ts and the presets in src/styles/tokens.css'],
  'projects.shimmerFrom': [shimmerChoices(projectPresets), 'src/lib/project-colors.ts and the presets in src/styles/tokens.css'],
  'projects.shimmerTo': [shimmerChoices(projectPresets), 'src/lib/project-colors.ts and the presets in src/styles/tokens.css'],
  'experience.logoFit': [logoFitOptions, 'src/data/content-options.ts'],
  'experience.logoBackground': [logoBackgroundOptions, 'src/data/content-options.ts'],
  'education.logoFit': [logoFitOptions, 'src/data/content-options.ts'],
  'education.logoBackground': [logoBackgroundOptions, 'src/data/content-options.ts'],
};
const optionName = (value) => (typeof value === 'object' && value !== null ? value.name : value);

/** Every field of an entry with its dotted path ("projects.metrics.type"). */
function* walk(fields, path) {
  for (const raw of fields ?? []) {
    const field = resolve(raw);
    const here = `${path}.${field.name}`;
    yield [here, field];
    if (field.type === 'object') yield* walk(field.fields, here);
  }
}

const seenSelects = new Set();
for (const entry of entries) {
  for (const [path, field] of walk(entry.fields, entry.name)) {
    if (field.type !== 'select') continue;
    const options = (field.options?.values ?? []).map(optionName);
    if (field.default !== undefined && !options.includes(field.default)) {
      problem(`.pages.yml ${path}`, `the default "${field.default}" isn't one of its options`);
    }
    const source = selectSources[path];
    if (!source) {
      problem(`.pages.yml ${path}`, 'a select cms:check has no source list for; add it to selectSources in scripts/cms-check.mjs');
      continue;
    }
    seenSelects.add(path);
    if (path.startsWith('projects.') && colorFields.some((c) => path === `projects.${c.field}`)) {
      for (const value of field.options?.values ?? []) {
        const label = typeof value === 'object' && value !== null ? value.label : undefined;
        if (label !== choiceLabel(optionName(value))) {
          problem(`.pages.yml ${path}`, `option "${optionName(value)}" should be labeled "${choiceLabel(optionName(value))}" (it says "${label}")`);
        }
      }
    }
    const [expected, from] = source;
    const missing = expected.filter((value) => !options.includes(value));
    const extra = options.filter((value) => !expected.includes(value));
    if (missing.length || extra.length) {
      problem(
        `.pages.yml ${path}`,
        `options differ from ${from}:${missing.length ? ` missing ${missing.join(', ')};` : ''}${extra.length ? ` not in the code: ${extra.join(', ')};` : ''} expected ${expected.join(', ')}`,
      );
    }
  }
}
for (const path of Object.keys(selectSources)) {
  if (!seenSelects.has(path)) problem(`.pages.yml ${path}`, 'expected a select field here (scripts/cms-check.mjs lists it)');
}

// 6. The crop line: the form must accept exactly what the site and the crop tool write (or nothing).
const cropField = entryByName.get('education')?.fields.find((field) => field.name === 'backgroundCrop');
const cropPattern = `^(${BACKDROP_PATTERN.slice(1, -1)})?$`;
if (cropField?.pattern?.regex !== cropPattern) {
  problem('.pages.yml education.backgroundCrop', `the pattern differs from BACKDROP_PATTERN in src/lib/backdrop.ts; it should be ${cropPattern}`);
}

// The content files behind each entry.
async function exists(url) {
  try {
    await access(url);
    return true;
  } catch {
    return false;
  }
}
async function filesOf(entry) {
  if (entry.type === 'file') return [entry.path];
  const dir = new URL(`${entry.path}/`, root);
  if (!(await exists(dir))) {
    problem(`.pages.yml ${entry.name}`, `the folder ${entry.path} doesn't exist`);
    return [];
  }
  return (await readdir(dir)).filter((file) => file.endsWith('.yml')).sort().map((file) => `${entry.path}/${file}`);
}

/** The content file being checked (its data), so a message can name the entry ("PyTorch"). */
let owner;

const mediaByName = new Map((Array.isArray(config.media) ? config.media : []).map((media) => [media.name, media]));
let fileCount = 0;
let referenceCount = 0;

/** Checks one value against its field: references, media files, unknown keys inside objects. */
async function checkValue(file, path, field, value, targets) {
  if (value === undefined || value === null || value === '') return;
  if (field.list && Array.isArray(value)) {
    for (const [i, item] of value.entries()) await checkValue(file, `${path}[${i}]`, { ...field, list: undefined }, item, targets);
    return;
  }
  if (field.type === 'object' && typeof value === 'object') {
    await checkKeys(file, path, field.fields, value, targets);
    return;
  }
  if (field.type === 'reference') {
    const target = entryByName.get(field.options?.collection);
    if (!target) return problem(`.pages.yml ${path}`, `references a content entry "${field.options?.collection}" that isn't defined`);
    if (field.options?.value !== '{name}') {
      return problem(`.pages.yml ${path}`, 'must store the file name (options.value: "{name}"): Astro\'s reference() looks entries up by it');
    }
    const ids = targets.get(target.name);
    for (const id of Array.isArray(value) ? value : [value]) {
      referenceCount++;
      if (ids.has(String(id))) continue;
      if (target.name === 'techGroups') {
        const name = owner?.name ?? file;
        problem(
          `${file} → ${path}`,
          `${name} is in the group "${id}", which doesn't exist in ${target.path}/ (deleted?). Open ${name} in Technologies and pick another group.`,
        );
      } else {
        problem(`${file} → ${path}`, `"${id}" doesn't exist in ${target.path}/ (deleted or renamed?). Pick it again in the CMS, or recreate it.`);
      }
    }
    return;
  }
  if (field.type === 'image' || field.type === 'file') {
    const media = mediaByName.get(field.options?.media) ?? [...mediaByName.values()][0];
    const url = new URL(String(value), new URL(file, root));
    const repoPath = decodeURIComponent(url.pathname.slice(new URL(root).pathname.length));
    if (media && !repoPath.startsWith(`${media.input}/`)) {
      problem(`${file} → ${path}`, `${value} is outside the ${media.name} folder (${media.input}/), so the CMS can't show or replace it`);
    }
    if (!(await exists(url))) problem(`${file} → ${path}`, `${value} doesn't exist (${repoPath}). Upload it again.`);
  }
}

/** Every key in `data` must be a field (else a save in the CMS drops it); then each value is checked. */
async function checkKeys(file, path, fields, data, targets) {
  const byName = new Map((fields ?? []).map((raw) => [raw.name, resolve(raw)]));
  for (const [key, value] of Object.entries(data ?? {})) {
    const field = byName.get(key);
    if (!field) {
      problem(`${file} → ${path ? `${path}.` : ''}${key}`, "isn't a field in .pages.yml, so the next save in Pages CMS would delete it");
      continue;
    }
    await checkValue(file, path ? `${path}.${key}` : key, field, value, targets);
  }
}

// File names per collection, for references (a reference stores the file name: "python.yml").
const targets = new Map();
for (const entry of entries) {
  if (entry.type === 'collection') targets.set(entry.name, new Set((await filesOf(entry)).map((file) => file.split('/').pop())));
}

// 2-4. Every content file. Their data is kept by entry name for the tech group notes (below).
const contents = new Map();
for (const entry of entries) {
  for (const file of await filesOf(entry)) {
    fileCount++;
    let data;
    try {
      data = parse(await readFile(new URL(file, root), 'utf8'));
    } catch (error) {
      problem(file, `isn't valid YAML (${error.message.split('\n')[0]})`);
      continue;
    }
    owner = data ?? {};
    contents.set(entry.name, [...(contents.get(entry.name) ?? []), { file, data: owner }]);
    await checkKeys(file, '', entry.fields, data, targets);
    if (entry.name === 'projects') checkColors(file, owner);
  }
}

/** 5. A project's custom hex colors: the format, and a hex for every field set to Custom hex. */
function checkColors(file, data) {
  for (const { field, hex, label } of colorFields) {
    const value = data[hex];
    if (value !== undefined && value !== null && value !== '' && !HEX_PATTERN.test(String(value))) {
      problem(`${file} → ${hex}`, `${label} hex "${value}" isn't a color: write # and six hex digits, e.g. #ff5a36`);
    } else if (data[field] === CUSTOM && !value) {
      problem(`${file} → ${hex}`, `${label} is Custom hex, but ${label} hex is empty: fill it in (e.g. #ff5a36) or pick another ${label}`);
    }
  }
}

// Tech groups (polish 2n): notes that don't fail the build.
const techGroups = contents.get('techGroups') ?? [];
const technologies = contents.get('technologies') ?? [];
const baseName = (file) => file.split('/').pop();
/** A name as the page shows it (the schema trims it). */
const named = ({ file, data }) => String(data.name ?? '').trim() || baseName(file);
for (const group of techGroups.filter(({ data }) => data.visible === false)) {
  const left = technologies
    .filter((tech) => tech.data.group === baseName(group.file) && tech.data.visible !== false)
    .sort((a, b) => (a.data.order ?? 999) - (b.data.order ?? 999) || String(a.data.name).localeCompare(String(b.data.name), 'en'))
    .map(named);
  console.log(
    left.length
      ? `cms:check note: the tech group "${named(group)}" (${group.file}) is hidden, so the Tech stack leaves out ${left.join(', ')}. Projects that use ${left.length === 1 ? 'it still tag it' : 'them still tag them'}.`
      : `cms:check note: the tech group "${named(group)}" (${group.file}) is hidden; it has no visible technologies.`,
  );
}
const sameName = Map.groupBy(techGroups, ({ data }) => String(data.name ?? '').trim().replace(/\s+/g, ' ').toLowerCase());
for (const [name, list] of sameName) {
  if (!name || list.length < 2) continue;
  console.warn(
    `cms:check warning: ${list.length} tech groups are named "${named(list[0])}" (${list.map(({ file }) => file).join(', ')}), so the Tech stack can show the same heading twice. Rename one in Tech groups, or move its technologies to the other and delete it.`,
  );
}

if (problems.length) {
  console.error(`cms:check found ${problems.length} problem${problems.length === 1 ? '' : 's'}:`);
  for (const line of problems) console.error(`  - ${line}`);
  console.error('Fix them in Pages CMS (or the files), then build again. docs/CMS.md explains each field.');
  process.exitCode = 1;
} else {
  console.log(`cms:check: .pages.yml matches the code; ${fileCount} content files, ${referenceCount} references and every media path are good.`);
}
