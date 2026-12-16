import { contextBridge, ipcRenderer } from 'electron';
import {
  BRIDGE_CHANNEL,
  errorResponse,
  isBridgeRequest,
  type BridgeEvent,
  type BridgeEventMessage,
} from '@tamschord/shared/bridge';

/**
 * The desktop app's half of the bridge's relay transport, the one the
 * Firefox extension's content script (web/extension/entrypoints/relay.content.ts)
 * provides: the page's window messages go to the main process over IPC, and
 * the answers and pushes come back as window messages. The page's own code
 * (detectExtension, relayBridge) is unchanged.
 *
 * It runs in an isolated world, so the page can't reach ipcRenderer.
 */

/**
 * Tells the site it's the desktop app (web/app/src/config.ts), so it doesn't
 * ask for the extension, and gives its Settings page the app's own settings
 * (web/app/src/desktop.ts).
 */
contextBridge.exposeInMainWorld('tamschordDesktop', {
  platform: process.platform,
  settings: {
    get: () => ipcRenderer.invoke('tamschord-desktop:settings'),
    set: (change: unknown) => ipcRenderer.invoke('tamschord-desktop:set-settings', change),
  },
  paths: {
    root: () => ipcRenderer.invoke('tamschord-app:get-root'),
  },
  downloads: {
    save: (name: string, extension: string, bytes: Uint8Array) =>
      ipcRenderer.invoke('tamschord-downloads:save', name, extension, bytes),
    saveLyrics: (name: string, extension: string, content: string) =>
      ipcRenderer.invoke('tamschord-downloads:save-lyrics', name, extension, content),
    readLyrics: (path: string) => ipcRenderer.invoke('tamschord-downloads:read-lyrics', path),
    saveAnimatedArt: (name: string, extension: string, bytes: Uint8Array) =>
      ipcRenderer.invoke('tamschord-downloads:save-animated-art', name, extension, bytes),
    findAnimatedArt: (query: { songPath?: string | null; title?: string | null; artist?: string | null; album?: string | null }) =>
      ipcRenderer.invoke('tamschord-downloads:find-animated-art', query),
    exists: (path: string) => ipcRenderer.invoke('tamschord-downloads:exists', path),
    list: () => ipcRenderer.invoke('tamschord-downloads:list'),
    remove: (path: string) => ipcRenderer.invoke('tamschord-downloads:remove', path),
    reveal: (path: string | null) => ipcRenderer.invoke('tamschord-downloads:reveal', path),
  },
  config: {
    get: () => ipcRenderer.invoke('tamschord-config:get'),
    set: (patch: unknown) => ipcRenderer.invoke('tamschord-config:set', patch),
  },
  playback: {
    get: () => ipcRenderer.invoke('tamschord-playback:get'),
    set: (state: unknown) => ipcRenderer.invoke('tamschord-playback:set', state),
    saveNow: (state: unknown) => ipcRenderer.send('tamschord-playback:save-now', state),
    updateThumbar: (state: {
      hasTrack: boolean;
      playing: boolean;
      hasNext: boolean;
      shuffle: boolean;
      repeat: 'off' | 'all' | 'one';
    }) => ipcRenderer.send('tamschord-playback:thumbar', state),
    onThumbarAction: (callback: (action: 'toggleShuffle' | 'previous' | 'togglePlay' | 'next' | 'cycleRepeat') => void) => {
      const handler = (_event: unknown, action: 'toggleShuffle' | 'previous' | 'togglePlay' | 'next' | 'cycleRepeat') =>
        callback(action);
      ipcRenderer.on('tamschord-playback:thumbar-action', handler);
      return () => ipcRenderer.removeListener('tamschord-playback:thumbar-action', handler);
    },
    updateTray: (state: {
      hasTrack: boolean;
      playing: boolean;
      hasNext: boolean;
      shuffle: boolean;
      repeat: 'off' | 'all' | 'one';
      muted: boolean;
      canRate: boolean;
      canRadio?: boolean;
      radioActive?: boolean;
      liked: boolean;
      title: string | null;
      artist: string | null;
      artworkUrl: string | null;
    }) => ipcRenderer.send('tamschord-playback:tray', state),
    onTrayAction: (
      callback: (
        action:
          | 'togglePlay'
          | 'previous'
          | 'next'
          | 'toggleShuffle'
          | 'cycleRepeat'
          | 'repeatOff'
          | 'repeatAll'
          | 'repeatOne'
          | 'toggleMute'
          | 'toggleLike'
          | 'startRadio'
          | 'openArtist'
          | 'openSong',
      ) => void,
    ) => {
      const handler = (
        _event: unknown,
        action:
          | 'togglePlay'
          | 'previous'
          | 'next'
          | 'toggleShuffle'
          | 'cycleRepeat'
          | 'repeatOff'
          | 'repeatAll'
          | 'repeatOne'
          | 'toggleMute'
          | 'toggleLike'
          | 'startRadio'
          | 'openArtist'
          | 'openSong',
      ) => callback(action);
      ipcRenderer.on('tamschord-playback:tray-action', handler);
      return () => ipcRenderer.removeListener('tamschord-playback:tray-action', handler);
    },
    onTrayRpc: (
      callback: (request: { id: number; type: 'getPlaylists' } | { id: number; type: 'addToPlaylist'; playlistId: string }) => void,
    ) => {
      const handler = (
        _event: unknown,
        request: { id: number; type: 'getPlaylists' } | { id: number; type: 'addToPlaylist'; playlistId: string },
      ) => callback(request);
      ipcRenderer.on('tamschord-playback:tray-rpc', handler);
      return () => ipcRenderer.removeListener('tamschord-playback:tray-rpc', handler);
    },
    sendTrayRpcResult: (result: {
      id: number;
      ok: boolean;
      playlists?: { playlistId: string; title: string }[];
      error?: string;
    }) => ipcRenderer.send('tamschord-playback:tray-rpc-result', result),
  },
  connect: {
    snapshot: () => ipcRenderer.invoke('tamschord-connect:snapshot'),
    set: (change: unknown) => ipcRenderer.invoke('tamschord-connect:set', change),
    pair: (id: string) => ipcRenderer.invoke('tamschord-connect:pair', id),
    cancelPairing: () => ipcRenderer.invoke('tamschord-connect:cancel-pairing'),
    forget: (id: string) => ipcRenderer.invoke('tamschord-connect:forget', id),
    rescan: () => ipcRenderer.invoke('tamschord-connect:rescan'),
    send: (id: string, message: unknown) => ipcRenderer.invoke('tamschord-connect:send', id, message),
    onEvent: (callback: (event: unknown) => void) => {
      const handler = (_event: unknown, value: unknown) => callback(value);
      ipcRenderer.on('tamschord-connect:event', handler);
      return () => ipcRenderer.removeListener('tamschord-connect:event', handler);
    },
  },
  windowControls: {
    minimize: () => ipcRenderer.send('window:minimize'),
    maximize: () => ipcRenderer.send('window:maximize'),
    close: () => ipcRenderer.send('window:close'),
  },
  window: {
    state: () => ipcRenderer.invoke('tamschord-window:state'),
    setFullScreen: (on: boolean) => ipcRenderer.invoke('tamschord-window:set-fullscreen', on),
    onStateChange: (callback: (state: { maximized: boolean; fullscreen: boolean }) => void) => {
      const handler = (_event: unknown, value: { maximized: boolean; fullscreen: boolean }) => callback(value);
      ipcRenderer.on('tamschord-desktop:window-state', handler);
      return () => ipcRenderer.removeListener('tamschord-desktop:window-state', handler);
    },
  },
});

window.addEventListener('message', (event: MessageEvent) => {
  if (event.source !== window || event.origin !== location.origin) return;
  if (!isBridgeRequest(event.data)) return;
  const request = event.data;
  ipcRenderer
    .invoke('tamschord-bridge:call', request)
    .then((response: unknown) => {
      if (response) window.postMessage(response, location.origin);
    })
    .catch((error: unknown) => window.postMessage(errorResponse(request.id, 'internal', String(error)), location.origin));
});

ipcRenderer.on('tamschord-bridge:event', (_event, payload: BridgeEvent) => {
  const message: BridgeEventMessage = { channel: BRIDGE_CHANNEL, direction: 'event', payload };
  window.postMessage(message, location.origin);
});
