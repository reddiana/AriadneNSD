// Comments in the editor (R-BLK-17, R-LAY-12, study M128): the field, its keys, Tab between a text
// and its comment, "Show Comments", and what copied text says of them.
import type { Block, Call, Content, Head } from '@ariadne-nsd/core';
import { describe, expect, it } from 'vitest';

import type { TestEngine } from '../engine-test-support';
import { branch, contentOf, ifBlock, proc, testEngine, whileBlock } from '../engine-test-support';
import { selectBlock, selectRange } from '../state/selection';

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

const call = (id: string, diagram: string, args = '', result = ''): Call => ({
  id,
  kind: 'call',
  target: { kind: 'local', diagram },
  args,
  result,
  siteFolds: [],
});

const noted = (block: Block, comment: string): Block => ({ ...block, comment });

const select = (engine: TestEngine, id: string): void => {
  engine.select(selectBlock(engine.session.index(), id));
};

const commentOf = (engine: TestEngine, id: string): string | undefined =>
  engine.session.index().blocks.get(id)?.block.comment ??
  engine.session.index().diagrams.get(id)?.comment;

const fieldOf = (engine: TestEngine): unknown => engine.session.state.editing?.field;

const noticeOf = (engine: TestEngine): unknown => engine.session.chrome().notice?.message;

const two = (): Content => contentOf([proc('a'), proc('b')]);

describe('editing a comment (R-BLK-17, M128)', () => {
  it('T-4045 · R-BLK-17: gc and Shift+F2 open the comment of the block; typing sets it in one undo step', () => {
    for (const keys of [['g', 'c'], ['Shift+F2']]) {
      const engine = testEngine(two());
      select(engine, 'a');
      engine.keys(...keys);
      expect(fieldOf(engine)).toEqual({ kind: 'comment', node: 'a' });
      engine.session.commitEditing('why');
      expect(commentOf(engine, 'a')).toBe('why');
      expect(engine.session.state.undo).toHaveLength(1);
      engine.session.history('undo');
      expect(commentOf(engine, 'a')).toBeUndefined();
    }
  });

  it('T-4046 · R-BLK-17: an empty comment goes away, and one left empty changes nothing', () => {
    const engine = testEngine(contentOf([noted(proc('a'), 'old'), proc('b')]));
    select(engine, 'a');
    engine.keys('Shift+F2');
    expect(engine.session.state.editing?.text).toBe('old');
    engine.session.commitEditing(' ');
    expect(commentOf(engine, 'a')).toBeUndefined();
    engine.keys('Shift+F2');
    engine.session.commitEditing('');
    expect(engine.session.state.undo).toHaveLength(1);
  });

  it('T-4047 · R-BLK-17: a comment being added has its line at once, and gives it back when left empty', () => {
    const engine = testEngine(two());
    select(engine, 'a');
    const before = engine.session.state.layout;
    engine.keys('Shift+F2');
    expect(engine.session.state.layout.comments.has('a')).toBe(true);
    engine.session.previewEditing('x');
    engine.session.previewEditing('');
    expect(engine.session.state.layout.comments.has('a')).toBe(true);
    engine.session.commitEditing('');
    expect(engine.session.state.layout).toEqual(before);
  });

  it('T-4048 · M128 Q2: Tab goes from the text to the comment and back, and both are one undo step', () => {
    const engine = testEngine(two());
    select(engine, 'a');
    engine.keys('F2');
    expect(engine.session.switchField('text')).toBe(true);
    expect(fieldOf(engine)).toEqual({ kind: 'comment', node: 'a' });
    expect(engine.session.switchField('note')).toBe(true);
    expect(fieldOf(engine)).toEqual({ kind: 'block', block: 'a' });
    engine.session.commitEditing('text 2');
    expect(engine.session.index().blocks.get('a')?.block).toMatchObject({
      text: 'text 2',
      comment: 'note',
    });
    expect(engine.session.state.undo).toHaveLength(1);
  });

  it('T-4049 · M128 Q2: Tab goes through the fields of a call block, then to its comment', () => {
    const engine = testEngine(
      withHeads(contentOf([call('k', 'd2')], [proc('c')]), { d2: ['method', 'Sort(xs)'] }),
    );
    select(engine, 'k');
    engine.keys('F2');
    const seen: unknown[] = [];
    for (const text of ['ys', 'r', 'note']) {
      const field = engine.session.state.editing?.field;
      seen.push(field?.kind === 'call' ? field.part : field?.kind);
      engine.session.switchField(text);
    }
    expect(seen).toEqual(['args', 'result', 'comment']);
    expect(fieldOf(engine)).toMatchObject({ kind: 'call', part: 'args' });
    engine.session.cancelEditing();
    expect(engine.session.index().blocks.get('k')?.block).toMatchObject({
      args: 'ys',
      result: 'r',
      comment: 'note',
    });
  });

  it('T-4050 · R-BLK-17: a header gives its diagram the comment; without a header the whole body does', () => {
    const engine = testEngine(
      withHeads(contentOf([proc('a'), proc('b')], [proc('c'), proc('d')]), {
        d1: ['event', 'tick'],
      }),
    );
    engine.select({ kind: 'head', diagram: 'd1' });
    engine.keys('g', 'c');
    engine.session.commitEditing('each second');
    expect(commentOf(engine, 'd1')).toBe('each second');
    engine.select(selectRange(engine.session.index(), 'c', 'd'));
    engine.keys('g', 'c');
    engine.session.commitEditing('helper');
    expect(commentOf(engine, 'd2')).toBe('helper');
    expect(commentOf(engine, 'c')).toBeUndefined();
  });

  it('T-4051 · R-BLK-17: branches, fold regions and a part of the blocks refuse with their own words', () => {
    const engine = testEngine(
      contentOf([
        ifBlock('i', branch('y', [proc('p')]), branch('n', [proc('q')])),
        proc('a'),
        proc('b'),
      ]),
    );
    const refusal = (): unknown => {
      engine.keys('g', 'c');
      expect(engine.session.state.editing).toBeNull();
      return noticeOf(engine);
    };
    engine.select({ kind: 'branchLabel', branch: 'y' });
    expect(refusal()).toBe('reason.noComment.branch');
    engine.select(selectRange(engine.session.index(), 'a', 'b'));
    expect(refusal()).toBe('reason.selectOneBlock');
  });
});

describe('Show Comments (R-LAY-12, M128)', () => {
  it('T-4052 · R-LAY-12: the command takes comments out of the drawing and back, each an undo step', () => {
    const engine = testEngine(contentOf([noted(proc('a'), 'note'), proc('b')]));
    engine.run('view.comments');
    const { state } = engine.session;
    expect(state.doc.view.comments).toBe(false);
    expect(state.layout.comments.size).toBe(0);
    expect(state.layout.hiddenComments).toEqual(['a']);
    expect(state.undo).toHaveLength(1);
    engine.session.history('undo');
    expect(engine.session.state.layout.comments.has('a')).toBe(true);
  });

  it('T-4053 · M128: editing a comment while they are off shows them again and says so, in one undo step', () => {
    const engine = testEngine(two());
    engine.run('view.comments');
    select(engine, 'a');
    engine.keys('Shift+F2');
    expect(engine.session.state.doc.view.comments).toBe(true);
    expect(noticeOf(engine)).toBe('notice.commentsShown');
    engine.session.commitEditing('note');
    expect(commentOf(engine, 'a')).toBe('note');
    expect(engine.session.state.undo).toHaveLength(2);
    engine.session.history('undo');
    expect(engine.session.state.doc.view.comments).toBe(false);
    expect(commentOf(engine, 'a')).toBeUndefined();
  });

  it('T-4067 · M128 Q2: Tab from a text to its comment while they are off is one undo step too', () => {
    const engine = testEngine(two());
    engine.run('view.comments');
    select(engine, 'a');
    engine.keys('F2');
    engine.session.switchField('text');
    expect(engine.session.state.doc.view.comments).toBe(true);
    engine.session.commitEditing('note');
    expect(engine.session.index().blocks.get('a')?.block).toMatchObject({
      text: 'text',
      comment: 'note',
    });
    expect(engine.session.state.undo).toHaveLength(2);
    engine.session.history('undo');
    expect(engine.session.state.doc.view.comments).toBe(false);
    expect(engine.session.index().blocks.get('a')?.block).toEqual(proc('a'));
  });

  it('T-4054 · R-LAY-12: comments go on and off while view only, and are not edited', () => {
    const engine = testEngine(contentOf([noted(proc('a'), 'note'), proc('b')]));
    engine.session.setReadOnly(true);
    engine.run('view.comments');
    expect(engine.session.state.layout.hiddenComments).toEqual(['a']);
    select(engine, 'a');
    engine.keys('Shift+F2');
    expect(engine.session.state.editing).toBeNull();
    expect(engine.session.state.doc.view.comments).toBe(false);
  });
});

describe('comments go with their blocks', () => {
  it('T-4055 · R-BLK-17: copied text has the comment above its block, behind the mark of the language', async () => {
    const content = contentOf([
      noted(whileBlock('b1', [noted(proc('b2', 'x += 1'), 'one\ntwo')], 'i < n'), 'loop'),
    ]);
    const engine = testEngine({
      ...content,
      settings: { ...content.settings, textKind: 'python' },
    });
    select(engine, 'b1');
    engine.run('edit.copy');
    await engine.settle();
    expect((await engine.clipboard.read()).text?.split('\n')).toEqual([
      '# loop',
      'i < n',
      '    # one',
      '    # two',
      '    x += 1',
    ]);
    engine.run('edit.paste');
    await engine.settle();
    expect(engine.content().diagrams[0]?.body.blocks.map((block) => block.comment)).toEqual([
      'loop',
      'loop',
    ]);
  });
});
