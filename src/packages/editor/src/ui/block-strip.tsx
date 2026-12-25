// The strip of block icons beside the pointer when the context menu opens (UX CM2). A click
// inserts below, Shift+click above and Ctrl+click wraps, as on the toolbar (UX W2); the mode
// buttons do the same without a key. An icon can also be dragged onto the diagram.

import type { PointerEvent as ReactPointerEvent, ReactElement } from 'react';
import { useId, useRef } from 'react';

import type { CommandView } from './command-view';
import type { StripModel } from './context-menu-model';
import { heldMode, stripKinds } from './context-menu-model';
import type { InsertMode, ToolbarBlockKind } from './engine-api';
import { BlockIcon } from './icons';
import { displayKey, menuKey } from './keys';
import { useChrome } from './use-engine';

/** How far the pointer moves before a press on an icon is a drag, as on the toolbar. */
const dragThreshold = 4;

const modes = ['above', 'below', 'wrap'] as const satisfies ReadonlyArray<InsertMode>;

type BlockStripProps = {
  readonly strip: StripModel;
  /** The mode chosen with the buttons, and the one of the key held down. */
  readonly mode: InsertMode;
  readonly held: InsertMode | null;
  readonly onMode: (mode: InsertMode) => void;
  /** What the icons do where there are no modes ("본문의 맨 앞에 삽입"). */
  readonly note: string | null;
  /** The icon with the focus, which the pointer moves too. */
  readonly pointed: ToolbarBlockKind | null;
  /** Two rows of icons with their names, for a finger, which cannot hover. */
  readonly isNamed: boolean;
  /** Whether the strip is under the pointer: its icons are then the row nearest to it. */
  readonly isUnder: boolean;
  readonly onRun: (id: string) => void;
  /** The pointer moved with an icon held: it is a drag from here on. */
  readonly onDrag: (kind: ToolbarBlockKind, event: PointerEvent) => void;
};

/** The block icons, and under them the mode buttons and the name and key of the icon. */
export function BlockStrip({
  strip,
  mode,
  held,
  onMode,
  note,
  pointed,
  isNamed,
  isUnder,
  onRun,
  onDrag,
}: BlockStripProps): ReactElement {
  const { text } = useChrome();
  const noteId = useId();
  const press = useRef<{ readonly x: number; readonly y: number } | null>(null);
  const now = held ?? mode;
  const commandOf = (kind: ToolbarBlockKind): CommandView | undefined =>
    strip.commandOf(kind, now, held !== null);

  function onPointerMove(
    kind: ToolbarBlockKind,
    event: ReactPointerEvent<HTMLButtonElement>,
  ): void {
    const start = press.current;
    if (start === null) return;
    if (Math.hypot(event.clientX - start.x, event.clientY - start.y) <= dragThreshold) return;
    press.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    onDrag(kind, event.nativeEvent);
  }

  function letGo(): void {
    press.current = null;
  }

  const columns = isNamed ? stripKinds.length / 2 : stripKinds.length;
  const icons = (
    <div
      className="ans-strip-icons"
      role="group"
      aria-label={text('contextMenu.insert')}
      style={{ gridTemplateColumns: `repeat(${String(columns)}, minmax(0, 1fr))` }}
    >
      {stripKinds.map((kind, index) => {
        const command = commandOf(kind);
        const name = text(`block.${kind}`);
        return (
          <button
            key={kind}
            type="button"
            className="ans-strip-icon"
            role="menuitem"
            aria-label={command?.title ?? text('contextMenu.cannotWrap', { name })}
            aria-disabled={command?.isEnabled !== true}
            aria-describedby={note === null ? undefined : noteId}
            data-row={`strip-${String(Math.floor(index / columns))}`}
            data-kind={kind}
            onPointerDown={(event) => {
              if (event.button !== 0) return;
              press.current = { x: event.clientX, y: event.clientY };
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={(event) => {
              onPointerMove(kind, event);
            }}
            onPointerUp={letGo}
            onPointerCancel={letGo}
            onClick={(event) => {
              const key = heldMode(event);
              const clicked = key === null ? command : strip.commandOf(kind, key, true);
              if (clicked !== undefined) onRun(clicked.id);
            }}
          >
            <BlockIcon kind={kind} />
            {isNamed && <span>{name}</span>}
          </button>
        );
      })}
    </div>
  );

  const foot = (
    <div className="ans-strip-foot">
      {strip.hasModes ? (
        <div className="ans-switch" role="group" aria-label={text('contextMenu.where')}>
          {modes.map((one) => (
            <button
              key={one}
              type="button"
              role="menuitemradio"
              aria-checked={now === one}
              data-row="mode"
              data-mode={one}
              title={one === 'below' ? undefined : text(`contextMenu.${one}Tip`)}
              onClick={() => {
                onMode(one);
              }}
            >
              {text(`contextMenu.${one}`)}
            </button>
          ))}
        </div>
      ) : (
        <span className="ans-strip-note" id={noteId}>
          {note}
        </span>
      )}
      <span className="ans-strip-hint" aria-hidden="true">
        {hintOf(pointed)}
      </span>
    </div>
  );

  /** The name and the key of the icon pointed at. */
  function hintOf(kind: ToolbarBlockKind | null): ReactElement | string | null {
    if (kind === null) return null;
    const command = commandOf(kind);
    const name = text(`block.${kind}`);
    if (command === undefined) return text('contextMenu.cannotWrap', { name });
    const key = menuKey(command.keys);
    return (
      <>
        {isNamed ? null : name}
        {key !== null && <kbd>{displayKey(key)}</kbd>}
      </>
    );
  }

  return (
    <div className="ans-strip-body">
      {isUnder ? icons : foot}
      {isUnder ? foot : icons}
    </div>
  );
}
