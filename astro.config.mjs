// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  // Set this to your production URL once you have one (used for canonical + social tags).
  // site: 'https://your-domain.com',

  // Prefetch links on hover so page changes feel instant.
  prefetch: { prefetchAll: true },

  // Inter is downloaded at build time and self-hosted with the site.
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Inter',
      cssVariable: '--font-inter',
      weights: ['400 700'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['system-ui', 'sans-serif'],
    },
  ],
});
