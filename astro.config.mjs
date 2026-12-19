import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://nihilnovem.work',
  base: '/',
  // sitemap-index.xml を書き出す（404 ページは含めない）
  integrations: [sitemap({ filter: (page) => !page.includes('/404') })]
});
