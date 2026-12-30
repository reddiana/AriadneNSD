// @vitest-environment happy-dom
// Writes docs/02-ux-design/99-command-and-notice-list.md from the code (UX decision UM1, Q2): the
// entry points of every command (keys, menu bar, toolbar, context menu) and the Korean screen
// strings of the notices. The app is started as the web page starts it (the editor, the web shell
// with an in-memory database, the React UI), so the commands each part registers are all there.
//   pnpm ux-lists         writes the document
//   pnpm ux-lists:check   fails when the document is out of date (part of `pnpm check`)
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { loadLocale } from '@ariadne-nsd/core';
import type { CommandSpec, SelectionKind } from '@ariadne-nsd/editor';
import { createEditor, keyBindings } from '@ariadne-nsd/editor';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it } from 'vitest';

import { wrapKinds } from '../../../packages/editor/src/block-kind-ui';
import { editorCommands } from '../../../packages/editor/src/commands/editor-commands';
import { korean as editorKorean } from '../../../packages/editor/src/i18n/messages.ko';
import { commandFor, uiCommandIds } from '../../../packages/editor/src/ui/command-ids';
import type { CommandView } from '../../../packages/editor/src/ui/command-view';
import { defaultFormatter, viewCommands } from '../../../packages/editor/src/ui/command-view';
import { contextMenuModel, stripKinds } from '../../../packages/editor/src/ui/context-menu-model';
import { menuEntries, menuOrder } from '../../../packages/editor/src/ui/menu-model';
import { ko as uiKorean } from '../../../packages/editor/src/ui/messages.ko';
import { App } from '../src/app';
import { browserDeflate } from '../src/files/share-link';
import { watchAppearance } from '../src/shell/appearance';
import { korean as shellKorean } from '../src/shell/messages.ko';
import { browserClock } from '../src/shell/timers';
import { createWebShell, shellCommandIds } from '../src/shell/web-shell';
import { memoryDb } from '../src/storage/browser-db';
import { createSettingsStore } from '../src/storage/settings-store';

// The package runs its scripts from apps/web.
const outFile = join(process.cwd(), '../../../docs/02-ux-design/99-command-and-notice-list.md');
const isCheck = (import.meta as unknown as { env: { MODE: string } }).env.MODE === 'check';

/** The Korean name of each kind of selection, and of no selection (the empty canvas). */
const selectionNames: Readonly<Record<SelectionKind | 'none', string>> = {
  blocks: '블록',
  branchLabel: '분기 라벨',
  head: '헤더',
  fold: '접기 영역',
  missingDefault: '빈 default 칸',
  peek: '펴 보인 블록',
  none: '선택 없음',
};
const selectionKinds = (Object.keys(selectionNames) as (SelectionKind | 'none')[]).filter(
  (kind) => kind !== 'none',
);
const visualModeName = '영역 선택 중';

/** The keys written in another way than their name in the key table (08-keymap). */
const keyNames: Readonly<Record<string, string>> = {
  ArrowUp: '↑',
  ArrowDown: '↓',
  ArrowLeft: '←',
  ArrowRight: '→',
  Escape: 'Esc',
};

/** Commands whose title follows the situation, with the catalog keys of the titles. */
const variantTitleKeys: Readonly<Record<string, ReadonlyArray<string>>> = {
  'file.save': ['command.file.save', 'command.file.download'],
  'file.export.nsd': ['command.exportNsd', 'command.exportNsdNamed'],
};

/**
 * What the toolbar shows besides the commands that have a place on it (ui/toolbar.tsx): the zoom
 * group, the examples button, the list of wraps and the narrow screen's help button.
 */
const extraToolbarMarks: Readonly<Record<string, string>> = {
  'view.zoom.in': '●',
  'view.zoom.out': '●',
  'view.zoom.reset': '●',
  [uiCommandIds.examples]: '●',
  [uiCommandIds.shortcuts]: '● (좁은 화면)',
  ...Object.fromEntries(wrapKinds.map((kind) => [`block.wrap.${kind}`, '● (감싸기 목록)'])),
};

/** Shell and editor strings under `notice.` or `link.` … that are asked in a dialog. */
const askedKeys: ReadonlySet<string> = new Set([
  'notice.askName',
  'notice.restore',
  'notice.saveNewFirst',
  'notice.replace',
  'notice.deleteBrowser',
  'notice.renamePrompt',
  'share.copyManually',
  'link.failed',
  'link.copyReasonManually',
  'paste.title',
  'paste.prompt',
  'paste.failed',
]);

type Section = 'reason' | 'warning' | 'notice' | 'asked' | 'selection' | 'drag' | 'none';

/** Where a catalog key is listed. A key of a new area fails, so that it gets a place. */
function sectionOf(key: string): Section {
  if (askedKeys.has(key)) return 'asked';
  if (key === 'file.recent.missing') return 'warning';
  if (key === 'drop.hint') return 'drag';
  switch (key.split('.')[0] ?? '') {
    case 'reason':
      return 'reason';
    case 'warning':
      return 'warning';
    case 'notice':
    case 'link':
    case 'paste':
    case 'nsd':
      return 'notice';
    case 'question':
    case 'choice':
    case 'clear':
      return 'asked';
    case 'selection':
      return 'selection';
    case 'drag':
      return 'drag';
    case 'command':
    case 'field':
    case 'file':
    case 'keyHint':
    case 'mark':
    case 'mode':
    case 'picker':
    case 'setting':
      return 'none';
    default:
      throw new Error(`ux-lists: no section for the message key ${key}`);
  }
}

const cell = (text: string): string => text.replaceAll('|', '\\|').replace(/\s*\n\s*/g, ' ');

function table(head: ReadonlyArray<string>, rows: ReadonlyArray<ReadonlyArray<string>>): string {
  const line = (cells: ReadonlyArray<string>): string =>
    `| ${cells.map(cell).join(' | ')} |`.replace(/ {2,}\|/g, ' |');
  return [line(head), line(head.map(() => '---')), ...rows.map(line)].join('\n');
}

/** `'Ctrl+S'` as `` `Ctrl`+`S` ``, `'d d'` as `` `d` `d` ``. */
function writeKeys(keys: string): string {
  return keys
    .split(' ')
    .map((stroke) =>
      (stroke.length === 1 ? [stroke] : stroke.split('+'))
        .map((key) => `\`${keyNames[key] ?? key}\``)
        .join('+'),
    )
    .join(' ');
}

/** Every key of a command, those for one kind of selection or for Visual with that condition. */
function keysCell(spec: CommandSpec): string {
  const bindings = keyBindings.filter((binding) => binding.command === spec.id);
  const byCondition = new Map<string, Set<string>>([['', new Set()]]);
  const add = (condition: string, keys: string): void => {
    byCondition.set(condition, (byCondition.get(condition) ?? new Set()).add(keys));
  };
  for (const binding of bindings) {
    if (binding.mode !== 'visual') {
      add(binding.selection === undefined ? '' : selectionNames[binding.selection], binding.keys);
    }
  }
  for (const keys of spec.keys) {
    if (!bindings.some((binding) => binding.keys === keys)) add('', keys);
  }
  for (const binding of bindings) {
    if (binding.mode === 'visual' && !byCondition.get('')?.has(binding.keys)) {
      add(visualModeName, binding.keys);
    }
  }
  return [...byCondition]
    .filter(([, keys]) => keys.size > 0)
    .map(([condition, keys]) => {
      const written = [...keys].map(writeKeys).join(' · ');
      return condition === '' ? written : `${written} (${condition})`;
    })
    .join(' · ');
}

/** For each command, the kinds of selection whose context menu holds it. */
function contextPlaces(views: ReadonlyArray<CommandView>): ReadonlyMap<string, string> {
  const commands = views.map((view) => ({ ...view, isEnabled: true }));
  const moves = commands.filter((view) => view.id.startsWith('edit.move.')).map((view) => view.id);
  const places = new Map<string, Set<SelectionKind | 'none'>>();
  for (const kind of [...selectionKinds, 'none' as const]) {
    for (const isAbove of [false, true]) {
      const model = contextMenuModel({
        commands,
        kind: kind === 'none' ? null : kind,
        faces: new Map(),
        isAbove,
        moves,
        submenuTitle: (submenu) => submenu,
        wrapTitle: '',
      });
      const shown: string[] = model.tiles.map((view) => view.id);
      for (const block of stripKinds) {
        for (const mode of ['below', 'above', 'wrap'] as const) {
          const view = model.strip?.commandOf(block, mode, false);
          if (view?.id === commandFor(block, mode)) shown.push(view.id);
        }
      }
      for (const line of model.groups.flat()) {
        if (line.kind === 'command') shown.push(line.command.id);
        if (line.kind === 'move') shown.push(...line.commands.map((view) => view.id));
        if (line.kind === 'submenu') {
          shown.push(...line.items.flatMap((item) => ('command' in item ? item.command.id : [])));
        }
      }
      for (const id of shown) places.set(id, (places.get(id) ?? new Set()).add(kind));
    }
  }
  return new Map(
    [...places].map(([id, kinds]) => [
      id,
      [...kinds].map((kind) => selectionNames[kind]).join(' · '),
    ]),
  );
}

/** Starts the app as main.tsx does and returns every command it shows. */
async function startApp() {
  await loadLocale('ko');
  const settings = createSettingsStore(null, () => undefined);
  let keys = 0;
  const shell = createWebShell({
    db: memoryDb(),
    settings,
    locale: 'ko',
    canWriteInPlace: true,
    channel: null,
    tabId: 'ux-lists',
    wait: () => Promise.resolve(),
    clock: browserClock,
    newKey: () => `key-${String((keys += 1))}`,
    now: () => 0,
    setTitle: () => undefined,
    log: () => undefined,
    share: {
      page: { origin: 'https://ariadnensd.com', pathname: '/' },
      deflate: browserDeflate(),
      copyText: () => Promise.resolve(),
    },
    fontFile: () => Promise.reject(new Error('not used')),
    languageTag: 'ko-KR',
    print: () => true,
  });
  const canvas = document.createElement('div');
  const appearance = watchAppearance(() => undefined).current;
  const editor = createEditor({
    host: canvas,
    shellVersion: '0.0.0',
    settings,
    appearance,
    doc: shell.initialDocument(),
    fonts: () => Promise.reject(new Error('not used')),
    locale: 'ko',
    pastedDocument: shell.pastedDocument,
  });
  await shell.start(editor);
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  const root = createRoot(document.body.appendChild(document.createElement('div')));
  await act(async () => {
    root.render(
      createElement(App, {
        handle: editor,
        canvas,
        locale: 'ko',
        settings,
        appearance,
        onAppearance: () => () => undefined,
        onDragState: () => () => undefined,
        examples: {
          open: () => undefined,
          isFirstVisit: false,
          onWelcomed: () => undefined,
          thumbnailUrl: () => '',
        },
        view: { isViewing: false, onViewMode: () => () => undefined, onEdit: () => undefined },
        places: shell.places,
      }),
    );
    await Promise.resolve();
  });
  const specs = editor.commands.list();
  const views = viewCommands(editor.commands, defaultFormatter('ko'));
  // The list leaves the hidden commands out: they come from the editor's own list.
  const unused = (): never => {
    throw new Error('not used');
  };
  const hidden = editorCommands({
    session: {} as never,
    clipboard: {} as never,
    save: unused,
    saveAs: unused,
    zoomTo: unused,
    pick: unused,
  }).filter((spec) => spec.isHidden === true);
  act(() => {
    root.unmount();
  });
  shell.dispose();
  editor.dispose();
  return { specs, views, hidden };
}

function titleCell(spec: CommandSpec, view: CommandView): string {
  const fixed = variantTitleKeys[spec.id];
  const isFollowingScreenLanguage =
    spec.id.startsWith('example.') || Object.values(uiCommandIds).includes(spec.id as never);
  if (fixed === undefined && (typeof spec.title !== 'function' || isFollowingScreenLanguage)) {
    return view.title;
  }
  const catalog: Readonly<Record<string, string>> = { ...editorKorean, ...shellKorean };
  const base = `command.${spec.id}`;
  const keys =
    fixed ?? Object.keys(catalog).filter((key) => key === base || key.startsWith(`${base}.`));
  const titles = [...new Set(keys.map((key) => catalog[key]))];
  if (titles.length < 2 || titles.includes(undefined)) {
    throw new Error(`ux-lists: the titles of ${spec.id} are not known (variantTitleKeys)`);
  }
  return titles.join(' / ');
}

function commandSections(
  specs: ReadonlyArray<CommandSpec>,
  views: ReadonlyArray<CommandView>,
  hidden: ReadonlyArray<CommandSpec>,
): string {
  const head = ['명령', '키', '메뉴 바', '툴바', '컨텍스트 메뉴', 'id'];
  const byId = new Map(specs.map((spec) => [spec.id, spec]));
  const places = contextPlaces(
    views.map((view) => ({ ...view, context: byId.get(view.id)?.context ?? [] })),
  );
  const ui: Readonly<Record<string, string>> = uiKorean;
  const uiText = (key: string): string => {
    const text = ui[key];
    if (text === undefined) throw new Error(`ux-lists: no screen string ${key}`);
    return text;
  };
  const row = (view: CommandView, menu: string): string[] => {
    const spec = byId.get(view.id);
    if (spec === undefined) throw new Error(`ux-lists: no command ${view.id}`);
    const toolbar = spec.toolbar === undefined ? (extraToolbarMarks[spec.id] ?? '') : '●';
    const [title, id] = spec.id.startsWith(shellCommandIds.recentPrefix)
      ? [`최근 파일의 이름 (없으면 ${view.title})`, `${shellCommandIds.recentPrefix}*`]
      : spec.id.startsWith('example.')
        ? ['예제의 이름', 'example.*']
        : [titleCell(spec, view), spec.id];
    return [title, keysCell(spec), menu, toolbar, places.get(spec.id) ?? '', `\`${id}\``];
  };
  const parts: string[] = [];
  for (const menu of menuOrder) {
    const name = uiText(`menu.${menu}`);
    const rows = menuEntries(views, menu).flatMap((entry) =>
      entry.kind === 'command'
        ? [row(entry.command, name)]
        : entry.commands.map((view) =>
            row(view, `${name} › ${uiText(`submenu.${entry.submenu}`)} ▸`),
          ),
    );
    parts.push(`### ${name}\n\n${table(head, rows)}`);
  }
  // One row stands for all the examples.
  let hasExample = false;
  const offMenu = views.filter((view) => {
    if (view.menu !== null) return false;
    if (!view.id.startsWith('example.')) return true;
    const isFirst = !hasExample;
    hasExample = true;
    return isFirst;
  });
  parts.push(
    `### 메뉴 바에 없는 명령\n\n${table(
      head,
      offMenu.map((view) => row(view, '')),
    )}`,
  );
  const hiddenRows = hidden.map((spec) => {
    const title: unknown = typeof spec.title === 'string' ? spec.title : '';
    const text =
      (editorKorean as Readonly<Record<string, string>>)[String(title)] ?? '(화면 이름 없음)';
    return [text, keysCell(spec), '', '', '', `\`${spec.id}\``];
  });
  parts.push(`### 목록에 보이지 않는 명령\n\n${table(head, hiddenRows)}`);
  return parts.join('\n\n');
}

function messageSections(): string {
  const entries = [
    ...Object.entries(editorKorean).map(([key, text]) => ({ key, text, source: '편집기' })),
    ...Object.entries(shellKorean).map(([key, text]) => ({ key, text, source: '웹 셸' })),
  ];
  const section = (title: string, name: Section, hasSource: boolean): string => {
    const rows = entries
      .filter((entry) => sectionOf(entry.key) === name)
      .map((entry) => [entry.text, `\`${entry.key}\``, ...(hasSource ? [entry.source] : [])]);
    const head = ['문구', '키', ...(hasSource ? ['출처'] : [])];
    return `### ${title}\n\n${table(head, rows)}`;
  };
  return [
    section('명령을 실행하지 않은 이유', 'reason', true),
    section('경고', 'warning', true),
    section('알림', 'notice', true),
    section('확인 요청과 선택', 'asked', true),
    section('선택 설명', 'selection', false),
    section('드래그 중 커서 곁의 텍스트', 'drag', true),
  ].join('\n\n');
}

function documentText(commands: string, messages: string): string {
  return `---
title: 명령과 알림의 목록
aliases:
  - 명령과 알림의 목록
tags:
  - design
  - ux
---

# 명령과 알림의 목록

> [!abstract] 이 문서는
> 명령이 어느 진입점에 있는지와 화면에 보이는 알림 문구를 코드에서 생성한 목록입니다. 손으로 고치지 않습니다(\`src/\`에서 \`pnpm ux-lists\`). 진입점의 규칙은 [[10-screen-layout]], 알림의 종류와 규칙은 [[02-interaction-rules#피드백|피드백]]에 있습니다.

## 명령

명령은 웹 앱이 보여 주는 이름(한국어)으로 적었고, 상황에 따라 이름이 바뀌는 명령은 \` / \`로 함께 적었습니다. **키**는 그 명령에 걸린 키 전부입니다. 한 키가 선택의 종류나 모드에 따라 다른 명령이면 괄호에 조건을 적었고, 조건이 없는 키는 나머지 모든 곳에서 듣습니다. \`d\` \`d\`처럼 띄어 쓴 것은 차례로 누르고, \`Ctrl\`+\`S\`처럼 \`+\`로 이은 것은 함께 누릅니다. **메뉴 바**는 그 명령이 있는 메뉴와 하위 메뉴(▸)이고, 줄의 순서는 메뉴 안의 순서입니다. **툴바**의 ●는 툴바에 버튼이 있다는 뜻입니다. 블록 아이콘은 클릭하면 아래에 삽입하고, \`Shift\`+클릭은 위에 삽입, \`Ctrl\`+클릭은 감싸기입니다. **컨텍스트 메뉴**는 그 명령이 나오는 선택의 종류이며, 그때의 상태에서 적용되지 않는 명령은 빠집니다(잘라내기 · 복사 · 붙여넣기는 흐리게 남습니다). 커맨드 팔레트에는 숨긴 명령을 뺀 모든 명령이 있어 열을 두지 않았습니다. 목록에 보이지 않는 명령은 드롭처럼 값을 주는 조작으로만 실행됩니다.

${commands}

## 알림

화면의 문구를 한국어 카탈로그의 값 그대로 적었습니다. \`{name}\` 같은 자리표시는 화면에서 값으로 바뀝니다.

${messages}
`;
}

it(isCheck ? 'the list of commands and notices is up to date' : 'writes the list', async () => {
  const { specs, views, hidden } = await startApp();
  const ids = new Set([...specs, ...hidden].map((spec) => spec.id));
  const missing = [
    ...keyBindings.map((binding) => binding.command),
    ...Object.values(shellCommandIds).filter((id) => id !== shellCommandIds.recentPrefix),
    ...Object.values(uiCommandIds),
  ].filter((id) => !ids.has(id));
  expect(missing, 'commands the app did not register').toEqual([]);

  const text = documentText(commandSections(specs, views, hidden), messageSections());
  if (isCheck) {
    let current = '';
    try {
      current = readFileSync(outFile, 'utf8').replaceAll('\r\n', '\n');
    } catch {
      // No document yet: out of date.
    }
    expect(
      current === text,
      'docs/02-ux-design/99-command-and-notice-list.md is out of date: pnpm ux-lists를 실행하세요',
    ).toBe(true);
  } else {
    writeFileSync(outFile, text);
  }
});
