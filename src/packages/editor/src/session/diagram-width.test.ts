// Setting a diagram's width by dragging its edge (UX LT3): the session previews the width without
// a command, and commits one undo step.
import type { Content, LayoutResult } from '@ariadne-nsd/core';
import { describe, expect, it } from 'vitest';

import { contentOf, proc, testEngine } from '../engine-test-support';
import { selectBlock } from '../state/selection';
import { indexDoc } from '../model/doc-index';

const LONG = 'a long text that wraps when its diagram is narrowed to a set width';

const diagramWidth = (layout: LayoutResult, id = 'd1'): number =>
  layout.diagrams.find((each) => each.id === id)?.box.width ?? 0;

const withWidth = (content: Content, width: number): Content => ({
  ...content,
  diagrams: content.diagrams.map((d, i) => (i === 0 ? { ...d, width } : d)),
});

describe('the width of a diagram (UX LT3)', () => {
  it('T-3119 · UX LT3: dragging previews the width and changes nothing in the document', () => {
    const engine = testEngine(contentOf([proc('a', LONG)]));
    const before = engine.session.state;
    engine.session.previewDiagramWidth('d1', 200);
    const after = engine.session.state;
    expect(diagramWidth(after.layout)).toBe(200);
    expect(after.layout.height).toBeGreaterThan(before.layout.height);
    expect(after.doc).toBe(before.doc);
    expect(after.undo).toHaveLength(0);
    expect(after.dirty).toBe(before.dirty);
  });

  it('T-3120 · UX LT3: letting go sets the width in one undo step; undo gives the automatic width back', () => {
    const engine = testEngine(contentOf([proc('a', LONG)]));
    const natural = diagramWidth(engine.session.state.layout);
    engine.session.previewDiagramWidth('d1', 240);
    engine.session.previewDiagramWidth('d1', 200);
    expect(engine.session.commitDiagramWidth('d1', 200)).toBe(true);
    const state = engine.session.state;
    expect(state.undo).toHaveLength(1);
    expect(state.doc.content.diagrams[0]?.width).toBe(200);
    expect(diagramWidth(state.layout)).toBe(200);
    engine.session.history('undo');
    expect(engine.session.state.doc.content.diagrams[0]?.width).toBeUndefined();
    expect(diagramWidth(engine.session.state.layout)).toBe(natural);
  });

  it('T-3121 · UX LT3: cancelling a drag, or letting go at the same width, draws the document again with no step', () => {
    const engine = testEngine(withWidth(contentOf([proc('a', LONG)]), 300));
    engine.session.previewDiagramWidth('d1', 200);
    engine.session.cancelDiagramWidth();
    expect(diagramWidth(engine.session.state.layout)).toBe(300);
    engine.session.previewDiagramWidth('d1', 250);
    expect(engine.session.commitDiagramWidth('d1', 300)).toBe(false);
    expect(diagramWidth(engine.session.state.layout)).toBe(300);
    expect(engine.session.state.undo).toHaveLength(0);
  });

  it('T-3122 · UX LT3: typing in a diagram with a set width wraps inside it instead of widening (UX LT2)', () => {
    const engine = testEngine(withWidth(contentOf([proc('a'), proc('b')]), 200));
    engine.select(selectBlock(indexDoc(engine.content()), 'a'));
    engine.keys('i');
    const before = engine.session.state.layout;
    engine.session.previewEditing(LONG);
    const after = engine.session.state.layout;
    expect(diagramWidth(after)).toBe(200);
    expect(after.height).toBeGreaterThan(before.height);
  });

  it('T-3123 · UX LT3: "Automatic Width" removes a set width and is refused without one', () => {
    const engine = testEngine(withWidth(contentOf([proc('a', LONG)]), 200));
    engine.select(selectBlock(indexDoc(engine.content()), 'a'));
    engine.run('diagram.autoWidth');
    expect(engine.content().diagrams[0]?.width).toBeUndefined();
    engine.run('diagram.autoWidth');
    expect(engine.session.chrome().notice?.message).toBe('reason.autoWidth');
  });

  it('T-3124 · UX LT3: the smallest width stops a drag; a read-only document is not previewed', () => {
    const engine = testEngine(contentOf([proc('a', LONG)]));
    expect(engine.session.smallestDiagramWidth('d1')).toBe(160);
    expect(engine.session.smallestDiagramWidth('d9')).toBeNull();
    const readOnly = testEngine(contentOf([proc('a', LONG)]), { readOnly: true });
    const before = readOnly.session.state.layout;
    readOnly.session.previewDiagramWidth('d1', 200);
    expect(readOnly.session.state.layout).toBe(before);
  });
});
