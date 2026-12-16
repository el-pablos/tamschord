// @vitest-environment happy-dom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router';
import { afterEach, expect, it, vi } from 'vitest';

vi.mock('@/data/music/queries', () => ({ useSignedIn: () => false }));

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

it('edits one field without reverting the other tab’s server or nickname', async () => {
  const { default: ListenTogetherPage } = await import('@/pages/ListenTogetherPage');
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const key = 'tamschord:party';
  const host = document.createElement('div');
  const root = createRoot(host);
  const client = new QueryClient();
  const stored = () => JSON.parse(localStorage.getItem(key)!);
  const edit = (input: HTMLInputElement, value: string) => act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  try {
    act(() => root.render(createElement(QueryClientProvider, { client },
      createElement(MemoryRouter, null, createElement(ListenTogetherPage)))));
    const nickname = host.querySelector<HTMLInputElement>('input[placeholder="Your YouTube name"]')!;
    const server = host.querySelector<HTMLInputElement>('input[aria-invalid]')!;
    localStorage.setItem(key, JSON.stringify({ customServer: 'https://other.test/path', nickname: '' }));
    edit(nickname, 'Luna');
    expect.soft(stored()).toEqual({ customServer: 'https://other.test/path', nickname: 'Luna' });
    expect.soft(server.value).toBe('https://other.test/path');

    localStorage.setItem(key, JSON.stringify({ customServer: 'https://other.test/path', nickname: 'Rani' }));
    edit(server, 'https://');
    expect(server.value).toBe('https://');
    expect(stored()).toEqual({ customServer: 'https://other.test/path', nickname: 'Rani' });
    edit(server, 'https://JAM.test/');
    expect(server.value).toBe('https://JAM.test/');
    edit(server, `${server.value}room`);
    expect.soft(stored()).toEqual({ customServer: 'https://jam.test/room', nickname: 'Rani' });
    expect.soft(nickname.value).toBe('Rani');
    const join = host.querySelector<HTMLButtonElement>('button[type="submit"]')!;
    edit(host.querySelector<HTMLInputElement>('input[aria-label="Party code"]')!, 'ABC123');
    expect(join.disabled).toBe(false);
    edit(server, 'https://user@jam.test');
    expect(stored().customServer).toBe('https://jam.test/room');
    expect(join.disabled).toBe(true);
    for (const name of ['Ra', 'Rani']) {
      edit(nickname, name);
      expect(stored()).toEqual({ customServer: 'https://jam.test/room', nickname: name });
      expect.soft(server.value).toBe('https://user@jam.test');
      expect.soft(server.getAttribute('aria-invalid')).toBe('true');
      expect.soft(host.querySelector('[role="alert"]')).not.toBeNull();
      expect.soft(join.disabled).toBe(true);
    }
    localStorage.setItem(key, JSON.stringify({ customServer: 'https://NEXT.test/room/', nickname: 'Rani' }));
    edit(nickname, 'Adi');
    expect(stored()).toEqual({ customServer: 'https://NEXT.test/room/', nickname: 'Adi' });
    expect(server.value).toBe('https://NEXT.test/room/');
    expect(server.getAttribute('aria-invalid')).toBe('false');
    expect(host.querySelector('[role="alert"]')).toBeNull();
    expect(join.disabled).toBe(false);
  } finally {
    act(() => root.unmount());
    client.clear();
    localStorage.removeItem(key);
  }
});

it('holds both mixing controls during a party without changing the user’s settings', async () => {
  const { default: PlaybackSettingsPage } = await import('@/pages/PlaybackSettingsPage');
  const { usePlayer } = await import('@/state/player');
  const { useParty } = await import('./listenTogether');
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const host = document.createElement('div');
  const root = createRoot(host);
  const client = new QueryClient();
  usePlayer.setState({ automix: true, crossfadeSec: 5 });
  try {
    act(() => root.render(createElement(QueryClientProvider, { client },
      createElement(MemoryRouter, null, createElement(PlaybackSettingsPage)))));
    const disabled = () => Array.from(host.querySelectorAll<HTMLButtonElement>('button[aria-haspopup="menu"]'), b => b.disabled);
    expect(disabled()).toEqual([false, false]);
    act(() => useParty.setState({ code: 'ABC123' }));
    expect(disabled()).toEqual([true, true]);
    act(() => useParty.setState({ code: null }));
    expect(disabled()).toEqual([false, false]);
    expect(usePlayer.getState()).toMatchObject({ automix: true, crossfadeSec: 5 });
  } finally {
    act(() => root.unmount());
    client.clear();
  }
});

it('keeps device-only files and cover addresses out of party playback', async () => {
  const { playbackOf, queueOf } = await import('./models');
  const { toPartyTrack } = await import('./partySync');
  const track = toPartyTrack({
    videoId: 'abcdefghijk', title: 'Song', artists: [], album: null, durationSec: 10,
    explicit: false, thumbnail: 'tamschord-cover://track/private.mp3', index: null, plays: null,
  }, 'context');
  const local = { ...track, videoId: 'disk:private.mp3' };
  expect(track.thumbnailUrl).toBeNull();
  expect(playbackOf({ track: local }).track).toBeNull();
  expect(queueOf({ items: [local, track], index: 1 })).toMatchObject({ items: [track], index: 0 });
});
