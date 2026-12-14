import { publicOrigin } from '../scripts/origins';

/** Only local development can default to the Vite server. */
export function siteOrigins(raw: string | undefined, local: boolean): string[] {
  if (local && !raw) return ['http://localhost:5173'];
  return (raw ?? '').split(',').map((origin) => publicOrigin(origin, 'TAMSCHORD_SITE_ORIGINS'));
}

/**
 * Match patterns can't carry a port, so `http://localhost:5173` becomes
 * `http://localhost/*`. The exact origin, port included, is still enforced at
 * runtime against SITE_ORIGINS.
 */
export function matchPatternsFor(origins: string[]): string[] {
  return [...new Set(origins.map((o) => {
    const url = new URL(o);
    return `${url.protocol}//${url.hostname}/*`;
  }))];
}
