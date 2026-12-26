// @vitest-environment happy-dom
// The NS diagram tab with a fake Obsidian (src/testing/fake-obsidian.ts) and the real editor and
// fonts: opening, auto save, saving on close, and changes made outside the tab (04-obsidian-plugin 4).
import type { Doc } from '@ariadne-nsd/core';
import { loadAllLocales, openSvgFile } from '@ariadne-nsd/core';
import type { Appearance } from '@ariadne-nsd/editor';
import { documentSettingIds, examples, settingIds } from '@ariadne-nsd/editor';
import type { TFile as ObsidianFile, WorkspaceLeaf as ObsidianLeaf } from 'obsidian';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { version as manifestVersion } from '../manifest.json';
import { createSaveFonts } from './fonts';
import { NsDiagramView } from './ns-view';
import { createPluginSettings } from './plugin-settings';
import type { TFile } from './testing/fake-obsidian';
import { FakeVault, WorkspaceLeaf, notices } from './testing/fake-obsidian';

const appearance: Appearance = { scheme: 'light', uiFont: 'sans-serif' };
const fonts = createSaveFonts();

beforeAll(async () => {
  await loadAllLocales();
});

afterEach(() => {
  vi.useRealTimers();
  notices.length = 0;
});

function setUp(
  text: string,
  stored: Record<string, unknown> = {},
  example: Doc | null = null,
  saveFonts = fonts,
) {
  const vault = new FakeVault();
  const file = vault.add('d/flow.ns.svg', text);
  const leaf = new WorkspaceLeaf({ vault });
  const closed: string[] = [];
  const started: unknown[] = [];
  const newFiles: { readonly name: string; readonly beside: string }[] = [];
  const view = new NsDiagramView(leaf as unknown as ObsidianLeaf, {
    settings: createPluginSettings({ settings: stored }, () => undefined),
    locale: () => 'en',
    onLocale: () => () => undefined,
    appearance: () => appearance,
    onAppearance: () => () => undefined,
    fonts: saveFonts,
    log: () => undefined,
    editorStarted: (handle) => started.push(handle),
    fileClosed: (closedFile) => {
      closed.push(closedFile.path);
      return Promise.resolve();
    },
    openExample: (_doc, name, beside) => {
      newFiles.push({ name, beside: beside.path });
      return Promise.resolve();
    },
    takeExample: () => example,
  });
  const viewFile = file as unknown as ObsidianFile;
  (view as unknown as { file: TFile }).file = file;
  return { vault, file, viewFile, view, closed, started, leaf, newFiles };
}

/** An edit that marks the document dirty: the drawing's header shape. */
function edit(view: NsDiagramView): void {
  const handle = view.handle;
  if (handle === null) {
    throw new Error('no editor');
  }
  const next = handle.documentSetting(documentSettingIds.headStyle) === 'shape' ? 'title' : 'shape';
  handle.setDocumentSetting(documentSettingIds.headStyle, next);
}

describe('the NS diagram tab (04-obsidian-plugin 1 · 4)', () => {
  it('T-2581: an empty file opens as a new diagram with the editor UI, nothing written', async () => {
    const { view, viewFile, vault, started } = setUp('');
    await view.onLoadFile(viewFile);
    expect(view.handle?.status().dirty).toBe(false);
    // React renders the editor UI a tick after `onLoadFile`.
    await vi.waitFor(() => {
      expect(view.contentEl.querySelector('.ans-app')).not.toBeNull();
    });
    expect(started).toHaveLength(1);
    expect(vault.writes).toEqual([]);
    await view.onUnloadFile(viewFile);
  });

  it('T-3502: a tab moved to a window of its own takes the editor’s CSS there, once', async () => {
    const { view, viewFile } = setUp('');
    await view.onLoadFile(viewFile);
    const styledHere = document.adoptedStyleSheets.length;
    expect(styledHere).toBeGreaterThan(0);
    const other = document.implementation.createHTMLDocument('popout');
    const popout = { document: other } as unknown as Window;
    const tab = view as unknown as { moveToWindow: (win: Window) => void };
    tab.moveToWindow(popout);
    tab.moveToWindow(popout);
    expect(other.adoptedStyleSheets).toHaveLength(1);
    expect(document.adoptedStyleSheets).toHaveLength(styledHere);
    await view.onUnloadFile(viewFile);
  });

  it('T-2582: an edit is saved 2 s later as an .ns.svg, and closing reports the file', async () => {
    const { view, viewFile, vault, closed } = setUp('');
    await view.onLoadFile(viewFile);
    vi.useFakeTimers();
    edit(view);
    expect(vault.writes).toEqual([]);
    await vi.advanceTimersByTimeAsync(2000);
    vi.useRealTimers();
    // The first save unpacks the fonts and the wasm, which takes over a second on a busy computer.
    await vi.waitFor(
      () => {
        expect(vault.writes).toHaveLength(1);
      },
      { timeout: 4000 },
    );
    expect(vault.writes[0]?.text).toContain('<svg');
    expect(view.handle?.status().dirty).toBe(false);
    await view.onUnloadFile(viewFile);
    expect(closed).toEqual(['d/flow.ns.svg']);
    expect(view.handle).toBeNull();
    expect(vault.writes).toHaveLength(1);
  });

  it('T-2583: with auto save off, closing the tab still saves', async () => {
    const { view, viewFile, vault } = setUp('', { [settingIds.autoSave]: false });
    await view.onLoadFile(viewFile);
    edit(view);
    await view.onUnloadFile(viewFile);
    expect(vault.writes).toHaveLength(1);
  });

  it('T-2584: its own write is not a change from outside; another one reloads a clean tab', async () => {
    const { view, viewFile, vault, file } = setUp('');
    await view.onLoadFile(viewFile);
    edit(view);
    await view.onUnloadFile(viewFile);
    const saved = vault.texts.get(file.path) ?? '';
    // Open the saved file again, then hear about our own write: nothing happens.
    await view.onLoadFile(viewFile);
    const before = view.handle?.status().revision;
    await view.fileModified(viewFile);
    expect(view.handle?.status().revision).toBe(before);
    // Another program writes the empty-diagram file: the clean tab shows it.
    vault.texts.set(file.path, saved.replace('</svg>', '<!-- pulled --></svg>'));
    const opened = vi.spyOn(view.handle ?? { open: () => true }, 'open');
    await view.fileModified(viewFile);
    expect(opened).toHaveBeenCalledTimes(1);
    expect(notices).toEqual([]);
    await view.onUnloadFile(viewFile);
  });

  it('T-2585: a change from outside while edits are unsaved is not loaded; the user is told', async () => {
    const { view, viewFile, vault, file } = setUp('', { [settingIds.autoSave]: false });
    await view.onLoadFile(viewFile);
    edit(view);
    vault.texts.set(file.path, '<svg xmlns="http://www.w3.org/2000/svg"/>');
    await view.fileModified(viewFile);
    expect(view.handle?.status().dirty).toBe(true);
    expect(notices.join('\n')).toContain('flow.ns.svg');
    await view.onUnloadFile(viewFile);
  });

  it('T-3538 · BUG-27: a save still running when the tab shows another file writes its own file', async () => {
    let loaded = (): void => undefined;
    const loading = new Promise<void>((resolve) => {
      loaded = resolve;
    });
    const { view, viewFile, vault, file } = setUp('', {}, null, async () => {
      await loading;
      return fonts();
    });
    await view.onLoadFile(viewFile);
    // Ctrl+S without an edit: closing has nothing to save, so it does not wait for this one.
    const saving = view.handle?.save();
    await view.onUnloadFile(viewFile);
    const next = vault.add('d/next.ns.svg', '');
    (view as unknown as { file: TFile }).file = next;
    await view.onLoadFile(next as unknown as ObsidianFile);
    loaded();
    expect(await saving).toEqual({ ok: true, name: 'flow.ns.svg' });
    expect(vault.writes.map((write) => write.path)).toEqual([file.path]);
    expect(vault.texts.get(next.path)).toBe('');
    await view.onUnloadFile(next as unknown as ObsidianFile);
  });

  it('T-2950 · ADR-0063: the editor gets the plugin’s own version, the one in manifest.json, and Help has no What’s New', async () => {
    const { view, viewFile } = setUp('');
    await view.onLoadFile(viewFile);
    expect(view.handle?.shellVersion).toBe(manifestVersion);
    // The UI registers its own commands (Help among them) in one effect after the editor UI renders,
    // so wait for that registration itself, not for the UI's element: under load the effect runs later.
    const ids = (): string[] => view.handle?.commands.list().map((command) => command.id) ?? [];
    await vi.waitFor(() => {
      expect(ids()).toContain('help.about');
    });
    expect(ids()).not.toContain('help.whatsNew');
    await view.onUnloadFile(viewFile);
  });
});

describe('the examples in the NS diagram tab (R-EDIT-25, 04-obsidian-plugin 2)', () => {
  const mergeSort = (): Doc => {
    const example = examples.find((item) => item.id === 'merge-sort');
    if (example === undefined) throw new Error('no example');
    return example.build({ headStyle: 'title', locale: 'en' });
  };

  /** A saved merge sort, as a file the user already has. */
  async function savedText(): Promise<string> {
    const { view, viewFile, vault, file } = setUp('');
    await view.onLoadFile(viewFile);
    await view.openExample('merge-sort');
    await view.onUnloadFile(viewFile);
    return vault.texts.get(file.path) ?? '';
  }

  it('T-3517: in a diagram nothing was drawn in, the example fills that file and is written at once, also with auto save off', async () => {
    const { view, viewFile, vault, newFiles } = setUp('', { [settingIds.autoSave]: false });
    await view.onLoadFile(viewFile);
    await view.openExample('merge-sort');
    expect(newFiles).toEqual([]);
    expect(vault.writes.map((write) => write.path)).toEqual(['d/flow.ns.svg']);
    expect(openSvgFile(vault.writes[0]?.text ?? '').ok).toBe(true);
    expect(vault.writes[0]?.text).toContain('merge');
    expect(view.handle?.status().dirty).toBe(false);
    await view.onUnloadFile(viewFile);
    expect(vault.writes).toHaveLength(1);
  });

  it('T-3518: in a file with a drawing, the example becomes a new file beside it, and this one is neither shown differently nor written', async () => {
    const text = await savedText();
    const { view, viewFile, vault, newFiles } = setUp(text);
    await view.onLoadFile(viewFile);
    const before = view.handle?.status();
    await view.openExample('quicksort');
    expect(newFiles).toEqual([{ name: 'Quicksort', beside: 'd/flow.ns.svg' }]);
    expect(view.handle?.status()).toEqual(before);
    await view.onUnloadFile(viewFile);
    expect(vault.writes).toEqual([]);
    expect(vault.texts.get('d/flow.ns.svg')).toBe(text);
  });

  it('T-3519: edits not saved yet count as a drawing: the example goes to a new file and the edits are saved', async () => {
    const { view, viewFile, vault, newFiles } = setUp('', { [settingIds.autoSave]: false });
    await view.onLoadFile(viewFile);
    edit(view);
    await view.openExample('merge-sort');
    expect(newFiles).toHaveLength(1);
    expect(view.handle?.status().dirty).toBe(true);
    await view.onUnloadFile(viewFile);
    expect(vault.writes).toHaveLength(1);
    expect(vault.writes[0]?.text).not.toContain('merge');
  });

  it('T-3520: a new file made for an example opens with it and is written without an edit, before its tab reports that it closed', async () => {
    const { view, viewFile, vault, closed } = setUp('', {}, mergeSort());
    await view.onLoadFile(viewFile);
    // Closed at once, while the first write still runs: an empty file would go to the trash.
    const unloading = view.onUnloadFile(viewFile);
    expect(closed).toEqual([]);
    await unloading;
    expect(closed).toEqual(['d/flow.ns.svg']);
    expect(vault.writes).toHaveLength(1);
    expect(vault.texts.get('d/flow.ns.svg')).toContain('merge');
  });

  it('T-3521: when writing the example fails, the user is told and closing the tab tries again', async () => {
    const { view, viewFile, vault } = setUp('');
    await view.onLoadFile(viewFile);
    const modify = vi.spyOn(vault, 'modify').mockRejectedValueOnce(new Error('disk full'));
    await view.openExample('merge-sort');
    expect(notices.join('\n')).toContain('flow.ns.svg');
    expect(vault.writes).toEqual([]);
    await view.onUnloadFile(viewFile);
    expect(modify).toHaveBeenCalledTimes(2);
    expect(vault.texts.get('d/flow.ns.svg')).toContain('merge');
  });

  it('T-3522: Help › Examples… opens the modal in the tab, with the ten examples and no welcome', async () => {
    const { view, viewFile, vault } = setUp('');
    await view.onLoadFile(viewFile);
    await vi.waitFor(() => {
      expect(view.handle?.commands.list().map((command) => command.id)).toContain('help.examples');
    });
    const root = view.contentEl;
    expect(root.querySelectorAll('.ans-example-card')).toHaveLength(0);
    view.handle?.commands.run('help.examples');
    await vi.waitFor(() => {
      expect(root.querySelectorAll('.ans-example-card')).toHaveLength(10);
    });
    root.querySelector<HTMLElement>('[data-example="merge-sort"]')?.click();
    await vi.waitFor(
      () => {
        expect(vault.writes).toHaveLength(1);
      },
      { timeout: 4000 },
    );
    expect(root.querySelectorAll('.ans-example-card')).toHaveLength(0);
    await view.onUnloadFile(viewFile);
  });
});

describe('Save As, saving and reopening in the NS diagram tab (04-obsidian-plugin 2.1 · 4)', () => {
  /** A tab with auto save off and one unsaved edit, on a file at `path`. */
  async function editedTab(path: string) {
    const made = setUp('', { [settingIds.autoSave]: false });
    const file = made.vault.add(path, '');
    (made.view as unknown as { file: TFile }).file = file;
    const viewFile = file as unknown as ObsidianFile;
    await made.view.onLoadFile(viewFile);
    edit(made.view);
    return { ...made, file, viewFile };
  }

  /** Runs File › Save As and gives the name field's answer (`null` is Cancel). */
  async function saveAs(view: NsDiagramView, answer: string | null): Promise<void> {
    view.handle?.commands.run('file.saveAs');
    await vi.waitFor(
      () => {
        expect(view.handle?.chromeState().dialog).not.toBeNull();
      },
      { timeout: 4000 },
    );
    view.handle?.chromeState().dialog?.answer(answer);
    // Time for what must not happen; what must happen is waited for by the test itself.
    await new Promise((resolve) => setTimeout(resolve, 20));
  }

  it.each([
    ['d/flow.ns.svg', 'd/copy.ns.svg'],
    ['flow.ns.svg', 'copy.ns.svg'],
  ])(
    'T-3690 · 04-obsidian-plugin 4: Save As makes a new file beside %s and the tab opens it; the old file is not written',
    async (path, target) => {
      const { view, viewFile, vault, leaf } = await editedTab(path);
      const head = view.handle?.documentSetting(documentSettingIds.headStyle);
      await saveAs(view, ' copy ');
      await vi.waitFor(
        () => {
          expect(leaf.opened).toHaveLength(1);
          expect(view.handle?.status().dirty).toBe(false);
        },
        { timeout: 4000 },
      );
      expect(vault.writes.map((write) => write.path)).toEqual([target]);
      const opened = openSvgFile(vault.texts.get(target) ?? '');
      expect(opened.ok && opened.value.doc.content.settings.headStyle).toBe(head);
      expect(leaf.opened).toEqual([vault.files.get(target)]);
      expect(vault.texts.get(path)).toBe('');
      expect(view.handle?.status().dirty).toBe(false);
      await view.onUnloadFile(viewFile);
      expect(vault.writes).toHaveLength(1);
    },
  );

  it.each([
    ['an empty name', '  '],
    ['Cancel', null],
  ])(
    'T-3696 · 04-obsidian-plugin 4: Save As with %s writes nothing and reports no failure',
    async (_, answer) => {
      const { view, viewFile, vault, leaf } = await editedTab('d/flow.ns.svg');
      const notice = view.handle?.chromeState().notice;
      await saveAs(view, answer);
      expect(vault.writes).toEqual([]);
      expect([...vault.files.keys()]).toEqual(['d/flow.ns.svg']);
      expect(leaf.opened).toEqual([]);
      expect(view.handle?.chromeState().notice).toEqual(notice);
      expect(notices).toEqual([]);
      expect(view.handle?.status().dirty).toBe(true);
      await view.onUnloadFile(viewFile);
    },
  );

  it('T-3697 · 04-obsidian-plugin 4: Save As with a name that is taken is a failure and leaves that file as it was', async () => {
    const { view, viewFile, vault, leaf } = await editedTab('d/flow.ns.svg');
    vault.add('d/taken.ns.svg', 'kept');
    expect(view.handle?.chromeState().notice?.level).not.toBe('warn');
    await saveAs(view, 'taken');
    await vi.waitFor(
      () => {
        expect(view.handle?.chromeState().notice?.level).toBe('warn');
      },
      { timeout: 4000 },
    );
    expect(vault.writes).toEqual([]);
    expect(vault.texts.get('d/taken.ns.svg')).toBe('kept');
    expect(leaf.opened).toEqual([]);
    expect(view.handle?.status().dirty).toBe(true);
    await view.onUnloadFile(viewFile);
  });

  it('T-3691 · UX OB3: with auto save off, an edit is not saved 2 s later', async () => {
    const { view, viewFile, vault } = setUp('', { [settingIds.autoSave]: false });
    await view.onLoadFile(viewFile);
    const { handle } = view;
    if (handle === null) throw new Error('no editor');
    const save = vi.spyOn(handle, 'save');
    vi.useFakeTimers();
    edit(view);
    await vi.advanceTimersByTimeAsync(2500);
    expect(save).not.toHaveBeenCalled();
    expect(vault.writes).toEqual([]);
    expect(view.handle?.status().dirty).toBe(true);
    vi.useRealTimers();
    await view.onUnloadFile(viewFile);
  });

  it('T-3692: a second file shown in the same view gets only its own edits, and the closed tab follows no window', async () => {
    const { view, viewFile, vault, file } = setUp('');
    await view.onLoadFile(viewFile);
    edit(view);
    await view.onUnloadFile(viewFile);
    const first = vault.texts.get(file.path);
    const other = document.implementation.createHTMLDocument('popout');
    const tab = view as unknown as { moveToWindow: (win: Window) => void };
    tab.moveToWindow({ document: other } as unknown as Window);
    expect(other.adoptedStyleSheets).toHaveLength(0);
    const next = vault.add('d/next.ns.svg', '');
    (view as unknown as { file: TFile }).file = next;
    await view.onLoadFile(next as unknown as ObsidianFile);
    vi.useFakeTimers();
    edit(view);
    await vi.advanceTimersByTimeAsync(2000);
    vi.useRealTimers();
    await vi.waitFor(
      () => {
        expect(vault.writes).toHaveLength(2);
      },
      { timeout: 4000 },
    );
    expect(vault.writes.map((write) => write.path)).toEqual([file.path, next.path]);
    expect(vault.texts.get(file.path)).toBe(first);
    await view.onUnloadFile(next as unknown as ObsidianFile);
  });

  it('T-3693 · R-EDIT-25: while the first example is still being written, another example goes to a new file', async () => {
    let loaded = (): void => undefined;
    const loading = new Promise<void>((resolve) => {
      loaded = resolve;
    });
    const { view, viewFile, vault, newFiles } = setUp('', {}, null, async () => {
      await loading;
      return fonts();
    });
    await view.onLoadFile(viewFile);
    const first = view.openExample('merge-sort');
    expect(vault.writes).toEqual([]);
    const second = view.openExample('quicksort');
    loaded();
    await Promise.all([first, second]);
    expect(newFiles).toEqual([{ name: 'Quicksort', beside: 'd/flow.ns.svg' }]);
    expect(vault.writes).toHaveLength(1);
    expect(vault.writes[0]?.text).toContain('merge');
    await view.onUnloadFile(viewFile);
  });

  it('T-3694: a change from outside that empties the file shows a new empty diagram without an error', async () => {
    const { view, viewFile, vault, file } = setUp('');
    await view.onLoadFile(viewFile);
    await view.openExample('merge-sort');
    const content = (): string => JSON.stringify(view.handle?.state().doc.content);
    expect(content()).toContain('merge');
    vault.texts.set(file.path, '');
    await view.fileModified(viewFile);
    expect(content()).not.toContain('merge');
    expect(view.handle?.status().dirty).toBe(false);
    expect(view.handle?.chromeState().notice?.level).not.toBe('warn');
    expect(notices).toEqual([]);
    await view.onUnloadFile(viewFile);
    expect(vault.texts.get(file.path)).toBe('');
  });

  it('T-3695: a change from outside with another drawing shows that drawing in a clean tab', async () => {
    const { view, viewFile, vault, file } = setUp('');
    await view.onLoadFile(viewFile);
    await view.openExample('merge-sort');
    const pulled = vault.texts.get(file.path) ?? '';
    await view.onUnloadFile(viewFile);
    vault.texts.set(file.path, '');
    await view.onLoadFile(viewFile);
    const content = (): string => JSON.stringify(view.handle?.state().doc.content);
    expect(content()).not.toContain('merge');
    vault.texts.set(file.path, pulled);
    await view.fileModified(viewFile);
    expect(content()).toContain('merge');
    await view.onUnloadFile(viewFile);
  });
});
