/**
 * A project's GitHub repo from its URL, shared by scripts/fetch-github.mjs (which fetches each repo's
 * stars into src/data/github.json) and the build (which shows them). No imports, so Node runs it
 * directly.
 */

export interface Repo {
  owner: string;
  name: string;
  /** "owner/name" in lowercase: the key in github.json's `stars`. */
  key: string;
}

const REPO_URL =
  /^https?:\/\/(?:www\.)?github\.com\/([A-Za-z0-9](?:[A-Za-z0-9-]{0,38}))\/([A-Za-z0-9._-]+?)(?:\.git)?(?:\/[^?#]*)?\/?(?:[?#].*)?$/;

/**
 * The repo in a github.com URL ("https://github.com/owner/repo", also with a path like /tree/main), or
 * undefined for anything else: a profile ("https://github.com/owner"), another site, or no URL.
 */
export function repoFromUrl(url: string | undefined): Repo | undefined {
  const match = url ? REPO_URL.exec(url.trim()) : null;
  if (!match) return undefined;
  const [, owner, name] = match;
  return { owner, name, key: `${owner}/${name}`.toLowerCase() };
}
