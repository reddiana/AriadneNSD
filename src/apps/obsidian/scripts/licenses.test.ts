import { describe, expect, it } from 'vitest';

import { bundledLicenses, licenseComment } from './licenses.mjs';

describe('the licenses at the top of main.js (04-obsidian-plugin 6)', () => {
  it('T-3500: one comment names every bundled package and font with its copyright and license', () => {
    const comment = licenseComment();
    expect(comment.startsWith('/*!\n')).toBe(true);
    // One comment: nothing inside the texts ends it early.
    expect(comment.indexOf('*/')).toBe(comment.length - 3);
    for (const { name } of bundledLicenses()) {
      expect(comment).toContain(`---- ${name} ----`);
    }
    for (const holder of [
      'Meta Platforms',
      'Arjun Barrett',
      'harfbuzzjs project authors',
      'NAVER Corporation',
      'SIL OPEN FONT LICENSE',
      'Apache License 2.0',
    ]) {
      expect(comment).toContain(holder);
    }
  });
});
