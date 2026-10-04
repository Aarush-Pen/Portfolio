/**
 * Project metrics (DESIGN.md 4.4): each type's icon and accessible label. A metric's `type` in a
 * content file (and M10b's Pages CMS form) is one of these, or `auto`.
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
