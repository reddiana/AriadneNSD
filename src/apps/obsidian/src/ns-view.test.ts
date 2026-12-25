// @vitest-environment happy-dom
// The NS diagram tab with a fake Obsidian (src/testing/fake-obsidian.ts) and the real editor and
// fonts: opening, auto save, saving on close, and changes made outside the tab (04-obsidian-plugin 4).
import { loadAllLocales } from '@ariadne-nsd/core';
import type { Appearance } from '@ariadne-nsd/editor';
import { documentSettingIds, settingIds } from '@ariadne-nsd/editor';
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

function setUp(text: string, stored: Record<string, unknown> = {}) {
  const vault = new FakeVault();
  const file = vault.add('d/flow.ns.svg', text);
  const leaf = new WorkspaceLeaf({ vault });
  const closed: string[] = [];
  const started: unknown[] = [];
  const view = new NsDiagramView(leaf as unknown as ObsidianLeaf, {
    settings: createPluginSettings({ settings: stored }, () => undefined),
    locale: () => 'en',
    onLocale: () => () => undefined,
    appearance: () => appearance,
    onAppearance: () => () => undefined,
    fonts,
    log: () => undefined,
    editorStarted: (handle) => started.push(handle),
    fileClosed: (closedFile) => {
      closed.push(closedFile.path);
      return Promise.resolve();
    },
  });
  const viewFile = file as unknown as ObsidianFile;
  (view as unknown as { file: TFile }).file = file;
  return { vault, file, viewFile, view, closed, started, leaf };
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
