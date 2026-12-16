// @vitest-environment happy-dom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/desktop', () => ({ desktop: { platform: 'win32' } }));

vi.mock('@/addons/store', () => ({
  ensureAddonsLoaded: vi.fn().mockResolvedValue(undefined),
  useAddons: (selector: (s: { sources: unknown[]; loaded: boolean }) => unknown) =>
    selector({ sources: [], loaded: true }),
}));

vi.mock('@/party/useParty', () => ({
  useParty: () => ({ code: null }),
}));

import SettingsPage from './SettingsPage';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let host: HTMLDivElement;
let root: Root;

beforeEach(() => {
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  vi.spyOn(window, 'open').mockReturnValue(null);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.restoreAllMocks();
});

describe('SettingsPage colophon', () => {
  it('renders TamsChord Desktop footer links without version and hides them during search', () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    act(() => {
      root.render(
        <QueryClientProvider client={queryClient}>
          <MemoryRouter>
            <SettingsPage />
          </MemoryRouter>
        </QueryClientProvider>,
      );
    });

    const footer = host.querySelector('footer');
    expect(footer).not.toBeNull();
    expect(footer!.textContent).toContain('TamsChord Desktop');
    expect(footer!.textContent).not.toMatch(/TamsChord Desktop\s+v?\d/);
    expect(footer!.textContent).toContain('GitHub');
    expect(footer!.textContent).toContain('Developer');
    expect(footer!.textContent).toContain('Issues');
    expect(footer!.textContent).toContain('Releases');
    expect(footer!.textContent).toContain('~YouTube Music & Listen Together Backend');

    const githubLink = Array.from(footer!.querySelectorAll('a')).find((a) => a.textContent === 'GitHub')!;
    act(() => githubLink.click());
    expect(window.open).toHaveBeenCalledWith('https://github.com/el-pablos/TamsChord', '_blank', 'noopener,noreferrer');

    const devLink = Array.from(footer!.querySelectorAll('a')).find((a) => a.textContent === 'Developer')!;
    act(() => devLink.click());
    expect(window.open).toHaveBeenCalledWith('https://github.com/el-pablos/TamsChord/graphs/contributors', '_blank', 'noopener,noreferrer');

    const input = host.querySelector('input[aria-label="Search settings"]') as HTMLInputElement;
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
      setter.call(input, 'downloads');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(host.querySelector('footer')).toBeNull();
  });
});
