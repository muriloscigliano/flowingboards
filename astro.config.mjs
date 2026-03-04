// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import vercel from '@astrojs/vercel';

// https://astro.build/config
export default defineConfig({
  site: 'https://flowingboards.com',
  output: 'server',
  integrations: [react()],
  image: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'flowingboards.com'
      },
      {
        protocol: 'https',
        hostname: 'www.flowingboards.com'
      }
    ]
  },

  vite: {
    plugins: [tailwindcss()]
  },

  adapter: vercel()
});
