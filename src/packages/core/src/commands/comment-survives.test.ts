// A comment stays with its block or diagram through every command that rebuilds it (R-BLK-17,
// ADR-0069), and goes only with the block itself.
import { describe, expect, it } from 'vitest';

import type { Block, Call, Content, Diagram } from '../model/types';
import {
  addDefaultBranch,
  addFinally,
  convertCaseToIf,
  convertIfToCase,
  deleteBranch,
  insertBranch,
} from './branch';
import { editCall, makeMethod, nameCallTarget, setCallTarget } from './call';
import { copy, paste, pasteDiagram } from './clipboard';
import { deleteBlocks } from './delete';
import {
  clearDiagramPositions,
  deleteDiagram,
  editHead,
  setDiagramPositions,
  setDiagramWidth,
  setHead,
} from './diagram';
import { editComment } from './edit-comment';
import { editText } from './edit-text';
import { extractMethod } from './extract';
import { inlineCall } from './inline';
import { insertBlock } from './insert';
import { moveTo } from './move-to';
import {
  arm,
  blockOf,
  branch,
  call,
  caseBlock,
  contentOf,
  contentWith,
  diagram,
  diagramIds,
  diagramOf,
  empty,
  event,
  idsIn,
  method,
  proc,
  runOk,
  tryBlock,
  whileBlock,
} from './test-support';
import { unwrap, wrap } from './wrap';

/** The block or the diagram with a comment that names it. */
const noted = <T extends Block | Diagram>(of: T): T => ({ ...of, comment: `about ${of.id}` });

const commentOf = (content: Content, id: string): string | undefined =>
  blockOf(content, id).comment;

/** The comments of a sequence's blocks, in order. */
const commentsIn = (content: Content, owner: string): ReadonlyArray<string | undefined> =>
  idsIn(content, owner).map((id) => commentOf(content, id));

const one = (id: string) => ({ kind: 'blocks', first: id, last: id }) as const;

describe('a comment stays with its block', () => {
  it('T-4033 · R-BLK-17: through Case to If and back, and through changes of its branches', () => {
    const inner = noted(proc('b2'));
    const content = contentOf([
      noted(caseBlock('b1', [arm('r1', '1', [inner])], branch('r2', [noted(proc('b3'))]))),
    ]);
    const asIf = runOk(convertCaseToIf, content, { block: 'b1' }).content;
    expect(blockOf(asIf, 'b1')).toMatchObject({ kind: 'if', comment: 'about b1' });
    const back = runOk(convertIfToCase, asIf, { block: 'b1' }).content;
    expect(blockOf(back, 'b1')).toMatchObject({ kind: 'case', comment: 'about b1' });
    const more = runOk(insertBranch, content, { branch: 'r1', side: 'after' });
    expect(commentOf(more.content, 'b1')).toBe('about b1');
    const fewer = runOk(deleteBranch, more.content, { branch: more.touched[0] ?? '' });
    expect(commentOf(fewer.content, 'b1')).toBe('about b1');
    for (const each of [asIf, back, more.content, fewer.content]) {
      expect(commentOf(each, 'b2')).toBe('about b2');
      expect(commentOf(each, 'b3')).toBe('about b3');
    }
    const open = contentOf([
      noted(caseBlock('b1', [arm('r1', '1', [proc('b2')])], null)),
      noted(tryBlock('b3', [proc('b4')], [arm('r2', 'e', [proc('b5')])])),
    ]);
    const closed = runOk(addFinally, runOk(addDefaultBranch, open, { block: 'b1' }).content, {
      block: 'b3',
    }).content;
    expect(commentsIn(closed, 'd1')).toEqual(['about b1', 'about b3']);
    expect(commentOf(runOk(editText, open, { node: 'b1', text: 'z' }).content, 'b1')).toBe(
      'about b1',
    );
  });

  it('T-4034 · R-BLK-17: through every change of what a call calls', () => {
    const named: Call = noted(call('b1', { kind: 'named', name: 'f' }, 'x', 'y'));
    const content = contentWith(
      diagram('d1', event('e'), [named, noted(call('b2', 'd2', 'z'))]),
      diagram('d2', method('g(x)'), [proc('b3')]),
      diagram('d3', method('h(x)'), [proc('b4')]),
    );
    const results: ReadonlyArray<readonly [string, Content]> = [
      ['b1', runOk(editCall, content, { block: 'b1', name: 'k', args: '1', result: '' }).content],
      ['b1', runOk(setCallTarget, content, { block: 'b1', diagram: 'd3' }).content],
      ['b1', runOk(makeMethod, content, { block: 'b1' }).content],
      ['b2', runOk(setCallTarget, content, { block: 'b2', diagram: 'd3' }).content],
      ['b2', runOk(nameCallTarget, content, { block: 'b2', name: 'k' }).content],
      ['b2', runOk(deleteDiagram, content, { diagram: 'd2' }).content],
      ['b2', runOk(setHead, content, { diagram: 'd2', kind: null }).content],
      ['b2', runOk(editHead, content, { diagram: 'd2', text: 'g2()' }).content],
    ];
    results.forEach(([id, after], index) => {
      expect(blockOf(after, id), String(index)).not.toEqual(blockOf(content, id));
      expect(commentsIn(after, 'd1'), String(index)).toEqual(['about b1', 'about b2']);
    });
  });

  it('T-4035 · R-BLK-17: a diagram keeps its comment through header, width and place, and pasted as a diagram; with only a comment it is not blank', () => {
    const content = contentWith(
      noted(diagram('d1', event('e'), [proc('b1')])),
      noted(diagram('d2', method('f(x)'), [proc('b2')])),
    );
    const wide = runOk(setDiagramWidth, content, { diagram: 'd2', width: 300 }).content;
    const placed = runOk(setDiagramPositions, content, {
      positions: new Map([['d2', { x: 0, y: 0 }]]),
    }).content;
    const results: ReadonlyArray<Content> = [
      wide,
      runOk(setDiagramWidth, wide, { diagram: 'd2', width: null }).content,
      placed,
      runOk((given: Content) => clearDiagramPositions(given), placed, {}).content,
      runOk(editHead, content, { diagram: 'd2', text: 'k(x)' }).content,
      runOk(setHead, content, { diagram: 'd2', kind: 'event' }).content,
      runOk(setHead, content, { diagram: 'd2', kind: null }).content,
    ];
    results.forEach((after, index) => {
      expect(diagramOf(after, 'd1').comment, String(index)).toBe('about d1');
      expect(diagramOf(after, 'd2').comment, String(index)).toBe('about d2');
    });
    const pasted = runOk(pasteDiagram, content, {
      diagram: diagramOf(content, 'd2'),
      after: 'd2',
      names: new Map(),
    });
    expect(diagramOf(pasted.content, pasted.touched[0] ?? '').comment).toBe('about d2');

    // Invariant 7: no header and no content, but the comment says something.
    const last = contentWith(
      diagram('d1', event('e'), [proc('b1')]),
      noted(diagram('d2', event('g'), [empty('b2')])),
    );
    const headless = runOk(setHead, last, { diagram: 'd2', kind: null }).content;
    expect(diagramIds(headless)).toEqual(['d1', 'd2']);
    expect(diagramIds(runOk(editComment, headless, { node: 'd2', text: '' }).content)).toEqual([
      'd1',
    ]);
  });

  it('T-4036 · R-BLK-17: copied, moved, wrapped, unwrapped, extracted and inlined blocks keep theirs; the block that goes takes its own', () => {
    const content = contentWith(
      diagram('d1', event('e'), [
        noted(whileBlock('b1', [noted(proc('b2')), noted(proc('b3'))])),
        noted(call('b4', 'd2')),
        proc('b5'),
      ]),
      noted(diagram('d2', method('f'), [noted(proc('b6'))])),
    );
    const copied = copy(content, { target: one('b1') });
    if (!copied.ok) {
      throw new Error(copied.reason.code);
    }
    const pasted = runOk(paste, content, { clip: copied.clip, to: 'b5', side: 'after' });
    const [copyId = ''] = pasted.touched;
    expect(commentOf(pasted.content, copyId)).toBe('about b1');
    expect(commentsIn(pasted.content, copyId)).toEqual(['about b2', 'about b3']);

    const moved = runOk(moveTo, content, { target: one('b2'), to: 'b5', side: 'after' }).content;
    expect(commentOf(moved, 'b2')).toBe('about b2');

    const wrapped = runOk(wrap, content, { target: one('b4'), kind: 'if' });
    expect(commentOf(wrapped.content, wrapped.touched[0] ?? '')).toBeUndefined();
    expect(commentOf(wrapped.content, 'b4')).toBe('about b4');

    const unwrapped = runOk(unwrap, content, { target: one('b1') }).content;
    expect(commentsIn(unwrapped, 'd1')).toEqual(['about b2', 'about b3', 'about b4', undefined]);

    const extracted = runOk(extractMethod, content, { target: one('b1') });
    const [made = '', left = ''] = extracted.touched;
    expect(commentsIn(extracted.content, made)).toEqual(['about b1']);
    expect(commentOf(extracted.content, left)).toBeUndefined();

    const inlined = runOk(inlineCall, content, { block: 'b4' }).content;
    expect(commentsIn(inlined, 'd1')).toEqual(['about b1', 'about b6', undefined]);
    expect(diagramOf(inlined, 'd2').comment).toBe('about d2');
  });

  it('T-4037 · R-BLK-17 · R-EDIT-02: a block with only a comment is not an empty block: an insert goes beside it, and unwrapping keeps it', () => {
    const content = contentOf([whileBlock('b1', [noted(empty('b2'))])]);
    const inserted = runOk(insertBlock, content, { to: 'b2', side: 'after', kind: 'process' });
    expect(commentsIn(inserted.content, 'b1')).toEqual(['about b2', undefined]);
    const unwrapped = runOk(unwrap, content, { target: one('b1') }).content;
    expect(commentsIn(unwrapped, 'd1')).toEqual(['about b2']);
    // Deleting it leaves a plain empty block, as deleting any only block does.
    const deleted = runOk(deleteBlocks, content, { target: one('b2') }).content;
    const [left = ''] = idsIn(deleted, 'b1');
    expect(blockOf(deleted, left)).toEqual({ id: left, kind: 'process', text: '' });
  });
});
