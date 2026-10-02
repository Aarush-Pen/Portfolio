/** /apple-touch-icon.png: 180 px, full-bleed (iOS rounds the corners itself). */
import type { APIRoute } from 'astro';
import { iconPng } from '../lib/favicon';

export const GET: APIRoute = async () =>
  new Response(await iconPng(180, { rounded: false }), { headers: { 'Content-Type': 'image/png' } });
