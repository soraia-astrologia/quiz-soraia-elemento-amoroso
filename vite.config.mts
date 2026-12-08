import { defineConfig, type Plugin } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * og:image precisa de URL absoluta para o Instagram/WhatsApp lerem a prévia.
 * Usa SITE_URL se existir; na Vercel, o domínio de produção (variável de sistema).
 */
function ogImage(): Plugin {
  const site =
    process.env.SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '');
  return {
    name: 'og-image-url',
    transformIndexHtml: (html) => html.replace('%OG_IMAGE%', `${site.replace(/\/$/, '')}/og.png`),
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), ogImage()],
  build: { target: 'es2020' },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'api/**/*.test.ts'],
  },
});
