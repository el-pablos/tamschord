import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

/** Both browser archives and the site must point at the exact checkout being built. */
export function licenseAssets(web: boolean) {
  const commit = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  const source = `https://github.com/el-pablos/TamsChord/tree/${commit}`;
  const text = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
  const assets: Record<string, string> = {
    LICENSE: text('LICENSE'),
    'NOTICE.md': `TamsChord — Copyright © Kushagra Singh and Tamas. Derived from BitChord. GPL-3.0.
The web player includes AutoMix by David Finnegan (AGPL-3.0). See licenses/AutoMix/NOTICE.md.
Corresponding source and build scripts: ${source}
`,
    'licenses/AutoMix/LICENSE': text('web/app/src/playback/automix/LICENSE'),
    'licenses/AutoMix/NOTICE.md': text('web/app/src/playback/automix/NOTICE.md'),
  };
  if (web) {
    assets['licenses/essentia.js-LICENSE'] = text('web/app/node_modules/essentia.js/LICENSE');
    assets['licenses/idb-LICENSE'] = text('web/app/node_modules/idb/LICENSE');
    for (const name of ['signalsmith-linear', 'signalsmith-stretch']) {
      assets[`licenses/${name}-LICENSE`] = text(`native/third_party/${name}/LICENSE.txt`);
    }
  }
  const links = Object.keys(assets);
  if (web) links.push('licenses/dependencies.md');
  assets['licenses.html'] = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>TamsChord licenses and source</title></head><body>
<h1>TamsChord licenses and source</h1>
<p>Copyright © Kushagra Singh and Tamas. Derived from BitChord (GPL-3.0).</p>
<p>The web player includes AutoMix by David Finnegan (AGPL-3.0).</p>
<p><a href="${source}" rel="noreferrer">Source and build scripts for ${commit.slice(0, 12)}</a></p>
<ul>${links.map(name => `<li><a href="${name}">${name}</a></li>`).join('')}</ul>
</body></html>
`;
  return assets;
}
