/**
 * /resume.pdf: the resume chosen in Settings (src/assets/documents/), always at this stable URL,
 * whatever the uploaded file is called. Written once at build time (the site is static); the header,
 * hero and Contact link here.
 */
import type { APIRoute } from 'astro';
import { fromSettings } from '../lib/content-paths';
import { getSite } from '../lib/site';

export const prerender = true;

// Each PDF as a data: URL (binary-safe), loaded only when chosen.
const documents = import.meta.glob<string>('/src/assets/documents/*.pdf', { query: '?inline', import: 'default' });

export const GET: APIRoute = async () => {
  const { resumeFile } = await getSite();
  const path = fromSettings(resumeFile);
  const load = documents[path];
  if (!load) throw new Error(`Settings → Resume: ${path} doesn't exist. Upload the PDF again in Pages CMS.`);
  const dataUrl = await load();
  const base64 = dataUrl.slice(dataUrl.indexOf(',') + 1);
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  return new Response(bytes, { headers: { 'Content-Type': 'application/pdf' } });
};
