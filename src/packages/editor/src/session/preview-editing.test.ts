// While the inline editor is open, the diagram grows with the typed text (UX LT2): the session
// draws the document as if the text were taken, without a command.
import type { Content, LayoutResult } from '@ariadne-nsd/core';
import { describe, expect, it } from 'vitest';

import { caseBlock, arm, contentOf, proc, testEngine } from '../engine-test-support';
import type { TestEngine } from '../engine-test-support';
import { indexDoc } from '../model/doc-index';
import { selectBlock } from '../state/selection';

const LONG = 'a very long text that is typed into one block of the diagram '.repeat(3);

const widthOf = (layout: LayoutResult, id: string): number => {
  const node = layout.nodes.find((n) => n.kind !== 'missingDefault' && n.id === id);
  if (node === undefined || node.kind === 'diagramComment') throw new Error(`no node ${id}`);
  return node.box.width;
};

const editBlock = (engine: TestEngine, id: string): void => {
  engine.select(selectBlock(indexDoc(engine.content()), id));
  engine.keys('i');
};

const twoHeads = (): Content => {
  const content = contentOf([proc('a'), proc('b')], [proc('c')]);
  return {
    ...content,
    diagrams: content.diagrams.map((d, i) => ({
      ...d,
      head: { kind: 'event' as const, text: i === 0 ? 'tick' : 'sort' },
    })),
  };
};

describe('previewEditing: the diagram grows with the typed text (UX LT2)', () => {
  it('T-3092 · UX LT2: typing a long text widens the block and the diagram, and changes nothing in the document', () => {
    const engine = testEngine(contentOf([proc('a'), proc('b')]));
    editBlock(engine, 'a');
    const before = engine.session.state;
    engine.session.previewEditing(LONG);
    const after = engine.session.state;
    expect(widthOf(after.layout, 'a')).toBeGreaterThan(widthOf(before.layout, 'a'));
    expect(after.layout.width).toBeGreaterThan(before.layout.width);
    expect(after.doc).toBe(before.doc);
    expect(after.undo).toHaveLength(0);
    expect(after.dirty).toBe(before.dirty);
    expect(after.editing).not.toBeNull();
  });

  it('T-3093 · UX LT2: accepting the text gives one undo step and the layout that was previewed', () => {
    const engine = testEngine(contentOf([proc('a'), proc('b')]));
    editBlock(engine, 'a');
    engine.session.previewEditing(LONG);
    const previewed = engine.session.state.layout;
    engine.session.commitEditing(LONG);
    const state = engine.session.state;
    expect(state.undo).toHaveLength(1);
    expect(state.editing).toBeNull();
    expect(state.layout).toEqual(previewed);
  });

  it('T-3094 · UX LT2: closing with the text as it opened draws the document again', () => {
    const engine = testEngine(contentOf([proc('a'), proc('b')]));
    editBlock(engine, 'a');
    const original = widthOf(engine.session.state.layout, 'a');
    engine.session.previewEditing(LONG);
    engine.session.commitEditing('a');
    const state = engine.session.state;
    expect(state.undo).toHaveLength(0);
    expect(widthOf(state.layout, 'a')).toBe(original);
  });

  it('T-3095 · UX LT2: a header name that clashes keeps the last drawing; closing draws the document', () => {
    const engine = testEngine(twoHeads());
    engine.select({ kind: 'head', diagram: 'd1' });
    engine.keys('Enter');
    engine.session.previewEditing('tick and a much longer name than before');
    const accepted = engine.session.state.layout;
    engine.session.previewEditing('sort');
    expect(engine.session.state.layout).toBe(accepted);
    engine.session.cancelEditing();
    const state = engine.session.state;
    expect(state.editing).toBeNull();
    expect(state.layout).not.toBe(accepted);
    expect(state.layout.width).toBeLessThan(accepted.width);
  });

  it('T-3096 · UX LT2: the empty default cell is not previewed', () => {
    const engine = testEngine(contentOf([caseBlock('k', [arm('r1', '1', [proc('x')])], null)]));
    engine.select({ kind: 'missingDefault', block: 'k' });
    engine.keys('Enter');
    expect(engine.session.state.editing?.field.kind).toBe('missingDefault');
    const before = engine.session.state.layout;
    engine.session.previewEditing(LONG);
    expect(engine.session.state.layout).toBe(before);
  });
});
