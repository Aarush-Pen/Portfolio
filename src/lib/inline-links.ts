/**
 * Links inside a plain-text content field (the footer lines): `[label](https://...)`, the Markdown
 * form, so a CMS text field can carry a link without a rich-text editor. Everything else is text.
 * No imports, so content.config.ts can use it to check the URLs.
 */

export type Segment = { text: string; href?: undefined } | { text: string; href: string };

const LINK = /\[([^\]\n]+)\]\(([^()\s]+)\)/g;

/** Only web and mail links; anything else (javascript:, relative paths) fails the schema. */
const SAFE_URL = /^(https?:\/\/[^\s]+|mailto:[^\s]+)$/i;

/** "Built with [Astro](https://astro.build)" -> text "Built with ", then a link "Astro". */
export function parseLinks(line: string): Segment[] {
  const segments: Segment[] = [];
  let last = 0;
  for (const match of line.matchAll(LINK)) {
    if (match.index > last) segments.push({ text: line.slice(last, match.index) });
    segments.push({ text: match[1], href: match[2] });
    last = match.index + match[0].length;
  }
  if (last < line.length) segments.push({ text: line.slice(last) });
  return segments;
}

/** The link targets in a line that aren't http(s) or mailto URLs. */
export function unsafeLinks(line: string): string[] {
  return [...line.matchAll(LINK)].map((match) => match[2]).filter((href) => !SAFE_URL.test(href));
}
