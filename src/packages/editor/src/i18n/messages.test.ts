// The editor's message catalogs (coding guide 8, QA-13): complete in every language, no key in both.
import { catalogProblems } from '@ariadne-nsd/core';
import { describe, expect, it } from 'vitest';

import { blockKinds, wrapKinds } from '../block-kind-ui';
import { isUiMessageKey, uiCatalogEntries } from '../ui/messages';
import type { NoticeKey } from './messages';
import {
  catalogEntries,
  formatMessage,
  isMessageKey,
  message,
  noticeKindOf,
  noticeLevel,
} from './messages';

describe('the editor catalogs (coding guide 8)', () => {
  it('T-0533 · QA-13 · R-NFR-04: the engine catalog has every key in every language, same placeholders', () => {
    expect(catalogProblems(catalogEntries())).toEqual([]);
  });

  it('T-0534 · QA-13 · R-NFR-04: the UI catalog has every key in every language, same placeholders', () => {
    expect(catalogProblems(uiCatalogEntries())).toEqual([]);
  });

  it('T-0535 · QA-13: a key lives in one catalog only (the UI formats with its own catalog first)', () => {
    const engine = new Set(catalogEntries().map((entry) => entry.key));
    expect(uiCatalogEntries().filter((entry) => engine.has(entry.key))).toEqual([]);
  });

  it('T-3700: 03-editor 2.7: the first part of a key is the kind of the notice, and the kind gives the level', () => {
    const levels = new Map<string, Set<string>>();
    const keys = catalogEntries()
      .map((entry) => entry.key)
      .filter((key): key is NoticeKey => /^(reason|notice|warning)\./.test(key));
    for (const key of keys) {
      const prefix = key.slice(0, key.indexOf('.'));
      expect(noticeKindOf(key), key).toBe(prefix);
      // The same with values for the placeholders.
      expect(noticeKindOf(message(key, { count: 1 })), key).toBe(prefix);
      levels.set(prefix, (levels.get(prefix) ?? new Set()).add(noticeLevel(noticeKindOf(key))));
    }
    expect(Object.fromEntries([...levels].map(([prefix, found]) => [prefix, [...found]]))).toEqual({
      reason: ['warn'],
      notice: ['info'],
      warning: ['warn'],
    });
  });

  it('T-2301 · QA-12: every creatable block kind has its command titles, drag label and toolbar name', () => {
    for (const kind of blockKinds) {
      expect(isMessageKey(`command.block.insert.${kind}`), kind).toBe(true);
      expect(isMessageKey(`command.block.insertBefore.${kind}`), kind).toBe(true);
      expect(isUiMessageKey(`block.${kind}`), kind).toBe(true);
    }
    for (const kind of wrapKinds) {
      expect(isMessageKey(`command.block.wrap.${kind}`), kind).toBe(true);
      expect(isMessageKey(`drag.wrap.${kind}`), kind).toBe(true);
    }
  });

  it('T-2320 · QA-12: the German unwrap and fold notices name If and Case as Verzweigung and Fallauswahl, like the toolbar', () => {
    const text = (key: string): string =>
      catalogEntries().find((entry) => entry.key === key)?.text.de ?? '';
    expect(text('notice.unwrapped.if')).toContain('Verzweigung');
    expect(text('notice.unwrapped.case')).toContain('Fallauswahl');
    expect(text('notice.foldedInside.if')).toContain('Verzweigung');
    expect(text('notice.foldedInside.case')).toContain('Fallauswahl');
    expect(text('notice.unfoldedInside.if')).toContain('Verzweigung');
    expect(text('notice.unfoldedInside.case')).toContain('Fallauswahl');
  });

  it('T-2321 · QA-12: in German, every unwrap and fold notice for a block kind carries its toolbar name', () => {
    const ui = new Map(uiCatalogEntries().map((entry) => [entry.key, entry.text.de]));
    const engine = new Map(catalogEntries().map((entry) => [entry.key, entry.text.de]));
    for (const kind of ['if', 'case', 'while', 'doWhile']) {
      const name = ui.get(`block.${kind}`) ?? '';
      for (const prefix of ['notice.unwrapped', 'notice.foldedInside', 'notice.unfoldedInside']) {
        expect(engine.get(`${prefix}.${kind}`), `${prefix}.${kind}`).toContain(name);
      }
    }
  });
});

describe('Korean particles in the engine notices (BUG-26)', () => {
  it('T-2638 · BUG-26: the recursive-open notice names the Method with the right particle: 재귀를, 합병정렬을', () => {
    const text = (name: string): string =>
      formatMessage('ko', { key: 'warning.openedAgain', params: { name, count: 3 } });
    expect(text('재귀')).toBe(
      '재귀를 3번째 폈습니다. 자기를 호출하는 Method는 끝없이 펼 수 있습니다.',
    );
    expect(text('합병정렬')).toContain('합병정렬을 3번째');
    expect(text('mergeSort')).toContain('mergeSort를 3번째');
  });

  it('T-2639 · BUG-26: no Korean notice shows the literal 을(를) · 이(가) · 은(는) after it is filled', () => {
    for (const key of [
      'notice.foldedRegion',
      'notice.unfoldedRegion',
      'notice.foldRemoved',
      'notice.methodInlined',
    ] as const) {
      const text = formatMessage('ko', {
        key,
        params: { name: '정렬', count: 2 },
      });
      expect(text, key).not.toMatch(/[을이은와]\([를가는과]\)/);
    }
  });
});
