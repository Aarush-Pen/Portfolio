/** /favicon.ico for browsers and tools that skip the SVG: 16, 32 and 48 px. */
import type { APIRoute } from 'astro';
import { iconIco } from '../lib/favicon';

export const GET: APIRoute = async () =>
  new Response(await iconIco([16, 32, 48]), { headers: { 'Content-Type': 'image/x-icon' } });
