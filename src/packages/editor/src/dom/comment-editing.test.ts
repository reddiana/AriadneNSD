// @vitest-environment happy-dom
// Comments on the canvas (R-BLK-17, R-LAY-12, study M128): double clicks, the field over a
// comment, and the balloon marks while comments are off.
import type { Block, Box, Content, Diagram, Head } from '@ariadne-nsd/core';
import { afterEach, describe, expect, it } from 'vitest';

import type { TestEngine } from '../engine-test-support';
import { contentOf, proc, testEngine } from '../engine-test-support';
import { selectBlock, selectedBlocks } from '../state/selection';
import { CanvasView } from './canvas-view';
import { fieldBox } from './field-place';

const withHeads = (
  content: Content,
  heads: Readonly<Record<string, readonly [Head['kind'], string]>>,
): Content => ({
  ...content,
  diagrams: content.diagrams.map((d) => {
    const head = heads[d.id];
    return head === undefined ? d : { ...d, head: { kind: head[0], text: head[1] } };
  }),
});

const noted = (block: Block, comment: string): Block => ({ ...block, comment });

const withComment = (content: Content, id: string, comment: string): Content => ({
  ...content,
  diagrams: content.diagrams.map((diagram): Diagram =>
    diagram.id === id ? { ...diagram, comment } : diagram,
  ),
});

type Made = {
  readonly engine: TestEngine;
  readonly view: CanvasView;
  readonly canvas: HTMLElement;
};

const views: CanvasView[] = [];

/** A view whose stage sits at the page origin (happy-dom has no layout). */
function make(content: Content): Made {
  const engine = testEngine(content);
  const host = document.createElement('div');
  document.body.append(host);
  const view = new CanvasView({
    host,
    session: engine.session,
    run: (id, args) => {
      engine.run(id, args);
    },
    locale: () => 'en',
    appearance: { scheme: 'light', uiFont: 'sans-serif' },
    contextMenu: () => undefined,
    isFocusOutlineKept: () => false,
  });
  views.push(view);
  return { engine, view, canvas: view.canvas };
}

afterEach(() => {
  for (const view of views.splice(0)) {
    view.dispose();
  }
  document.body.replaceChildren();
});

const middle = (box: Box | undefined): { clientX: number; clientY: number } => {
  if (box === undefined) throw new Error('no box');
  return { clientX: box.x + box.width / 2, clientY: box.y + box.height / 2 };
};

const doubleClick = ({ canvas }: Made, box: Box | undefined): void => {
  canvas.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, ...middle(box) }));
};

const commentBox = ({ engine }: Made, id: string): Box | undefined =>
  engine.session.state.layout.comments.get(id)?.box;

const fieldOf = ({ engine }: Made): unknown => engine.session.state.editing?.field;

const tipOf = ({ canvas }: Made): HTMLElement => {
  const tip = canvas.querySelector<HTMLElement>('.ans-comment-tip');
  if (tip === null) throw new Error('no tip');
  return tip;
};

/** The place of the balloon at the top right of a block. */
const markOf = ({ engine }: Made, id: string): Box => {
  const box = engine.session.state.layout.boxes.get(id);
  if (box === undefined) throw new Error('no block');
  return { x: box.x + box.width - 18, y: box.y, width: 18, height: 16 };
};

describe('comments on the canvas (M128)', () => {
  it('T-4056 · R-BLK-17: a double click on the comment edits it, below it the text', () => {
    const made = make(contentOf([noted(proc('a'), 'note'), proc('b')]));
    doubleClick(made, commentBox(made, 'a'));
    expect(fieldOf(made)).toEqual({ kind: 'comment', node: 'a' });
    made.engine.session.cancelEditing();
    const node = made.engine.session.state.layout.nodes.find(
      (each) => each.kind === 'process' && each.id === 'a',
    );
    doubleClick(made, node?.kind === 'process' ? node.box : undefined);
    expect(fieldOf(made)).toEqual({ kind: 'block', block: 'a' });
  });

  it('T-4057 · R-BLK-17: the field of a comment lies over its lines, and the field of the text below them', () => {
    const { layout } = make(
      withHeads(contentOf([noted(proc('a'), 'one\ntwo')]), { d1: ['event', 'tick'] }),
    ).engine.session.state;
    const comment = layout.comments.get('a');
    const field = fieldBox(layout, { kind: 'comment', node: 'a' });
    const text = fieldBox(layout, { kind: 'block', block: 'a' });
    if (comment === undefined || field === null || text === null) throw new Error('not drawn');
    expect(field.y).toBeLessThanOrEqual(comment.at.y);
    expect(field.y + field.height).toBeGreaterThanOrEqual(comment.at.y + 36);
    expect(text.y).toBe(comment.box.y + comment.box.height);
  });

  it('T-4058 · R-BLK-17: the name and the comment of a header have a field each, one below the other', () => {
    for (const headStyle of ['shape', 'title'] as const) {
      const content = withComment(
        withHeads(contentOf([proc('a')]), { d1: ['method', 'sort(xs)'] }),
        'd1',
        'note',
      );
      const made = make({ ...content, settings: { ...content.settings, headStyle } });
      const { layout } = made.engine.session.state;
      const name = fieldBox(layout, { kind: 'head', diagram: 'd1' });
      const at = layout.comments.get('d1')?.at;
      if (name === null || at === undefined) throw new Error('not drawn');
      // The room under a title's name (4 px) is the only overlap.
      expect(name.y + name.height).toBeLessThanOrEqual(at.y + 4);
      doubleClick(made, commentBox(made, 'd1'));
      expect(fieldOf(made)).toEqual({ kind: 'comment', node: 'd1' });
    }
  });

  it('T-4059 · R-BLK-17: the comment of a diagram without a header selects the whole body, and a double click edits it', () => {
    const made = make(withComment(contentOf([proc('a'), proc('b')]), 'd1', 'note'));
    const { session } = made.engine;
    made.canvas.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        button: 0,
        ...middle(commentBox(made, 'd1')),
      }),
    );
    expect(selectedBlocks(session.index(), session.state.selection)).toEqual(['a', 'b']);
    doubleClick(made, commentBox(made, 'd1'));
    expect(fieldOf(made)).toEqual({ kind: 'comment', node: 'd1' });
  });

  it('T-4060 · R-LAY-12: with comments off a balloon marks the block; under the pointer it shows the comment', () => {
    const made = make(contentOf([noted(proc('a'), 'note'), proc('b')]));
    made.engine.run('view.comments');
    const move = (box: Box): void => {
      made.canvas.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, ...middle(box) }));
    };
    move(markOf(made, 'a'));
    expect(tipOf(made).classList.contains('ans-is-hidden')).toBe(false);
    expect(tipOf(made).textContent).toBe('note');
    move(markOf(made, 'b'));
    expect(tipOf(made).classList.contains('ans-is-hidden')).toBe(true);
    doubleClick(made, markOf(made, 'a'));
    expect(fieldOf(made)).toEqual({ kind: 'comment', node: 'a' });
    expect(made.engine.session.state.doc.view.comments).toBe(true);
    expect(tipOf(made).classList.contains('ans-is-hidden')).toBe(true);
  });

  it('T-4061 · R-BLK-17: the field of an empty comment says what it is', () => {
    const made = make(contentOf([proc('a')]));
    made.engine.select(selectBlock(made.engine.session.index(), 'a'));
    made.engine.keys('Shift+F2');
    const editor = made.canvas.querySelector('textarea');
    expect(editor?.placeholder).toBe('Comment');
    expect(editor?.classList.contains('ans-is-comment')).toBe(true);
  });
});
