// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';

export default defineConfig({
  site: 'https://designedbyalok.com',
  trailingSlash: 'never',
  adapter: vercel(),
  // Nav restructure (Jul 2026): case studies moved from /projects/* to
  // /case-studies/*, and the personal products moved from /work/* to
  // /projects/*. Keep every previously shared URL alive.
  redirects: {
    '/projects/roots-design-system': '/case-studies/roots-design-system',
    '/projects/fold-rule-builder': '/case-studies/fold-rule-builder',
    '/projects/posture-canvas': '/case-studies/posture-canvas',
    '/projects/agent-builder': '/case-studies/agent-builder',
    '/projects/hcc-coding': '/case-studies/hcc-coding',
    '/projects/worklists': '/case-studies/worklists',
    '/work/writrpro': '/projects/writrpro',
    '/work/jobstax': '/projects/jobstax',
    // WriterPro used the slug "foldhealth"; local content is "fold-health".
    '/work/foldhealth': '/work/fold-health',
  },
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'hover',
  },
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [
    mdx(),
    react(),
    sitemap({
      // /search is noindex — advertising it in the sitemap sends Google
      // contradictory signals and it shows up in Search Console as unindexed.
      // Book, film and archive notes are short personal pages, set to noindex
      // for the same reason, so they stay out of the sitemap too.
      filter: (page) =>
        !page.startsWith('https://designedbyalok.com/search') &&
        !/^https:\/\/designedbyalok\.com\/(books|films|about\/archive)\/[^/]+\/?$/.test(page),
    }),
  ],
  markdown: {
    shikiConfig: {
      theme: 'github-light-default',
      themes: {
        light: 'github-light-default',
        dark: 'github-dark-default',
      },
      wrap: true,
    },
  },
});
