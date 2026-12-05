// The note after importing a Structorizer file (R-EXP-05): the words in every language.

import type { NsdLosses } from '@ariadne-nsd/core';
import { describe, expect, it } from 'vitest';

import type { ShellLocale } from '../shell/messages';
import { shellMessage } from '../shell/messages';
import { nsdImportNotice } from './nsd-import';

const none: NsdLosses = { comments: 0, colors: 0, disabled: 0, tryBlocks: 0, unknownElements: 0 };

function notice(locale: ShellLocale, name: string, losses: Partial<NsdLosses>): string {
  return nsdImportNotice((key, values) => shellMessage(locale, key, values), name, {
    ...none,
    ...losses,
  });
}

describe('importing a Structorizer file: the notice', () => {
  it('T-2703 · R-EXP-05: says only that the file was imported when nothing was left out', () => {
    expect(notice('ko', '과제.nsd', {})).toBe('“과제.nsd”를 가져왔습니다.');
    expect(notice('en', 'task.nsd', {})).toBe('Imported “task.nsd”.');
    expect(notice('de', 'task.nsd', {})).toBe('„task.nsd“ importiert.');
  });

  it('T-2704 · R-EXP-05: lists what was left out in Korean, with the topic particle of the last item', () => {
    expect(notice('ko', '과제.nsd', { comments: 3, colors: 2 })).toBe(
      '“과제.nsd”를 가져왔습니다. 주석 3개, 색은 가져오지 않았습니다.',
    );
    expect(notice('ko', '과제.nsd', { comments: 3 })).toBe(
      '“과제.nsd”를 가져왔습니다. 주석 3개는 가져오지 않았습니다.',
    );
    expect(notice('ko', '과제.nsd', { colors: 1 })).toBe(
      '“과제.nsd”를 가져왔습니다. 색은 가져오지 않았습니다.',
    );
    expect(notice('ko', '과제.nsd', { disabled: 1, tryBlocks: 2, unknownElements: 2 })).toBe(
      '“과제.nsd”를 가져왔습니다. 비활성 표시 1개, Try 블록 2개, 알 수 없는 요소 2개는 가져오지 않았습니다.',
    );
  });

  it('T-2705 · R-EXP-05: lists what was left out in English and German with the right plurals', () => {
    expect(notice('en', 'task.nsd', { comments: 3, colors: 1 })).toBe(
      'Imported “task.nsd”. Not imported: 3 comments, colors.',
    );
    expect(notice('en', 'task.nsd', { comments: 1, tryBlocks: 1, unknownElements: 4 })).toBe(
      'Imported “task.nsd”. Not imported: 1 comment, 1 Try block, 4 unknown elements.',
    );
    expect(notice('en', 'task.nsd', { disabled: 2 })).toBe(
      'Imported “task.nsd”. Not imported: the disabled state of 2 elements.',
    );
    expect(notice('de', 'task.nsd', { comments: 3, colors: 1 })).toBe(
      '„task.nsd“ importiert. Nicht übernommen: 3 Kommentare, Farben.',
    );
    expect(notice('de', 'task.nsd', { comments: 1, tryBlocks: 2, unknownElements: 1 })).toBe(
      '„task.nsd“ importiert. Nicht übernommen: 1 Kommentar, 2 Try-Blöcke, 1 unbekanntes Element.',
    );
  });
});
