// @ts-check
import { defineConfig } from 'astro/config';

import sitemap from '@astrojs/sitemap';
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
      injectRoute({ pattern: '/preview/colors', entrypoint: './src/previews/colors.astro' });
      injectRoute({ pattern: '/preview/og', entrypoint: './src/previews/og.astro' });
    },
  },
};

// https://astro.build/config
export default defineConfig({
  // Production domain: canonical URLs, Open Graph, robots.txt and the sitemap. The apex
  // aarushpenmetsa.com redirects here (Vercel project domains).
  site: 'https://www.aarushpenmetsa.com',
  output: 'static',
  // CSS goes in each page's <head>: no stylesheet requests before first paint. The shared component
  // styles (M9) became a third render-blocking file and cost Lighthouse mobile a point (FCP 1.4 s to
  // 1.5 s). A one-page site gains nothing from caching CSS on its own.
  build: { inlineStylesheets: 'always' },
  integrations: [
    previewPages,
    // Check pages stay out: /preview/ (never built in production; /styleguide went in M11), and /cms/, the tools
    // the Pages CMS forms embed.
    sitemap({
      filter: (page) => !/^\/(preview|cms)\//.test(new URL(page).pathname),
    }),
  ],
  // Astro's sharp service, plus the experience logo transform (src/lib/logo.ts).
  image: {
    service: { entrypoint: './src/lib/logo-image-service.ts' },
  },
  vite: {
    plugins: [tailwindcss()],
    build: {
      // Component scripts stay inline at any size (DESIGN.md 8.12): an external script file delays the
      // first paint. At Vite's 4 KB default, M9d's 5.3 KB Projects script became a file and Lighthouse's
      // FCP went 1.2 to 1.5 s. Other assets keep the default (undefined).
      assetsInlineLimit: (file) => (/astro_type_script/.test(file) ? true : undefined),
    },
  },
});
