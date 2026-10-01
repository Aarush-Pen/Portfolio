// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

/** Node's process.env, typed by hand: the project has no @types/node. */
const env = /** @type {{ env: Record<string, string | undefined> }} */ (Reflect.get(globalThis, 'process')).env;

/**
 * Check pages under /preview/ (src/previews/). Built for the dev server, local builds and Vercel
 * preview builds, never for production (Vercel sets VERCEL_ENV=production there), so they can't
 * reach the live site or its sitemap.
 * @type {import('astro').AstroIntegration}
 */
const previewPages = {
  name: 'preview-pages',
  hooks: {
    'astro:config:setup': ({ injectRoute }) => {
      if (env.VERCEL_ENV === 'production') return;
      injectRoute({ pattern: '/preview/logos', entrypoint: './src/previews/logos.astro' });
    },
  },
};

// https://astro.build/config
export default defineConfig({
  // TODO(M8): replace with the production domain once it exists.
  site: 'https://example.com',
  output: 'static',
  integrations: [previewPages],
  // Astro's sharp service, plus the experience logo transform (src/lib/logo.ts).
  image: {
    service: { entrypoint: './src/lib/logo-image-service.ts' },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
