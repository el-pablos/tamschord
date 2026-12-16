import { afterEach, expect, it, vi } from 'vitest';
import { ConnectManager } from './manager';
import { browse } from './discovery';
import { greet, Link } from './link';
import { safeStorage } from 'electron';
import { writeFileSync } from 'node:fs';

vi.mock('electron', () => ({
  app: { getPath: () => '.', getVersion: () => '1.10.6' },
  powerMonitor: { on: vi.fn() },
  safeStorage: { isEncryptionAvailable: vi.fn(() => false), encryptString: vi.fn(), getSelectedStorageBackend: vi.fn(() => 'basic_text') },
}));
vi.mock('node:fs', () => ({ readFileSync: () => '{}', mkdirSync: vi.fn(), writeFileSync: vi.fn(), renameSync: vi.fn() }));
vi.mock('./discovery', () => ({
  browse: vi.fn(async () => [{ id: 'phone', name: 'Phone', host: '192.168.1.3', port: 47231, via: 'mdns' }]),
  gateways: async () => [], networkSignature: () => '',
}));
vi.mock('./link', () => ({
  greet: vi.fn(async () => ({ hello: { id: 'phone', name: 'Phone' }, socket: { close: vi.fn() } })),
  HandshakeError: Error,
  Link: { pair: vi.fn() },
}));

afterEach(() => { vi.restoreAllMocks(); vi.clearAllMocks(); vi.useRealTimers(); });

it('requires opt-in and ignores a discovery result that arrives after disabling', async () => {
  vi.useFakeTimers();
  const manager = new ConnectManager(vi.fn());
  manager.start();
  manager.rescan();
  expect(manager.enabled).toBe(false);
  expect(browse).not.toHaveBeenCalled();
  manager.set({ enabled: true });
  manager.set({ enabled: false });
  await vi.advanceTimersByTimeAsync(100);
  expect(browse).toHaveBeenCalledOnce();
  expect(greet).not.toHaveBeenCalled();
  expect(manager.snapshot().devices).toEqual([]);
});

it('rejects pairing without OS key protection, including Linux basic_text', async () => {
  vi.useFakeTimers();
  const manager = new ConnectManager(vi.fn());
  manager.start();
  manager.set({ enabled: true });
  await vi.advanceTimersByTimeAsync(100);
  expect(manager.snapshot().devices[0]?.id).toBe('phone');
  vi.mocked(writeFileSync).mockClear();
  await manager.pair('phone');
  expect(manager.snapshot().pairing?.status).toBe('failed');
  if (process.platform === 'linux') {
    vi.mocked(safeStorage.isEncryptionAvailable).mockReturnValueOnce(true);
    await manager.pair('phone');
    expect(manager.snapshot().pairing?.status).toBe('failed');
  }
  expect(Link.pair).not.toHaveBeenCalled();
  expect(writeFileSync).not.toHaveBeenCalled();
  manager.set({ enabled: false });
});

it('persists only a sealed key and never requests, forwards or sends addon URLs', async () => {
  vi.useFakeTimers();
  const emit = vi.fn();
  const manager = new ConnectManager(emit);
  manager.start();
  manager.set({ enabled: true });
  await vi.advanceTimersByTimeAsync(100);
  vi.mocked(safeStorage.isEncryptionAvailable).mockReturnValue(true);
  vi.mocked(safeStorage.getSelectedStorageBackend).mockReturnValue('gnome_libsecret');
  vi.mocked(safeStorage.encryptString).mockReturnValue(Buffer.from('sealed'));
  const link = { send: vi.fn(() => true), close: vi.fn(), peer: { name: 'Phone' }, onClosed: vi.fn() };
  const key = Buffer.alloc(32, 5);
  vi.mocked(Link.pair).mockImplementationOnce(async (_g, _o, _show, save) => {
    save(key);
    return link as unknown as Link;
  });
  await manager.pair('phone');
  expect(manager.snapshot().devices[0]?.connected).toBe(true);
  expect(link.send).not.toHaveBeenCalled();
  const saved = String(vi.mocked(writeFileSync).mock.lastCall?.[1]);
  expect(JSON.parse(saved).phones).toEqual({ sealed: true, data: Buffer.from('sealed').toString('base64') });
  expect(saved).not.toContain(key.toString('base64'));
  emit.mockClear();
  for (const msg of [{ t: 'addonsRequest' }, { t: 'addons', addons: [{ url: 'https://private.test/' }] }]) {
    vi.mocked(Link.pair).mock.lastCall![4](msg as never);
    expect(manager.send('phone', msg as never)).toBe(false);
  }
  expect(emit).not.toHaveBeenCalled();
  expect(link.send).not.toHaveBeenCalled();
  expect(manager.send('phone', { t: 'control', action: 'play' })).toBe(true);
  expect(manager.send('phone', { t: 'queue', tracks: [], index: 0 })).toBe(true);
  expect(manager.send('phone', { t: 'queue', tracks: [], index: 1 })).toBe(false);
  expect(manager.send('phone', { t: 'load', tracks: [], index: 0, positionMs: 0, playing: true })).toBe(false);
  manager.set({ enabled: false });
});
