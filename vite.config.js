import { defineConfig } from 'vite';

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
      output: {
        manualChunks: {
          three: ['three'],
          lucide: ['lucide'],
        },
      },
    },
  },
});
