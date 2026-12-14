import { readFileSync } from 'node:fs';
import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import { licenseAssets } from '../scripts/licenses.ts';
import { publicOrigin, siteOrigins } from '../scripts/origins.ts';

// The development extension's id, pinned by its manifest `key`
// (web/extension/dev-key/). Read at build time so the page can message it.
function devExtensionId(): string {
  try {
    return readFileSync(new URL('../extension/dev-key/extension-id.txt', import.meta.url), 'utf8').trim();
  } catch {
    return '';
  }
}

export default defineConfig(({ command, mode }) => {
  const local = command !== 'build' || process.env.TAMSCHORD_LOCAL_BUILD === '1';
  if (command === 'build') {
    const env = loadEnv(mode, fileURLToPath(new URL('.', import.meta.url)), 'VITE_PARTY_SERVER_URL');
    if (env.VITE_PARTY_SERVER_URL || !local) {
      publicOrigin(env.VITE_PARTY_SERVER_URL, 'VITE_PARTY_SERVER_URL');
    }
  }
  return {
    build: { license: { fileName: 'licenses/dependencies.md' } },
    plugins: [react(), tailwindcss(), {
      name: 'distribution-notices',
      generateBundle() {
        for (const [fileName, source] of Object.entries(licenseAssets(true))) {
          this.emitFile({ type: 'asset', fileName, source });
        }
      },
    }],
    define: {
      WEB_ORIGIN: JSON.stringify(siteOrigins(process.env.TAMSCHORD_SITE_ORIGINS, local)[0]),
      DEV_EXTENSION_ID: JSON.stringify(devExtensionId()),
    },
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    // AutoMix's analysis worker (playback/automix): essentia.js's 2021-era
    // Emscripten glue breaks under dep pre-bundling, and the worker is a module.
    optimizeDeps: { exclude: ['essentia.js'] },
    worker: { format: 'es' },
    server: {
      // The extension's externally_connectable and DNR rules name this origin
      // exactly, so the port must not drift to 5174 when 5173 is busy.
      port: 5173,
      strictPort: true,
    },
  };
});
