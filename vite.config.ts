import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';

/**
 * Workaround for an esbuild minifier bug triggered by Kaboom's pre-built
 * TypeScript enum (`let Js; (O => ...)(Js ||= {});`). With build.minify=true,
 * esbuild drops `let Js;` and emits `void 0 || (Xs = {})`, causing
 * `ReferenceError: Xs is not defined` in strict ES modules when kaboom() runs.
 */
function fixKaboomEdgeMaskPlugin(): Plugin {
  return {
    name: 'fix-kaboom-edgemask-enum',
    enforce: 'pre',
    transform(code, id) {
      if (!id.includes('kaboom')) return null;
      const pattern = /let\s+([A-Za-z0-9_$]+);(\([A-Za-z0-9_$]+=>\([^)]*HorizontalTop[^)]*\)\)\()\1\|\|=\{\}\);/;
      if (!pattern.test(code)) return null;
      return {
        code: code.replace(pattern, 'const $1={};$2$1);'),
        map: null,
      };
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [fixKaboomEdgeMaskPlugin(), react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      minify: true,
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
