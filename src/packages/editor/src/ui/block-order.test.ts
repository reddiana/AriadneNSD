import { describe, expect, it } from 'vitest';

import { blockKindOfCommand, blockKindOrder } from '../block-kind-ui';
import { contentOf, proc, testEngine } from '../engine-test-support';
import { byPlace } from './command-view';

describe('the block kinds in the menus', () => {
  it('T-3532 · UX MI1: the insert and wrap submenus list the kinds in the one order of the UI, the call block included', () => {
    const { registry } = testEngine(contentOf([proc('b1')]));
    const kindsOf = (submenu: string): ReadonlyArray<string | null> =>
      registry
        .list()
        .flatMap(({ id, menu }) => (menu?.submenu === submenu ? [{ ...menu, id }] : []))
        .sort(byPlace)
        .map(({ id }) => blockKindOfCommand(id));
    expect(kindsOf('insert')).toEqual(blockKindOrder);
    expect(kindsOf('insertBefore')).toEqual(blockKindOrder);
    const wraps = kindsOf('wrap');
    expect(wraps).toHaveLength(7);
    expect(wraps).toEqual(blockKindOrder.filter((kind) => wraps.includes(kind)));
  });

  it('T-3533 · UX MI1: only the commands that name a kind have one', () => {
    expect(blockKindOfCommand('block.insertBefore.doWhile')).toBe('doWhile');
    expect(blockKindOfCommand('block.wrap.try')).toBe('try');
    for (const id of ['block.unwrap', 'branch.insert', 'block.insert.nothing', 'call.setTarget']) {
      expect(blockKindOfCommand(id)).toBeNull();
    }
  });
});
