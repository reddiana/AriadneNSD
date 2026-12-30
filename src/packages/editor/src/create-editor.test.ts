// @vitest-environment happy-dom
import type { Block, Doc, Locale } from '@ariadne-nsd/core';
import { createDoc, openSvgFile } from '@ariadne-nsd/core';
import { afterEach, describe, expect, it } from 'vitest';

import type { EditorHandle, OpenedDocument, SaveFonts, SettingsStore } from './contracts';
import { createEditor, settingIds } from './create-editor';
import { memoryClipboard, memorySettings, memoryStore } from './engine-test-support';

const fakeFonts: SaveFonts = () =>
  Promise.resolve({
    subsetter: {
      subsetTtf: (ttf) => ttf,
      subsetToWoff: () => new Uint8Array([119, 79, 70, 70]),
    },
    ttf: new Uint8Array([0]),
  });

const handles: EditorHandle[] = [];

function make(
  doc: Partial<OpenedDocument> = {},
  store = memoryStore(),
  settings = memorySettings(),
  fonts = fakeFonts,
) {
  const host = document.createElement('div');
  document.body.append(host);
  const handle = createEditor({
    host,
    shellVersion: '0.0.0',
    settings,
    appearance: { scheme: 'light', uiFont: 'sans-serif' },
    doc: { store, text: null, ...doc },
    fonts,
    clipboard: memoryClipboard(),
  });
  handles.push(handle);
  return { handle, host, store };
}

const tick = () => new Promise((resolve) => setTimeout(resolve, 30));

afterEach(() => {
  for (const handle of handles.splice(0)) {
    handle.dispose();
  }
  document.body.innerHTML = '';
});

describe('the shell contract (03-editor 6, QA-10)', () => {
  it('T-1175 · QA-07: 06-web 9: with a phase timer, a command times its parts from the command to the DOM', async () => {
    const phases: string[] = [];
    const host = document.createElement('div');
    document.body.append(host);
    const handle = createEditor({
      host,
      shellVersion: '0.0.0',
      settings: memorySettings(),
      appearance: { scheme: 'light', uiFont: 'sans-serif' },
      doc: { store: memoryStore(), text: null },
      fonts: fakeFonts,
      clipboard: memoryClipboard(),
      time: (phase, run) => {
        phases.push(phase);
        return run();
      },
    });
    handles.push(handle);
    await tick();
    phases.length = 0;
    handle.commands.run('block.insert.while');
    expect(phases).toEqual(
      expect.arrayContaining(['command', 'check', 'layout', 'scene', 'svg', 'notify']),
    );
    expect(phases[0]).toBe('command');
    await tick();
    expect(phases).toContain('dom');
  });

  it('T-0356 · R-ALL-03: a new document has one empty block, selected, and is not dirty', () => {
    const { handle } = make();
    expect(handle.status()).toEqual({
      name: 'test.ns.svg',
      dirty: false,
      readOnly: false,
      revision: 0,
      kind: 'file',
    });
    expect(handle.state().selection).toMatchObject({ kind: 'blocks', anchor: 'b1' });
    expect(handle.chromeState().selection).toBe('selection.empty');
  });

  it('T-0357: 03-editor 6.2: a change makes the document dirty and tells the shell', () => {
    const { handle } = make();
    const seen: boolean[] = [];
    handle.onStatus((status) => seen.push(status.dirty));
    handle.commands.run('block.insert.while');
    expect(handle.status().dirty).toBe(true);
    expect(handle.status().revision).toBe(1);
    expect(seen).toContain(true);
  });

  it('T-0358 · R-FMT-01: save writes the file with the model inside; reopening gives the same content', async () => {
    const { handle, store } = make();
    handle.commands.run('block.insert.if');
    const result = await handle.save();
    expect(result).toEqual({ ok: true, name: 'test.ns.svg' });
    expect(handle.status().dirty).toBe(false);
    const written = store.written.at(-1) ?? '';
    expect(written).toContain('<ans:document');
    expect(written).toContain('font-family: "AriadneNSD Mono"');
    const opened = openSvgFile(written);
    expect(opened.ok && opened.value.doc.content).toEqual(handle.state().doc.content);
    expect(await handle.serialize()).toBe(written);
  });

  it('T-0359: 03-editor 6: WriteResult failures keep the document dirty and say why', async () => {
    const { handle, store } = make();
    handle.commands.run('block.insert.while');
    store.result = { ok: false, reason: 'denied' };
    await handle.save();
    expect(handle.status().dirty).toBe(true);
    expect(handle.chromeState().notice?.message).toBe('warning.saveDenied');
    store.result = { ok: false, reason: 'cancelled' };
    handle.commands.run('select.clear');
    await handle.save();
    expect(handle.status().dirty).toBe(true);
  });

  it('T-0360: 06-web 1: where the original cannot be written, Save is called Download', () => {
    const { handle } = make({}, memoryStore('a.ns.svg', false));
    const save = handle.commands.list().find((spec) => spec.id === 'file.save');
    const title = save?.title;
    expect(typeof title === 'function' ? title(handle.commands.context()) : title).toBe(
      'command.file.download',
    );
  });

  it('T-0361: 01-file-format 5: a file that cannot be opened is refused and the document stays', () => {
    const { handle } = make();
    handle.commands.run('block.insert.while');
    const before = handle.state().doc;
    expect(handle.open({ store: memoryStore('bad.svg'), text: '<svg></svg>' })).toBe(false);
    expect(handle.state().doc).toBe(before);
    expect(handle.chromeState().notice?.message).toBe('warning.openNoModel');
  });

  it('T-0362: coding guide 5: a broken first file opens view only, so the original is not overwritten', () => {
    const { handle } = make({ text: 'not a file' });
    expect(handle.status().readOnly).toBe(true);
    handle.commands.run('block.insert.if');
    expect(handle.status().dirty).toBe(false);
  });

  it('T-0363: 03-editor 6.3: a snapshot reopens as a dirty document', async () => {
    const { handle, store } = make();
    handle.commands.run('block.insert.case');
    const snapshot = handle.snapshot();
    const content = handle.state().doc.content;
    expect(handle.open({ store, text: null, restored: snapshot })).toBe(true);
    expect(handle.state().doc.content).toEqual(content);
    expect(handle.status().dirty).toBe(true);
    expect(handle.state().undo).toHaveLength(0);
    await handle.save();
    expect(handle.status().dirty).toBe(false);
  });

  it('T-0364: 03-editor 6.4: view only refuses edits and is reported', () => {
    const { handle } = make();
    handle.setReadOnly(true);
    expect(handle.status().readOnly).toBe(true);
    handle.commands.run('block.insert.if');
    expect(handle.status().dirty).toBe(false);
    expect(handle.chromeState().notice?.message).toBe('reason.readOnly');
  });

  it('T-0365: 03-editor 6: document settings are content, so changing one is undoable', () => {
    const { handle } = make();
    expect(handle.documentSetting('document.headStyle')).toBe('title');
    handle.setDocumentSetting('document.headStyle', 'shape');
    expect(handle.documentSetting('document.headStyle')).toBe('shape');
    handle.commands.run('edit.undo');
    expect(handle.documentSetting('document.headStyle')).toBe('title');
    handle.setDocumentSetting('document.headStyle', 'nonsense');
    expect(handle.state().undo).toHaveLength(0);
  });

  it('T-0864 · R-LAY-06 · R-LAY-07: choosing the block text language highlights the drawing and is undoable', async () => {
    const plain = createDoc();
    const doc: Doc = {
      ...plain,
      content: {
        ...plain.content,
        diagrams: plain.content.diagrams.map((diagram) => ({
          ...diagram,
          body: { blocks: [{ id: 'b1', kind: 'process', text: 'return 0' }], folds: [] },
        })),
      },
    };
    const { handle, host } = make({ doc });
    const drawing = (): string => host.querySelector('.ans-document svg')?.innerHTML ?? '';
    expect(drawing()).not.toContain('<tspan fill');
    handle.setDocumentSetting('document.textKind', 'python');
    await tick();
    expect(handle.documentSetting('document.textKind')).toBe('python');
    expect(drawing()).toContain('<tspan fill="#1f45d6">return</tspan>');
    const saved = await handle.serialize();
    expect(saved).toContain('"textKind": "python"');
    expect(saved).toContain('<tspan fill="#1f45d6">return</tspan>');
    handle.commands.run('edit.undo');
    await tick();
    expect(handle.documentSetting('document.textKind')).toBe('plain');
    expect(drawing()).not.toContain('<tspan fill');
  });

  it('T-0865 · R-LAY-06: the block text language lists every language with its screen name', () => {
    const { handle } = make();
    const spec = handle.settingsSchema.list().find((item) => item.id === 'document.textKind');
    expect(spec).toMatchObject({
      title: 'setting.textKind',
      hint: 'setting.textKind.hint',
      values: ['plain', 'c', 'cpp', 'java', 'javascript', 'python', 'bash'],
      defaultValue: 'plain',
      scope: 'document',
    });
    expect(spec?.valueTitles?.[0]).toBe('setting.textKind.plain');
  });

  it('T-0366: 03-editor 1, 3.4: keys on the diagram open the inline editor; Enter accepts', async () => {
    const { handle, host } = make();
    const canvas = host.querySelector<HTMLElement>('.ans-canvas');
    expect(canvas).not.toBeNull();
    expect(host.querySelector('.ans-document svg')).not.toBeNull();
    canvas?.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyI', bubbles: true }));
    await tick();
    const textarea = host.querySelector('textarea');
    expect(textarea?.classList.contains('ans-is-hidden')).toBe(false);
    if (textarea !== null) {
      textarea.value = 'read n';
      textarea.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    }
    await tick();
    expect(handle.state().editing).toBeNull();
    const block = handle.state().doc.content.diagrams[0]?.body.blocks[0];
    expect(block?.kind === 'process' ? block.text : null).toBe('read n');
    expect(textarea?.classList.contains('ans-is-hidden')).toBe(true);
    expect(host.querySelector('.ans-overlay')?.innerHTML).toContain('stroke-width="3"');
  });

  it("T-0367: 03-editor 3.4: a new block's text editor takes the keys at once, not a frame later", () => {
    const { handle, host } = make();
    handle.commands.run('block.insert.if');
    expect(document.activeElement).toBe(host.querySelector('textarea'));
  });

  it('T-0368: 03-editor 3.4: Ctrl+S while typing accepts the text and saves it', async () => {
    const { handle, host, store } = make();
    host
      .querySelector('.ans-canvas')
      ?.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyI', bubbles: true }));
    await tick();
    const textarea = host.querySelector('textarea');
    if (textarea !== null) {
      textarea.value = 'typed';
      textarea.dispatchEvent(
        new KeyboardEvent('keydown', { key: 's', code: 'KeyS', ctrlKey: true, bubbles: true }),
      );
    }
    await tick();
    expect(handle.state().editing).toBeNull();
    expect(store.written).toHaveLength(1);
    expect(store.written[0]).toContain('"text": "typed"');
    expect(handle.status().dirty).toBe(false);
  });

  it('T-0369: 03-editor 5: a right click on a block selects it and asks for the context menu', () => {
    const { handle, host } = make();
    const requests: { x: number; y: number }[] = [];
    handle.onContextMenu((request) => requests.push(request));
    handle.commands.run('select.clear');
    const canvas = host.querySelector('.ans-canvas');
    const box = handle.state().layout.boxes.get('b1');
    const stage = host.querySelector('.ans-stage')?.getBoundingClientRect();
    if (box === undefined || stage === undefined) {
      throw new Error('no block b1 on the stage');
    }
    canvas?.dispatchEvent(
      new MouseEvent('contextmenu', {
        clientX: stage.left + box.x + 4,
        clientY: stage.top + box.y + 4,
        bubbles: true,
        cancelable: true,
      }),
    );
    expect(handle.state().selection).toMatchObject({ kind: 'blocks', anchor: 'b1' });
    expect(requests).toHaveLength(1);
  });
});

describe('the shell asks through the editor (03-editor 6 additions)', () => {
  it('T-0370: 06-web 7: a shell message shows in the status bar', () => {
    const { handle } = make();
    handle.notify('Downloaded instead.', 'warning');
    expect(handle.chromeState().notice).toMatchObject({
      message: 'Downloaded instead.',
      level: 'warn',
    });
  });

  it('T-3710: 03-editor 2.7: a shell message without a kind is a notice that goes away', () => {
    const { handle } = make();
    handle.notify('Copied.');
    expect(handle.chromeState().notice).toMatchObject({ message: 'Copied.', level: 'info' });
  });

  it('T-0371: 06-web 2: confirm shows a dialog and resolves with the answer', async () => {
    const { handle } = make();
    const answer = handle.confirm('Restore them?', { confirm: 'Restore' });
    const dialog = handle.chromeState().dialog;
    expect(dialog).toMatchObject({ message: 'Restore them?', input: null, confirm: 'Restore' });
    dialog?.answer('');
    expect(await answer).toBe(true);
    expect(handle.chromeState().dialog).toBeNull();
  });

  it('T-1131 · UX LG6: confirm may give the modal a title of its own', async () => {
    const { handle } = make();
    const answer = handle.confirm('The link did not open.', {
      confirm: 'Copy',
      title: 'AriadneNSD',
    });
    expect(handle.chromeState().dialog).toMatchObject({ title: 'AriadneNSD', confirm: 'Copy' });
    handle.chromeState().dialog?.answer(null);
    expect(await answer).toBe(false);
    void handle.confirm('Sure?');
    expect(handle.chromeState().dialog).not.toHaveProperty('title');
  });

  it('T-0372: 06-web 1: prompt resolves with the typed text, or null when cancelled', async () => {
    const { handle } = make();
    const named = handle.prompt('File name:', 'a.ns.svg');
    expect(handle.chromeState().dialog?.input).toBe('a.ns.svg');
    handle.chromeState().dialog?.answer('b.ns.svg');
    expect(await named).toBe('b.ns.svg');
    const cancelled = handle.prompt('File name:', 'a.ns.svg');
    handle.chromeState().dialog?.answer(null);
    expect(await cancelled).toBeNull();
  });

  it('T-0373: a second dialog ends the first without an answer', async () => {
    const { handle } = make();
    const first = handle.confirm('First?');
    const second = handle.confirm('Second?');
    expect(await first).toBeNull();
    expect(handle.chromeState().dialog?.message).toBe('Second?');
    handle.chromeState().dialog?.answer('');
    expect(await second).toBe(true);
  });

  it('T-0834: US1: choose resolves with the button pressed: confirm, the third one, or cancel', async () => {
    const { handle } = make();
    const buttons = { confirm: 'Save', other: 'Discard and Open' };
    const saved = handle.choose('Save it?', buttons);
    expect(handle.chromeState().dialog).toMatchObject({
      message: 'Save it?',
      input: null,
      confirm: 'Save',
      other: 'Discard and Open',
      cancel: 'choice.cancel',
    });
    handle.chromeState().dialog?.answer('');
    expect(await saved).toBe('confirm');
    const discarded = handle.choose('Save it?', buttons);
    handle.chromeState().dialog?.answerOther();
    expect(await discarded).toBe('other');
    expect(handle.chromeState().dialog).toBeNull();
    const cancelled = handle.choose('Save it?', buttons);
    handle.chromeState().dialog?.answer(null);
    expect(await cancelled).toBe('cancel');
    // A yes/no question has no third button, and is not confirmed through it.
    const question = handle.confirm('Sure?');
    expect(handle.chromeState().dialog?.other).toBeNull();
    handle.chromeState().dialog?.answerOther();
    expect(await question).toBe(false);
  });
});

describe('a document pasted as text (R-WEB-11)', () => {
  function makePasting(text: string) {
    const host = document.createElement('div');
    document.body.append(host);
    const clipboard = memoryClipboard();
    clipboard.data = { text, json: null };
    const opened: string[] = [];
    const handle = createEditor({
      host,
      shellVersion: '0.0.0',
      settings: memorySettings(),
      appearance: { scheme: 'light', uiFont: 'sans-serif' },
      doc: { store: memoryStore(), text: null },
      fonts: fakeFonts,
      clipboard,
      pastedDocument: {
        isDocument: (pasted) => pasted.startsWith('{"format"'),
        open: (pasted) => {
          opened.push(pasted);
          return Promise.resolve();
        },
      },
    });
    handles.push(handle);
    return { handle, opened };
  }

  it('T-1402 · UX JP2: pasting a document asks in a modal titled AriadneNSD; only "Open as New Document" opens it', async () => {
    const { handle, opened } = makePasting('{"format":"ariadne-nsd"}');
    handle.commands.run('edit.paste');
    await tick();
    expect(handle.chromeState().dialog).toMatchObject({
      title: 'AriadneNSD',
      message: 'question.pastedDocument',
      confirm: 'choice.openAsNew',
      second: 'choice.pasteAsText',
      cancel: 'choice.cancel',
    });
    const before = JSON.stringify(handle.exportTarget().content);
    // Cancel, Esc or the close button, and another question in its place: nothing happens.
    const closings = [
      () => handle.chromeState().dialog?.answer(null),
      () => handle.chromeState().dialog?.dismiss(),
      () => void handle.confirm('Another question'),
    ];
    for (const close of closings) {
      close();
      await tick();
      expect(opened).toEqual([]);
      expect(JSON.stringify(handle.exportTarget().content)).toBe(before);
      handle.commands.run('edit.paste');
      await tick();
      expect(handle.chromeState().dialog?.message).toBe('question.pastedDocument');
    }
    handle.chromeState().dialog?.answer('');
    await tick();
    expect(opened).toEqual(['{"format":"ariadne-nsd"}']);
  });

  it('T-1403 · UX JP2 · UX PS1: with nothing selected the same question comes, and "Paste as Text" answers it', async () => {
    const { handle, opened } = makePasting('{"format":"ariadne-nsd"}');
    handle.commands.run('select.clear');
    expect(handle.state().selection).toBeNull();
    handle.commands.run('edit.paste');
    await tick();
    const before = JSON.stringify(handle.exportTarget().content);
    const dialog = handle.chromeState().dialog;
    expect(dialog).toMatchObject({
      message: 'question.pastedDocument',
      second: 'choice.pasteAsText',
    });
    dialog?.answerSecond?.();
    await tick();
    expect(handle.chromeState().dialog).toBeNull();
    expect(opened).toEqual([]);
    const after = JSON.stringify(handle.exportTarget().content);
    expect(after).not.toBe(before);
    expect(after).toContain('ariadne-nsd');
  });

  it('T-1404 · UX JP3: prompt may have a title, a confirm button and a box of several lines', async () => {
    const { handle } = make();
    const answer = handle.prompt('Paste it:', '', {
      title: 'Open from Pasted JSON',
      confirm: 'Open',
      isMultiline: true,
    });
    expect(handle.chromeState().dialog).toMatchObject({
      title: 'Open from Pasted JSON',
      confirm: 'Open',
      input: '',
      isMultiline: true,
    });
    handle.chromeState().dialog?.answer('{}');
    expect(await answer).toBe('{}');
    void handle.prompt('File name:', 'a.ns.svg');
    expect(handle.chromeState().dialog).not.toHaveProperty('isMultiline');
  });

  it('T-3734 · UX BC1: select resolves the ticked ids, or null when cancelled', async () => {
    const { handle } = make();
    const checks = [
      { id: 'a', title: 'A', detail: '3', isChecked: true },
      { id: 'b', title: 'B', isChecked: false },
    ];
    const answer = handle.select('Which?', checks, { title: 'Clear', confirm: 'Do it' });
    expect(handle.chromeState().dialog).toMatchObject({ title: 'Clear', confirm: 'Do it', checks });
    handle.chromeState().dialog?.answerChecks?.(['b']);
    expect(await answer).toEqual(['b']);
    expect(handle.chromeState().dialog).toBeNull();
    const cancelled = handle.select('Which?', checks);
    handle.chromeState().dialog?.answer(null);
    expect(await cancelled).toBeNull();
    const closed = handle.select('Which?', checks);
    handle.chromeState().dialog?.dismiss();
    expect(await closed).toBeNull();
  });
});

describe('the header shape (R-LAY-10, UX HS1)', () => {
  it('T-0374 · UX HS1: the shape chosen last is remembered and new documents start with it', () => {
    const values: Record<string, unknown> = {};
    const settings = memorySettings(values);
    const { handle } = make({}, memoryStore(), settings);
    expect(handle.documentSetting('document.headStyle')).toBe('title');
    expect(
      handle.settingsSchema.list().find((spec) => spec.id === 'document.headStyle'),
    ).toMatchObject({ scope: 'document', values: ['title', 'shape'] });
    handle.setDocumentSetting('document.headStyle', 'shape');
    expect(values[settingIds.headStyle]).toBe('shape');
    handle.open({ store: memoryStore(), text: null });
    expect(handle.documentSetting('document.headStyle')).toBe('shape');
    const second = make({}, memoryStore(), settings).handle;
    expect(second.documentSetting('document.headStyle')).toBe('shape');
  });

  it('T-0375 · UX HS1: opening a file keeps its own shape and does not change the remembered one', async () => {
    const values: Record<string, unknown> = { [settingIds.headStyle]: 'title' };
    const { handle } = make({}, memoryStore(), memorySettings(values));
    handle.setDocumentSetting('document.headStyle', 'shape');
    const svg = await handle.serialize();
    values[settingIds.headStyle] = 'title';
    expect(handle.open({ store: memoryStore(), text: svg })).toBe(true);
    expect(handle.documentSetting('document.headStyle')).toBe('shape');
    expect(values[settingIds.headStyle]).toBe('title');
  });
});

describe('the picker (interaction rules "호출 블록")', () => {
  it('T-0376 · R-BLK-07: inserting a call block asks in the chrome state; the answer inserts', async () => {
    const { handle } = make();
    // A new Method takes the place of the blank diagram (invariant 7); its first block, then a c.
    handle.commands.run('diagram.newMethod');
    handle.commands.run('select.down');
    expect(handle.chromeState().picker).toBeNull();
    handle.commands.run('block.insert.call');
    const asked = handle.chromeState().picker;
    expect(asked?.items.map((item) => item.title)).toEqual([
      'Method 1',
      'picker.newMethod',
      'picker.namedCall',
    ]);
    asked?.choose(0);
    await tick();
    expect(handle.chromeState().picker).toBeNull();
    const calls = handle
      .state()
      .doc.content.diagrams.flatMap((d) => d.body.blocks)
      .filter((b) => b.kind === 'call');
    expect(calls).toHaveLength(1);
  });
});

describe('the inline editor on headers and call blocks (03-editor 3.4)', () => {
  const twoEvents = (): Doc => ({
    content: {
      settings: { textKind: 'plain', theme: 'default', headStyle: 'shape', locale: 'en' },
      diagrams: [
        {
          id: 'd1',
          head: { kind: 'event', text: 'a' },
          body: {
            blocks: [
              {
                id: 'b1',
                kind: 'call',
                target: { kind: 'local', diagram: 'd2' },
                args: 'x',
                result: '',
                siteFolds: [],
              },
            ],
            folds: [],
          },
        },
        {
          id: 'd2',
          head: { kind: 'method', text: 'b(x)' },
          body: { blocks: [{ id: 'b2', kind: 'process', text: 'p' }], folds: [] },
        },
      ],
    },
    view: { folded: [], opened: [], bands: true, comments: true, resultSymbol: '←' },
  });
  const key = (target: Element | null, init: KeyboardEventInit): void => {
    target?.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, ...init }));
  };

  it('T-0377: interaction rules "Event 헤더": a clashing name reopens the field; Esc there puts it back', async () => {
    const { handle, host } = make({ doc: twoEvents() });
    const canvas = host.querySelector('.ans-canvas');
    key(canvas, { code: 'KeyJ' });
    expect(handle.state().selection).toEqual({ kind: 'head', diagram: 'd1' });
    key(canvas, { key: 'Enter', code: 'Enter' });
    await tick();
    const textarea = host.querySelector('textarea');
    if (textarea === null) throw new Error('no inline editor');
    textarea.value = 'b(x)';
    key(textarea, { key: 'Enter' });
    await tick();
    expect(handle.state().editing?.isRejected).toBe(true);
    expect(host.querySelector('.ans-field-frame')?.classList.contains('ans-is-rejected')).toBe(
      true,
    );
    expect(textarea.classList.contains('ans-is-hidden')).toBe(false);
    key(textarea, { key: 'Escape' });
    await tick();
    expect(handle.state().editing).toBeNull();
    expect(handle.state().doc.content.diagrams[0]?.head?.text).toBe('a');
  });

  it('T-0378: 08-keymap: Tab moves between the arguments and the result of a call block', async () => {
    const { handle, host } = make({ doc: twoEvents() });
    const canvas = host.querySelector('.ans-canvas');
    key(canvas, { code: 'KeyJ' });
    key(canvas, { code: 'KeyJ' });
    key(canvas, { key: 'Enter', code: 'Enter' });
    await tick();
    const textarea = host.querySelector('textarea');
    if (textarea === null) throw new Error('no inline editor');
    expect(textarea.placeholder).toBe('Arguments');
    textarea.value = 'list';
    key(textarea, { key: 'Tab' });
    await tick();
    expect(textarea.placeholder).toBe('Result');
    textarea.value = 'r';
    key(textarea, { key: 'Enter' });
    await tick();
    expect(handle.state().doc.content.diagrams[0]?.body.blocks[0]).toMatchObject({
      args: 'list',
      result: 'r',
    });
    expect(handle.state().undo).toHaveLength(1);
  });
});

describe('rarer parts of the shell contract (03-editor 6)', () => {
  /** Settings that tell their listeners, like a shell's. */
  const liveSettings = (values: Record<string, unknown> = {}): SettingsStore => {
    const listeners = new Set<(key: string) => void>();
    return {
      // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- the contract's shape
      get: <T>(key: string) => values[key] as T | undefined,
      set: (key, value) => {
        values[key] = value;
        for (const listener of [...listeners]) listener(key);
      },
      onChange: (listener) => {
        listeners.add(listener);
        return () => {
          listeners.delete(listener);
        };
      },
    };
  };

  const pressA = (host: HTMLElement): void => {
    host
      .querySelector('.ans-canvas')
      ?.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', code: 'KeyA', bubbles: true }));
  };

  it.each([
    ['{"format":"ariadne-nsd","version":0}', 'warning.openPrototype'],
    ['{"format":"ariadne-nsd","version":999}', 'warning.openNewerVersion'],
    ['not json', 'warning.openDamaged'],
  ])('T-0728: 01-file-format 5: a local backup %s is refused with %s', (restored, expected) => {
    const { handle } = make();
    const before = handle.state().doc;
    expect(handle.open({ store: memoryStore(), text: null, restored })).toBe(false);
    expect(handle.state().doc).toBe(before);
    expect(handle.chromeState().notice?.message).toBe(expected);
  });

  it('T-0729: 03-editor 6.4: saving while view only is denied without writing', async () => {
    const { handle, store } = make();
    handle.setReadOnly(true);
    expect(await handle.save()).toEqual({ ok: false, reason: 'denied', detail: 'view only' });
    expect(store.written).toHaveLength(0);
  });

  it('T-0730: 03-editor 6: a failed write keeps the document dirty and says so', async () => {
    const { handle, store } = make();
    handle.commands.run('block.insert.while');
    store.result = { ok: false, reason: 'failed', detail: 'disk full' };
    await handle.save();
    expect(handle.status().dirty).toBe(true);
    expect(handle.chromeState().notice?.message).toBe('warning.saveFailed');
  });

  it('T-0731: 03-editor 6: Save As writes, marks the document saved and names the file', async () => {
    const { handle, store } = make();
    handle.commands.run('block.insert.while');
    handle.commands.run('file.saveAs');
    await tick();
    expect(store.written).toHaveLength(1);
    expect(handle.status().dirty).toBe(false);
    expect(handle.chromeState().notice?.message).toEqual({
      key: 'notice.saved',
      params: { name: 'test.ns.svg' },
    });
  });

  it('T-0732: 03-editor 6.4: Save As while view only writes a copy and leaves the document dirty', async () => {
    const { handle, store } = make();
    handle.commands.run('block.insert.while');
    handle.setReadOnly(true);
    handle.commands.run('file.saveAs');
    await tick();
    expect(store.written).toHaveLength(1);
    expect(handle.status().dirty).toBe(true);
  });

  it('T-0733: 03-editor 6.2: listeners stop when their returned function is called', () => {
    const { handle } = make();
    const seen = { change: 0, chrome: 0, status: 0 };
    const stops = [
      handle.onChange(() => (seen.change += 1)),
      handle.onChromeState(() => (seen.chrome += 1)),
      handle.onStatus(() => (seen.status += 1)),
      handle.onContextMenu(() => undefined),
    ];
    handle.commands.run('block.insert.while');
    expect(seen.change).toBeGreaterThan(0);
    expect(seen.chrome).toBeGreaterThan(0);
    expect(seen.status).toBeGreaterThan(0);
    for (const stop of stops) stop();
    const before = { ...seen };
    handle.commands.run('block.insert.if');
    expect(seen).toEqual(before);
  });

  it('T-0734 · UX W5: every document setting can be read; unknown ones and unknown values do nothing', () => {
    const { handle } = make();
    expect(handle.documentSetting('document.textKind')).toBe('plain');
    expect(handle.documentSetting('document.theme')).toBe('default');
    expect(handle.documentSetting('nope')).toBeUndefined();
    handle.setDocumentSetting('document.theme', 'midnight');
    handle.setDocumentSetting('document.textKind', 'markdown');
    handle.setDocumentSetting('nope', 'x');
    expect(handle.state().undo).toHaveLength(0);
    handle.setDocumentSetting('document.theme', 'default');
    handle.setDocumentSetting('document.textKind', 'plain');
    expect(handle.documentSetting('document.theme')).toBe('default');
    expect(handle.documentSetting('document.textKind')).toBe('plain');
  });

  it('T-0978 · R-LAY-08 · UX TM3: choosing a theme redraws the paper and the inline editor in it, and is undoable', async () => {
    const { handle, host } = make();
    const canvas = host.querySelector<HTMLElement>('.ans-canvas');
    const paper = (): string | null | undefined =>
      host.querySelector('.ans-document rect')?.getAttribute('fill');
    expect(paper()).toBe('#ffffff');
    handle.setDocumentSetting('document.theme', 'dark');
    expect(handle.documentSetting('document.theme')).toBe('dark');
    expect(handle.status().dirty).toBe(true);
    expect(handle.state().doc.content.settings.theme).toBe('dark');
    handle.commands.run('edit.undo');
    expect(handle.documentSetting('document.theme')).toBe('default');
    handle.commands.run('edit.redo');
    expect(handle.documentSetting('document.theme')).toBe('dark');
    await tick();
    expect(canvas?.dataset.theme).toBe('dark');
    expect(paper()).toBe('#171a21');
    expect(canvas?.style.getPropertyValue('--ans-field-paper')).toBe('#171a21');
    expect(canvas?.style.getPropertyValue('--ans-edit-field')).toBe('#f08a4b');
  });

  it('T-0979 · R-LAY-08: the document settings list every theme, light first', () => {
    const { handle } = make();
    const spec = handle.settingsSchema.list().find((s) => s.id === 'document.theme');
    expect(spec?.scope).toBe('document');
    expect(spec?.values).toEqual(['default', 'dark', 'high-contrast', 'print']);
    expect(spec?.valueTitles).toEqual([
      'setting.theme.default',
      'setting.theme.dark',
      'setting.theme.high-contrast',
      'setting.theme.print',
    ]);
  });

  it('T-0735: 03-editor 6.4: a document setting is not changed while view only', () => {
    const { handle } = make();
    handle.setReadOnly(true);
    handle.setDocumentSetting('document.headStyle', 'shape');
    expect(handle.documentSetting('document.headStyle')).toBe('title');
    expect(handle.chromeState().notice?.message).toBe('reason.readOnly');
  });

  it('T-0814: ADR-0041: changing the screen language leaves the fixed words in the language of the document', async () => {
    const settings = liveSettings();
    const { handle } = make({}, memoryStore(), settings);
    handle.commands.run('block.insert.if');
    handle.commands.run('select.clear');
    expect(await handle.serialize()).toContain('>true</text>');
    settings.set(settingIds.locale, 'ko');
    const svg = await handle.serialize();
    expect(svg).toContain('>true</text>');
    expect(svg).not.toContain('참');
  });

  it('T-0737 · UX K1: the key hint shows after 0.4 s on the real timers, unless turned off', async () => {
    const shown = make();
    pressA(shown.host);
    expect(shown.handle.chromeState().pendingKeys).toBe('a');
    expect(shown.handle.chromeState().isKeyHintShown).toBe(false);
    await new Promise((resolve) => setTimeout(resolve, 450));
    expect(shown.handle.chromeState().isKeyHintShown).toBe(true);

    const off = make({}, memoryStore(), memorySettings({ [settingIds.keyHint]: false }));
    pressA(off.host);
    await new Promise((resolve) => setTimeout(resolve, 450));
    expect(off.handle.chromeState().isKeyHintShown).toBe(false);
  });

  it('T-0738: 03-editor 1.1: the zoom commands go through the view', () => {
    const { handle } = make();
    handle.commands.run('view.zoom.in');
    expect(handle.state().zoom).toBe(1.1);
    expect(handle.chromeState().zoom).toBe(1.1);
  });

  it('T-0739: an answer to a dialog that was already replaced is ignored', async () => {
    const { handle } = make();
    void handle.confirm('First?');
    const first = handle.chromeState().dialog;
    const second = handle.confirm('Second?');
    first?.answer('');
    expect(handle.chromeState().dialog?.message).toBe('Second?');
    handle.chromeState().dialog?.answer(null);
    expect(await second).toBe(false);
  });

  it('T-0740: interaction rules "호출 블록": opening a document closes the list; a late or out-of-range answer inserts nothing', async () => {
    const { handle } = make();
    const calls = () =>
      handle
        .state()
        .doc.content.diagrams.flatMap((d) => d.body.blocks)
        .filter((b) => b.kind === 'call');
    handle.commands.run('diagram.newMethod');
    handle.commands.run('select.down');
    handle.commands.run('block.insert.call');
    const stale = handle.chromeState().picker;
    expect(handle.open({ store: memoryStore(), text: null })).toBe(true);
    expect(handle.chromeState().picker).toBeNull();
    stale?.choose(0);
    await tick();
    expect(calls()).toHaveLength(0);
    handle.commands.run('diagram.newMethod');
    handle.commands.run('select.down');
    handle.commands.run('block.insert.call');
    handle.chromeState().picker?.choose(9);
    await tick();
    expect(handle.chromeState().picker).toBeNull();
    expect(calls()).toHaveLength(0);
  });
});

describe('the drawing language in the document (ADR-0041)', () => {
  const proc = (id: string): Block => ({ id, kind: 'process', text: '' });
  /** An editor whose screen language is `locale`. */
  const makeIn = (locale: Locale, doc: Partial<OpenedDocument> = {}) =>
    make(doc, memoryStore(), memorySettings({ [settingIds.locale]: locale })).handle;

  /** A saved file with an If whose branch labels are left as they are. */
  const fileWithIf = async (locale: Locale): Promise<string> => {
    const handle = makeIn(locale);
    handle.commands.run('block.insert.if');
    handle.commands.run('select.clear');
    return handle.serialize();
  };

  /** The same file as written before ADR-0041: no `locale` in the settings. */
  const withoutLocale = (svg: string): string => svg.replace(/,\n {4}"locale": "\w+"/, '');

  it('T-0815: a new document starts in the screen language of its creator, and draws its fixed words in it', async () => {
    const korean = await fileWithIf('ko');
    expect(korean).toContain('"locale": "ko"');
    expect(korean).toContain('>참</text>');
    expect(korean).toContain('>거짓</text>');
    const english = await fileWithIf('en');
    expect(english).toContain('"locale": "en"');
    expect(english).toContain('>true</text>');
  });

  it('T-0816 · R-FMT-03 · QA-03: the same model saves to the same bytes under either screen language', async () => {
    const file = await fileWithIf('ko');
    for (const screen of ['en', 'ko'] as const) {
      const handle = makeIn(screen, { text: file });
      expect(handle.documentSetting('document.locale')).toBe('ko');
      expect(await handle.serialize()).toBe(file);
    }
  });

  it('T-0817: a file without a drawing language opens in the screen language and the next save writes it', async () => {
    const old = withoutLocale(await fileWithIf('en'));
    expect(old).not.toContain('"locale"');
    const handle = makeIn('ko', { text: old });
    expect(handle.status().dirty).toBe(false);
    expect(handle.documentSetting('document.locale')).toBe('ko');
    const saved = await handle.serialize();
    expect(saved).toContain('"locale": "ko"');
    expect(saved).toContain('>참</text>');
  });

  it('T-0818: UX W5 · Q9: changing the drawing language redraws the picture, and undo puts it back', async () => {
    const handle = makeIn('en');
    handle.commands.run('block.insert.if');
    handle.commands.run('select.clear');
    const undoBefore = handle.state().undo.length;
    handle.setDocumentSetting('document.locale', 'ko');
    expect(handle.documentSetting('document.locale')).toBe('ko');
    expect(handle.state().undo).toHaveLength(undoBefore + 1);
    expect(await handle.serialize()).toContain('>참</text>');
    handle.commands.run('edit.undo');
    expect(handle.documentSetting('document.locale')).toBe('en');
    expect(await handle.serialize()).toContain('>true</text>');
    handle.setDocumentSetting('document.locale', 'fr');
    expect(handle.documentSetting('document.locale')).toBe('en');
  });

  it('T-0819: an edited branch label stays as typed; one left empty shows the fixed word of the document', async () => {
    const created = createDoc({ locale: 'ko' });
    const doc: Doc = {
      ...created,
      content: {
        ...created.content,
        diagrams: [
          {
            id: 'd1',
            head: null,
            body: {
              blocks: [
                {
                  id: 'b1',
                  kind: 'if',
                  text: 'x',
                  yes: { id: 'r1', label: 'yes!', body: { blocks: [proc('b2')], folds: [] } },
                  no: { id: 'r2', body: { blocks: [proc('b3')], folds: [] } },
                },
              ],
              folds: [],
            },
          },
        ],
      },
    };
    const handle = makeIn('en', { doc });
    const svg = await handle.serialize();
    expect(svg).toContain('>yes!</text>');
    expect(svg).toContain('>거짓</text>');
    expect(svg).not.toContain('>false</text>');
  });

  it('T-0820: the setting is listed for the document settings, after the block text language', () => {
    const handle = makeIn('en');
    const specs = handle.settingsSchema.list().filter((spec) => spec.scope === 'document');
    expect(specs.map((spec) => spec.id)).toEqual([
      'document.textKind',
      'document.locale',
      'document.ifLabels',
      'document.headStyle',
      'document.textOutlines',
      'document.resultSymbol',
      'document.theme',
    ]);
    expect(specs[1]).toMatchObject({
      title: 'setting.documentLocale',
      hint: 'setting.documentLocale.hint',
      values: ['en', 'ko', 'de'],
      valueTitles: ['setting.uiLocale.en', 'setting.uiLocale.ko', 'setting.uiLocale.de'],
    });
  });

  it('T-1562 · R-NFR-04: a German screen starts a German document and draws ja · nein and sonst, as in DIN 66261', async () => {
    const german = await fileWithIf('de');
    expect(german).toContain('"locale": "de"');
    expect(german).toContain('>ja</text>');
    expect(german).toContain('>nein</text>');
    const handle = makeIn('de');
    handle.commands.run('block.insert.case');
    handle.commands.run('select.clear');
    expect(await handle.serialize()).toContain('>sonst</text>');
  });

  it('T-4081 · R-NFR-04: a German document writes wahr · falsch on its Ifs once asked, as one undo step', async () => {
    const handle = makeIn('de');
    handle.commands.run('block.insert.if');
    expect(handle.documentSetting('document.ifLabels')).toBe('ja-nein');
    handle.setDocumentSetting('document.ifLabels', 'wahr-falsch');
    expect(handle.documentSetting('document.ifLabels')).toBe('wahr-falsch');
    const truth = await handle.serialize();
    expect(truth).toContain('"ifLabels": "wahr-falsch"');
    expect(truth).toContain('>wahr</text>');
    expect(truth).toContain('>falsch</text>');
    expect(truth).not.toContain('>nein</text>');
    handle.commands.run('edit.undo');
    const answer = await handle.serialize();
    expect(answer).not.toContain('ifLabels');
    expect(answer).toContain('>nein</text>');
    handle.setDocumentSetting('document.ifLabels', 'yes-no');
    expect(handle.documentSetting('document.ifLabels')).toBe('ja-nein');
  });
});

describe('another document opens while one is being saved (BUG-27)', () => {
  /** An editor whose first save waits for the fonts until `loaded` is called. */
  function makeSlowToSave() {
    let loaded = (): void => undefined;
    const loading = new Promise<void>((resolve) => {
      loaded = resolve;
    });
    const made = make({}, memoryStore('a.ns.svg'), memorySettings(), async () => {
      await loading;
      return fakeFonts();
    });
    return { ...made, loaded };
  }

  const contentOf = (svg: string | undefined) => {
    const opened = openSvgFile(svg ?? '');
    return opened.ok ? opened.value.doc.content : null;
  };

  it('T-3537 · BUG-27: a save writes to the place of the document it began with, and the new one stays as it was', async () => {
    const { handle, store, loaded } = makeSlowToSave();
    handle.commands.run('block.insert.if');
    const edited = handle.state().doc.content;
    const saving = handle.save();
    const next = memoryStore('b.ns.svg');
    handle.open({ store: next, text: null });
    loaded();
    expect(await saving).toEqual({ ok: true, name: 'a.ns.svg' });
    expect(next.written).toEqual([]);
    expect(store.written).toHaveLength(1);
    expect(contentOf(store.written[0])).toEqual(edited);
    // The new document is neither saved nor changed by it.
    expect(handle.status()).toMatchObject({ name: 'b.ns.svg', dirty: false });
    handle.commands.run('block.insert.while');
    expect(handle.status().dirty).toBe(true);
  });

  it('T-3539 · BUG-27: when the same place shows another content by then, the older content is not written over it', async () => {
    const { handle, store, loaded } = makeSlowToSave();
    const saving = handle.save();
    // As when the file changed outside and the shell shows it again.
    handle.open({ store, text: null });
    loaded();
    expect(await saving).toMatchObject({ ok: false, reason: 'cancelled' });
    expect(store.written).toEqual([]);
    expect(handle.status().dirty).toBe(false);
  });
});

describe('a document that is only on the screen (BUG-28)', () => {
  it('T-3540 · BUG-28: markUnsaved makes an unedited document unsaved until it is saved; undo does not take it back', async () => {
    const { handle } = make();
    const seen: boolean[] = [];
    handle.onStatus((status) => seen.push(status.dirty));
    handle.markUnsaved();
    expect(handle.status().dirty).toBe(true);
    expect(seen).toEqual([true]);
    handle.commands.run('block.insert.while');
    handle.commands.run('edit.undo');
    expect(handle.status().dirty).toBe(true);
    await handle.save();
    expect(handle.status().dirty).toBe(false);
  });
});
