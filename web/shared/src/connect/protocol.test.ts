import { expect, it } from 'vitest';
import { portableWindow } from './protocol';

it('keeps original jump positions for duplicate songs after skipping local files', () => {
  const file = { id: 'file:///test.ogg', title: 'Private' };
  const song = { id: 'ab_123-XYZ9', title: 'Track' };
  const list = [file, song, file, song];
  expect(portableWindow(list, 3, 40)).toEqual({ tracks: [song, song], index: 1, positions: [41, 43] });
  expect(portableWindow(list, 0).index).toBe(-1);
});
