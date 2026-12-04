import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';

const dominio = process.env.VERCEL_PROJECT_PRODUCTION_URL; // lo pone Vercel al construir

export default defineConfig({
  site: dominio && `https://${dominio}`,
  integrations: [react(), mdx()],
  devToolbar: { enabled: false },
  vite: { worker: { format: 'es' } },
});
