/**
 * Project metrics (DESIGN.md 4.4): the types a metric can have. A metric's `type` in a content file
 * (and M10b's Pages CMS form) is one of these, or `auto`. No CSS or component imports here, so
 * content.config.ts can read it too.
 */
export const metricTypes = ['users', 'percent', 'speed', 'time', 'money', 'stars', 'downloads', 'other'] as const;
export type MetricType = (typeof metricTypes)[number];

/** The `type` field's options: `auto` (the default, also when empty) or a type. */
export const metricTypeOptions = ['auto', ...metricTypes] as const;
export type MetricTypeOption = (typeof metricTypeOptions)[number];
