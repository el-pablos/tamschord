import { expect, it, vi } from 'vitest';
import { BRIDGE_CHANNEL, BRIDGE_PROTOCOL } from '@tamschord/shared/bridge';

const fetch = vi.fn();
vi.mock('electron', () => ({ app: { getVersion: () => '1.10.5' }, net: { fetch } }));
vi.stubGlobal('__ADDON_AUTH_URL__', '');
const { handleAddonRequest } = await import('./addons');
const request = {
  channel: BRIDGE_CHANNEL, protocol: BRIDGE_PROTOCOL, direction: 'to-extension', id: 'test',
  method: 'addon.fetch', params: { url: 'https://addon.test/manifest.json' },
} as const;

it('refuses a protected addon locally when no verification service was built in', async () => {
  fetch.mockResolvedValueOnce(new Response(null, { status: 401, headers: { 'WWW-Authenticate': 'BitChord' } }));
  expect(await handleAddonRequest(request)).toMatchObject({ ok: false, error: { code: 'unauthenticated' } });
  expect(fetch).toHaveBeenCalledTimes(1);
});

it('does not turn unrelated HTTP authentication into an addon challenge', async () => {
  fetch.mockResolvedValueOnce(new Response(null, { status: 401, headers: { 'WWW-Authenticate': 'BitChordOther' } }));
  expect(await handleAddonRequest(request)).toMatchObject({ ok: true, result: { status: 401, authed: false } });
});
