// The context menu of the study. It takes the place of the editor's ui/context-menu.tsx (see
// build.mjs); everything it runs is the editor's own command list.
import type { CSSProperties, KeyboardEvent, PointerEvent as ReactPointerEvent, ReactElement, ReactNode } from 'react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import { foldTargets } from '@editor/model/tree-targets';
import { containerTreeOf } from '@editor/model/container-tree';
import { indexDoc } from '@editor/model/doc-index';
import { rows as table, take } from '@editor/commands/command-table';
import { selectionBox } from '@editor/dom/overlay';
import { strokeOf } from '@editor/input/keys';
import type { EditorState } from '@editor/state/editor-state';
import type { CommandView } from '@editor/ui/command-view';
import { ContextMenu as MenuNow, contextMenuItems } from '@editor/ui/context-menu';
import type { DropdownItem } from '@editor/ui/dropdown';
import { Dropdown } from '@editor/ui/dropdown';
import { BlockIcon, StrokeIcon } from '@editor/ui/icons';
import { displayKey, menuKey } from '@editor/ui/keys';
import { useChrome, useCommands } from '@editor/ui/use-engine';

import type { Choices } from './study-state';
import { menuClosed, menuOpened, useStudy } from './study-state';

type Props = { readonly request: { readonly x: number; readonly y: number }; readonly onClose: () => void };
type Mode = 'below' | 'above' | 'wrap';

const kinds = ['process', 'if', 'case', 'while', 'doWhile', 'endless', 'exit', 'parallel', 'call', 'try'] as const;
type Kind = (typeof kinds)[number];
/** The kind letters of the key table (`a i`, `s w`). */
const letters: Readonly<Record<Kind, string>> = {
  process: 'p', if: 'i', case: 's', while: 'w', doWhile: 'd', endless: 'e', exit: 'x', parallel: 't', call: 'c', try: 'y',
};
const idOf = (kind: Kind, mode: Mode): string =>
  `block.${mode === 'below' ? 'insert' : mode === 'above' ? 'insertBefore' : 'wrap'}.${kind}`;

export function ContextMenu(props: Props): ReactElement | null {
  const { choices } = useStudy();
  const { x, y } = props.request;
  useEffect(() => {
    menuOpened(x, y);
    return menuClosed;
  }, [x, y]);
  return choices.layout === 'now' ? <MenuNow {...props} /> : <NewMenu {...props} choices={choices} />;
}

/** One line of the list part. */
type Line =
  | { readonly kind: 'command'; readonly command: CommandView; readonly title?: string }
  | { readonly kind: 'submenu'; readonly title: string; readonly items: ReadonlyArray<DropdownItem> }
  | { readonly kind: 'move'; readonly title: string; readonly commands: ReadonlyArray<CommandView> };

function NewMenu({ request, onClose, choices }: Props & { readonly choices: Choices }): ReactElement | null {
  const { handle, run, text } = useChrome();
  const commands = useCommands();
  const rootRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>('below');
  const [held, setHeld] = useState<Mode | null>(null);
  const [pointed, setPointed] = useState<Kind | null>(null);
  const [openSub, setOpenSub] = useState<string | null>(null);
  const [place, setPlace] = useState<{ left: number; top: number; isUp: boolean } | null>(null);

  const state = handle.commands.context().state;
  const selection = state.selection;
  const kind = selection?.kind ?? null;
  const byId = new Map(commands.map((command) => [command.id, command]));
  const inMenu = (id: string): CommandView | undefined => {
    const command = byId.get(id);
    if (command === undefined || (kind !== null && !command.context.includes(kind))) return undefined;
    // Cut, copy, paste keep their places also when they do not apply.
    const isClipboard = /^edit\.(cut|copy|paste)/.test(id);
    return command.isEnabled || isClipboard || choices.unusable === 'dim' ? command : undefined;
  };
  const names = namesOf(state);

  const hasPalette = kind === 'blocks' || kind === 'fold' || kind === 'head' || kind === 'missingDefault';
  const canSwitch = (kind === 'blocks' || kind === 'fold') && choices.more === 'switch';
  const now: Mode = canSwitch || kind === 'blocks' || kind === 'fold' ? (held ?? (canSwitch ? mode : 'below')) : 'below';

  // Shift and Ctrl held while the menu is open mean what they mean on the toolbar (UX W2).
  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent): void => {
      setHeld(event.shiftKey ? 'above' : event.ctrlKey || event.metaKey ? 'wrap' : null);
    };
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('keyup', onKey, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('keyup', onKey, true);
    };
  }, []);
  useEffect(() => {
    const onDown = (event: PointerEvent): void => {
      if (event.target instanceof Node && rootRef.current?.contains(event.target) !== true) onClose();
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [onClose]);

  // Below the pointer when it fits, otherwise above it, with the block icons still by the pointer.
  useLayoutEffect(() => {
    const menu = rootRef.current?.querySelector('.st-menu');
    if (menu === null || menu === undefined) return;
    const { width, height } = menu.getBoundingClientRect();
    const strip = rootRef.current?.querySelector('.st-strip')?.getBoundingClientRect();
    const margin = 4;
    const full = Math.max(width, strip?.width ?? 0);
    const left = Math.max(margin, Math.min(request.x, window.innerWidth - full - margin));
    const fits = request.y + height <= window.innerHeight - margin;
    const isUp = !fits && request.y > window.innerHeight / 2;
    // The strip stands above the menu, so the menu leaves room for it at the top of the window.
    const above = strip === undefined ? margin : strip.height + 8 + margin;
    const top = isUp
      ? Math.max(margin, request.y - height)
      : Math.max(above, Math.min(request.y, window.innerHeight - height - margin));
    setPlace({ left, top, isUp });
  }, [request.x, request.y]);
  useEffect(() => {
    if (place !== null) rootRef.current?.querySelector<HTMLElement>('[data-first]')?.focus();
  }, [place]);

  const done = (id: string): void => {
    run(id);
    onClose();
  };

  // The list part, group by group.
  const command = (id: string, title?: string): Line[] => {
    const found = inMenu(id);
    return found === undefined ? [] : [{ kind: 'command', command: found, ...(title === undefined ? {} : { title }) }];
  };
  const submenu = (prefix: 'insertBefore' | 'wrap', title: string): Line[] => {
    const items = kinds.flatMap((one): DropdownItem[] => {
      const found = inMenu(`block.${prefix}.${one}`);
      return found === undefined ? [] : [{ kind: 'command', group: 0, command: found }];
    });
    return items.length === 0 ? [] : [{ kind: 'submenu', title, items }];
  };
  const move = (title: string): Line[] => {
    const found = ['up', 'down', 'left', 'right'].flatMap((way) => {
      const one = inMenu(`edit.move.${way}`);
      return one === undefined ? [] : [one];
    });
    return found.length === 0 ? [] : [{ kind: 'move', title, commands: found }];
  };
  const paste = now === 'above' ? 'edit.pasteBefore' : 'edit.paste';
  const structure = [
    ...command('block.unwrap', names.unwrap),
    ...command('view.fold.toggle', names.fold),
    ...command('fold.make'),
    ...command('fold.remove'),
  ];
  const more = choices.more === 'submenu' ? [...submenu('insertBefore', '위에 삽입'), ...submenu('wrap', '감싸기')] : [];
  let groups: ReadonlyArray<ReadonlyArray<Line>>;
  switch (kind) {
    case 'blocks':
    case 'fold':
      groups = [
        more,
        [...command('call.goTo'), ...command('call.makeMethod'), ...command('call.setTarget')],
        [
          ...command('edit.text', kind === 'fold' ? '이름 편집' : undefined),
          ...command('edit.cut'),
          ...command('edit.copy'),
          ...command(paste),
          ...command('edit.delete'),
          ...move('이동'),
        ],
        [
          ...structure,
          ...command('diagram.extractMethod'),
          ...command('diagram.inlineMethod'),
          ...command('branch.convertCaseToIf'),
          ...command('branch.addFinally'),
          ...command('diagram.event'),
          ...command('diagram.method'),
        ],
      ];
      break;
    case 'branchLabel':
      groups = [
        [
          ...command('edit.text', '라벨 편집'),
          ...command('edit.cut'),
          ...command('edit.copy'),
          ...command('branch.delete'),
          ...move('분기 이동'),
        ],
        [
          ...submenu('wrap', '분기 안을 감싸기'),
          ...structure,
          ...command('diagram.extractMethod'),
          ...command('branch.convertCaseToIf'),
          ...command('branch.addFinally'),
        ],
      ];
      break;
    case 'head':
      groups = [
        [
          ...command('edit.text', '이름 편집'),
          ...command('edit.copy', '다이어그램 복사'),
          ...command('edit.paste', '붙여넣기'),
          ...move('다이어그램 이동'),
        ],
        [
          ...(names.head === 'event' ? [] : command('diagram.event')),
          ...(names.head === 'method' ? [] : command('diagram.method')),
          ...command('diagram.removeHead'),
          ...command('diagram.inlineMethod'),
          ...command('diagram.autoWidth'),
          ...command('diagram.autoArrange'),
        ],
        command('diagram.delete'),
      ];
      break;
    case 'missingDefault':
      groups = [[...command('edit.text', 'default 분기에 입력'), ...command('edit.paste', '붙여넣기')], structure];
      break;
    case 'peek':
      groups = [command('call.goTo', '이 Method로 가서 고치기'), [...command('edit.copy'), ...structure]];
      break;
    case null: {
      const items = contextMenuItems(commands, null, (one) => text(`submenu.${one}` as Parameters<typeof text>[0]));
      const runs: Line[][] = [];
      let last: number | null = null;
      for (const item of items) {
        if (item.group !== last) runs.push([]);
        last = item.group;
        runs.at(-1)?.push(
          item.kind === 'command' ? { kind: 'command', command: item.command } : { kind: 'submenu', title: item.title, items: item.items },
        );
      }
      const pasteHere = byId.get('edit.paste');
      groups = [
        ...(choices.canvas === 'add' && pasteHere !== undefined ? [[{ kind: 'command', command: pasteHere, title: '붙여넣기' } as const]] : []),
        ...runs,
      ];
      break;
    }
  }
  groups = groups.filter((group) => group.length > 0);

  // With Ctrl held, an icon that cannot wrap inserts, as on the toolbar (05-editing-commands).
  const idFor = (one: Kind): string =>
    held === 'wrap' && byId.get(idOf(one, 'wrap')) === undefined ? idOf(one, 'below') : idOf(one, now);
  const isUp = place?.isUp === true;
  const isStrip = choices.layout === 'strip' && hasPalette;
  // A finger cannot hover, so on a touch screen the strip shows the names (two rows).
  const isCoarse = window.matchMedia('(pointer: coarse)').matches;
  const palette = hasPalette ? (
    <Palette
      layout={choices.layout === 'name' || choices.layout === 'three' ? choices.layout : choices.layout === 'strip' ? (isCoarse ? 'name' : 'strip') : 'icon'}
      mode={now}
      onMode={canSwitch ? setMode : null}
      note={
        kind === 'head' ? '본문의 맨 앞에 삽입' : kind === 'missingDefault' ? 'default 분기를 만들어 삽입' : names.isEmpty && now !== 'wrap' ? '이 빈 블록을 채움' : null
      }
      isFootFirst={isStrip ? !isUp : isUp}
      pointed={pointed}
      find={(one) => byId.get(idFor(one))}
      onRun={done}
      drag={choices.drag}
      onDrag={(one, event) => {
        handle.startBlockDrag(one as Parameters<typeof handle.startBlockDrag>[0], event);
        onClose();
      }}
    />
  ) : null;
  const tiles =
    kind === 'branchLabel' ? ['branch.insertBefore', 'branch.insert'] : kind === null && choices.canvas === 'add' ? ['diagram.newMethod', 'diagram.newEvent'] : [];
  const top: ReactNode =
    (isStrip ? null : palette) ??
    (tiles.length === 0 ? null : (
      <div className="st-tiles" role="group">
        {tiles.flatMap((id, index) => {
          const one = byId.get(id);
          return one === undefined
            ? []
            : [
                <button key={id} type="button" role="menuitem" aria-label={one.title} className="st-tile" data-row="top" {...(index === 0 ? { 'data-first': true } : {})} onClick={() => done(id)}>
                  <TileIcon id={id} />
                  <span>{one.title.replace(/ 삽입$/, '')}</span>
                </button>,
              ];
        })}
      </div>
    ));

  const list = groups.map((group, index) => (
    <ul className="st-group" role="group" key={index}>
      {group.map((line, at) => {
        const row = `${String(index)}.${String(at)}`;
        const first = top === null && !isStrip && index === 0 && at === 0 ? { 'data-first': true } : {};
        if (line.kind === 'command') {
          const key = menuKey(line.command.keys);
          return (
            <li key={row}>
              <button type="button" role="menuitem" className="ans-item" data-row={row} {...first} aria-disabled={!line.command.isEnabled} onMouseEnter={() => setOpenSub(null)} onClick={() => done(line.command.id)}>
                <span className="ans-title">{line.title ?? line.command.title}</span>
                {key !== null && <kbd>{displayKey(key)}</kbd>}
              </button>
              {!line.command.isEnabled && line.command.reason !== null && (
                <span className="ans-tip" role="tooltip">{line.command.reason}</span>
              )}
            </li>
          );
        }
        if (line.kind === 'move') {
          return (
            <li key={row} className="ans-item st-move" onMouseEnter={() => setOpenSub(null)}>
              <span className="ans-title">{line.title}</span>
              {line.commands.map((one) => (
                <button key={one.id} type="button" role="menuitem" className="st-way" data-row={row} aria-label={one.title} title={one.reason ?? `${one.title} (${displayKey(menuKey(one.keys) ?? '')})`} aria-disabled={!one.isEnabled}
                  // Stays open: a move is often made more than once.
                  onClick={(event) => { handle.commands.run(one.id); event.currentTarget.focus(); }}>
                  {{ up: '↑', down: '↓', left: '←', right: '→' }[one.id.slice(10)]}
                </button>
              ))}
            </li>
          );
        }
        const isOpen = openSub === row;
        return (
          <li key={row}>
            <button type="button" role="menuitem" className="ans-item" data-row={row} data-sub={row} {...first} aria-haspopup="menu" aria-expanded={isOpen} onMouseEnter={() => setOpenSub(row)} onClick={() => setOpenSub(isOpen ? null : row)}>
              <span className="ans-title">{line.title}</span>
              <span className="ans-more" aria-hidden="true">▸</span>
            </button>
            {isOpen && <Dropdown items={line.items} label={line.title} isSubmenu onClose={() => setOpenSub(null)} onDone={onClose} />}
          </li>
        );
      })}
    </ul>
  ));

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
    const root = rootRef.current;
    if (root === null || event.key === 'Shift' || event.key === 'Control') return;
    const at = document.activeElement as HTMLElement | null;
    const stroke = strokeOf(event);
    const letter = stroke !== null && /^[a-zA-Z]$/.test(stroke) ? stroke : null;
    const arrow = { j: 'ArrowDown', k: 'ArrowUp', h: 'ArrowLeft', l: 'ArrowRight' }[letter ?? ''] ?? event.key;
    const all = [...root.querySelectorAll<HTMLElement>('[data-row]')];
    const rowIds = [...new Set(all.map((one) => one.dataset.row))];
    const row = all.filter((one) => one.dataset.row === at?.dataset.row);
    const column = at === null ? -1 : row.indexOf(at);
    const go = (step: number): void => {
      const next = rowIds[(rowIds.indexOf(at?.dataset.row) + step + rowIds.length) % rowIds.length];
      const cells = all.filter((one) => one.dataset.row === next);
      const checked = cells.find((one) => one.getAttribute('aria-checked') === 'true');
      (checked ?? cells[Math.min(Math.max(column, 0), cells.length - 1)])?.focus();
    };
    const picked = letter === null || !hasPalette ? undefined : kinds.find((one) => letters[one] === letter.toLowerCase());
    if (event.key === 'Escape') onClose();
    else if (column === -1) return;
    else if (arrow === 'ArrowDown') go(1);
    else if (arrow === 'ArrowUp') go(-1);
    else if (arrow === 'ArrowRight' && at?.dataset.sub !== undefined) setOpenSub(at.dataset.sub);
    else if (arrow === 'ArrowRight' || arrow === 'ArrowLeft') {
      const next = row[(column + (arrow === 'ArrowRight' ? 1 : -1) + row.length) % row.length];
      next?.focus();
      if (next?.dataset.mode !== undefined) setMode(next.dataset.mode as Mode);
    } else if (picked !== undefined) {
      const id = idOf(picked, letter !== letter?.toLowerCase() && kind !== 'head' ? 'above' : now);
      if (byId.get(id) !== undefined) done(id);
    } else return;
    event.preventDefault();
    event.stopPropagation();
  }

  const style: CSSProperties = place === null ? { left: 0, top: 0, visibility: 'hidden' } : { left: place.left, top: place.top };
  const separated = (parts: ReadonlyArray<ReactNode>): ReactNode =>
    parts.filter((part) => part !== null).map((part, index) => (
      <div key={index} role="presentation">{index > 0 && <hr />}{part}</div>
    ));
  const wantsMark = pointed !== null && hasPalette && byId.get(idFor(pointed)) !== undefined;
  return (
    <>
      <div className="ans-context-menu" ref={rootRef} style={style} onKeyDown={onKeyDown} onContextMenu={(event) => event.preventDefault()}
        // One thing is lit at a time: the pointer moves the focus, as in the menus of the system.
        onMouseOver={(event) => { if (event.target instanceof Element && event.target.closest('.ans-dropdown .ans-dropdown') === null) event.target.closest<HTMLElement>('[data-row]')?.focus(); }}
        onFocus={(event) => setPointed((event.target.dataset.kind as Kind | undefined) ?? null)}>
        {isStrip && <div className="ans-dropdown st-strip" data-up={isUp} style={isUp ? { top: Math.min(request.y + 8, window.innerHeight - (isCoarse ? 150 : 80)) - (place?.top ?? 0) } : { bottom: 8 }}>{palette}</div>}
        <div className={`ans-dropdown st-menu st-is-${choices.layout}`} role="menu" aria-label={text('contextMenu.label')}>
          {separated(isUp ? [...list, top] : [top, ...list])}
        </div>
      </div>
      {wantsMark && <PlaceMark state={state} mode={idFor(pointed).startsWith('block.insert.') ? 'below' : now} isEmpty={names.isEmpty} />}
    </>
  );
}

/** The block icons of the toolbar inside the menu. */
function Palette({ layout, mode, onMode, note, isFootFirst, pointed, find, onRun, drag, onDrag }: {
  readonly layout: 'name' | 'icon' | 'three' | 'strip';
  readonly mode: Mode;
  readonly onMode: ((mode: Mode) => void) | null;
  readonly note: string | null;
  readonly isFootFirst: boolean;
  readonly pointed: Kind | null;
  readonly find: (kind: Kind) => CommandView | undefined;
  readonly onRun: (id: string) => void;
  readonly drag: Choices['drag'];
  readonly onDrag: (kind: Kind, event: PointerEvent) => void;
}): ReactElement {
  const { text } = useChrome();
  const rootRef = useRef<HTMLDivElement>(null);
  const press = useRef<{ x: number; y: number } | null>(null);
  const [isGrabbed, setIsGrabbed] = useState(false);
  // The toolbar's icons start a drag after 4 px. Here the icons lie over the diagram, so a click
  // with a small slip would drop on what is below: the drag starts when the pointer leaves the
  // icons, and until then the release is still a click.
  const onMove = (kind: Kind, event: ReactPointerEvent<HTMLButtonElement>): void => {
    const start = press.current;
    const box = rootRef.current?.getBoundingClientRect();
    if (start === null || box === undefined || drag === 'none') return;
    const { clientX: x, clientY: y } = event;
    const isFar = Math.hypot(x - start.x, y - start.y) > 4;
    if (isFar) setIsGrabbed(true);
    if (drag === 'toolbar' ? !isFar : x >= box.left && x <= box.right && y >= box.top && y <= box.bottom) return;
    press.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    onDrag(kind, event.nativeEvent);
  };
  const letGo = (): void => {
    press.current = null;
    setIsGrabbed(false);
  };
  const columns = layout === 'three' ? 3 : layout === 'strip' ? 10 : 5;
  const isNamed = layout === 'name' || layout === 'three';
  const cells = (
    <div className={`st-grid ${isNamed ? 'st-named' : ''}`} style={{ gridTemplateColumns: `repeat(${String(columns)}, minmax(0, 1fr))` }}>
      {kinds.map((kind, index) => {
        const command = find(kind);
        const name = text(`block.${kind}`);
        return (
          <button key={kind} type="button" role="menuitem" className="st-cell" data-row={`p${String(Math.floor(index / columns))}`} {...(index === 0 ? { 'data-first': true } : {})}
            aria-label={command?.title ?? `${name}: 감쌀 수 없음`} aria-disabled={command === undefined || !command.isEnabled}
            data-kind={kind}
            onPointerDown={(event) => {
              if (event.button !== 0) return;
              press.current = { x: event.clientX, y: event.clientY };
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={(event) => onMove(kind, event)} onPointerUp={letGo} onPointerCancel={letGo}
            onClick={(event) => {
              // The press holds the pointer, so a release on another icon also comes here.
              const isHere = event.detail === 0 || event.currentTarget.contains(document.elementFromPoint(event.clientX, event.clientY));
              if (isHere && command !== undefined) onRun(command.id);
            }}>
            <BlockIcon kind={kind} />
            {isNamed && <span>{name}</span>}
          </button>
        );
      })}
    </div>
  );
  const shown = pointed === null ? undefined : find(pointed);
  const key = shown === undefined ? '' : displayKey(menuKey(shown.keys) ?? '');
  const hint = isGrabbed ? '놓을 곳으로 끌기' : pointed !== null && shown === undefined ? '감쌀 수 없음' : isNamed ? key : shown === undefined ? '' : `${text(`block.${pointed ?? 'process'}`)}  ${key}`;
  const titles: Readonly<Record<Mode, string>> = { above: '위에', below: '아래에', wrap: '감싸기' };
  const foot = (
    <div className="st-foot">
      {onMode === null || note !== null ? (
        <span className="st-note">{note ?? (mode === 'below' ? '아래에 삽입' : mode === 'above' ? '위에 삽입' : '감싸기')}</span>
      ) : null}
      {onMode !== null && (
        <div className="st-switch" role="group" aria-label="삽입할 위치">
          {(note === null ? (['above', 'below', 'wrap'] as const) : (['wrap'] as const)).map((one) => (
            <button key={one} type="button" role="menuitemradio" aria-checked={mode === one} data-row="mode" data-mode={one}
              title={one === 'above' ? 'Shift를 누르고 있어도 됩니다' : one === 'wrap' ? 'Ctrl을 누르고 있어도 됩니다' : undefined}
              onClick={() => onMode(mode === one ? 'below' : one)}>{titles[one]}</button>
          ))}
        </div>
      )}
      {hint !== '' && <span className="st-key" aria-hidden="true">{hint}</span>}
    </div>
  );
  return <div ref={rootRef} className={isGrabbed ? 'st-grabbed' : ''} role="group" aria-label={mode === 'wrap' ? '감싸기' : '블록 삽입'}>{isFootFirst ? <>{foot}{cells}</> : <>{cells}{foot}</>}</div>;
}

function TileIcon({ id }: { readonly id: string }): ReactElement {
  if (id === 'diagram.newMethod' || id === 'diagram.newEvent') return <StrokeIcon icon="file.new" />;
  const isRight = id === 'branch.insert';
  return (
    <svg width="22" height="16" viewBox="0 0 22 16" aria-hidden="true" className="ans-block-icon">
      <rect x=".5" y=".5" width="21" height="15" fill="#edf0f5" stroke="#5b77ad" />
      <rect x={isRight ? 11.5 : 0.5} y=".5" width="10" height="15" fill="#f6ebdc" stroke="#5b77ad" />
      <path d={isRight ? 'M16.5 5 V11 M13.5 8 H19.5' : 'M5.5 5 V11 M2.5 8 H8.5'} stroke="#c2410c" strokeWidth="1.6" fill="none" />
    </svg>
  );
}

/** Where the pointed icon would put its block, as the drag shows it (07-drag-and-drop). */
function PlaceMark({ state, mode, isEmpty }: { readonly state: EditorState; readonly mode: Mode; readonly isEmpty: boolean }): ReactElement | null {
  const box = selectionBox(state.layout, indexDoc(state.doc.content), state.selection);
  const stage = document.querySelector('.ans-overlay')?.parentElement?.getBoundingClientRect();
  if (box === null || stage === undefined) return null;
  const left = stage.left + box.x * state.zoom;
  const top = stage.top + box.y * state.zoom;
  const width = box.width * state.zoom;
  const height = box.height * state.zoom;
  if (mode === 'wrap' || isEmpty || state.selection?.kind === 'missingDefault') return <div className="st-mark st-mark-box" style={{ left, top, width, height }} />;
  return <div className="st-mark st-mark-line" style={{ left: left - 5, top: (mode === 'above' ? top : top + height) - 2, width: width + 10 }} />;
}

const kindNames: Readonly<Record<string, string>> = {
  if: 'If', case: 'Case', while: 'While', doWhile: 'Do-While', for: 'For', endless: '무한 반복', parallel: '병렬 처리', try: 'Try', call: '호출',
};

/** What the commands that go up to a container act on, said in the item (interaction rules C1). */
function namesOf(state: EditorState): { unwrap?: string; fold?: string; head: string | null; isEmpty: boolean } {
  const { selection, doc } = state;
  const index = indexDoc(doc.content);
  const tree = containerTreeOf(doc);
  const unwrapped = take(table.unwrap, tree, selection);
  let unwrap: string | undefined;
  if ('link' in unwrapped && unwrapped.link.kind === 'block') {
    const name = kindNames[unwrapped.link.node.block?.kind ?? ''] ?? '';
    unwrap = name === kindNames.call ? '호출한 Method를 여기에 풀기' : unwrapped.isSelected || selection?.kind === 'branchLabel' || selection?.kind === 'missingDefault' ? `${name} 풀기` : `바깥 ${name} 풀기`;
  }
  const [target] = foldTargets(tree, index, selection);
  let fold: string | undefined;
  if (target !== undefined) {
    const isClosed = target.items.some((item) =>
      item.kind === 'call' ? !doc.view.opened.some((path) => path.join('/') === item.path.join('/')) : doc.view.folded.includes(item.entry),
    );
    const of = target.of;
    const what =
      of.kind === 'call' ? '호출한 Method' : of.kind === 'fold' ? '접기 영역' : of.kind === 'branch' ? '이 분기' : (kindNames[index.blocks.get(of.block)?.block.kind ?? ''] ?? '');
    const word = of.kind === 'call' ? (isClosed ? '펴 보기' : '닫기') : isClosed ? '펴기' : '접기';
    fold = `${target.isSelected || of.kind === 'call' || of.kind === 'branch' ? '' : '바깥 '}${what} ${word}`;
  }
  const head = selection?.kind === 'head' ? (index.diagrams.get(selection.diagram)?.head?.kind ?? null) : null;
  const block = selection?.kind === 'blocks' && selection.anchor === selection.focus ? index.blocks.get(selection.focus)?.block : undefined;
  return { ...(unwrap === undefined ? {} : { unwrap }), ...(fold === undefined ? {} : { fold }), head, isEmpty: block?.kind === 'process' && block.text === '' };
}
