import type { Block, Content, Doc, Id } from '@ariadne-nsd/core';
import { describe, expect, it } from 'vitest';

import {
  arm,
  branch,
  contentOf,
  docOf,
  ifBlock,
  proc,
  seq,
  whileBlock,
} from '../engine-test-support';
import { containerTreeOf, ownerOf, regionsOn, shownParent } from './container-tree';
import type { ContainerNode } from './container-tree';

const call = (id: Id, diagram: Id): Block => ({
  id,
  kind: 'call',
  target: { kind: 'local', diagram },
  args: '',
  result: '',
  siteFolds: [],
});

/** `Start` loops over b2 .. b3 (region f2 around b2, f1 around both) and calls `Work`. */
const content: Content = {
  settings: { textKind: 'plain', theme: 'default', headStyle: 'title', locale: 'en' },
  diagrams: [
    {
      id: 'd1',
      head: { kind: 'event', text: 'Start' },
      body: {
        blocks: [whileBlock('b1', [proc('b2'), proc('b3')]), call('b4', 'd2')].map((block) =>
          block.kind === 'while'
            ? {
                ...block,
                body: {
                  ...block.body,
                  folds: [
                    { id: 'f1', first: 'b2', last: 'b3' },
                    { id: 'f2', first: 'b2', last: 'b2' },
                  ],
                },
              }
            : block,
        ),
        folds: [],
      },
    },
    { id: 'd2', head: { kind: 'method', text: 'Work' }, body: { blocks: [proc('b5')], folds: [] } },
  ],
};

const viewed = (view: Partial<Doc['view']>): Doc => {
  const doc = docOf(content);
  return { ...doc, view: { ...doc.view, ...view } };
};

const outline = (node: ContainerNode): unknown => {
  const children = [...node.items, ...node.branches];
  return children.length === 0
    ? `${node.kind} ${node.id}`
    : { [`${node.kind} ${node.id}`]: children.map(outline) };
};

describe('container tree (ADR-0054)', () => {
  it('T-1903 · ADR-0054: every container is a node holding its blocks and fold regions, and an opened call block holds its Method read only', () => {
    const tree = containerTreeOf(viewed({ opened: [['b4']], bands: true }));
    expect(tree.diagrams.map(outline)[0]).toEqual({
      'diagram d1': [
        { 'block b1': [{ 'fold f1': [{ 'fold f2': ['block b2'] }, 'block b3'] }] },
        { 'block b4': ['block b4/b5'] },
      ],
    });
    expect(tree.nodes.get('b4')?.isOpened).toBe(true);
    expect(tree.nodes.get('b4/b5')).toMatchObject({ ref: 'b5', path: ['b4'], isReadOnly: true });
    expect(tree.nodes.get('b5')?.isReadOnly).toBe(false);
    const body = tree.nodes.get('b1');
    expect(body === undefined ? [] : regionsOn(body).map((node) => node.id)).toEqual(['f1', 'f2']);
    const inner = tree.nodes.get('b2');
    expect(inner === undefined ? null : ownerOf(inner)?.id).toBe('b1');
  });

  it('T-1904 · ADR-0054 · T4: an unfolded fold region is still a node while the name bands are off, marked as not drawn', () => {
    const tree = containerTreeOf(viewed({ folded: ['f2'], bands: false }));
    expect(tree.nodes.get('f1')).toMatchObject({ isShown: false, isFolded: false });
    expect(tree.nodes.get('f2')).toMatchObject({ isShown: true, isFolded: true });
    const folded = tree.nodes.get('f2');
    expect(folded === undefined ? null : shownParent(folded)?.id).toBe('b1');
  });

  it('T-2893 · ADR-0060: a block node holds its own body in items and its branches in branches', () => {
    const tree = containerTreeOf(
      docOf(
        contentOf([
          {
            id: 't1',
            kind: 'try',
            body: seq([proc('t2'), proc('t3')]),
            catches: [arm('c1', 'e', [proc('t4')])],
            finally: branch('f1', [proc('t5')]),
          },
          ifBlock('i1', branch('y1', [proc('i2')]), branch('n1', [proc('i3')])),
          whileBlock('w1', [proc('w2'), proc('w3')]),
        ]),
      ),
    );
    const tryNode = tree.nodes.get('t1');
    expect(tryNode?.items.map((node) => node.id)).toEqual(['t2', 't3']);
    expect(tryNode?.branches.map((node) => node.id)).toEqual(['c1', 'f1']);

    const ifNode = tree.nodes.get('i1');
    expect(ifNode?.items).toEqual([]);
    expect(ifNode?.branches).toHaveLength(2);
    expect(ifNode?.branches.map((node) => node.id)).toEqual(['y1', 'n1']);

    const whileNode = tree.nodes.get('w1');
    expect(whileNode?.items.map((node) => node.id)).toEqual(['w2', 'w3']);
    expect(whileNode?.branches).toEqual([]);

    for (const branchNode of [...(tryNode?.branches ?? []), ...(ifNode?.branches ?? [])]) {
      expect(branchNode.kind).toBe('branch');
      expect(branchNode.branches).toEqual([]);
    }
  });
});
