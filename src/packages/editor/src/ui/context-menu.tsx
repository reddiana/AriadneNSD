// The context menu (03-editor 1 "팝업 레이어", 5; 10-screen-layout "컨텍스트 메뉴", UX CM2): a
// right click on the diagram, or Shift+F10 and the context menu key. The strip of block icons is on
// one side of the pointer and the list of commands on the other; a command that does not apply is
// left out. A right click on the empty canvas offers new diagrams and the File and Help menus (UX
// CM1). `j` `k` `h` `l` move like the arrow keys (UX K2), and a kind's letter inserts it.

import type { KeyboardEvent, ReactElement } from 'react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import { BlockStrip } from './block-strip';
import { modeOfCommand } from './command-ids';
import type { CommandView } from './command-view';
import type { ContextFace, ContextLine } from './context-menu-model';
import {
  contextFaces,
  contextMenuModel,
  heldMode,
  shownMoves,
  stripKinds,
} from './context-menu-model';
import { Dropdown } from './dropdown';
import type { ContextMenuRequest, InsertMode, ToolbarBlockKind } from './engine-api';
import { blockKindUi } from './engine-api';
import { BranchIcon, StrokeIcon } from './icons';
import { displayKey, menuKey } from './keys';
import { listKeyOf, moveKeyOf } from './list-keys';
import { usePressOutside } from './press-outside';
import { useChrome, useCommands } from './use-engine';

/** How far the menu stays from the window's edge, and the strip from the list, in px. */
const windowMargin = 4;
const stripGap = 8;

/** Where the menu stands. The strip is above the pointer, or under it when the list goes up. */
type MenuPlace = {
  readonly left: number;
  readonly listTop: number;
  readonly stripTop: number;
  readonly isUp: boolean;
  /** The list is higher than the window has room for, and scrolls. */
  readonly maxHeight?: number;
};

/**
 * The place of the list and the strip beside a point, both in the window and never one over the
 * other (BUG-51). The list goes up from a point low in the window only when it fits there whole.
 */
export function placeMenu(
  at: ContextMenuRequest,
  list: { readonly width: number; readonly height: number },
  strip: { readonly width: number; readonly height: number } | null,
  view: { readonly innerWidth: number; readonly innerHeight: number },
): MenuPlace {
  const width = Math.max(list.width, strip?.width ?? 0);
  const left = Math.max(windowMargin, Math.min(at.x, view.innerWidth - width - windowMargin));
  const bottom = view.innerHeight - windowMargin;
  const stripRoom = strip === null ? 0 : strip.height + stripGap;
  const isLow = at.y + list.height > bottom && at.y > view.innerHeight / 2;
  const underTop = Math.min(at.y + stripGap, bottom - (strip?.height ?? 0));
  const upTop = (strip === null ? at.y : underTop - stripGap) - list.height;
  if (isLow && upTop >= windowMargin) {
    return { left, listTop: upTop, stripTop: underTop, isUp: true };
  }
  const highest = windowMargin + stripRoom;
  const listTop = Math.max(highest, Math.min(at.y, bottom - list.height));
  const room = bottom - highest;
  return {
    left,
    listTop,
    stripTop: listTop - stripRoom,
    isUp: false,
    ...(list.height > room ? { maxHeight: room } : {}),
  };
}

/** The kind whose letter a key is (`i` If, `w` While …), as after `a` on the diagram. */
function kindOfLetter(letter: string): ToolbarBlockKind | undefined {
  return stripKinds.find((kind) => (kind === 'call' ? 'c' : blockKindUi[kind].letter) === letter);
}

const wayArrows: Readonly<Record<string, string>> = {
  'edit.move.up': '↑',
  'edit.move.down': '↓',
  'edit.move.left': '←',
  'edit.move.right': '→',
};

/** The menu at a point of the page. Closes on Esc, on a click outside, and after a command. */
export function ContextMenu({
  request,
  onClose,
}: {
  readonly request: ContextMenuRequest;
  readonly onClose: () => void;
}): ReactElement | null {
  const { handle, run, text, format } = useChrome();
  const commands = useCommands();
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const kind = handle.commands.context().state.selection?.kind ?? null;
  const [mode, setMode] = useState<InsertMode>('below');
  const [held, setHeld] = useState<InsertMode | null>(null);
  const [pointed, setPointed] = useState<ToolbarBlockKind | null>(null);
  const [submenu, setSubmenu] = useState<{
    readonly row: string;
    readonly isFocused: boolean;
  } | null>(null);
  const [place, setPlace] = useState<MenuPlace | null>(null);
  const [moves] = useState(() => shownMoves(commands, kind));
  // A finger cannot hover, so on a touch screen the icons show their names.
  const [isCoarse] = useState(
    () => typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches,
  );

  const faces = contextFaces(handle.commands, format);
  const now = held ?? mode;
  const { strip, tiles, groups } = contextMenuModel({
    commands,
    kind,
    faces,
    isAbove: now === 'above',
    moves,
    submenuTitle: (id) => text(`submenu.${id}` as Parameters<typeof text>[0]),
    wrapTitle: text('contextMenu.wrapBranch'),
  });

  useLayoutEffect(() => {
    const list = listRef.current;
    const view = list?.ownerDocument.defaultView;
    if (!list || !view) return;
    const { width, height } = list.getBoundingClientRect();
    // Its height without the scrolling of an earlier place.
    const whole = height + list.scrollHeight - list.clientHeight;
    setPlace(
      placeMenu(
        request,
        { width, height: whole },
        stripRef.current?.getBoundingClientRect() ?? null,
        view,
      ),
    );
  }, [request]);

  // Once the menu stands in its place, the first icon has the focus, or where there are none the
  // first button or line.
  const isPlaced = place !== null;
  useEffect(() => {
    if (!isPlaced) return;
    const all = cells(rootRef.current);
    (all.find((cell) => cell.matches('[data-kind], .ans-tile')) ?? all[0])?.focus();
  }, [isPlaced]);

  usePressOutside(rootRef, true, onClose);

  // Shift and Ctrl mean what they mean on the toolbar's icons, and the mode buttons show it.
  useEffect(() => {
    const view = rootRef.current?.ownerDocument.defaultView;
    if (!view) return;
    function onKey(event: WindowEventMap['keydown']): void {
      setHeld(heldMode(event));
      // Esc closes the menu even when the focus was lost (what had it is gone from the menu), but
      // not under a modal: that one is the innermost (S3).
      const isOutside =
        rootRef.current?.contains(rootRef.current.ownerDocument.activeElement) === false &&
        handle.interaction().kind !== 'modal';
      if (event.type === 'keydown' && event.key === 'Escape' && isOutside) {
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }
    }
    function onBlur(): void {
      setHeld(null);
    }
    view.addEventListener('keydown', onKey, true);
    view.addEventListener('keyup', onKey, true);
    view.addEventListener('blur', onBlur);
    return () => {
      view.removeEventListener('keydown', onKey, true);
      view.removeEventListener('keyup', onKey, true);
      view.removeEventListener('blur', onBlur);
    };
  }, [handle, onClose]);

  // Mark on the diagram where the icon pointed at would put its block.
  const target =
    pointed === null || strip === null ? undefined : strip.commandOf(pointed, now, held !== null);
  const previewId = target?.isEnabled === true ? target.id : null;
  useEffect(() => {
    handle.previewInsert(
      pointed === null || previewId === null
        ? null
        : { kind: pointed, mode: modeOfCommand(pointed, previewId) },
    );
  }, [handle, pointed, previewId]);
  useEffect(
    () => () => {
      handle.previewInsert(null);
    },
    [handle],
  );

  // With nothing to show no menu is open, and the diagram keeps the keys.
  const isEmpty = strip === null && tiles.length === 0 && groups.length === 0;
  useEffect(() => {
    if (isEmpty) onClose();
  }, [isEmpty, onClose]);

  /** An open submenu belongs to its line: it closes when another cell has the focus. */
  function onCell(cell: HTMLElement): void {
    setSubmenu((open) => (open !== null && open.row !== cell.dataset.row ? null : open));
  }

  function finish(id: string): void {
    run(id);
    onClose();
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
    const all = cells(rootRef.current);
    const at = all.find((cell) => cell === cell.ownerDocument.activeElement);
    const key = moveKeyOf(event);
    if (event.key === 'Escape') {
      onClose();
    } else if (at === undefined) {
      return; // the key belongs to a submenu
    } else if (key === 'ArrowDown' || key === 'ArrowUp') {
      nextRow(all, at, key === 'ArrowDown' ? 1 : -1)?.focus();
    } else if (key === 'ArrowLeft' && at.getAttribute('aria-expanded') === 'true') {
      setSubmenu(null);
    } else if (key === 'ArrowRight' && at.getAttribute('aria-haspopup') === 'menu') {
      setSubmenu({ row: at.dataset.row ?? '', isFocused: true });
    } else if (key === 'ArrowRight' || key === 'ArrowLeft') {
      const row = all.filter((cell) => cell.dataset.row === at.dataset.row);
      const step = key === 'ArrowRight' ? 1 : -1;
      const next = row[(row.indexOf(at) + step + row.length) % row.length];
      next?.focus();
      const chosen = modeOf(next);
      if (chosen !== null) setMode(chosen);
    } else {
      // With Shift the letter inserts above, as the strip shows while the key is down.
      const { code, ctrlKey, metaKey, altKey } = event;
      const plain = listKeyOf({ code, ctrlKey, metaKey, altKey, shiftKey: false });
      const typed = plain === null ? undefined : kindOfLetter(plain);
      const pressed = heldMode(event);
      const command =
        typed === undefined
          ? undefined
          : strip?.commandOf(typed, pressed ?? mode, pressed !== null);
      if (command === undefined) return;
      finish(command.id);
    }
    event.preventDefault();
    event.stopPropagation();
  }

  if (isEmpty) return null;

  const tileRow =
    tiles.length === 0 ? null : (
      <div className="ans-tiles" role="group" key="tiles">
        {tiles.map((command) => (
          <Tile
            key={command.id}
            command={command}
            face={faces.get(command.id)}
            onRun={() => {
              finish(command.id);
            }}
          />
        ))}
      </div>
    );
  const isScrolling = place?.maxHeight !== undefined;
  const lists = groups.map((lines, index) => (
    <ul className="ans-context-group" role="group" key={lines.map(lineKey).join(' ')}>
      {lines.map((line) => {
        const row = `${String(index)}-${lineKey(line)}`;
        return (
          <Line
            key={row}
            line={line}
            row={row}
            moveLabel={text(
              kind === 'branchLabel'
                ? 'contextMenu.moveBranch'
                : kind === 'head'
                  ? 'contextMenu.moveDiagram'
                  : 'contextMenu.move',
            )}
            submenu={submenu?.row === row ? submenu : null}
            onSubmenu={(next) => {
              setSubmenu(next === null ? null : { row, isFocused: next.isFocused });
            }}
            onRun={finish}
            onMove={run}
            onDone={onClose}
            isInScroll={isScrolling}
          />
        );
      })}
    </ul>
  ));
  // The buttons stay beside the pointer when the list goes up; the lines keep their order.
  const parts = (place?.isUp === true ? [...lists, tileRow] : [tileRow, ...lists]).filter(
    (part) => part !== null,
  );

  // The menu's own box goes round both parts, so that assistive technology knows where it is.
  const top = place === null ? 0 : Math.min(place.listTop, place.stripTop);
  return (
    <div
      className="ans-context-menu"
      role="menu"
      aria-label={text('contextMenu.label')}
      ref={rootRef}
      style={place === null ? { left: 0, top, visibility: 'hidden' } : { left: place.left, top }}
      onKeyDown={onKeyDown}
      onContextMenu={(event) => {
        event.preventDefault();
      }}
      // One thing is lit at a time: the pointer moves the focus, as in the menus of the system.
      onMouseOver={(event) => {
        const cell = (event.target as Element).closest<HTMLElement>('[data-row]');
        if (cell === null) return;
        onCell(cell);
        cell.focus();
      }}
      // A click between the buttons does not take the focus out of the menu.
      onMouseDown={(event) => {
        if ((event.target as Element).closest('button') === null) event.preventDefault();
      }}
      onFocus={(event) => {
        if (event.target.dataset.row !== undefined) onCell(event.target);
        setPointed(stripKinds.find((one) => one === event.target.dataset.kind) ?? null);
      }}
    >
      {strip !== null && (
        <div
          className="ans-dropdown ans-strip"
          ref={stripRef}
          style={{ marginTop: (place?.stripTop ?? 0) - top }}
        >
          <BlockStrip
            strip={strip}
            mode={mode}
            held={held}
            onMode={setMode}
            note={
              kind === 'head'
                ? text('contextMenu.onHead')
                : kind === 'missingDefault'
                  ? text('contextMenu.onDefault')
                  : null
            }
            pointed={pointed}
            isNamed={isCoarse}
            isUnder={place?.isUp === true}
            onRun={finish}
            onDrag={(one, event) => {
              handle.startBlockDrag(one, event);
              onClose();
            }}
          />
        </div>
      )}
      <div
        className="ans-dropdown ans-context-list"
        role="presentation"
        ref={listRef}
        style={{
          marginTop: (place?.listTop ?? 0) - top,
          ...(isScrolling ? { maxHeight: place.maxHeight, overflowY: 'auto' } : {}),
        }}
      >
        {parts.map((part, index) => (
          <div role="presentation" key={part.key}>
            {index > 0 && <hr />}
            {part}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Everything in the menu that takes the focus, in order; not what is in an open submenu. */
function cells(root: HTMLElement | null): HTMLElement[] {
  return root === null ? [] : [...root.querySelectorAll<HTMLElement>('[data-row]')];
}

/** The cell above or below, in the same column when its row has one. */
function nextRow(
  all: ReadonlyArray<HTMLElement>,
  at: HTMLElement,
  step: 1 | -1,
): HTMLElement | undefined {
  const rows = [...new Set(all.map((cell) => cell.dataset.row))];
  const next = rows[(rows.indexOf(at.dataset.row) + step + rows.length) % rows.length];
  const row = all.filter((cell) => cell.dataset.row === next);
  const column = all.filter((cell) => cell.dataset.row === at.dataset.row).indexOf(at);
  // On the mode buttons the chosen one, so passing over them changes nothing.
  return (
    row.find((cell) => cell.getAttribute('aria-checked') === 'true' && modeOf(cell) !== null) ??
    row[Math.min(column, row.length - 1)]
  );
}

/** The mode of a mode button. */
function modeOf(cell: HTMLElement | undefined): InsertMode | null {
  const mode = cell?.dataset.mode;
  return mode === 'above' || mode === 'below' || mode === 'wrap' ? mode : null;
}

function lineKey(line: ContextLine): string {
  switch (line.kind) {
    case 'command':
      return line.command.id;
    case 'submenu':
      return `submenu:${line.title}`;
    case 'move':
      return 'move';
  }
}

/** A button with a picture at the top of the menu. */
function Tile({
  command,
  face,
  onRun,
}: {
  readonly command: CommandView;
  readonly face: ContextFace | undefined;
  readonly onRun: () => void;
}): ReactElement {
  const icon = face?.icon ?? null;
  const key = menuKey(command.keys);
  return (
    <button
      type="button"
      className="ans-tile"
      role="menuitem"
      data-row="tiles"
      aria-label={command.title}
      title={key === null ? undefined : displayKey(key)}
      onClick={onRun}
    >
      {icon === null ? <StrokeIcon icon="file.new" /> : <BranchIcon icon={icon} />}
      <span>{command.title}</span>
    </button>
  );
}

/** One line of the list: a command, a submenu or the arrow buttons of the moves. */
function Line({
  line,
  row,
  moveLabel,
  submenu,
  onSubmenu,
  onRun,
  onMove,
  onDone,
  isInScroll,
}: {
  readonly line: ContextLine;
  readonly row: string;
  readonly moveLabel: string;
  readonly submenu: { readonly isFocused: boolean } | null;
  readonly onSubmenu: (next: { readonly isFocused: boolean } | null) => void;
  readonly onRun: (id: string) => void;
  readonly onMove: (id: string) => void;
  readonly onDone: () => void;
  readonly isInScroll: boolean;
}): ReactElement {
  const openerRef = useRef<HTMLButtonElement>(null);
  switch (line.kind) {
    case 'command': {
      const { command, title } = line;
      const key = menuKey(command.keys);
      const tip =
        !command.isEnabled && command.reason !== null ? `context-tip-${command.id}` : null;
      return (
        <li role="none">
          <button
            type="button"
            className="ans-item"
            role={command.checked === null ? 'menuitem' : 'menuitemcheckbox'}
            aria-checked={command.checked ?? undefined}
            aria-disabled={!command.isEnabled}
            aria-describedby={tip ?? undefined}
            data-row={row}
            onClick={() => {
              onRun(command.id);
            }}
          >
            <span className="ans-title">{title}</span>
            {key !== null && <kbd>{displayKey(key)}</kbd>}
          </button>
          {tip !== null && (
            <span className="ans-tip" id={tip} role="tooltip">
              {command.reason}
            </span>
          )}
        </li>
      );
    }
    case 'move':
      return (
        <li role="none" className="ans-move">
          <span className="ans-title" aria-hidden="true">
            {moveLabel}
          </span>
          <div role="group" aria-label={moveLabel}>
            {line.commands.map((command) => {
              const key = menuKey(command.keys);
              return (
                <button
                  key={command.id}
                  type="button"
                  className="ans-way"
                  role="menuitem"
                  aria-label={command.title}
                  aria-disabled={!command.isEnabled}
                  title={
                    command.reason ??
                    (key === null ? command.title : `${command.title} (${displayKey(key)})`)
                  }
                  data-row={row}
                  // The menu stays: a move is often made more than once. Running a command gives
                  // the keys to the diagram, so the button takes them back.
                  onClick={(event) => {
                    onMove(command.id);
                    event.currentTarget.focus();
                  }}
                >
                  {wayArrows[command.id]}
                </button>
              );
            })}
          </div>
        </li>
      );
    case 'submenu':
      return (
        <li role="none">
          <button
            type="button"
            className="ans-item"
            role="menuitem"
            aria-haspopup="menu"
            aria-expanded={submenu !== null}
            data-row={row}
            ref={openerRef}
            // A finger cannot hover: opened by the touch itself, the submenu could come up under the
            // finger and its click would run a command of it.
            onPointerEnter={(event) => {
              if (event.pointerType !== 'touch') onSubmenu({ isFocused: false });
            }}
            onClick={(event) => {
              // Enter and Space open it with the focus inside. A click leaves it open: the pointer
              // has opened it just before.
              onSubmenu({ isFocused: event.detail === 0 });
            }}
          >
            <span className="ans-title">{line.title}</span>
            <span className="ans-more" aria-hidden="true">
              ▸
            </span>
          </button>
          {submenu !== null && (
            <Dropdown
              items={line.items}
              label={line.title}
              isSubmenu
              isInScroll={isInScroll}
              isFocusedOnOpen={submenu.isFocused}
              onClose={() => {
                onSubmenu(null);
                openerRef.current?.focus();
              }}
              onDone={onDone}
            />
          )}
        </li>
      );
  }
}
