/**
 * Project metrics (DESIGN.md 4.4): each type's icon and accessible label, and the rules that pick a
 * type from the text when it's `auto` (below). A metric's `type` in a content file (and M10b's Pages
 * CMS form) is one of these, or `auto`.
 *
 * To change a type's icon, edit its line: any icon in src/components/ui/Icon.astro works, and the
 * icon brings its own hover motion (ProjectMetrics.astro). The label is read before the text by
 * screen readers ("Users: 120 weekly active users"); the icon itself is hidden from them.
 *
 * No component or CSS imports at runtime (the icon names are a type only), so content.config.ts can
 * read this file too.
 */
import type { IconName } from '../components/ui/Icon.astro';

export const metricTypes = {
  users: { icon: 'live-dot', label: 'Users' },
  percent: { icon: 'trending-up', label: 'Percentage' },
  speed: { icon: 'zap', label: 'Speed' },
  time: { icon: 'clock', label: 'Time' },
  money: { icon: 'dollar', label: 'Money' },
  stars: { icon: 'star', label: 'Stars' },
  downloads: { icon: 'download', label: 'Downloads' },
  other: { icon: 'bar-chart', label: 'Result' },
} as const satisfies Record<string, { icon: IconName; label: string }>;

export type MetricType = keyof typeof metricTypes;

/** The `type` field's options: `auto` (the default, also when empty) or a type. */
export const metricTypeOptions = ['auto', ...Object.keys(metricTypes)] as ['auto', ...MetricType[]];
export type MetricTypeOption = (typeof metricTypeOptions)[number];

/** A whole-word, any-case match for any of the words (each may be a small pattern, like `hours?`). */
const words = (...list: string[]) => new RegExp(`\\b(?:${list.join('|')})\\b`, 'i');

/**
 * Auto-detection, at build time, for a metric whose type is `auto` or empty: the first rule that
 * matches the text picks the type, and none means `other`. An explicit type always wins.
 */
export const detectionRules: readonly { type: MetricType; match: RegExp }[] = [
  { type: 'users', match: words('users', 'active', 'MAUs?', 'DAUs?') },
  { type: 'percent', match: /%/ },
  // Milliseconds ("80 ms", "80ms"), lowercase only so "MS" isn't one.
  { type: 'speed', match: /(?:\d|\b)ms\b/ },
  { type: 'speed', match: words('faster', 'latency') },
  // Before time, so "$1,200 a year saved" is money.
  { type: 'money', match: /[$€£]/ },
  { type: 'time', match: words('hours?', 'hrs?', 'minutes?', 'mins?', 'saved') },
  { type: 'stars', match: words('stars?') },
  { type: 'downloads', match: words('downloads?', 'installs?') },
];

/** A metric's type: the explicit one, or the first detection rule that matches its text. */
export function metricType(text: string, type: MetricTypeOption = 'auto'): MetricType {
  if (type !== 'auto') return type;
  return detectionRules.find(({ match }) => match.test(text))?.type ?? 'other';
}
