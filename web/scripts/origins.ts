/** Public build settings are origins, not arbitrary URLs or extension match patterns. */
export function publicOrigin(value: string | undefined, setting: string): string {
  const origin = value?.trim().replace(/\/$/, '') ?? '';
  const url = URL.parse(origin);
  if (!url || url.protocol !== 'https:' || url.origin !== origin || url.port ||
      !/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/.test(url.hostname) ||
      /(?:^|\.)(?:example|localhost|local|invalid|test|placeholder|your-pages-dev)(?:\.|$)/.test(url.hostname)) {
    throw new Error(`${setting} must be an explicit public HTTPS origin`);
  }
  return origin;
}
