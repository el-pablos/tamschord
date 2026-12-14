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
    vi.stubGlobal('fetch', async () => Response.json(release));
    expect(await fetchPublished()).toEqual(release);
  } finally {
    vi.unstubAllGlobals();
  }
});
