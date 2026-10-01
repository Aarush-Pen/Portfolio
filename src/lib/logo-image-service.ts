/**
 * Image service: Astro's sharp service plus one extra transform for experience logos. A transform
 * with a `logo` param ("zoom,offsetX,offsetY,fill", see src/lib/logo.ts) becomes the logo circle's
 * square; every other image (project screenshots) goes to sharp unchanged.
 * Registered in astro.config.mjs (image.service).
 */
import type { LocalImageService } from 'astro';
import { baseService } from 'astro/assets';
import sharpService from 'astro/assets/services/sharp';
import { composeLogo, parsePlacement } from './logo';

declare global {
  namespace Astro {
    interface CustomImageProps {
      /** Logo placement for src/lib/logo-image-service.ts, from formatPlacement(). */
      logo?: string;
    }
  }
}

const service: LocalImageService = {
  ...sharpService,
  // The logo param changes the output, so it is part of the file name hash.
  propertiesToHash: [...(baseService.propertiesToHash ?? []), 'logo'],

  validateOptions(options, imageConfig, logger) {
    if (options.logo !== undefined) {
      parsePlacement(options.logo);
      if (!options.width || options.width !== options.height) {
        throw new Error('Experience logo: width and height must be equal (the circle is square).');
      }
      // composeLogo() always writes lossless webp.
      options.format = 'webp';
    }
    return sharpService.validateOptions!(options, imageConfig, logger);
  },

  async getURL(options, imageConfig, logger) {
    const url = await sharpService.getURL(options, imageConfig, logger);
    return options.logo ? `${url}&logo=${encodeURIComponent(options.logo)}` : url;
  },

  // The dev server's /_image endpoint rebuilds the transform from the URL. (Cast: the declared
  // return type is a union of promises, which an async function can't name.)
  parseURL: (async (url, imageConfig, logger) => {
    const transform = await sharpService.parseURL(url, imageConfig, logger);
    const logo = url.searchParams.get('logo');
    return transform && logo ? { ...transform, logo } : transform;
  }) as LocalImageService['parseURL'],

  getHTMLAttributes(options, imageConfig, logger) {
    const { logo: _logo, ...rest } = options;
    return sharpService.getHTMLAttributes!(rest, imageConfig, logger);
  },

  async transform(input, transform, imageConfig, logger) {
    if (typeof transform.logo !== 'string') {
      return sharpService.transform(input, transform, imageConfig, logger);
    }
    const data = await composeLogo(input, transform.width, parsePlacement(transform.logo));
    return { data, format: 'webp' };
  },
};

export default service;
