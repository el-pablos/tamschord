import { app, powerMonitor, safeStorage } from 'electron';
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import { dirname, join } from 'node:path';
import {
  CONNECT_DEFAULT_PORT,
  QUEUE_BEHIND,
  QUEUE_AHEAD,
  isPortable,
  type ConnectDevice,
  type ConnectEvent,
  type ConnectPairing,
  type ConnectSnapshot,
  type DeviceForm,
  type SessionMessage,
  type State,
} from '@tamschord/shared/connect';
import { randomId } from './crypto';
import { browse, gateways, networkSignature, type Found } from './discovery';
import { greet, HandshakeError, Link, type Own } from './link';

/**
 * TamsChord Connect on the desktop: keeps every paired phone on this network
 * connected, and tells the page what they are doing.
 *
 * A pairing is an identity and a key, never an address. The phone's address
 * is looked up again each time — by its id over mDNS, at the last address it
 * had, and at the default gateway (a hotspot or USB tether) — so a phone that
 * got a new IP, a computer that restarted, or both moving to another network
 * together, all reconnect by themselves without asking anybody anything.
 *
 * It looks every [SCAN_MS] while a paired phone is missing, at once when the
 * computer's networks change or it wakes from sleep, and never while Connect
 * is off.
 */

const SCAN_MS = 12_000;
const NETWORK_POLL_MS = 4_000;

interface Sealed {
  sealed: true;
  data: string;
}

interface PairedPhone {
  id: string;
  name: string;
  platform: string;
  form: string;
  /** Base64 pairing key. */
  key: string;
  pairedAt: number;
  /** Where it was last reached: tried first, never relied on. */
  host?: string;
  port?: number;
}

interface Stored {
  deviceId?: string;
  name?: string;
  form?: DeviceForm;
  enabled?: boolean;
  phones?: Sealed;
}

interface Live {
  found: Found | null;
  link: Link | null;
  hello: { name: string; platform: string; form: string } | null;
  state: State | null;
  stateAt: number;
  queue: ConnectDevice['queue'];
}

type Emit = (event: ConnectEvent) => void;

export class ConnectManager {
  private stored: Stored = {};
  private phones: PairedPhone[] = [];
  private readonly live = new Map<string, Live>();
  private pairing: ConnectPairing | null = null;
  private pairingCancel: (() => void) | null = null;
  private scanning: Promise<void> | null = null;
  private scanTimer: ReturnType<typeof setInterval> | null = null;
  private netTimer: ReturnType<typeof setInterval> | null = null;
  private lastNetwork = '';
  private readonly dialling = new Set<string>();

  constructor(private readonly emit: Emit) {}

  // ---- Lifecycle ---------------------------------------------------------------------

  start() {
    this.load();
    powerMonitor.on('resume', () => this.scanSoon());
    if (this.enabled) this.run();
  }

  private run() {
    this.lastNetwork = networkSignature();
    this.scanSoon();
    this.scanTimer ??= setInterval(() => {
      if (this.phones.some((p) => !this.live.get(p.id)?.link)) this.scanSoon();
    }, SCAN_MS);
    this.netTimer ??= setInterval(() => {
      const now = networkSignature();
      if (now !== this.lastNetwork) {
        this.lastNetwork = now;
        // A new network: every address learnt on the old one is stale.
        for (const [id, entry] of this.live) if (!entry.link) this.live.delete(id);
        this.scanSoon();
      }
    }, NETWORK_POLL_MS);
  }

  private halt() {
    if (this.scanTimer) clearInterval(this.scanTimer);
    if (this.netTimer) clearInterval(this.netTimer);
    this.scanTimer = null;
    this.netTimer = null;
    for (const entry of this.live.values()) entry.link?.close('off');
    this.live.clear();
    this.pairingCancel?.();
    this.pairing = null;
  }

  get enabled() {
    return this.stored.enabled === true;
  }

  // ---- What the page asks -------------------------------------------------------------

  snapshot(): ConnectSnapshot {
    const ids = new Set([...this.phones.map((p) => p.id), ...this.live.keys()]);
    const devices: ConnectDevice[] = [...ids].map((id) => {
      const paired = this.phones.find((p) => p.id === id);
      const entry = this.live.get(id);
      return {
        id,
        name: paired?.name ?? entry?.hello?.name ?? entry?.found?.name ?? 'Phone',
        platform: paired?.platform ?? entry?.hello?.platform ?? 'android',
        form: paired?.form ?? entry?.hello?.form ?? 'phone',
        paired: !!paired,
        connected: !!entry?.link,
        state: entry?.state ?? null,
        stateAt: entry?.stateAt ?? 0,
        queue: entry?.queue ?? null,
      };
    });
    return { enabled: this.enabled, name: this.own().name, form: this.own().form as DeviceForm, devices, pairing: this.pairing };
  }

  set(change: { enabled?: boolean; name?: string | null; form?: DeviceForm }) {
    if (change.name !== undefined) {
      const name = change.name?.trim().slice(0, 60) || undefined;
      this.save({ name });
      for (const entry of this.live.values()) entry.link?.send({ t: 'device', name: this.own().name });
    }
    if (change.form) this.save({ form: change.form });
    if (change.enabled !== undefined && change.enabled !== this.enabled) {
      this.save({ enabled: change.enabled });
      if (change.enabled) this.run();
      else this.halt();
    }
    this.changed();
  }

  send(id: string, message: SessionMessage): boolean {
    if (!this.enabled || !allowed(message)) return false;
    return this.live.get(id)?.link?.send(message) ?? false;
  }

  forget(id: string) {
    if (!this.phones.some((p) => p.id === id)) return;
    const remaining = this.phones.filter((p) => p.id !== id);
    this.save({ phones: remaining.length ? seal(JSON.stringify(remaining)) : undefined });
    this.phones = remaining;
    this.live.get(id)?.link?.close('forgotten');
    this.live.delete(id);
    this.changed();
  }

  rescan() {
    this.scanSoon();
  }

  /** Starts pairing with a phone found on the network: its listener accepts the code there. */
  async pair(id: string) {
    const entry = this.live.get(id);
    const found = entry?.found;
    if (!this.enabled || this.pairingCancel || !found || this.pairing?.status === 'waiting' || this.pairing?.status === 'connecting') return;
    const name = entry.hello?.name ?? found.name ?? 'Phone';
    if (!canSeal() || (this.stored.phones && !this.phones.length)) {
      this.pairing = { deviceId: id, name, code: null, status: 'failed', message: 'Unlock your OS keyring to pair securely.' };
      this.changed();
      return;
    }
    this.pairing = { deviceId: id, name, code: null, status: 'connecting' };
    this.changed();
    let cancelled = false;
    this.pairingCancel = () => { cancelled = true; };
    try {
      const greeting = await greet(found.host, found.port, this.own());
      if (!this.enabled || cancelled || greeting.hello.id !== id) {
        greeting.socket.close('cancelled');
        throw new HandshakeError('protocol');
      }
      this.pairingCancel = () => {
        cancelled = true;
        greeting.socket.close('cancelled');
      };
      const link = await Link.pair(
        greeting,
        this.own(),
        (code) => {
          if (cancelled || !this.enabled) throw new HandshakeError('closed');
          this.pairing = { deviceId: id, name, code, status: 'waiting' };
          this.changed();
        },
        (key) => {
          if (cancelled || !this.enabled) throw new HandshakeError('closed');
          const phones = [
            ...this.phones.filter((p) => p.id !== greeting.hello.id),
            {
              id: greeting.hello.id,
              name: greeting.hello.name,
              platform: greeting.hello.platform,
              form: greeting.hello.form,
              key: key.toString('base64'),
              pairedAt: Date.now(),
              host: found.host,
              port: found.port,
            },
          ];
          this.save({ phones: seal(JSON.stringify(phones)) });
          this.phones = phones;
        },
        (message) => this.onMessage(greeting.hello.id, message),
      );
      this.attach(greeting.hello.id, link, found);
      this.pairing = { deviceId: id, name, code: this.pairing?.code ?? null, status: 'paired' };
    } catch (error) {
      const code = error instanceof HandshakeError ? error.code : 'protocol';
      this.pairing = cancelled
        ? null
        : { deviceId: id, name, code: null, status: code === 'declined' ? 'declined' : 'failed', message: String(error instanceof Error ? error.message : error) };
    } finally {
      this.pairingCancel = null;
      this.changed();
    }
  }

  cancelPairing() {
    this.pairingCancel?.();
    this.pairing = null;
    this.changed();
  }

  // ---- Finding and dialling --------------------------------------------------------------

  private scanSoon() {
    if (!this.enabled || this.scanning) return;
    this.scanning = this.scan().finally(() => {
      this.scanning = null;
    });
  }

  private async scan() {
    const [mdns, gws] = await Promise.all([browse().catch(() => [] as Found[]), gateways().catch(() => [] as string[])]);
    if (!this.enabled) return;
    const candidates: Found[] = [...mdns];
    // Where each paired phone was last, then the gateways: both are guesses
    // until the phone's hello says who it is.
    for (const phone of this.phones) {
      if (phone.host && !candidates.some((c) => c.id === phone.id)) {
        candidates.push({ id: phone.id, name: phone.name, host: phone.host, port: phone.port ?? CONNECT_DEFAULT_PORT, via: 'remembered' });
      }
    }
    for (const host of gws) {
      if (!candidates.some((c) => c.host === host)) {
        candidates.push({ id: null, name: null, host, port: CONNECT_DEFAULT_PORT, via: 'gateway' });
      }
    }
    await Promise.all(candidates.slice(0, 32).map((candidate) => this.consider(candidate)));
    this.changed();
  }

  /** Says hello to one candidate; resumes the session when it is a paired phone, lists it when not. */
  private async consider(candidate: Found) {
    if (candidate.id && this.live.get(candidate.id)?.link) return;
    const key = `${candidate.host}:${candidate.port}`;
    if (this.dialling.has(key)) return;
    this.dialling.add(key);
    try {
      const greeting = await greet(candidate.host, candidate.port, this.own(), candidate.via === 'mdns' ? 3000 : 1500);
      if (!this.enabled) return greeting.socket.close('off');
      const id = greeting.hello.id;
      const found: Found = { ...candidate, id, name: greeting.hello.name };
      const entry = this.entry(id);
      entry.found = found;
      entry.hello = { name: greeting.hello.name, platform: greeting.hello.platform, form: greeting.hello.form };
      if (entry.link) {
        greeting.socket.close('duplicate');
        return;
      }
      const phone = this.phones.find((p) => p.id === id);
      if (!phone) {
        // Not ours (yet): listed, so the page can offer to pair with it.
        greeting.socket.close('later');
        return;
      }
      // A hello is unauthenticated. Only an explicit Forget may remove a key.
      if (!greeting.hello.known) return greeting.socket.close('unpaired');
      const link = await Link.resume(greeting, Buffer.from(phone.key, 'base64'), this.own(), (m) => this.onMessage(id, m));
      this.attach(id, link, found);
    } catch {
      // Offline or unverified. Keep the pairing and retry on the next scan.
    } finally {
      this.dialling.delete(key);
    }
  }

  private attach(id: string, link: Link, found: Found) {
    if (!this.enabled || !this.phones.some((p) => p.id === id)) return link.close('off');
    const entry = this.entry(id);
    entry.link?.close('replaced');
    entry.link = link;
    entry.found = found;
    const phone = this.phones.find((p) => p.id === id);
    if (phone && (phone.host !== found.host || phone.port !== found.port || phone.name !== link.peer.name)) {
      phone.host = found.host;
      phone.port = found.port;
      phone.name = link.peer.name;
      this.savePhones();
    }
    link.onClosed(() => {
      if (entry.link !== link) return;
      entry.link = null;
      entry.state = null;
      entry.queue = null;
      this.changed();
      // Straight back, in case it was a blip; the timer covers the rest.
      setTimeout(() => this.scanSoon(), 2000);
    });
    this.changed();
  }

  private entry(id: string): Live {
    let entry = this.live.get(id);
    if (!entry) {
      entry = { found: null, link: null, hello: null, state: null, stateAt: 0, queue: null };
      this.live.set(id, entry);
    }
    return entry;
  }

  private onMessage(id: string, message: SessionMessage) {
    if (!this.enabled || !this.phones.some((p) => p.id === id) || !allowed(message)) return;
    const entry = this.entry(id);
    switch (message.t) {
      case 'state':
        entry.state = message;
        entry.stateAt = Date.now();
        break;
      case 'queue':
        entry.queue = message;
        break;
      case 'device': {
        const phone = this.phones.find((p) => p.id === id);
        if (phone) {
          phone.name = message.name;
          this.savePhones();
        }
        if (entry.hello) entry.hello.name = message.name;
        break;
      }
      case 'ping':
        entry.link?.send({ t: 'pong', at: message.at });
        return;
      default:
        break;
    }
    this.emit({ kind: 'message', from: id, message });
    if (message.t !== 'state' && message.t !== 'queue') this.changed();
    else this.changedQuietly();
  }

  // ---- Who this computer is ----------------------------------------------------------------

  own(): Own {
    return {
      id: this.stored.deviceId!,
      name: this.stored.name || defaultName(),
      platform: process.platform === 'win32' ? 'windows' : process.platform === 'darwin' ? 'macos' : 'linux',
      form: this.stored.form ?? 'laptop',
      app: app.getVersion(),
    };
  }

  // ---- Storage ---------------------------------------------------------------------------------

  private file = () => join(app.getPath('userData'), 'tamschord-connect.json');

  private load() {
    try {
      const value = JSON.parse(readFileSync(this.file(), 'utf8'));
      if (value && typeof value === 'object' && !Array.isArray(value)) this.stored = value;
    } catch {
      this.stored = {};
    }
    if (this.stored.phones?.sealed !== true) delete this.stored.phones;
    if (!this.stored.deviceId) this.stored.deviceId = randomId();
    const raw = unseal(this.stored.phones);
    try {
      this.phones = raw ? (JSON.parse(raw) as PairedPhone[]) : [];
    } catch {
      this.phones = [];
    }
  }

  private save(change: Partial<Stored>) {
    const next = { ...this.stored, ...change };
    for (const key of Object.keys(change) as (keyof Stored)[]) if (change[key] === undefined) delete next[key];
    const file = this.file();
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(`${file}.tmp`, JSON.stringify(next), { mode: 0o600 });
    renameSync(`${file}.tmp`, file);
    this.stored = next;
  }

  private savePhones() {
    this.save({ phones: seal(JSON.stringify(this.phones)) });
  }

  // ---- Telling the page -----------------------------------------------------------------------

  private quietTimer: ReturnType<typeof setTimeout> | null = null;

  private changed() {
    if (this.quietTimer) clearTimeout(this.quietTimer);
    this.quietTimer = null;
    this.emit({ kind: 'snapshot', snapshot: this.snapshot() });
  }

  /** State and queue frames come often; the page reads them off the message events, the snapshot can wait. */
  private changedQuietly() {
    this.quietTimer ??= setTimeout(() => this.changed(), 1000);
  }
}

/**
 * The computer's own name, as phones list it: the host name, minus macOS's
 * `.local` and its dashes for spaces. A Windows default (`DESKTOP-7F3K2QJ`)
 * is kept as it is — it is still what that PC is called on the network — and
 * Settings → Devices can rename it.
 */
function defaultName(): string {
  const host = os.hostname().replace(/\.local$/i, '');
  return process.platform === 'darwin' ? host.replace(/-/g, ' ') : host;
}

function canSeal() {
  return safeStorage.isEncryptionAvailable() &&
    (process.platform !== 'linux' || ['gnome_libsecret', 'kwallet', 'kwallet5', 'kwallet6'].includes(safeStorage.getSelectedStorageBackend()));
}

function seal(text: string): Sealed {
  if (!canSeal()) throw new Error('OS keyring unavailable');
  return { sealed: true, data: safeStorage.encryptString(text).toString('base64') };
}

function unseal(value: Sealed | undefined): string | null {
  if (value?.sealed !== true || !canSeal()) return null;
  try {
    return safeStorage.decryptString(Buffer.from(value.data, 'base64'));
  } catch {
    return null;
  }
}

/** Only playback messages cross this boundary, never addon lists, URLs or local file IDs. */
function allowed(m: SessionMessage): boolean {
  const validTrack = (t: State['track']) => !!t && typeof t.id === 'string' && isPortable(t.id) &&
    typeof t.title === 'string' && !t.thumbnail && (t.artist == null || typeof t.artist === 'string');
  const volume = (v: number) => Number.isFinite(v) && v >= 0 && v <= 1;
  if (!m || typeof m !== 'object') return false;
  if ('repeat' in m && m.repeat != null && !['off', 'all', 'one'].includes(m.repeat)) return false;
  if ('positionMs' in m && m.positionMs != null && (!Number.isFinite(m.positionMs) || m.positionMs < 0)) return false;
  switch (m.t) {
    case 'queue': case 'load':
      if (m.t === 'queue' && Array.isArray(m.tracks) && !m.tracks.length) return m.index === 0;
      return Array.isArray(m.tracks) && m.tracks.length <= QUEUE_BEHIND + QUEUE_AHEAD + 1 &&
        Number.isInteger(m.index) && !!m.tracks[m.index] && m.tracks.every(validTrack) &&
        (m.t !== 'load' || (Number.isFinite(m.positionMs) && typeof m.playing === 'boolean'));
    case 'state':
      return (!m.track || validTrack(m.track)) && volume(m.volume) && Number.isFinite(m.positionMs) && Number.isFinite(m.durationMs);
    case 'control':
      return (m.volume == null || volume(m.volume)) && (m.id == null || isPortable(m.id)) &&
        (m.autoplay == null || typeof m.autoplay === 'boolean') && (m.shuffle == null || typeof m.shuffle === 'boolean');
    case 'device': return typeof m.name === 'string' && m.name.length <= 128;
    case 'favorite': return isPortable(m.id) && typeof m.liked === 'boolean';
    case 'lyricsRequest': return isPortable(m.id);
    case 'lyrics': return isPortable(m.id) && (!m.found || Array.isArray(m.lines));
    case 'error': case 'release': case 'ping': case 'pong': return true;
    default: return false;
  }
}
