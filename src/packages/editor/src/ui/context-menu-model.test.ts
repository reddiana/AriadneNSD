// What the context menu holds for each kind of selection (10-screen-layout "컨텍스트 메뉴", UX
// CM2), with the editor's real commands: which lines show, in what order, and what they say.
import { loadLocale } from '@ariadne-nsd/core';
import { beforeAll, describe, expect, it } from 'vitest';

import type { TestEngine } from '../engine-test-support';
import {
  arm,
  caseBlock,
  contentOf,
  proc,
  seq,
  testEngine,
  whileBlock,
} from '../engine-test-support';
import { id, rulesEngine } from '../rules/rules-fixture';
import type { Selection } from '../state/selection';
import { selectBlock, selectFold } from '../state/selection';
import { defaultFormatter, viewCommands } from './command-view';
import type { ContextLine, ContextMenuModel } from './context-menu-model';
import { contextFaces, contextMenuModel, shownMoves, stripKinds } from './context-menu-model';

beforeAll(async () => {
  await loadLocale('ko');
});

function menuOf(
  engine: TestEngine,
  selection: Selection | null,
  { isAbove = false } = {},
): ContextMenuModel {
  engine.select(selection);
  const format = defaultFormatter('ko');
  const commands = viewCommands(engine.registry, format);
  const kind = selection?.kind ?? null;
  return contextMenuModel({
    commands,
    kind,
    faces: contextFaces(engine.registry, format),
    isAbove,
    moves: shownMoves(commands, kind),
    submenuTitle: (submenu) => submenu,
    wrapTitle: 'wrap',
  });
}

const words = (line: ContextLine): string =>
  line.kind === 'move'
    ? line.commands.map((command) => command.id.replace('edit.move.', '')).join(' ')
    : line.kind === 'submenu'
      ? `${line.title} ▸`
      : line.title;

/** The lines of the menu as the screen shows them, one string a group. */
const linesOf = (menu: ContextMenuModel): ReadonlyArray<string> =>
  menu.groups.map((group) => group.map(words).join(' | '));

const block = (engine: TestEngine, name: string): Selection =>
  selectBlock(engine.session.index(), id(name));
const label = (name: string): Selection => ({ kind: 'branchLabel', branch: id(name) });

describe('the lines of the context menu (UX CM2)', () => {
  it('T-3182 · UX CM2: a block in a loop: only what applies, and the names say what they act on', () => {
    const engine = rulesEngine();
    expect(linesOf(menuOf(engine, block(engine, 'w1')))).toEqual([
      '텍스트 편집 | 주석 편집 | 잘라내기 | 복사 | 아래에 붙여넣기 | 삭제 | up down',
      '바깥 While 풀기 | 바깥 While 접기 | 접기 영역 만들기 | 새 Method로 빼기',
    ]);
  });

  it('T-3183 · UX CM2: a control block is named itself, not as the one around', () => {
    const engine = rulesEngine();
    const [, structure] = linesOf(menuOf(engine, block(engine, 'w')));
    expect(structure).toContain('While 풀기 | While 접기');
    expect(structure).not.toContain('바깥');
  });

  it('T-3184 · UX CM2: a call block starts with going to its Method; opened, it closes', () => {
    const engine = rulesEngine();
    const [first, , structure] = linesOf(menuOf(engine, block(engine, 'q')));
    expect(first).toContain('Method');
    expect(structure).toContain('호출한 Method를 여기에 풀기');
    expect(structure).toContain('펴 보인 Method 닫기');
  });

  it('T-3185 · UX CM2: a branch label has buttons for a new branch in place of the strip', () => {
    const engine = rulesEngine();
    const menu = menuOf(engine, label('k1r'));
    expect(menu.strip).toBeNull();
    expect(menu.tiles.map((command) => command.id)).toEqual([
      'branch.insertBefore',
      'branch.insert',
    ]);
    const [edit, structure] = linesOf(menu);
    expect(edit).toBe('라벨 편집 | 잘라내기 | 복사 | 새 분기에 붙여넣기 | 분기 삭제 | left right');
    expect(structure).toMatch(/^wrap ▸ \| Case 풀기 \| 이 분기 접기/);
  });

  it('T-3186 · UX CM2: a header speaks of the diagram; the kind it already has is left out', () => {
    const engine = rulesEngine();
    const lines = linesOf(menuOf(engine, { kind: 'head', diagram: 'd1' }));
    expect(lines[0]).toMatch(/^이름 편집 \| 주석 편집 \| 다이어그램 복사 \| 붙여넣기 \| 헤더/);
    expect(lines.join()).toContain('Event');
    expect(lines.join()).not.toContain('Method로 바꾸기');
    expect(lines.at(-1)).toBe('다이어그램 삭제');
  });

  it('T-3187 · UX CM2: the empty default cell and blocks shown in a call have only their own few lines', () => {
    const engine = rulesEngine();
    const missing = menuOf(engine, { kind: 'missingDefault', block: id('k') });
    expect(missing.strip).not.toBeNull();
    expect(linesOf(missing)[0]).toBe('default 분기에 입력 | 붙여넣기');
    const peek = menuOf(engine, {
      kind: 'peek',
      path: [id('q')],
      anchor: id('h1'),
      focus: id('h1'),
    });
    expect(peek.strip).toBeNull();
    expect(linesOf(peek)[0]).toBe('이 Method로 가서 편집');
  });

  it('T-3188 · UX CM2: the name of a fold region is edited, and the region itself folds', () => {
    const engine = rulesEngine();
    const [edit, structure] = linesOf(menuOf(engine, selectFold(id('F'), [])));
    expect(edit).toMatch(/^이름 편집/);
    expect(structure).toMatch(/접기 영역 (접기|펴기)/);
    expect(structure).not.toContain('바깥 접기 영역');
  });

  it('T-3189 · UX CM2: inserting above, paste goes above too', () => {
    const engine = rulesEngine();
    const [edit] = linesOf(menuOf(engine, block(engine, 'a'), { isAbove: true }));
    expect(edit).toContain('위에 붙여넣기');
    expect(edit).not.toContain('아래에 붙여넣기');
    // A header has one place to paste: above it nothing can go, so Shift changes nothing there.
    const head = menuOf(engine, { kind: 'head', diagram: 'd1' }, { isAbove: true });
    const ids = head.groups.flat().flatMap((one) => (one.kind === 'command' ? one.command.id : []));
    expect(ids).toContain('edit.paste');
    expect(ids).not.toContain('edit.pasteBefore');
  });

  it('T-3210 · UX CM2 · R-BLK-16: a catch moves up and down, other branches sideways, and the last branch not at all', () => {
    const engine = testEngine(
      contentOf([
        {
          id: 't',
          kind: 'try',
          body: seq([proc('b1')]),
          catches: [arm('c1', 'e', [proc('b2')]), arm('c2', 'f', [proc('b3')])],
          finally: { id: 'z', body: seq([proc('b4')]) },
        },
        caseBlock('k', [arm('k1', '1', [proc('b5')]), arm('k2', '2', [proc('b6')])], {
          id: 'kd',
          body: seq([proc('b7')]),
        }),
      ]),
    );
    const movesOn = (branch: string): ReadonlyArray<string> =>
      menuOf(engine, { kind: 'branchLabel', branch })
        .groups.flat()
        .filter((one) => one.kind === 'move')
        .map(words);
    expect(movesOn('c2')).toEqual(['up down']);
    expect(movesOn('k1')).toEqual(['left right']);
    expect(movesOn('z')).toEqual([]);
    expect(movesOn('kd')).toEqual([]);
  });

  it('T-3190 · UX CM1 · UX CM2: the empty canvas makes a diagram or pastes first', () => {
    const menu = menuOf(rulesEngine(), null);
    expect(menu.strip).toBeNull();
    expect(menu.tiles.map((command) => command.id)).toEqual([
      'diagram.newMethod',
      'diagram.newEvent',
    ]);
    expect(linesOf(menu)[0]).toBe('붙여넣기');
  });
});

describe('the strip of the context menu (UX CM2)', () => {
  it('T-3191 · UX CM2 · UX W2: an icon inserts below, above or wraps; one that cannot wrap has no command for it', () => {
    const engine = rulesEngine();
    const { strip } = menuOf(engine, block(engine, 'a'));
    expect(strip?.hasModes).toBe(true);
    expect(strip?.commandOf('while', 'below', false)?.id).toBe('block.insert.while');
    expect(strip?.commandOf('while', 'above', false)?.id).toBe('block.insertBefore.while');
    expect(strip?.commandOf('while', 'wrap', false)?.id).toBe('block.wrap.while');
    expect(strip?.commandOf('process', 'wrap', false)).toBeUndefined();
    // With Ctrl held it inserts, as on the toolbar.
    expect(strip?.commandOf('process', 'wrap', true)?.id).toBe('block.insert.process');
  });

  it('T-3192 · UX CM2: every kind of block has an icon, Try too', () => {
    expect(stripKinds).toHaveLength(10);
    expect(stripKinds.slice(-2)).toEqual(['call', 'try']);
  });

  it('T-3193 · UX CM2: a header has no modes: a block goes in at the start of the body', () => {
    const { strip } = menuOf(rulesEngine(), { kind: 'head', diagram: 'd1' });
    expect(strip?.hasModes).toBe(false);
    expect(strip?.commandOf('if', 'above', true)?.id).toBe('block.insert.if');
    expect(strip?.commandOf('if', 'above', false)).toBeUndefined();
  });

  it('T-3194: UX CM2 · 03-editor 6.4: a read-only document has no strip, and only what it can do', () => {
    const engine = testEngine(contentOf([proc('b1'), whileBlock('b2', [proc('b3')])]), {
      readOnly: 'newerFormat',
    } as never);
    const menu = menuOf(engine, selectBlock(engine.session.index(), 'b3'));
    expect(menu.strip).toBeNull();
    expect(menu.groups.flat().some((line) => line.kind === 'move')).toBe(false);
    const enabled = menu.groups
      .flat()
      .flatMap((line) =>
        line.kind === 'command' && line.command.isEnabled ? [line.command.id] : [],
      );
    expect(enabled).toContain('edit.copy');
    expect(enabled).not.toContain('block.unwrap');
  });
});
