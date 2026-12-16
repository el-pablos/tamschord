import { contextBridge, ipcRenderer } from 'electron';

export type TrayPopupAction =
  | 'togglePlay'
  | 'previous'
  | 'next'
  | 'toggleShuffle'
  | 'cycleRepeat'
  | 'toggleMute'
  | 'toggleLike'
  | 'startRadio'
  | 'openArtist'
  | 'openSong'
  | 'show'
  | 'hide'
  | 'quit';

contextBridge.exposeInMainWorld('tamschordTray', {
  getState: () => ipcRenderer.invoke('tamschord-tray:get-state'),
  onState: (callback: (state: unknown) => void) => {
    const handler = (_event: unknown, state: unknown) => callback(state);
    ipcRenderer.on('tamschord-tray:state', handler);
    return () => ipcRenderer.removeListener('tamschord-tray:state', handler);
  },
  onReset: (callback: () => void) => {
    const handler = () => callback();
    ipcRenderer.on('tamschord-tray:reset', handler);
    return () => ipcRenderer.removeListener('tamschord-tray:reset', handler);
  },
  getPlaylists: () => ipcRenderer.invoke('tamschord-tray:get-playlists'),
  addToPlaylist: (playlistId: string) => ipcRenderer.invoke('tamschord-tray:add-to-playlist', playlistId),
  sendAction: (action: TrayPopupAction) => ipcRenderer.send('tamschord-tray:action', action),
  resize: (height: number) => ipcRenderer.send('tamschord-tray:resize', height),
  dismiss: () => ipcRenderer.send('tamschord-tray:dismiss'),
});
