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

it('refuses unsafe stored settings, edits and invites even with a default server', async () => {
  vi.stubEnv('VITE_PARTY_SERVER_URL', 'https://party.test');
  const bad = 'https://name@jam.test/x';
  const fetch = vi.fn();
  vi.stubGlobal('fetch', fetch);
  const storage = { getItem: () => JSON.stringify({ customServer: bad }), setItem: vi.fn() };
  vi.stubGlobal('localStorage', storage);
  const { idleServer, savePartySettings, previewParty, joinParty } = await import('./listenTogether');
  expect(idleServer()).toBe('');
  expect(() => savePartySettings({ customServer: bad })).toThrow(/HTTPS/);
  expect(() => savePartySettings({ customServer: 'javascript:123' })).toThrow(/HTTPS/);
  expect(() => savePartySettings({ customServer: 'https://jam..test' })).toThrow(/HTTPS/);
  expect(storage.setItem).not.toHaveBeenCalled();
  savePartySettings({ customServer: 'https://JAM.test/team/' });
  expect(storage.setItem).toHaveBeenCalledWith('tamschord:party', JSON.stringify({ customServer: 'https://jam.test/team', nickname: '' }));
  await expect(previewParty('ABC123', bad)).rejects.toMatchObject({ code: 'bad_server' });
  await expect(joinParty('ABC123', bad)).rejects.toMatchObject({ code: 'bad_server' });
  expect(fetch).not.toHaveBeenCalled();
});

it('validates the saved session before starting a socket and keeps its original server', async () => {
  const saved = { code: 'ABC123', token: 'fixture', server: 'https://jam.test?key=x' };
  vi.stubGlobal('sessionStorage', { getItem: () => JSON.stringify(saved), removeItem: vi.fn() });
  vi.stubGlobal('localStorage', { getItem: () => JSON.stringify({ customServer: 'https://other.test' }) });
  const socket = vi.fn(class {});
  vi.stubGlobal('WebSocket', socket);
  const { resumeSession, partyServer } = await import('./listenTogether');
  resumeSession();
  expect(socket).not.toHaveBeenCalled();
  expect(partyServer()).toBeNull();
  saved.server = 'https://jam.test/sub/';
  resumeSession();
  expect(socket).toHaveBeenCalledWith('wss://jam.test/sub/ws/parties/ABC123', expect.any(Array));
  expect(partyServer()).toBe('https://jam.test/sub');
});

it('keeps preview on the approved base, without redirects or cookies', async () => {
  const fetch = vi.fn(async () => Response.json({ code: 'ABC123' }));
  vi.stubGlobal('fetch', fetch);
  const { previewParty } = await import('./listenTogether');
  await previewParty('ABC123', 'https://jam.test/room/');
  expect(fetch).toHaveBeenCalledExactlyOnceWith('https://jam.test/room/api/parties/ABC123/preview',
    expect.objectContaining({ redirect: 'error', credentials: 'omit' }));
});
