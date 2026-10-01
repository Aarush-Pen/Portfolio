// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  // TODO(M8): replace with the production domain once it exists.
  site: 'https://example.com',
  output: 'static',
  // Astro's sharp service, plus the experience logo transform (src/lib/logo.ts).
  image: {
    service: { entrypoint: './src/lib/logo-image-service.ts' },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
