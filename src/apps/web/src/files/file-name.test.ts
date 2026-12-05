import { describe, expect, it } from 'vitest';

import {
  baseName,
  documentFileName,
  importableExtensions,
  importedDocumentName,
  isOpenableName,
  isStructorizerName,
  pngFileName,
  windowTitle,
} from './file-name';

describe('file names', () => {
  it('T-0383 · R-WEB-02: opens .ns.svg and .ns files, whatever the case', () => {
    expect(isOpenableName('예제.ns.svg')).toBe(true);
    expect(isOpenableName('Example.NS')).toBe(true);
    expect(isOpenableName('picture.svg')).toBe(false);
    expect(isOpenableName('notes.txt')).toBe(false);
  });

  it('T-0384: removes the document extension to get the base name', () => {
    expect(baseName('예제.ns.svg')).toBe('예제');
    expect(baseName('a.b.ns')).toBe('a.b');
    expect(baseName('plain.svg')).toBe('plain');
    expect(baseName('.ns')).toBe('.ns');
    expect(baseName('readme')).toBe('readme');
  });

  it('T-0385 · R-WEB-02: keeps .ns.svg and .ns, and adds .ns.svg to other names', () => {
    expect(documentFileName('예제.ns.svg', 'Untitled')).toBe('예제.ns.svg');
    expect(documentFileName('old.ns', 'Untitled')).toBe('old.ns');
    expect(documentFileName('drawing', 'Untitled')).toBe('drawing.ns.svg');
    expect(documentFileName('drawing.svg', 'Untitled')).toBe('drawing.ns.svg');
  });

  it('T-0386: replaces characters file systems refuse and falls back on an empty name', () => {
    expect(documentFileName('a/b:c?', 'Untitled')).toBe('a_b_c_.ns.svg');
    expect(documentFileName('  ', '제목 없음')).toBe('제목 없음.ns.svg');
    expect(documentFileName('name. ', 'Untitled')).toBe('name.ns.svg');
  });

  it('T-0387 · R-EXP-01: names the PNG after the document', () => {
    expect(pngFileName('예제.ns.svg')).toBe('예제.png');
    expect(pngFileName('old.ns')).toBe('old.png');
  });

  it('T-0388 · UX W3: puts ● before the name in the tab title while unsaved', () => {
    expect(windowTitle('예제.ns.svg', true, 'AriadneNSD')).toBe('● 예제.ns.svg – AriadneNSD');
    expect(windowTitle('예제.ns.svg', false, 'AriadneNSD')).toBe('예제.ns.svg – AriadneNSD');
  });

  it('T-2701 · R-EXP-05: tells a Structorizer file by its .nsd extension, whatever the case', () => {
    expect(isStructorizerName('과제.nsd')).toBe(true);
    expect(isStructorizerName('TASK.NSD')).toBe(true);
    expect(isStructorizerName('과제.ns')).toBe(false);
    expect(isStructorizerName('과제.ns.svg')).toBe(false);
    // It is not a document that opens in place, but the open dialogs offer it.
    expect(isOpenableName('과제.nsd')).toBe(false);
    expect(importableExtensions).toEqual(['.ns.svg', '.ns', '.nsd']);
    expect(baseName('과제.nsd')).toBe('과제');
  });

  it('T-2702 · R-EXP-05: names the imported document after the file, as a new .ns.svg', () => {
    expect(importedDocumentName('과제.nsd', 'Untitled')).toBe('과제.ns.svg');
    expect(importedDocumentName('Task.NSD', 'Untitled')).toBe('Task.ns.svg');
    expect(importedDocumentName('a.b.nsd', 'Untitled')).toBe('a.b.ns.svg');
    expect(importedDocumentName('.nsd', 'Untitled')).toBe('Untitled.ns.svg');
  });
});
