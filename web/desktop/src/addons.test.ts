import { createHash, createPublicKey, verify } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, expect, it, vi } from 'vitest';
import { BRIDGE_CHANNEL, BRIDGE_PROTOCOL } from '@tamschord/shared/bridge';

const fetch = vi.fn();
let dir: string;
vi.mock('electron', () => ({
  app: { getVersion: () => '1.10.5', getPath: () => dir },
  safeStorage: { isEncryptionAvailable: () => false },
  net: { fetch },
}));
afterEach(() => {
  fetch.mockReset();
  vi.unstubAllGlobals();
});
vi.stubGlobal('__ADDON_AUTH_URL__', '');
const { handleAddonRequest } = await import('./addons');
const request = {
  channel: BRIDGE_CHANNEL, protocol: BRIDGE_PROTOCOL, direction: 'to-extension', id: 'test',
  method: 'addon.fetch', params: { url: 'https://addon.test/manifest.json' },
} as const;

it('refuses a protected addon locally when no verification service was built in', async () => {
  fetch.mockResolvedValueOnce(new Response(null, { status: 401, headers: { 'WWW-Authenticate': 'TamsChord' } }));
  expect(await handleAddonRequest(request)).toMatchObject({ ok: false, error: { code: 'unauthenticated' } });
  expect(fetch).toHaveBeenCalledTimes(1);
});

it('does not turn unrelated HTTP authentication into an addon challenge', async () => {
  fetch.mockResolvedValueOnce(new Response(null, { status: 401, headers: { 'WWW-Authenticate': 'BitChordOther' } }));
  expect(await handleAddonRequest(request)).toMatchObject({ ok: true, result: { status: 401, authed: false } });
});
it.each(['BitChord', 'TamsChordOther', 'Basic', 'Bearer'])('does not retry %s or contact verification', async (scheme) => {
  vi.resetModules();
  vi.stubGlobal('__ADDON_AUTH_URL__', 'https://verify.test');
  const addon = await import('./addons');
  fetch.mockResolvedValueOnce(new Response(null, { status: 401, headers: { 'WWW-Authenticate': scheme } }));
  expect(await addon.handleAddonRequest(request)).toMatchObject({ ok: true, result: { status: 401, authed: false } });
  expect(fetch).toHaveBeenCalledTimes(1);
});

it('signs the fork desktop challenge and host proof, without forwarding credentials', async () => {
  vi.resetModules();
  vi.stubGlobal('__ADDON_AUTH_URL__', 'https://verify.test');
  const addon = await import('./addons');
  fetch.mockResolvedValueOnce(new Response(null, { status: 401, headers: { 'WWW-Authenticate': 'TamsChord realm="addon"' } }))
    .mockResolvedValueOnce(Response.json({ challenge: 'local', serverTime: Date.now() }))
    .mockResolvedValueOnce(Response.json({ token: 'fixture', expiresAt: Date.now() + 600_000 }))
    .mockResolvedValueOnce(Response.json({}));
  dir = mkdtempSync(join(tmpdir(), 'addon-test-'));
  try {
    const result = await addon.handleAddonRequest(request);
    expect(result).toMatchObject({ ok: true, result: { status: 200, authed: true } });
    expect(JSON.stringify(result)).not.toContain('fixture');
    expect(fetch.mock.calls.map(([url]) => url)).toEqual([
      request.params.url, 'https://verify.test/v1/challenge', 'https://verify.test/v1/attest-desktop', request.params.url,
    ]);
    const [first, challenge, attest, retry] = fetch.mock.calls.map(([, init]) => init);
    for (const init of [first, challenge, attest, retry]) expect(init.credentials).toBe('omit');
    for (const init of [first, challenge, attest]) expect(Object.keys(init.headers).join()).not.toMatch(/chord|authorization/i);
    const { publicKey, signature } = JSON.parse(attest.body);
    const key = createPublicKey({ key: publicKey, format: 'jwk' });
    const valid = (message: string, value: string) => verify('sha256', Buffer.from(message),
      { key, dsaEncoding: 'ieee-p1363' }, Buffer.from(value, 'base64url'));
    expect(valid('tamschord-desktop-attest/v1\nlocal', signature)).toBe(true);
    expect(retry.headers['X-TamsChord-Token']).toBe('fixture');
    expect(Object.keys(retry.headers).join()).not.toMatch(/bitchord|authorization/i);
    const [version, time, proof] = retry.headers['X-TamsChord-Proof'].split('.');
    expect(version).toBe('v1');
    const hash = createHash('sha256').update('fixture').digest('base64url');
    expect(valid(`tamschord-addon-proof/v1\naddon.test\n${time}\n${hash}`, proof)).toBe(true);
    expect(retry.redirect).toBe('error');
    expect(attest.redirect).toBe('error');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
