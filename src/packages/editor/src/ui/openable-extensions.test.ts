// The words that say which files open (R-EXP-06, UX UM2).
import { describe, expect, it } from 'vitest';

import { openableExtensions } from './examples-modal';
import { de } from './messages.de';
import { en } from './messages.en';
import { ko } from './messages.ko';

describe('the files that open', () => {
  it('T-3570: the open window and the "open file" card name .ns.svg, .ns and .nsd in every language', () => {
    for (const words of [
      openableExtensions,
      ...[en, ko, de].map((catalog) => catalog['places.computerOpenLead']),
    ]) {
      expect(words).toMatch(/\.ns\.svg\b.*\.ns\b(?!\.|d).*\.nsd\b/);
    }
  });
});
