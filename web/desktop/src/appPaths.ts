import { app } from 'electron';
import { existsSync, lstatSync, mkdirSync, renameSync } from 'node:fs';
import { join } from 'node:path';

/** Dev builds (launched with --dev) get their own folder, so they never clobber a release install's data. */
export const DEV = process.argv.includes('--dev');

/** The app's own folder in the user's Music directory. */
export function appRoot(): string {
  return join(app.getPath('music'), DEV ? 'TamsChord-Dev' : 'TamsChord');
}

/** The subfolders created inside it on first run. */
export const APP_SUBFOLDERS = ['cache', 'config', 'thumbnails', 'songs', 'lyrics'] as const;

/** Creates the app folder and its subfolders. Returns the root path. */
export function ensureAppFolders(): string {
  const root = appRoot();
  mkdirSync(root, { recursive: true });
  if (lstatSync(root).isSymbolicLink()) throw new Error('Invalid music folder');
  const songs = join(root, 'songs');
  const legacy = join(root, 'downloads');
  if (!existsSync(songs) && lstatSync(legacy, { throwIfNoEntry: false })?.isDirectory()) renameSync(legacy, songs);
  for (const name of APP_SUBFOLDERS) {
    const dir = join(root, name);
    mkdirSync(dir, { recursive: true });
    if (!lstatSync(dir).isDirectory()) throw new Error('Invalid music subfolder');
  }
  return root;
}