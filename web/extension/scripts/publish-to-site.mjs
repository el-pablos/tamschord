// Zips the built extension for the site's Extension page and writes the
// manifest the page checks for updates:
//
//   web/app/public/downloads/tamschord-extension-chrome (<version>).zip
//   web/app/public/downloads/tamschord-extension-firefox (<version>).zip
//   web/app/public/downloads/extension.json    { version, builtAt, files }
//
// Each zip holds a single folder (tamschord-extension-<browser> (<version>)/) rather than
// loose files, so "Extract here" leaves one tidy folder to load unpacked.
//
//   corepack pnpm --dir web/extension package   (builds both, then runs this)

import { mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { unzipSync, zipSync } from 'fflate';

const output = fileURLToPath(new URL('../.output/', import.meta.url));
const target = fileURLToPath(new URL('../../app/public/downloads/', import.meta.url));
function filesUnder(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? filesUnder(path) : [path];
  });
}

const builds = { chrome: 'chrome-mv3', firefox: 'firefox-mv3' };
const validVersion = (value) => typeof value === 'string' && /^\d+(?:\.\d+){0,3}$/.test(value);

function verify(dir) {
  const { version, files } = JSON.parse(readFileSync(join(dir, 'extension.json'), 'utf8'));
  if (!validVersion(version) || Object.keys(files).length !== 2) throw new Error('Invalid extension release');
  for (const browser of Object.keys(builds)) {
    const parent = `tamschord-extension-${browser} (${version})`;
    if (files[browser] !== `${parent}.zip`) throw new Error(`Invalid ${browser} filename`);
    const archive = readFileSync(join(dir, files[browser]));
    const alias = readFileSync(join(dir, `tamschord-extension-${browser}.zip`));
    if (!archive.equals(alias)) throw new Error(`Mismatched ${browser} ZIPs`);
    const manifest = unzipSync(archive)[`${parent}/manifest.json`];
    if (!manifest || JSON.parse(Buffer.from(manifest)).version !== version) throw new Error(`Invalid ${browser} ZIP`);
  }
}

function publish() {
  const roots = Object.entries(builds).map(([browser, folder]) => {
    const root = join(output, folder);
    const manifest = JSON.parse(readFileSync(join(root, 'manifest.json'), 'utf8'));
    if (manifest.manifest_version !== 3 || manifest.name !== 'TamsChord' || !validVersion(manifest.version)) {
      throw new Error(`Invalid ${browser} manifest`);
    }
    return { browser, root, version: manifest.version };
  });
  const { version } = roots[0];
  if (roots[1].version !== version) throw new Error('Chrome and Firefox builds disagree on the version; rebuild both');

  mkdirSync(target, { recursive: true });
  const stage = mkdtempSync(join(target, '.release-'));
  try {
    const files = {};
    for (const { browser, root } of roots) {
      const parent = `tamschord-extension-${browser} (${version})`;
      const entries = {};
      for (const file of filesUnder(root)) {
        entries[`${parent}/${relative(root, file).split(sep).join('/')}`] = readFileSync(file);
      }
      files[browser] = `${parent}.zip`;
      const archive = zipSync(entries, { level: 9 });
      writeFileSync(join(stage, files[browser]), archive);
      writeFileSync(join(stage, `tamschord-extension-${browser}.zip`), archive);
    }
    const release = { version, builtAt: new Date().toISOString(), files };
    writeFileSync(join(stage, 'extension.json'), `${JSON.stringify(release, null, 2)}\n`);
    verify(stage);
    // Publish the manifest last; only retire old versions after its replacements exist.
    const names = readdirSync(stage).filter(name => name.endsWith('.zip'));
    for (const name of [...names, 'extension.json']) renameSync(join(stage, name), join(target, name));
    for (const name of readdirSync(target)) {
      if (!names.includes(name) && /^(?:tamschord|bitchord)-extension-(?:chrome|firefox)(?: \([\d.]+\))?\.zip$/.test(name)) {
        rmSync(join(target, name));
      }
    }
    console.log(`app/public/downloads/extension.json (v${version})`);
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}

if (process.argv[2] === '--verify') verify(process.argv[3]);
else publish();
