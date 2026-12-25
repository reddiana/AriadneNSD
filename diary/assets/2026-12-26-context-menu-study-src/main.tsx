// The study's page: the real editor with the menu of menu.tsx, the choices, and the measuring.
import { loadLocale } from '@ariadne-nsd/core';
import { blockFont, screenSlices } from '@ariadne-nsd/fonts';
import { createEditor } from '@editor/create-editor';
import { hitTest, selectionOfHit } from '@editor/input/hit-test';
import { selectionBox } from '@editor/dom/overlay';
import { formatMessage } from '@editor/i18n/messages';
import { containerTreeOf } from '@editor/model/container-tree';
import { indexDoc } from '@editor/model/doc-index';
import { shownIndexOf } from '@editor/model/shown-index';
import type { Selection } from '@editor/state/selection';
import { EditorApp } from '@editor/ui/editor-app';
import { memoryClipboard, noSaveFonts, perfDocumentStore } from '@web/perf/perf-ports';
import { createSettingsStore } from '@web/storage/settings-store';
import { createRoot } from 'react-dom/client';

import { sampleDoc } from './sample';
import type { Choices, Layout } from './study-state';
import { choose, clearPicks, ranCommand, read, watch } from './study-state';

const files = import.meta.glob('@fonts/assets/screen/*.woff2', { query: '?url', import: 'default', eager: true }) as Record<string, string>;
const urlOf = (file: string): string => Object.entries(files).find(([path]) => path.endsWith(`/${file.split('/').at(-1) ?? ''}`))?.[1] ?? '';

async function start(): Promise<void> {
  for (const slice of screenSlices) {
    const face = new FontFace(blockFont.familyName, `url(${urlOf(slice.file)}) format('woff2')`, { weight: String(blockFont.weight), unicodeRange: slice.unicodeRange, display: 'swap' });
    document.fonts.add(face);
  }
  await loadLocale('ko');
  const canvas = document.createElement('div');
  canvas.className = 'study-canvas';
  const settings = createSettingsStore(null, () => undefined);
  const appearance = { scheme: 'light' as const, uiFont: 'system-ui, "Segoe UI", "Malgun Gothic", "Apple SD Gothic Neo", sans-serif' };
  const store = perfDocumentStore('시안.ns.svg');
  const handle = createEditor({
    host: canvas, shellVersion: 'M117', settings, appearance, locale: 'ko', fonts: noSaveFonts, clipboard: memoryClipboard(),
    doc: { store, text: null, doc: sampleDoc() },
  });
  const reset = (): void => handle.open({ store, text: null, doc: sampleDoc() });

  // The web shell's file commands, so that the menus are as long as the app's. They do nothing.
  const file = (id: string, title: string, group: number, order: number, submenu?: string): void => {
    handle.commands.register({
      id, title: title as never, keys: [], edits: false, when: () => true, run: () => undefined,
      menu: { menu: 'file', group, order, ...(submenu === undefined ? {} : { submenu }) } as never,
    });
  };
  file('file.new', 'command.file.new', 1, 1);
  file('file.open', 'command.file.open', 1, 2);
  file('file.export.png', 'command.file.export.png', 3, 1, 'export');
  file('file.export.svg', 'command.file.export.svg', 3, 2, 'export');
  file('file.export.pdf', 'command.file.export.pdf', 3, 3, 'export');
  file('file.print', 'command.file.print', 3, 10);

  const commands = handle.commands as { run: (id: string, args?: unknown) => void };
  const run = commands.run;
  commands.run = (id, args) => {
    const spec = handle.commands.list().find((one) => one.id === id);
    if (spec !== undefined) {
      const title = typeof spec.title === 'function' ? spec.title(handle.commands.context()) : spec.title;
      ranCommand(id, formatMessage('ko', title));
    }
    run(id, args);
  };

  const root = document.querySelector('#editor');
  if (root === null) return;
  createRoot(root).render(<EditorApp handle={handle} canvas={canvas} locale="ko" appearance={appearance} settings={settings} />);

  // "Open here": a right click on the part, at a place the hit test finds.
  const seq = { owner: 'd1', slot: 'body' } as never;
  const block = (id: string): Selection => ({ kind: 'blocks', seq, anchor: id, focus: id });
  const places: Record<string, Selection | null> = {
    process: block('b1'), inside: block('b3'), empty: block('b7'), while: block('b2'), call: block('b11'), low: block('b9'),
    label: { kind: 'branchLabel', branch: 'r3' }, head: { kind: 'head', diagram: 'd1' }, fold: { kind: 'fold', fold: 'f1' }, canvas: null,
  };
  /** What makes two selections the same thing on screen. */
  const keyOf = (one: Selection | null): string =>
    one === null ? '' : `${one.kind}:${'focus' in one ? one.focus : 'branch' in one ? one.branch : 'diagram' in one ? one.diagram : 'fold' in one ? one.fold : ''}`;
  const rightClick = (x: number, y: number): void => {
    const target = document.elementFromPoint(x, y);
    target?.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 2 }));
  };
  const openAt = (name: string): void => {
    const place = places[name];
    const state = handle.commands.context().state;
    const stage = document.querySelector('.ans-overlay')?.parentElement?.getBoundingClientRect();
    if (place === undefined || stage === undefined) return;
    // The empty canvas first: a right click inside the selection keeps the selection (as in the app).
    const view = canvas.getBoundingClientRect();
    rightClick(view.right - 420, view.top + 40);
    if (place === null) return;
    const index = indexDoc(state.doc.content);
    const shown = shownIndexOf(containerTreeOf(state.doc));
    const box = selectionBox(state.layout, index, place);
    if (box === null) return;
    const found: { x: number; y: number }[] = [];
    for (let y = box.y + 3; y < box.y + box.height; y += 4) {
      for (let x = box.x + 3; x < box.x + box.width; x += 6) {
        const hit = hitTest(state.layout, shown.index, { x, y });
        if (hit !== null && hit.kind !== 'toggle' && keyOf(selectionOfHit(shown, index, hit)) === keyOf(place)) found.push({ x, y });
      }
    }
    const middle = found[Math.floor(found.length / 2)];
    if (middle === undefined) return;
    const x = stage.left + middle.x * state.zoom;
    const y = stage.top + middle.y * state.zoom;
    rightClick(x, y);
  };
  for (const button of document.querySelectorAll<HTMLElement>('[data-open]')) {
    button.addEventListener('click', () => {
      const editor = root.getBoundingClientRect();
      if (button.dataset.open === 'low' || editor.top < 0 || editor.bottom > window.innerHeight) root.scrollIntoView({ block: 'end', behavior: 'instant' });
      openAt(button.dataset.open ?? '');
    });
  }
  document.querySelector('#reset')?.addEventListener('click', reset);
  document.querySelector('#clear')?.addEventListener('click', clearPicks);

  // The choices: every [data-choice] of the page shows and sets the same state.
  const names: Record<Layout, string> = { now: '지금 메뉴', name: 'A 아이콘 + 이름', icon: 'B 아이콘만', three: 'C 세 칸씩', strip: 'D 떠 있는 띠' };
  const options = [...document.querySelectorAll<HTMLElement>('[data-choice]')];
  for (const option of options) {
    option.addEventListener('click', () => choose({ [option.dataset.choice ?? '']: option.dataset.value } as Partial<Choices>));
  }
  const show = (): void => {
    const { choices, picks } = read();
    for (const option of options) {
      const isOn = choices[option.dataset.choice as keyof Choices] === option.dataset.value;
      option.classList.toggle('on', isOn);
      if (option instanceof HTMLButtonElement) option.setAttribute('aria-pressed', String(isOn));
      const radio = option.querySelector('input');
      if (radio !== null) radio.checked = isOn;
    }
    const body = document.querySelector('#picks');
    if (body === null) return;
    const groups = Object.entries(names).flatMap(([layout, name]) => {
      const own = picks.filter((pick) => pick.layout === layout);
      const mean = (of: (pick: (typeof own)[number]) => number): number => own.reduce((sum, pick) => sum + of(pick), 0) / own.length;
      return own.length === 0 ? [] : [[name, String(own.length), `${mean((p) => p.seconds).toFixed(1)}초`, `${String(Math.round(mean((p) => p.path)))}px`, mean((p) => p.clicks).toFixed(1), own.at(-1)?.title ?? '']];
    });
    body.replaceChildren(
      ...(groups.length === 0 ? [['아직 없습니다. 아래 그림에서 우클릭해 블록을 하나 넣어 보세요.']] : groups).map((cells) => {
        const row = document.createElement('tr');
        for (const text of cells) {
          const cell = document.createElement('td');
          if (cells.length === 1) cell.colSpan = 6;
          cell.textContent = text;
          row.append(cell);
        }
        return row;
      }),
    );
  };
  watch(show);
  show();
}
void start();
