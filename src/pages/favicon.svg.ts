/** /favicon.svg, built from the color tokens (src/lib/favicon.ts). */
import type { APIRoute } from 'astro';
import { iconSvg } from '../lib/favicon';

export const GET: APIRoute = () =>
  new Response(iconSvg(), { headers: { 'Content-Type': 'image/svg+xml' } });
