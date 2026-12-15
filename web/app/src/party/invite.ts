import { config } from '@/config';

export const CODE_LENGTH = 6;

/** Letters and digits only, upper case; null unless it's six of them. */
export function cleanCode(raw: string): string | null {
  const cleaned = raw.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
  return cleaned.length === CODE_LENGTH ? cleaned : null;
}

export function sanitizeServerUrl(raw: string | null | undefined): string | null {
  if (typeof raw !== 'string') return null;
  const base = raw.trim().replace(/^https:\/\//i, '');
  // Check before URL normalizes dot segments, empty userinfo or backslashes away.
  if (!/^(?:[a-z0-9.-]+|\[[a-f0-9:]+\])(?::\d+)?(?:\/[a-z0-9._~-]+)*\/?$/i.test(base) ||
      /(?:^|\/)\.{1,2}(?:\/|$)/.test(base)) return null;
  try {
    const url = new URL(`https://${base}`);
    const host = url.hostname;
    if (host !== 'localhost' && !host.startsWith('[') &&
        (!host.includes('.') || host.split('.').some((part) => !part || part.length > 63 || part.startsWith('-') || part.endsWith('-')))) return null;
    return url.href.replace(/\/$/, '');
  } catch {
    return null;
  }
}

export function parseInvite(value: string): { code: string; serverUrl: string | null } | null {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.username || url.password || url.hash) return null;
  const servers = url.searchParams.getAll('server');
  const server = sanitizeServerUrl(servers[0]);
  if (servers.length && (servers.length !== 1 || !server)) return null;
  if (url.protocol === 'tamschord:' && url.host.toLowerCase() === 'party') {
    const code = cleanCode(url.pathname.replace(/^\/+|\/+$/g, '') || url.searchParams.get('code') || '');
    return code ? { code, serverUrl: server } : null;
  }
  if (servers.length && (!/^https:\/\//i.test(servers[0]!) || url.searchParams.size !== 1)) return null;
  const match = url.pathname.match(/^\/invite\/([A-Za-z0-9]{6})$/);
  if ((url.protocol === 'https:' || url.protocol === 'http:') && match) return { code: match[1]!.toUpperCase(), serverUrl: server };
  return null;
}

/** The active membership wins over the default, including after a reconnect. */
export function inviteUrl(code: string, activeServer: string | null): string {
  const base = sanitizeServerUrl(activeServer ?? config.partyServerUrl);
  return base && /^[a-z0-9]{6}$/i.test(code) ? `${base}/invite/${code.toUpperCase()}` : '';
}

/** Web joins stay on the approved website, not the Party server's native landing page. */
export function webInviteUrl(code: string, activeServer: string | null): string {
  const base = sanitizeServerUrl(activeServer);
  if (!base || !/^[a-z0-9]{6}$/i.test(code)) return '';
  return `${WEB_ORIGIN}/invite/${code.toUpperCase()}?server=${encodeURIComponent(base)}`;
}
