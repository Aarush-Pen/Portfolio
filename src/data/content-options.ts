/**
 * Option lists the content schemas (src/content.config.ts) and the Pages CMS selects (.pages.yml)
 * share; `npm run cms:check` fails the build when they differ. The others live with their code:
 * metric types in metric-types.ts, categories in tech-categories.ts, colors in lib/project-colors.ts.
 * No imports, so the scripts can read it too.
 */

/** How a project image is cropped to the card's 16:10 frame: the part that stays in view. */
export const imageFocusOptions = ['center', 'top', 'bottom'] as const;

/** Experience and education logos (DESIGN.md 4.3). */
export const logoFitOptions = ['auto', 'manual'] as const;
export const logoBackgroundOptions = ['auto', 'white', 'dark', 'none'] as const;
