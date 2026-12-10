import { defineConfig } from 'vite';
import { resolve } from 'path';

function rewritePublicBase(base) {
  if (!base || base === '/') return null;
  const normalized = base.endsWith('/') ? base : `${base}/`;
  return {
    name: 'rewrite-public-base',
    transformIndexHtml(html) {
      return html
        .replace('<head>', '<head>\n  <meta name="robots" content="noindex, nofollow" />')
        .replace(/(src|poster)="\/media\//g, `$1="${normalized}media/`)
        .replace(/href="\/(favicon\.ico|icon\.png|apple-icon\.png)"/g, `href="${normalized}$1"`);
    },
    transform(code, id) {
      if (!id.includes('/src/') && !id.includes('\\src\\')) return null;
      return code.replace(/(['"`])\/media\//g, `$1${normalized}media/`);
    },
  };
}

const base = process.env.VITE_BASE || '/';

export default defineConfig({
  base,
  plugins: [rewritePublicBase(base)].filter(Boolean),
  server: {
    port: 5173,
    open: false,
    allowedHosts: true,
  },
  preview: {
    allowedHosts: true,
  },
    build: {
      outDir: 'dist',
      assetsInlineLimit: 4096,
      rollupOptions: {
        input: {
          main: resolve(__dirname, 'index.html'),
          birthdays: resolve(__dirname, 'birthdays.html'),
          bachelorettes: resolve(__dirname, 'bachelorettes.html'),
          sandbarTrips: resolve(__dirname, 'sandbar-trips.html'),
          corporateEvents: resolve(__dirname, 'corporate-events.html'),
          proposals: resolve(__dirname, 'proposals.html'),
          yachtManagement: resolve(__dirname, 'yacht-management.html'),
          review: resolve(__dirname, 'review.html'),
          reviewRequest: resolve(__dirname, 'review-request.html'),
          crm: resolve(__dirname, 'crm.html'),
        },
        output: {
          manualChunks: {
            three: ['three'],
            lucide: ['lucide'],
          },
        },
      },
    },
});
