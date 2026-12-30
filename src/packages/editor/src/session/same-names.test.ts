// Headers of the same name (BUG-20, ADR-0068): the warning and the headers to mark.
import type { Content, Diagram, Id } from '@ariadne-nsd/core';
import { editHead, setSettings } from '@ariadne-nsd/core';
import { describe, expect, it } from 'vitest';

import { contentOf, proc, testEngine } from '../engine-test-support';
import type { TestEngine } from '../engine-test-support';

const methods = (...texts: ReadonlyArray<string>): Content => {
  const content = contentOf([proc('p')]);
  return {
    ...content,
    diagrams: texts.map((text, index): Diagram => {
      const name = `d${String(index + 1)}`;
      return {
        id: name,
        head: { kind: 'method', text },
        body: { blocks: [proc(`${name}p`)], folds: [] },
      };
    }),
  };
};

const warnings = (engine: TestEngine) =>
  engine.session.chrome().warnings.map((warning) => warning.message);

const told = (name: string) => ({ key: 'warning.sameHeadName', params: { name } });

const rename = (engine: TestEngine, diagram: Id, text: string): void => {
  engine.session.commit(editHead(engine.content(), { diagram, text }));
};

const setLanguage = (engine: TestEngine, textKind: 'java' | 'python'): void => {
  engine.session.commit(setSettings(engine.content(), { textKind }));
};

describe('headers of the same name', () => {
  it('T-3982 · BUG-20 · R-BLK-11: opening a file with them warns and marks every one of them; it is not changed', () => {
    const content = methods('sort(a)', 'sort(a)', 'sort(a, lo)');
    for (const engine of [testEngine(content), testEngine(methods('one'))]) {
      if (engine.content() !== content) {
        const { doc } = testEngine(content).session.state;
        engine.session.load(doc, { kept: {}, selection: null, isDirty: false, readOnly: false });
      }
      expect(warnings(engine)).toEqual([told('sort(a)')]);
      expect(engine.session.clashingHeads).toEqual(['d1', 'd2']);
      expect(engine.content()).toEqual(content);
      expect(engine.session.state.dirty).toBe(false);
    }
  });

  it('T-3983 · BUG-20: another name takes the warning and the marks away, undo brings them back', () => {
    const engine = testEngine(methods('sort(a)', 'sort(a)'));
    rename(engine, 'd2', 'sorted(a)');
    expect(warnings(engine)).toEqual([]);
    expect(engine.session.chrome().notice).toBeNull();
    expect(engine.session.clashingHeads).toEqual([]);
    engine.session.history('undo');
    expect(warnings(engine)).toEqual([told('sort(a)')]);
    expect(engine.session.clashingHeads).toEqual(['d1', 'd2']);
  });

  it('T-3984 · BUG-20 · R-LAY-06: a language without overloads makes them clash; the change is not refused', () => {
    const engine = testEngine(methods('sort(a)', 'sort(a, lo)', 'swap'));
    expect(warnings(engine)).toEqual([]);
    setLanguage(engine, 'python');
    expect(engine.content().settings.textKind).toBe('python');
    expect(warnings(engine)).toEqual([told('sort')]);
    expect(engine.session.clashingHeads).toEqual(['d1', 'd2']);
    setLanguage(engine, 'java');
    expect(warnings(engine)).toEqual([]);
    expect(engine.session.clashingHeads).toEqual([]);
  });

  it('T-3985 · BUG-20: a document that cannot be edited has neither, until it can', () => {
    const engine = testEngine(methods('sort', 'sort'), { readOnly: true });
    expect(warnings(engine)).toEqual([]);
    expect(engine.session.clashingHeads).toEqual([]);
    engine.session.setReadOnly(false);
    expect(warnings(engine)).toEqual([told('sort')]);
    engine.session.setReadOnly(true);
    expect(warnings(engine)).toEqual([]);
  });

  it('T-3986 · BUG-20 · UX NT2: a closed warning stays closed while no other name is doubled; an open one counts the names left', () => {
    const engine = testEngine(methods('a', 'a', 'b', 'b'));
    const both = { key: 'warning.sameHeadNames', params: { name: 'a', count: 1 } };
    expect(warnings(engine)).toEqual([both]);
    rename(engine, 'd2', 'c');
    expect(warnings(engine)).toEqual([told('b')]);
    const [open] = engine.session.chrome().warnings;
    engine.session.closeWarning(open?.id ?? 0);
    rename(engine, 'd2', 'd');
    expect(warnings(engine)).toEqual([]);
    expect(engine.session.clashingHeads).toEqual(['d3', 'd4']);
  });
});
