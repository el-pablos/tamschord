import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';

const sha = '0123456789abcdef0123456789abcdef01234567';

function source(t) {
  const parent = mkdtempSync(join(tmpdir(), 'source-sha-'));
  t.after(() => rmSync(parent, { recursive: true, force: true }));
  const root = join(parent, 'source');
  for (const path of ['web/scripts/licenses.ts', 'LICENSE', 'web/app/src/playback/automix/LICENSE', 'web/app/src/playback/automix/NOTICE.md']) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    copyFileSync(new URL(`../../${path}`, import.meta.url), join(root, path));
  }
  const build = (value) => spawnSync(process.execPath, ['--input-type=module', '-e',
    `import { licenseAssets } from './web/scripts/licenses.ts'; console.log(licenseAssets(false)['NOTICE.md']);`],
    { cwd: root, encoding: 'utf8', env: { PATH: process.env.PATH, TAMSCHORD_SOURCE_SHA: value } });
  return { parent, root, build };
}

function checkout(cwd) {
  const env = { PATH: process.env.PATH, GIT_AUTHOR_NAME: 'Fixture', GIT_COMMITTER_NAME: 'Fixture',
    GIT_AUTHOR_EMAIL: 'fixture@example.invalid', GIT_COMMITTER_EMAIL: 'fixture@example.invalid' };
  const git = (...args) => execFileSync('git', args, { cwd, env, encoding: 'utf8' }).trim();
  git('init', '--quiet');
  git('commit', '--quiet', '--allow-empty', '-m', 'add: siapkan sumber uji');
  return git('rev-parse', 'HEAD');
}

test('archives require an explicit full SHA and never inherit a parent checkout', (t) => {
  const { parent, build } = source(t);
  const archive = build(sha.toUpperCase());
  assert.equal(archive.status, 0, archive.stderr);
  assert.ok(archive.stdout.includes(`/tree/${sha}`));
  checkout(parent);
  for (const invalid of [undefined, '', sha.slice(1), sha + '0', sha + '\n', 'g'.repeat(40)]) {
    const result = build(invalid);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /TAMSCHORD_SOURCE_SHA/);
  }
  assert.ok(build(sha).stdout.includes(`/tree/${sha}`));
});

test('a checkout uses its own HEAD and rejects invalid or mismatched overrides', (t) => {
  const { root, build } = source(t);
  const head = checkout(root);
  assert.ok(build().stdout.includes(`/tree/${head}`));
  assert.ok(build(head.toUpperCase()).stdout.includes(`/tree/${head}`));
  for (const value of [sha, 'invalid', '']) {
    const result = build(value);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /TAMSCHORD_SOURCE_SHA/);
  }
  rmSync(join(root, '.git/HEAD'));
  assert.notEqual(build(head).status, 0);
});
