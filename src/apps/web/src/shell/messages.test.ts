import { catalogProblems } from '@ariadne-nsd/core';
import { describe, expect, it } from 'vitest';

import { shellCatalogEntries, shellMessage } from './messages';

describe('screen language', () => {
  it('T-0320: fills placeholders and leaves unknown ones', () => {
    expect(shellMessage('en', 'notice.exported', { name: 'a.png' })).toBe('Exported “a.png”.');
    expect(shellMessage('en', 'notice.exported')).toBe('Exported “{name}”.');
  });

  it('T-0530 · QA-13 · R-NFR-04: the shell catalog has every key in every language, same placeholders', () => {
    expect(catalogProblems(shellCatalogEntries())).toEqual([]);
  });
});

describe('Korean particles in the shell notices (BUG-26)', () => {
  it('T-2640 · BUG-26: a file name behind closing quotes takes the right particle: “a.ns.svg”를, “합병정렬”을', () => {
    expect(shellMessage('ko', 'warning.readFailed', { name: '재귀' })).toBe(
      '“재귀”를 읽지 못했습니다.',
    );
    expect(shellMessage('ko', 'warning.readFailed', { name: '합병정렬' })).toBe(
      '“합병정렬”을 읽지 못했습니다.',
    );
    expect(shellMessage('ko', 'warning.openDamaged', { name: 'a' })).toContain('“a”가');
    expect(shellMessage('ko', 'warning.openDamaged', { name: '합병정렬' })).toContain(
      '“합병정렬”이',
    );
  });
});
