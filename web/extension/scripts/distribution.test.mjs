import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { unzipSync } from 'fflate';
import { sourceCommit } from '../../scripts/licenses.ts';

const root = new URL('../../../', import.meta.url);
const read = (file) => readFileSync(new URL(file, root));
const dist = (file) => read(`web/app/dist/${file}`);
const commit = existsSync(new URL('.git', root))
  ? execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim()
  : process.env.TAMSCHORD_SOURCE_SHA?.toLowerCase();
assert.equal(sourceCommit(), commit);
const source = `https://github.com/el-pablos/TamsChord/tree/${commit}`;

function check(readAsset) {
  assert.deepEqual(readAsset('LICENSE'), read('LICENSE'));
  assert.deepEqual(readAsset('licenses/AutoMix/LICENSE'), read('web/app/src/playback/automix/LICENSE'));
  assert.deepEqual(readAsset('licenses/AutoMix/NOTICE.md'), read('web/app/src/playback/automix/NOTICE'));
  const notice = readAsset('NOTICE.md').toString();
  assert.ok(notice.includes('Kushagra Singh') && notice.includes('Tamas') && notice.includes(source));
  const page = readAsset('licenses.html').toString();
  assert.ok(page.includes(`href="${source}"`));
  for (const [, path] of page.matchAll(/href="(?!https:)([^"]+)"/g)) assert.ok(readAsset(path).length, path);
}

test('site includes the GPL, AutoMix notices, dependencies and corresponding source', () => {
  check(dist);
  assert.ok(dist('licenses/dependencies.md').toString().includes('react'));
});

for (const browser of ['chrome', 'firefox']) {
  test(`${browser} ZIP includes license texts and a working local link to the source offer`, () => {
    const { files } = JSON.parse(dist('downloads/extension.json'));
    const zip = unzipSync(dist(`downloads/${files[browser]}`));
    const readAsset = (file) => Buffer.from(zip[`${files[browser].slice(0, -4)}/${file}`]);
    check(readAsset);
    assert.match(readAsset('popup.html').toString(), /href="\/?licenses\.html"/);
  });
}
