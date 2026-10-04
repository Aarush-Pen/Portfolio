/**
 * Fetches GitHub data into src/data/github.json: for the Activity section (DESIGN.md 4.6 and 6), the
 * last year's contribution calendar and total, and the pinned repos; for the project cards (4.4), the
 * star count of every project's repo (its GitHub URL in src/content/projects/, when "Show GitHub
 * stars" is on). Star counts are never typed in and never fetched in the browser.
 *
 * Runs before every build (npm "prebuild") and on demand with `npm run github`. The login is Settings'
 * GitHub username (src/content/settings/site.yml). Reads GITHUB_TOKEN from the environment or .env (a classic token with no scopes, or a fine-grained one with public
 * read-only access). The token is only sent to api.github.com: never logged, never written.
 *
 * Never fails the build. With no token, a network error or timeout, a non-200, GraphQL errors or data
 * that doesn't validate, it logs a warning and keeps the last good github.json; if there is none
 * (a fresh clone, every Vercel build), it copies src/data/github.seed.json, a real snapshot
 * committed to the repo (it has no star counts). A repo whose stars can't be read (renamed, private,
 * deleted) keeps its last good count. It always exits 0.
 */
import { readFile, rename, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { readdir } from 'node:fs/promises';
import process from 'node:process';
import { parse } from 'yaml';
import { repoFromUrl } from '../src/lib/github-repo.ts';

const ENDPOINT = 'https://api.github.com/graphql';
const TIMEOUT_MS = 15_000;

const root = new URL('../', import.meta.url);
const OUT = { url: new URL('src/data/github.json', root), name: 'src/data/github.json' };
const SEED = { url: new URL('src/data/github.seed.json', root), name: 'src/data/github.seed.json' };
const SETTINGS = { url: new URL('src/content/settings/site.yml', root), name: 'src/content/settings/site.yml' };
const PROJECTS = new URL('src/content/projects/', root);

/** Settings' GitHub username; src/lib/github.ts shows data only when its login matches. */
let LOGIN = '';
const sameLogin = (a, b) => typeof a === 'string' && a.toLowerCase() === b.toLowerCase();

const QUERY = `query ($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount contributionLevel } }
      }
    }
    pinnedItems(first: 6, types: REPOSITORY) {
      nodes { ... on Repository { name description url stargazerCount primaryLanguage { name } } }
    }
  }
}`;

/** GitHub's quartile names -> the calendar's 0-4 color levels (--color-gh-0 to --color-gh-4). */
const LEVELS = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
const DAY_MS = 86_400_000;

const log = (message) => console.log(`[github] ${message}`);
const warn = (message) => console.warn(`[github] warning: ${message}`);

/** .env is optional (Vercel sets real env vars). A variable already in the environment wins. */
function loadDotEnv() {
  try {
    process.loadEnvFile(fileURLToPath(new URL('.env', root)));
  } catch (error) {
    if (error?.code !== 'ENOENT') warn(`couldn't read .env (${error?.code ?? 'unknown error'})`);
  }
}

/** One GraphQL request. Throws on a network error, a timeout, a non-200 or a body that isn't JSON. */
async function request(token, query, variables) {
  let response;
  try {
    response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `bearer ${token}`,
        'Content-Type': 'application/json',
        'User-Agent': `${LOGIN}-portfolio-build`,
      },
      body: JSON.stringify({ query, variables }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    throw new Error(
      error?.name === 'TimeoutError'
        ? `no response after ${TIMEOUT_MS / 1000} s`
        : `network error (${error?.cause?.code ?? error?.message})`,
    );
  }
  if (!response.ok) throw new Error(`GitHub answered HTTP ${response.status} ${response.statusText}`.trim());
  return response.json().catch(() => {
    throw new Error('GitHub answered with something that is not JSON');
  });
}

async function fetchActivity(token) {
  const body = await request(token, QUERY, { login: LOGIN });
  if (body.errors?.length) throw new Error(`GraphQL: ${body.errors.map((e) => e.message).join('; ')}`);
  const user = body.data?.user;
  if (!user) throw new Error(`no GitHub user "${LOGIN}"`);

  const calendar = user.contributionsCollection?.contributionCalendar;
  return {
    fetchedAt: new Date().toISOString(),
    login: LOGIN,
    total: calendar?.totalContributions,
    weeks: calendar?.weeks?.map((week) =>
      week.contributionDays.map((day) => ({
        date: day.date,
        count: day.contributionCount,
        level: LEVELS[day.contributionLevel],
      })),
    ),
    pinned: (user.pinnedItems?.nodes ?? [])
      .filter((repo) => repo?.name)
      .map((repo) => ({
        name: repo.name,
        description: repo.description ?? null,
        url: repo.url,
        stars: repo.stargazerCount,
        language: repo.primaryLanguage?.name ?? null,
      })),
  };
}

const isCount = (n) => Number.isInteger(n) && n >= 0;
const isTextOrNull = (s) => s === null || typeof s === 'string';

/**
 * What's wrong with `data`, or null if it's usable. The renderer (src/lib/github.ts) relies on
 * this: 52-54 weeks of consecutive days, every week but the first starting on Sunday.
 */
function problem(data) {
  if (typeof data !== 'object' || data === null) return 'not an object';
  if (!sameLogin(data.login, LOGIN)) return `it's for ${JSON.stringify(data.login)}, not "${LOGIN}"`;
  if (Number.isNaN(Date.parse(data.fetchedAt))) return 'fetchedAt is not a date';
  if (!isCount(data.total)) return 'total is not a whole number';

  const { weeks } = data;
  if (!Array.isArray(weeks) || weeks.length < 52 || weeks.length > 54) {
    return `expected 52-54 weeks, got ${Array.isArray(weeks) ? weeks.length : 'none'}`;
  }
  let previous;
  for (const [w, week] of weeks.entries()) {
    if (!Array.isArray(week) || week.length < 1 || week.length > 7) return `week ${w} doesn't have 1-7 days`;
    for (const [d, day] of week.entries()) {
      const at = `week ${w}, day ${d}`;
      const time = /^\d{4}-\d{2}-\d{2}$/.test(day?.date ?? '') ? Date.parse(`${day.date}T00:00:00Z`) : NaN;
      if (Number.isNaN(time)) return `${at}: bad date`;
      if (previous !== undefined && time - previous !== DAY_MS) return `${at}: ${day.date} doesn't follow the day before`;
      previous = time;
      // Weeks run Sunday to Saturday; only the first can start later, only the last end earlier.
      const weekday = w === 0 ? 7 - week.length + d : d;
      if (new Date(time).getUTCDay() !== weekday) return `${at}: ${day.date} is in the wrong weekday slot`;
      if (!isCount(day.count)) return `${at}: count is not a whole number`;
      if (![0, 1, 2, 3, 4].includes(day.level)) return `${at}: level is not 0-4`;
    }
  }

  if (!Array.isArray(data.pinned) || data.pinned.length > 6) return 'pinned is not a list of up to 6 repos';
  for (const repo of data.pinned) {
    const ok =
      typeof repo?.name === 'string' &&
      typeof repo.url === 'string' &&
      repo.url.startsWith('https://github.com/') &&
      isCount(repo.stars) &&
      isTextOrNull(repo.description) &&
      isTextOrNull(repo.language);
    if (!ok) return `pinned repo ${JSON.stringify(repo?.name)} has missing or wrong fields`;
  }

  // Optional: the seed and files from before M10b have none.
  if (data.stars !== undefined) {
    if (typeof data.stars !== 'object' || data.stars === null || Array.isArray(data.stars)) return 'stars is not an object';
    for (const [key, count] of Object.entries(data.stars)) {
      if (!/^[a-z0-9-]+\/[a-z0-9._-]+$/.test(key) || !isCount(count)) return `stars has a bad entry for ${JSON.stringify(key)}`;
    }
  }
  return null;
}

/** One line per day, so the file stays readable and diffs stay small. */
function format(data) {
  return `${JSON.stringify(data, null, 2).replace(
    /\{\s+"date": ("[^"]*"),\s+"count": (\d+),\s+"level": (\d)\s+\}/g,
    '{ "date": $1, "count": $2, "level": $3 }',
  )}\n`;
}

/** Write to a temporary file, then rename: an interrupted write never leaves a half file. */
async function writeJson(file, data) {
  const tmp = new URL(`${file.url.href}.tmp`);
  await writeFile(tmp, format(data));
  await rename(tmp, file.url);
}

/** The file's data if it exists and validates; otherwise null, with a warning if it's broken. */
async function readGood(file) {
  let data;
  try {
    data = JSON.parse(await readFile(file.url, 'utf8'));
  } catch (error) {
    if (error?.code !== 'ENOENT') warn(`ignoring ${file.name}: ${error?.code ?? 'not valid JSON'}`);
    return null;
  }
  const bad = problem(data);
  if (bad) warn(`ignoring ${file.name}: ${bad}`);
  return bad ? null : data;
}

/** Keep the last good github.json; without one, start from the seed. */
async function fallback(reason) {
  warn(reason);
  const last = await readGood(OUT);
  if (last) return warn(`keeping the last good ${OUT.name} (fetched ${last.fetchedAt})`);
  const seed = await readGood(SEED);
  if (!seed) return warn(`no usable ${OUT.name} or ${SEED.name}: the Activity section shows no calendar`);
  await writeJson(OUT, seed);
  warn(`no last good ${OUT.name}; copied ${SEED.name} (fetched ${seed.fetchedAt})`);
}

/**
 * The repos whose stars the cards show: every project's GitHub URL that points at a repo, unless its
 * "Show GitHub stars" is off. Projects whose URL is a profile get a build warning from src/lib/projects.ts.
 */
async function projectRepos() {
  const repos = new Map();
  let files = [];
  try {
    files = (await readdir(PROJECTS)).filter((file) => file.endsWith('.yml'));
  } catch (error) {
    warn(`couldn't list src/content/projects/ (${error?.code ?? error?.message})`);
  }
  for (const file of files) {
    try {
      const project = parse(await readFile(new URL(file, PROJECTS), 'utf8')) ?? {};
      const repo = repoFromUrl(typeof project.github === 'string' ? project.github : undefined);
      if (repo && project.showStars !== false && project.visible !== false) repos.set(repo.key, repo);
    } catch (error) {
      warn(`couldn't read src/content/projects/${file} (${error?.message}); its stars aren't fetched`);
    }
  }
  return [...repos.values()];
}

/** Star counts for `repos`, by "owner/name" key, in one request (a field per repo). */
async function fetchStars(token, repos) {
  const variables = {};
  const params = [];
  const fields = repos.map((repo, i) => {
    variables[`o${i}`] = repo.owner;
    variables[`n${i}`] = repo.name;
    params.push(`$o${i}: String!`, `$n${i}: String!`);
    return `r${i}: repository(owner: $o${i}, name: $n${i}) { stargazerCount }`;
  });
  const body = await request(token, `query (${params.join(', ')}) { ${fields.join(' ')} }`, variables);
  const counts = {};
  repos.forEach((repo, i) => {
    const count = body.data?.[`r${i}`]?.stargazerCount;
    if (isCount(count)) counts[repo.key] = count;
  });
  // A missing repo is an error on its own field; the others still come back.
  const reasons = Object.fromEntries(
    (body.errors ?? []).map((e) => [repos[Number(String(e.path?.[0] ?? '').slice(1))]?.key, e.type ?? e.message]),
  );
  return { counts, reasons };
}

/**
 * Fresh counts where GitHub answered; for a repo it couldn't read (or when the whole request failed),
 * its last good count from the previous github.json, if there was one.
 */
async function starCounts(token, repos, previous) {
  if (repos.length === 0) return {};
  let fresh = { counts: {}, reasons: {} };
  try {
    fresh = await fetchStars(token, repos);
  } catch (error) {
    warn(`couldn't fetch repo stars: ${error.message}`);
  }
  const stars = {};
  for (const repo of repos) {
    if (repo.key in fresh.counts) {
      stars[repo.key] = fresh.counts[repo.key];
      continue;
    }
    const reason = fresh.reasons[repo.key] ? ` (${fresh.reasons[repo.key]}: renamed, private or deleted?)` : '';
    if (isCount(previous[repo.key])) {
      stars[repo.key] = previous[repo.key];
      warn(`couldn't read the stars of ${repo.owner}/${repo.name}${reason}; keeping the last count (${previous[repo.key]})`);
    } else {
      warn(`couldn't read the stars of ${repo.owner}/${repo.name}${reason}; its card shows none`);
    }
  }
  return stars;
}

/** The GitHub username from Settings, or null (with a warning) if it can't be read. */
async function readLogin() {
  try {
    const login = parse(await readFile(SETTINGS.url, 'utf8'))?.githubUsername;
    if (typeof login === 'string' && /^[A-Za-z0-9-]{1,39}$/.test(login)) return login;
    warn(`${SETTINGS.name}: githubUsername is missing or not a GitHub username`);
  } catch (error) {
    warn(`couldn't read ${SETTINGS.name} (${error?.code ?? error?.message})`);
  }
  return null;
}

async function main() {
  loadDotEnv();
  LOGIN = (await readLogin()) ?? '';
  if (!LOGIN) return fallback('no GitHub username to fetch');
  const token = process.env.GITHUB_TOKEN?.trim();
  if (!token) return fallback('GITHUB_TOKEN is not set');

  let data;
  try {
    data = await fetchActivity(token);
  } catch (error) {
    return fallback(`couldn't fetch GitHub activity: ${error.message}`);
  }
  const previous = (await readGood(OUT))?.stars ?? {};
  data.stars = await starCounts(token, await projectRepos(), previous);
  const bad = problem(data);
  if (bad) return fallback(`GitHub sent unexpected data: ${bad}`);

  await writeJson(OUT, data);
  const repos = Object.keys(data.stars).length;
  log(
    `${data.total} contributions in the last year, ${data.pinned.length} pinned repos, stars for ${repos} project ${repos === 1 ? 'repo' : 'repos'} -> ${OUT.name}`,
  );
}

main()
  .catch((error) => fallback(`unexpected error: ${error?.message}`))
  .catch((error) => warn(`fallback failed too (${error?.message}); the build goes on`));
