/**
 * The color names a project's content file (and its Pages CMS form) can use for the card's accent and
 * the title shimmer's two colors (DESIGN.md 8.15, 8.37). The presets are the `--color-project-<name>`
 * tokens in src/styles/tokens.css, in file order: that block is the one list, read through
 * `presetNames()` by the schema (via lib/tokens.ts), cms:check (from the file) and /preview/colors.
 * No imports, so the build scripts can read it too.
 */

/** The preset names in a tokens.css text (`--color-project-<name>`), in file order. */
export function presetNames(css: string): string[] {
  const plain = css.replace(/\/\*[\s\S]*?\*\//g, '');
  return [...plain.matchAll(/--color-project-([a-z]+)\s*:/g)].map(([, name]) => name);
}

/** A preset's label in the CMS and on /preview/colors: "sunflower" -> "Sunflower". */
export const presetLabel = (name: string) => name[0].toUpperCase() + name.slice(1);
