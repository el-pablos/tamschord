import { expect, it, vi } from 'vitest';
import { fetchPublished } from './useExtensionUpdate';

it('falls back to the stable ZIPs when the update manifest is incomplete or stale', async () => {
  const files = { chrome: 'tamschord-extension-chrome (0.4.5).zip', firefox: 'tamschord-extension-firefox (0.4.5).zip' };
  const release = { version: '0.4.5', builtAt: '2026-12-15T00:00:00Z', files };
  try {
    for (const body of [null, { ...release, files: {} }, { ...release, version: '0.4.6' }, { ...release, files: { ...files, chrome: '../x.zip' } }]) {
      vi.stubGlobal('fetch', async () => Response.json(body));
      expect(await fetchPublished()).toBeNull();
    }
    vi.stubGlobal('location', { origin: 'https://music.test' });
    for (const missing of [files.chrome, files.firefox]) {
      vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
        if (init.method !== 'HEAD') return Response.json(release);
        return new Response(null, { status: decodeURIComponent(url).endsWith(missing) ? 404 : 200 });
      });
      expect(await fetchPublished()).toBeNull();
    }
    vi.stubGlobal('fetch', async (_url: string, init: RequestInit) => init.method === 'HEAD'
      ? new Response(null, { headers: { 'Content-Type': 'text/html' } }) : Response.json(release));
    expect(await fetchPublished()).toBeNull();
    const checked: string[] = [];
    vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
      if (init.method !== 'HEAD') return Response.json(release);
      checked.push(decodeURIComponent(url));
      return new Response(null, { headers: { 'Content-Type': 'application/zip' } });
    });
    expect(await fetchPublished()).toEqual(release);
    expect(checked.sort()).toEqual([`https://music.test/downloads/${files.chrome}`, `https://music.test/downloads/${files.firefox}`]);
  } finally {
    vi.unstubAllGlobals();
  }
});
