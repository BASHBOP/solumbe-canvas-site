import node from '@astrojs/node';
import { defineConfig } from 'astro/config';

// Pages are prerendered unless they opt out with `export const prerender = false`.
// The Node adapter serves both the prerendered pages and the server routes, so
// one container covers the whole site on Coolify.
export default defineConfig({
  site: process.env.SITE_URL ?? 'http://localhost:4321',
  adapter: node({ mode: 'standalone' }),
  trailingSlash: 'ignore',
});
