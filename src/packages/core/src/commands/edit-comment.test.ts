// The command that edits a comment (R-BLK-17, 01-model 4.1).
import { describe, expect, it } from 'vitest';

import type { Block, Content } from '../model/types';
import { editComment } from './edit-comment';
import {
  arm,
  blockOf,
  branch,
  call,
  caseBlock,
  contentOf,
  contentWith,
  diagram,
  diagramOf,
  empty,
  event,
  expectRefused,
  ifBlock,
  method,
  proc,
  runOk,
  tryBlock,
  whileBlock,
} from './test-support';

const every = (): Content =>
  contentOf([
    proc('b1'),
    ifBlock('b2', branch('r1', [proc('b3')]), branch('r2', [empty('b4')])),
    caseBlock('b5', [arm('r3', '1', [proc('b6')])], null),
    whileBlock('b7', [proc('b8')]),
    tryBlock('b9', [proc('b10')], [arm('r4', 'e', [proc('b11')])]),
    call('b12', { kind: 'named', name: 'f' }),
  ]);

describe('editComment', () => {
  it('T-4030 · R-BLK-17: sets, changes and removes the comment of a block of any kind, nested ones too, and nothing else', () => {
    const before = every();
    for (const id of ['b1', 'b2', 'b4', 'b5', 'b7', 'b8', 'b9', 'b11', 'b12']) {
      const set = runOk(editComment, before, { node: id, text: 'why\n  // and how ' });
      expect(set.touched).toEqual([id]);
      expect(blockOf(set.content, id)).toEqual({
        ...blockOf(before, id),
        comment: 'why\n  // and how ',
      });
      const changed = runOk(editComment, set.content, { node: id, text: 'new' });
      expect(blockOf(changed.content, id).comment).toBe('new');
      for (const blank of ['', '  ', '\n \r\n\t']) {
        const removed = runOk(editComment, changed.content, { node: id, text: blank });
        expect(removed.content).toEqual(before);
        expect('comment' in blockOf(removed.content, id)).toBe(false);
      }
    }
  });

  it('T-4031 · R-BLK-17: sets and removes the comment of a diagram; line breaks become \\n', () => {
    const before = contentWith(
      diagram('d1', event('e'), [proc('b1')]),
      diagram('d2', method('f(x)'), [proc('b2')]),
    );
    const set = runOk(editComment, before, { node: 'd2', text: 'a\r\nb\rc\n' });
    expect(set.touched).toEqual(['d2']);
    expect(diagramOf(set.content, 'd2').comment).toBe('a\nb\nc\n');
    expect(diagramOf(set.content, 'd1')).toEqual(diagramOf(before, 'd1'));
    expect(runOk(editComment, set.content, { node: 'd2', text: '' }).content).toEqual(before);
  });

  it('T-4032 · R-BLK-17: the same comment changes nothing, and a branch, a fold region or no node is refused', () => {
    const commented: Block = { id: 'b1', kind: 'process', comment: 'a\nb', text: 'x' };
    const site = {
      ...call('b3', 'd2'),
      siteFolds: [{ id: 'f2', via: [], first: 'b4', last: 'b4' }],
    };
    const content = contentWith(
      diagram('d1', null, {
        blocks: [
          commented,
          ifBlock('b2', branch('r1', [empty('b5')]), branch('r2', [empty('b6')])),
          site,
        ],
        folds: [{ id: 'f1', first: 'b1', last: 'b2' }],
      }),
      diagram('d2', method('f'), [proc('b4')]),
    );
    expect(runOk(editComment, content, { node: 'b1', text: 'a\r\nb' }).content).toBe(content);
    expect(runOk(editComment, content, { node: 'b2', text: ' ' }).content).toBe(content);
    expect(runOk(editComment, content, { node: 'd1', text: '' }).content).toBe(content);
    for (const node of ['r1', 'f1', 'f2']) {
      expectRefused(editComment, content, { node, text: 'x' }, 'unsupported');
    }
    expectRefused(editComment, content, { node: 'b99', text: 'x' }, 'notFound');
  });
});
