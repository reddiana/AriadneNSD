// The editor's message catalogs (coding guide 8, QA-13): complete in every language, no key in both.
import { catalogProblems } from '@ariadne-nsd/core';
import { describe, expect, it } from 'vitest';

import { blockKinds, wrapKinds } from '../block-kind-ui';
import { isUiMessageKey, uiCatalogEntries } from '../ui/messages';
import { catalogEntries, isMessageKey } from './messages';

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
    for (const kind of ['if', 'case', 'while', 'for', 'doWhile']) {
      const name = ui.get(`block.${kind}`) ?? '';
      for (const prefix of ['notice.unwrapped', 'notice.foldedInside', 'notice.unfoldedInside']) {
        expect(engine.get(`${prefix}.${kind}`), `${prefix}.${kind}`).toContain(name);
      }
    }
  });
});
