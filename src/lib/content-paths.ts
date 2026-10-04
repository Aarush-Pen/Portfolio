/**
 * Content files store media paths relative to themselves, as Pages CMS writes them
 * ("../../assets/documents/resume.pdf" from src/content/settings/). This turns one into a path from the
 * project root ("/src/assets/documents/resume.pdf"), the key import.meta.glob uses. No imports, so
 * content.config.ts can use it.
 */
export function fromSettings(path: string): string {
  const parts = ['src', 'content', 'settings'];
  for (const part of path.split('/')) {
    if (part === '..') parts.pop();
    else if (part && part !== '.') parts.push(part);
  }
  return `/${parts.join('/')}`;
}
