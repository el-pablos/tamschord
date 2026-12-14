import { afterEach, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.resetModules();
});

it('does not pick a public server or send a relative request without Party settings', async () => {
  vi.stubEnv('VITE_PARTY_SERVER_URL', undefined);
  const fetch = vi.fn();
  vi.stubGlobal('fetch', fetch);
  const { idleServer, previewParty, createParty, joinParty } = await import('./listenTogether');
  expect(idleServer()).toBe('');
  await expect(previewParty('ABC123')).rejects.toMatchObject({ code: 'bad_server' });
  await expect(createParty({ autoplayEnabled: false })).rejects.toMatchObject({ code: 'bad_server' });
  await expect(joinParty('ABC123')).rejects.toMatchObject({ code: 'bad_server' });
  expect(fetch).not.toHaveBeenCalled();
});
