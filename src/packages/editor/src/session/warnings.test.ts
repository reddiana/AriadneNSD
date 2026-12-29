// @vitest-environment happy-dom
// The warnings that stay until they are closed or over (UX NT2), with the real engine.
import { afterEach, describe, expect, it } from 'vitest';

import type { DocumentStore, EditorHandle, SaveFonts } from '../contracts';
import { createEditor } from '../create-editor';
import {
  branch,
  contentOf,
  ifBlock,
  memoryClipboard,
  memorySettings,
  memoryStore,
  proc,
  testEngine,
} from '../engine-test-support';

const fakeFonts: SaveFonts = () =>
  Promise.resolve({
    subsetter: { subsetTtf: (ttf) => ttf, subsetToWoff: () => new Uint8Array([119, 79, 70, 70]) },
    ttf: new Uint8Array([0]),
  });

const handles: EditorHandle[] = [];

function make(store: DocumentStore = memoryStore()): EditorHandle {
  const handle = createEditor({
    host: document.createElement('div'),
    shellVersion: '0.0.0',
    settings: memorySettings(),
    appearance: { scheme: 'light', uiFont: 'sans-serif' },
    doc: { store, text: null },
    fonts: fakeFonts,
    clipboard: memoryClipboard(),
  });
  handles.push(handle);
  return handle;
}

const messages = (handle: EditorHandle) =>
  handle.chromeState().warnings.map((warning) => warning.message);

afterEach(() => {
  for (const handle of handles.splice(0)) handle.dispose();
});

describe('warnings (UX NT2)', () => {
  it('T-3900 · BUG-49: a later notice of any kind does not remove a warning', () => {
    const handle = make();
    handle.notify('Not saved.', 'warning');
    handle.notify('Copied.');
    handle.notify('Not here.', 'reason');
    expect(messages(handle)).toEqual(['Not saved.']);
    expect(handle.chromeState().notice?.message).toBe('Not here.');
  });

  it('T-3901: a command takes the notice of the status bar away, not the warnings', () => {
    const handle = make();
    handle.notify('Not saved.', 'warning');
    handle.commands.run('block.insert.while');
    expect(messages(handle)).toEqual(['Not saved.']);
  });

  it('T-3902: the newest is first, and the same words are there once', () => {
    const handle = make();
    handle.notify('One.', 'warning');
    handle.notify('Two.', 'warning');
    handle.notify('One.', 'warning');
    expect(messages(handle)).toEqual(['One.', 'Two.']);
  });

  it('T-3903: a later warning about the same thing takes the place of the earlier', () => {
    const handle = make();
    handle.notify('Denied.', 'warning', 'save');
    handle.notify('Something else.', 'warning');
    handle.notify('Auto save stopped.', 'warning', 'save');
    expect(messages(handle)).toEqual(['Auto save stopped.', 'Something else.']);
  });

  it('T-3904: closing one leaves the others', () => {
    const handle = make();
    handle.notify('One.', 'warning');
    handle.notify('Two.', 'warning');
    handle.closeWarning(handle.chromeState().warnings[0]?.id ?? -1);
    expect(messages(handle)).toEqual(['One.']);
  });

  it('T-3905: a save that works ends the warnings about saving and the drawing, no others', async () => {
    const store = memoryStore();
    const handle = make(store);
    handle.notify('The drawing changed.', 'warning', 'drawing');
    handle.notify('Changed outside.', 'warning', 'changedOutside');
    handle.notify('Another tab.', 'warning', 'otherTab');
    handle.notify('Too long.', 'warning');
    store.result = { ok: false, reason: 'failed' };
    await handle.save();
    expect(handle.chromeState().warnings).toHaveLength(5);
    store.result = null;
    await handle.save();
    expect(messages(handle)).toEqual(['Too long.', 'Another tab.']);
    expect(handle.chromeState().notice).toBeNull();
  });

  it('T-3906: a document that can be edited again ends the warning about the other tab', () => {
    const handle = make();
    handle.setReadOnly(true);
    handle.notify('Another tab.', 'warning', 'otherTab');
    handle.setReadOnly(true);
    expect(messages(handle)).toEqual(['Another tab.']);
    handle.setReadOnly(false);
    expect(messages(handle)).toEqual([]);
    expect(handle.chromeState().notice).toBeNull();
  });

  it('T-3907: another document opens without the warnings of the last one', () => {
    const handle = make();
    handle.notify('Not saved.', 'warning');
    expect(handle.open({ store: memoryStore(), text: null })).toBe(true);
    expect(messages(handle)).toEqual([]);
  });

  /** An If whose branches were just swapped. */
  function swapped() {
    const engine = testEngine(
      contentOf([ifBlock('i', branch('y', [proc('p1')]), branch('n', [proc('p2')])), proc('p3')]),
    );
    engine.select({ kind: 'branchLabel', branch: 'y' });
    engine.run('edit.move.right');
    const open = () => engine.session.chrome().warnings.map((warning) => warning.message);
    expect(open()).toEqual(['warning.checkCondition']);
    return { engine, open };
  }

  it('T-3918: undoing the swap of an If ends its warning, undoing a later edit does not', () => {
    const { engine, open } = swapped();
    engine.session.startEditing({ kind: 'block', block: 'p3' }, 'end');
    engine.session.commitEditing('changed');
    expect(open()).toHaveLength(1);
    engine.run('edit.undo');
    expect(open()).toHaveLength(1);
    engine.run('edit.undo');
    expect(open()).toEqual([]);
  });

  it('T-3919: editing the condition of the swapped If ends its warning', () => {
    const { engine, open } = swapped();
    engine.session.startEditing({ kind: 'block', block: 'i' }, 'end');
    engine.session.commitEditing('!c');
    expect(open()).toEqual([]);
  });
});
