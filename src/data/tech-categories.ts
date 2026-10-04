/**
 * The Tech stack's groups (DESIGN.md 4.5). A technology's `category` in its content file (and the
 * Pages CMS select) is one of these. Groups show in this order, chips by `order`. No imports, so
 * content.config.ts and the scripts can read it too.
 */
export const techCategories = ['Languages', 'Frameworks', 'Tools'] as const;

export type TechCategory = (typeof techCategories)[number];
