/**
 * GitHub activity for the Activity section (DESIGN.md 4.6 and 6). scripts/fetch-github.mjs writes
 * src/data/github.json before every build; this turns it into the calendar's columns, month labels,
 * summary and "Updated" date. Build time only: nothing here reaches the browser.
 */
import { formatDay, formatMonth, shortMonth } from './dates';

export type Level = 0 | 1 | 2 | 3 | 4;

export interface Day {
  /** "2026-03-04" */
  date: string;
  count: number;
  /** GitHub's quartile, 0 (none) to 4 (busiest): picks --color-gh-0 to --color-gh-4. */
  level: Level;
}

export interface PinnedRepo {
  name: string;
  description: string | null;
  url: string;
  stars: number;
  language: string | null;
}

/** The file scripts/fetch-github.mjs writes after validating it. */
export interface GitHubData {
  fetchedAt: string;
  login: string;
  total: number;
  /** Sunday to Saturday; only the first week can start later, only the last end earlier. */
  weeks: Day[][];
  /** Fetched, not shown yet: site 1 has no pinned repos (DESIGN.md 6). */
  pinned: PinnedRepo[];
  /** Stars of each project's repo, by "owner/name" in lowercase (src/lib/github-repo.ts). The seed has none. */
  stars?: Record<string, number>;
}

// github.json is git-ignored and written by the prebuild script. Until that script has run (a dev
// server or `astro check` on a fresh clone), the committed seed stands in.
const files = import.meta.glob<GitHubData>(['../data/github.json', '../data/github.seed.json'], {
  eager: true,
  import: 'default',
});

let warned = false;

/**
 * The latest data for `login` (Settings' GitHub username), or undefined if there is none. Data for
 * another login (the username changed in Settings, and this build couldn't fetch, so only the old
 * cache or the seed is there) is never shown: the calendar is left out and the build warns.
 */
export function getGitHubData(login: string): GitHubData | undefined {
  const data = files['../data/github.json'] ?? files['../data/github.seed.json'];
  if (data && data.login.toLowerCase() !== login.toLowerCase()) {
    if (!warned) {
      warned = true;
      console.warn(
        `[github] warning: the cached GitHub data is for "${data.login}", but Settings says "${login}", so the ` +
          'Activity calendar is left out. It comes back once a build can fetch (GITHUB_TOKEN set); to update the ' +
          'fallback, run `npm run github` and copy src/data/github.json to src/data/github.seed.json.',
      );
    }
    return undefined;
  }
  return data;
}

/**
 * Columns shown at each width (DESIGN.md 4.6): the whole year from 768 px ("wide"), the latest 26
 * weeks below that ("narrow", 335 px), and the latest 22 below 368 px ("tiny", 283 px), where 26
 * weeks no longer fit between 16 px gutters (360 px phones). Cropping always drops the oldest weeks.
 */
export const NARROW_WEEKS = 26;
export const TINY_WEEKS = 22;

/** A month label is about two columns wide; it needs three to keep a space before the next one. */
const LABEL_COLUMNS = 3;

export type Width = 'wide' | 'narrow' | 'tiny';

export interface CalendarDay extends Day {
  /** "3 contributions on March 4, 2026": the tooltip, and what a screen reader reads. */
  label: string;
}

export interface CalendarWeek {
  /** "Week of March 1, 2026": the row's accessible name (otherwise it's all seven days' text). */
  label: string;
  /** Empty slots above the first day: only the first week can start after Sunday. */
  offset: number;
  days: CalendarDay[];
  /** The narrowest width that still shows this week. */
  shownFrom: Width;
  /** Month label above the column. `only` marks a label for the first column of a cropped view,
      shown at that width alone. */
  month?: { label: string; only?: Exclude<Width, 'wide'> };
  /** Where the column sits in each view it's part of, 0 (oldest) to 1 (newest). The tooltip slides
      by it, so it never sticks out of the calendar. */
  position: Partial<Record<Width, number>>;
}

export interface Calendar {
  weeks: CalendarWeek[];
  /** "193 contributions in the last year" */
  summary: string;
  /** "March 2026", or undefined if there were no contributions. */
  busiestMonth?: string;
  /** The newest day, the calendar's one Tab stop. */
  lastDate: string;
  /** When the data was fetched: `datetime` is fetchedAt, `label` its UTC day ("October 4, 2026"). */
  updated: { datetime: string; label: string };
}

/** "1 contribution", "1,204 contributions" */
const contributions = (n: number) =>
  `${n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')} contribution${n === 1 ? '' : 's'}`;

/** Columns that get a month label in a view starting at column `start`. */
function monthLabels(months: string[], start: number): Set<number> {
  const candidates: number[] = [];
  for (let c = start; c < months.length; c++) {
    if (c === start || months[c] !== months[c - 1]) candidates.push(c);
  }
  return new Set(
    candidates.filter(
      (c, i) => (candidates[i + 1] ?? Infinity) - c >= LABEL_COLUMNS && c <= months.length - 2,
    ),
  );
}

export function getCalendar(data: GitHubData): Calendar {
  const { weeks } = data;
  const last = weeks.length - 1;
  const starts: Record<Width, number> = {
    wide: 0,
    narrow: Math.max(0, weeks.length - NARROW_WEEKS),
    tiny: Math.max(0, weeks.length - TINY_WEEKS),
  };

  // A column belongs to the month its first day is in.
  const months = weeks.map((week) => week[0].date.slice(0, 7));
  const labels = {
    wide: monthLabels(months, starts.wide),
    narrow: monthLabels(months, starts.narrow),
    tiny: monthLabels(months, starts.tiny),
  };

  const calendarWeeks = weeks.map((week, c): CalendarWeek => {
    // Labels on month boundaries are the same in every view; a cropped view adds one on its first
    // column when that column isn't a boundary itself.
    const only = labels.narrow.has(c) ? 'narrow' : labels.tiny.has(c) ? 'tiny' : undefined;
    const label = shortMonth(months[c]);
    const position: CalendarWeek['position'] = {};
    for (const width of ['wide', 'narrow', 'tiny'] as const) {
      const start = starts[width];
      if (c >= start) position[width] = Number(((c - start) / (last - start)).toFixed(3));
    }
    return {
      label: `Week of ${formatDay(week[0].date)}`,
      offset: c === 0 ? 7 - week.length : 0,
      days: week.map((day) => ({
        ...day,
        label: `${day.count === 0 ? 'No contributions' : contributions(day.count)} on ${formatDay(day.date)}`,
      })),
      shownFrom: c >= starts.tiny ? 'tiny' : c >= starts.narrow ? 'narrow' : 'wide',
      month: labels.wide.has(c) ? { label } : only ? { label, only } : undefined,
      position,
    };
  });

  const byMonth = new Map<string, number>();
  for (const day of weeks.flat()) {
    const month = day.date.slice(0, 7);
    byMonth.set(month, (byMonth.get(month) ?? 0) + day.count);
  }
  const [busiest] = [...byMonth].reduce((best, entry) => (entry[1] > best[1] ? entry : best));

  return {
    weeks: calendarWeeks,
    summary: `${contributions(data.total)} in the last year`,
    busiestMonth: data.total > 0 ? formatMonth(busiest) : undefined,
    lastDate: weeks[last].at(-1)!.date,
    updated: { datetime: data.fetchedAt, label: formatDay(new Date(data.fetchedAt).toISOString().slice(0, 10)) },
  };
}
