import { describe, expect, it } from 'vitest';
import { matchPatternsFor, siteOrigins } from '../../../extension/site.config';

describe('extension origins', () => {
  it('does not trust an unconfigured public site', () => {
    expect(() => siteOrigins(undefined, false)).toThrow(/TAMSCHORD_SITE_ORIGINS/);
    const local = siteOrigins(undefined, true);
    expect(local).toEqual(['http://localhost:5173']);
    expect(matchPatternsFor(local)).toEqual(['http://localhost/*']);
  });

  it('only matches the configured site, not localhost or a wildcard', () => {
    const origins = siteOrigins('https://music.stage.dev/', false);
    expect(origins).toEqual(['https://music.stage.dev']);
    expect(matchPatternsFor(origins)).toEqual(['https://music.stage.dev/*']);
  });

  it('rejects invalid or placeholder entries even beside a valid site', () => {
    for (const bad of ['', 'http://localhost:5173', 'https://*.stage.dev', 'https://stage.dev/path',
      'https://stage.dev?query', 'https://stage.dev:1234', 'https://user@stage.dev', 'https://127.0.0.1',
      'https://party.example.com', 'https://your-pages-dev.pages.dev']) {
      expect(() => siteOrigins(`https://music.stage.dev,${bad}`, false)).toThrow(/TAMSCHORD_SITE_ORIGINS/);
    }
  });
});
