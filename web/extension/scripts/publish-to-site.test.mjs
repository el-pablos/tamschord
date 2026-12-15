import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'extension-site-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const dir = join(root, 'extension');
  const downloads = join(root, 'app/public/downloads');
  mkdirSync(join(dir, 'scripts'), { recursive: true });
  copyFileSync(new URL('./publish-to-site.mjs', import.meta.url), join(dir, 'scripts/publish-to-site.mjs'));
  for (const path of ['../node_modules', '../../scripts']) {
    symlinkSync(fileURLToPath(new URL(path, import.meta.url)), join(dir, 'scripts', path), 'junction');
  }
  const build = (browser, version) => {
    const folder = join(dir, '.output', `${browser}-mv3`);
    mkdirSync(folder, { recursive: true });
    writeFileSync(join(folder, 'manifest.json'), JSON.stringify({ manifest_version: 3, name: 'TamsChord', version }));
  };
  const run = (...args) => spawnSync(process.execPath, [join(dir, 'scripts/publish-to-site.mjs'), ...args], { encoding: 'utf8' });
  build('chrome', '0.4.5');
  build('firefox', '0.4.5');
  const first = run();
  assert.equal(first.status, 0, first.stderr);
  return { build, run, downloads };
}

test('a Firefox version mismatch preserves the complete prior release byte for byte', (t) => {
  const { build, run, downloads } = fixture(t);
  const snapshot = () => readdirSync(downloads).sort().map(name => [name, readFileSync(join(downloads, name))]);
  const before = snapshot();
  assert.equal(before.length, 5);
  build('chrome', '0.4.6');
  const result = run();
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /disagree on the version/);
  assert.deepEqual(snapshot(), before);
  build('firefox', 'invalid');
  build('chrome', 'invalid');
  assert.notEqual(run().status, 0);
  assert.deepEqual(snapshot(), before);
  build('chrome', '0.4.6');
  build('firefox', '0.4.6');
  assert.equal(run().status, 0);
  assert.equal(snapshot().length, 5);
  assert.equal(JSON.parse(readFileSync(join(downloads, 'extension.json'))).version, '0.4.6');
});

test('pre-upload check rejects missing or different versioned ZIPs and aliases', (t) => {
  const { run, downloads } = fixture(t);
  const verify = () => run('--verify', downloads);
  assert.equal(verify().status, 0);
  for (const name of readdirSync(downloads).filter(name => name.endsWith('.zip'))) {
    const file = join(downloads, name);
    const original = readFileSync(file);
    rmSync(file);
    assert.notEqual(verify().status, 0, name);
    writeFileSync(file, 'not a ZIP');
    assert.notEqual(verify().status, 0, name);
    writeFileSync(file, original);
  }
  assert.equal(verify().status, 0);
  const path = join(downloads, 'extension.json');
  const data = JSON.parse(readFileSync(path));
  data.files.chrome = '../outside.zip';
  writeFileSync(path, JSON.stringify(data));
  assert.notEqual(verify().status, 0);
});
