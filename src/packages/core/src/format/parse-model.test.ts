import { describe, expect, it } from 'vitest';

import type { Doc } from '../model/types';
import { textKinds } from '../text/syntax';
import { serializeModelJson } from './model-json';
import { parseModel, parseModelJson } from './parse-model';

const minimal = (): Record<string, unknown> => ({
  format: 'ariadne-nsd',
  version: 6,
  settings: { textKind: 'plain', theme: 'default', headStyle: 'shape', locale: 'en' },
  diagrams: [{ id: 'd1', body: [{ id: 'b1', kind: 'process', text: '' }] }],
  view: { folded: [], opened: [], bands: true, comments: true, resultSymbol: '←' },
});

const fullDoc: Doc = {
  content: {
    settings: { textKind: 'plain', theme: 'default', headStyle: 'title', locale: 'en' },
    diagrams: [
      {
        id: 'd1',
        head: { kind: 'event', text: 'start' },
        body: {
          blocks: [
            {
              id: 'b1',
              kind: 'if',
              text: 'a',
              yes: {
                id: 'r1',
                label: 'yes!',
                body: { blocks: [{ id: 'b2', kind: 'process', text: 'x' }], folds: [] },
              },
              no: {
                id: 'r2',
                body: { blocks: [{ id: 'b3', kind: 'process', text: '' }], folds: [] },
              },
            },
            {
              id: 'b4',
              kind: 'case',
              text: 'k',
              arms: [
                {
                  id: 'r3',
                  label: '1',
                  body: { blocks: [{ id: 'b5', kind: 'process', text: '' }], folds: [] },
                },
              ],
              otherwise: null,
            },
            {
              id: 'b6',
              kind: 'while',
              text: 'w',
              body: { blocks: [{ id: 'b7', kind: 'process', text: '' }], folds: [] },
            },
            {
              id: 'b8',
              kind: 'doWhile',
              text: 'd',
              body: { blocks: [{ id: 'b9', kind: 'process', text: '' }], folds: [] },
            },
            {
              id: 'b10',
              kind: 'while',
              text: 'f',
              body: {
                blocks: [{ id: 'b11', kind: 'process', text: '' }],
                folds: [{ id: 'f1', first: 'b11', last: 'b11' }],
              },
            },
            {
              id: 'b12',
              kind: 'call',
              target: { kind: 'local', diagram: 'd2' },
              args: 'a, b',
              result: 'r',
              siteFolds: [{ id: 'f2', via: [], first: 'b14', last: 'b14', name: 'n' }],
            },
            {
              id: 'b15',
              kind: 'call',
              target: { kind: 'named', name: 'nm' },
              args: '',
              result: '',
              siteFolds: [],
            },
          ],
          folds: [{ id: 'f3', first: 'b1', last: 'b4', name: 'two' }],
        },
      },
      {
        id: 'd2',
        head: { kind: 'method', text: 'g()' },
        body: { blocks: [{ id: 'b14', kind: 'process', text: '' }], folds: [] },
      },
    ],
  },
  view: {
    folded: ['r1', 'b6', 'f1', 'f2', 'f3'],
    opened: [['b12']],
    bands: false,
    comments: true,
    resultSymbol: '=',
  },
};

describe('model JSON parsing', () => {
  it('T-0414 · R-FMT-02: reads back every node kind as the same document', () => {
    const result = parseModelJson(serializeModelJson(fullDoc));
    expect(result).toEqual({ ok: true, value: { doc: fullDoc, kept: {} } });
  });

  it('T-0415: 01-file-format 3.3: reads files that write empty lists and folds out', () => {
    const value = minimal();
    value.diagrams = [
      {
        id: 'd1',
        folds: [],
        body: [
          {
            id: 'b1',
            kind: 'call',
            target: { kind: 'named', name: 'n' },
            args: '',
            result: '',
            siteFolds: [],
          },
        ],
      },
    ];
    const result = parseModel(value);
    expect(result.ok).toBe(true);
  });

  it('T-1442: reads an old call to another document or to a lost Method as a call by name', () => {
    const callTo = (id: string, target: object) => ({
      id,
      kind: 'call',
      target,
      args: 'x',
      result: '',
    });
    const value = minimal();
    value.diagrams = [
      {
        id: 'd1',
        body: [
          callTo('b1', { kind: 'external', file: 'other.ns.svg', diagram: 'd4', lastName: 'ext' }),
          callTo('b2', { kind: 'lost', lastName: 'old', file: 'y.ns' }),
          callTo('b3', { kind: 'lost', lastName: '' }),
        ],
      },
    ];
    const result = parseModel(value);
    if (!result.ok) {
      throw new Error(result.detail);
    }
    const targets = result.value.doc.content.diagrams[0]?.body.blocks.map((block) =>
      block.kind === 'call' ? block.target : null,
    );
    expect(targets).toEqual([
      { kind: 'named', name: 'ext' },
      { kind: 'named', name: 'old' },
      { kind: 'named', name: '' },
    ]);
    const saved = serializeModelJson(result.value.doc);
    expect(saved).not.toContain('lastName');
    expect(saved).not.toMatch(/"external"|"lost"/);
    expect(parseModelJson(saved)).toEqual(result);
  });

  it('T-0416: 01-file-format 3.3: shows an unknown textKind as plain and keeps the value for saving', () => {
    const value = minimal();
    value.settings = { textKind: 'cobol', theme: 'midnight', headStyle: 'shape' };
    const result = parseModel(value);
    if (!result.ok) {
      throw new Error(result.detail);
    }
    expect(result.value.doc.content.settings).toEqual({
      textKind: 'plain',
      theme: 'midnight',
      headStyle: 'shape',
      locale: 'en',
    });
    expect(result.value.kept).toEqual({ textKind: 'cobol' });
    const saved = serializeModelJson(result.value.doc, result.value.kept);
    expect(saved).toContain('"textKind": "cobol"');
    expect(saved).toContain('"theme": "midnight"');
  });

  it('T-0866: 01-file-format 3.3: reads every language of this version into the model and writes it back', () => {
    for (const textKind of textKinds) {
      const value = minimal();
      value.settings = { textKind, theme: 'default', headStyle: 'shape', locale: 'en' };
      const result = parseModel(value);
      if (!result.ok) {
        throw new Error(result.detail);
      }
      expect(result.value.doc.content.settings.textKind).toBe(textKind);
      expect(result.value.kept).toEqual({});
      expect(serializeModelJson(result.value.doc)).toContain(`"textKind": "${textKind}"`);
    }
  });

  it('T-0417: 01-file-format 7: a version 0 file is a prototype file and cannot be edited', () => {
    expect(parseModel({ ...minimal(), version: 0 })).toMatchObject({
      ok: false,
      reason: 'prototype',
    });
  });

  it('T-0418: 01-file-format 5: a newer version cannot be edited and asks for an update', () => {
    expect(parseModel({ ...minimal(), version: 7 })).toMatchObject({
      ok: false,
      reason: 'newerVersion',
    });
  });

  it('T-0419 · QA-02: broken input is refused with a reason, never thrown', () => {
    const broken: unknown[] = [
      null,
      42,
      'text',
      [],
      { ...minimal(), format: 'other' },
      { ...minimal(), version: 1.5 },
      { ...minimal(), version: '1' },
      { ...minimal(), extra: true },
      { ...minimal(), settings: { textKind: 'plain', theme: 'default', headStyle: 'hat' } },
      { ...minimal(), diagrams: 'none' },
      { ...minimal(), diagrams: [{ id: 'x1', body: [] }] },
      { ...minimal(), diagrams: [{ id: 'd1', body: [{ id: 'b1', kind: 'loop', text: '' }] }] },
      { ...minimal(), diagrams: [{ id: 'd1', body: [{ id: 'b1', kind: 'process' }] }] },
      { ...minimal(), diagrams: [{ id: 'd1', head: null, body: [] }] },
      {
        ...minimal(),
        diagrams: [{ id: 'd1', body: [{ id: 'b1', kind: 'process', text: '', label: 'x' }] }],
      },
      {
        ...minimal(),
        view: { folded: [], opened: [], bands: 'yes', comments: true, resultSymbol: '←' },
      },
      {
        ...minimal(),
        view: { folded: [], opened: [], bands: true, comments: true, resultSymbol: ':=' },
      },
      {
        ...minimal(),
        view: { folded: [], opened: ['b1'], bands: true, comments: true, resultSymbol: '←' },
      },
    ];
    for (const value of broken) {
      expect(parseModel(value)).toMatchObject({ ok: false, reason: 'damaged' });
    }
    expect(parseModelJson('{ "format": ')).toMatchObject({ ok: false, reason: 'damaged' });
  });

  it('T-1546 · R-BLK-15 · R-BLK-12 · R-BLK-13: reads the endless loop, exit and parallel blocks and refuses their wrong shapes', () => {
    const withBody = (body: unknown[]): Record<string, unknown> => ({
      ...minimal(),
      diagrams: [{ id: 'd1', body }],
    });
    const process = (id: string): unknown => ({ id, kind: 'process', text: '' });
    const good = withBody([
      { id: 'b1', kind: 'endless', body: [{ id: 'b2', kind: 'exit', text: 'break' }] },
      {
        id: 'b3',
        kind: 'parallel',
        text: '',
        branches: [
          { id: 'r1', body: [process('b4')] },
          { id: 'r2', body: [process('b5')] },
        ],
      },
    ]);
    const read = parseModel(good);
    expect(read.ok).toBe(true);
    if (read.ok) {
      expect(JSON.parse(serializeModelJson(read.value.doc))).toEqual(good);
    }
    const broken = [
      withBody([{ id: 'b1', kind: 'endless', text: '', body: [process('b2')] }]),
      withBody([{ id: 'b1', kind: 'exit' }]),
      withBody([{ id: 'b1', kind: 'parallel', text: '', branches: [] }]),
      withBody([
        {
          id: 'b1',
          kind: 'parallel',
          text: '',
          branches: [{ id: 'r1', label: '1', body: [process('b2')] }],
        },
      ]),
    ];
    for (const value of broken) {
      expect(parseModel(value)).toMatchObject({ ok: false, reason: 'damaged' });
    }
  });

  it('T-0420: 01-model 2: keeps dangling view ids when reading (weak references)', () => {
    const value = minimal();
    value.view = {
      folded: ['r9'],
      opened: [['b9']],
      bands: true,
      comments: true,
      resultSymbol: '←',
    };
    const result = parseModel(value);
    expect(result.ok && result.value.doc.view.folded).toEqual(['r9']);
  });

  it('T-0421: 01-model 3: refuses a document that breaks the invariants, without repairing it', () => {
    const value = minimal();
    value.diagrams = [
      { id: 'd1', body: [{ id: 'b1', kind: 'process', text: '' }] },
      { id: 'd2', body: [{ id: 'b1', kind: 'process', text: 'x' }] },
    ];
    expect(parseModel(value)).toMatchObject({ ok: false, reason: 'damaged' });
    expect(parseModel(value, { check: () => null }).ok).toBe(true);
    expect(parseModel(minimal(), { check: () => 'no' })).toEqual({
      ok: false,
      reason: 'damaged',
      detail: 'invariant: no',
    });
  });
});

describe('the drawing language in the settings (ADR-0041)', () => {
  const withoutLocale = (): Record<string, unknown> => ({
    ...minimal(),
    settings: { textKind: 'plain', theme: 'default', headStyle: 'shape' },
  });

  it('T-0821 · R-FMT-02: a file with a locale reads it, whatever the opener asks for, and writes it back', () => {
    const value = minimal();
    value.settings = { textKind: 'plain', theme: 'default', headStyle: 'shape', locale: 'ko' };
    const result = parseModel(value, { locale: 'en' });
    if (!result.ok) {
      throw new Error(result.detail);
    }
    expect(result.value.doc.content.settings.locale).toBe('ko');
    expect(result.value.kept).toEqual({});
    const saved = serializeModelJson(result.value.doc, result.value.kept);
    expect(parseModelJson(saved)).toEqual(result);
    expect(saved).toContain('"locale": "ko"');
  });

  it('T-0822: a file without a locale opens in the language of the opener and the next save writes it', () => {
    for (const locale of ['en', 'ko', 'de'] as const) {
      const result = parseModel(withoutLocale(), { locale });
      if (!result.ok) {
        throw new Error(result.detail);
      }
      expect(result.value.doc.content.settings.locale).toBe(locale);
      expect(result.value.kept).toEqual({});
      expect(serializeModelJson(result.value.doc)).toContain(
        `"headStyle": "shape",\n    "locale": "${locale}"`,
      );
    }
    const english = parseModel(withoutLocale());
    expect(english.ok && english.value.doc.content.settings.locale).toBe('en');
  });

  it('T-0823: 01-file-format 3.3: an unknown locale is drawn in the language of the opener and written back as it was', () => {
    const value = minimal();
    value.settings = { textKind: 'plain', theme: 'default', headStyle: 'shape', locale: 'ja' };
    const result = parseModel(value, { locale: 'ko' });
    if (!result.ok) {
      throw new Error(result.detail);
    }
    expect(result.value.doc.content.settings.locale).toBe('ko');
    expect(serializeModelJson(result.value.doc, result.value.kept)).toContain('"locale": "ja"');
    // Once the user picks a language, that one is written.
    const english: Doc = {
      ...result.value.doc,
      content: {
        ...result.value.doc.content,
        settings: { ...result.value.doc.content.settings, locale: 'en' },
      },
    };
    expect(serializeModelJson(english, result.value.kept)).toContain('"locale": "en"');
  });

  it('T-0824: a locale that is not a string is a damaged file', () => {
    const value = minimal();
    value.settings = { textKind: 'plain', theme: 'default', headStyle: 'shape', locale: 3 };
    expect(parseModel(value)).toMatchObject({ ok: false, reason: 'damaged' });
  });
});

describe('the words on the branches of an If (settings.ifLabels)', () => {
  const withLabels = (settings: object): Record<string, unknown> => ({
    ...minimal(),
    settings: { textKind: 'plain', theme: 'default', headStyle: 'shape', ...settings },
  });

  it('T-4065: reads "wahr-falsch" and writes it back after the drawing language; without it the key is left out', () => {
    const on = parseModel(
      withLabels({ locale: 'en', ifLabels: 'wahr-falsch', textOutlines: true }),
    );
    expect(on.ok && on.value.doc.content.settings.ifLabels).toBe('wahr-falsch');
    expect(on.ok && serializeModelJson(on.value.doc)).toContain(
      '"locale": "en",\n    "ifLabels": "wahr-falsch",\n    "textOutlines": true\n',
    );
    const absent = parseModel(withLabels({ locale: 'de' }));
    expect(absent.ok && 'ifLabels' in absent.value.doc.content.settings).toBe(false);
    expect(absent.ok && serializeModelJson(absent.value.doc)).not.toContain('ifLabels');
  });

  it('T-4066: any other value is a damaged file', () => {
    for (const ifLabels of ['yes-no', '', true, null, 1]) {
      expect(parseModel(withLabels({ locale: 'de', ifLabels })), String(ifLabels)).toMatchObject({
        ok: false,
        reason: 'damaged',
      });
    }
  });
});

describe('text as outlines setting (R-FMT-10)', () => {
  const withOutlines = (value: unknown): Record<string, unknown> => ({
    ...minimal(),
    settings: {
      textKind: 'plain',
      theme: 'default',
      headStyle: 'shape',
      locale: 'en',
      textOutlines: value,
    },
  });

  it('T-1022: reads true as on, and false or no key as off', () => {
    const on = parseModel(withOutlines(true));
    const off = parseModel(withOutlines(false));
    const absent = parseModel(minimal());
    expect(on.ok && on.value.doc.content.settings.textOutlines).toBe(true);
    expect(off.ok && 'textOutlines' in off.value.doc.content.settings).toBe(false);
    expect(absent.ok && 'textOutlines' in absent.value.doc.content.settings).toBe(false);
  });

  it('T-1023: refuses a value that is not true or false', () => {
    expect(parseModel(withOutlines('yes'))).toMatchObject({ ok: false, reason: 'damaged' });
  });

  it('T-1024: writes the key only when on, after the drawing language', () => {
    const on = parseModel(withOutlines(true));
    if (!on.ok) {
      throw new Error(on.detail);
    }
    expect(serializeModelJson(on.value.doc)).toContain(
      '"locale": "en",\n    "textOutlines": true\n',
    );
    const off = parseModel(minimal());
    expect(off.ok && serializeModelJson(off.value.doc)).not.toContain('textOutlines');
  });
});
