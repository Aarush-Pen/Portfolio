/**
 * The Tech stack's groups (DESIGN.md 4.5). A technology's `category` in its content file (and the
 * Pages CMS select) is one of these. Sections' `stack.categoryOrder` sets the order they show in;
 * chips within a group go by `order`, then name. `npm run cms:check` keeps .pages.yml's options the
 * same as this list. No imports, so content.config.ts and the scripts can read it too.
 */
export const techCategories = ['Languages', 'Frontend', 'Backend', 'Tools'] as const;

export type TechCategory = (typeof techCategories)[number];
