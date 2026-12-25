// The strip of block icons beside the pointer when the context menu opens (UX CM2). A click
// inserts below, Shift+click above and Ctrl+click wraps, as on the toolbar (UX W2); the mode
// buttons do the same without a key. An icon can also be dragged onto the diagram.

import type { PointerEvent as ReactPointerEvent, ReactElement } from 'react';
import { useRef, useState } from 'react';

import type { CommandView } from './command-view';
import type { StripModel } from './context-menu-model';
import { heldMode, stripKinds } from './context-menu-model';
import type { InsertMode, ToolbarBlockKind } from './engine-api';
import { BlockIcon } from './icons';
import { displayKey, menuKey } from './keys';
import { useChrome } from './use-engine';

/** How far a held pointer moves before the strip says that the icon can be dragged. */
const grabThreshold = 4;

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
  /** The pointer left the strip with an icon held: it is a drag from here on. */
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
  const rootRef = useRef<HTMLDivElement>(null);
  const press = useRef<{ readonly x: number; readonly y: number } | null>(null);
  const [isGrabbed, setIsGrabbed] = useState(false);
  const now = held ?? mode;
  const commandOf = (kind: ToolbarBlockKind): CommandView | undefined =>
    strip.commandOf(kind, now, held !== null);

  // The toolbar's icons start a drag after 4 px. These lie over the diagram, so a click with a
  // small slip would drop on what is under them: the drag starts where the pointer leaves the
  // strip, and until then letting go on the same icon is a click (UX CM2 Q5).
  function onPointerMove(
    kind: ToolbarBlockKind,
    event: ReactPointerEvent<HTMLButtonElement>,
  ): void {
    const start = press.current;
    const box = rootRef.current?.getBoundingClientRect();
    if (start === null || box === undefined) return;
    const { clientX: x, clientY: y } = event;
    if (Math.hypot(x - start.x, y - start.y) > grabThreshold) setIsGrabbed(true);
    const isInside = x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
    if (isInside) return;
    press.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    onDrag(kind, event.nativeEvent);
  }

  function letGo(): void {
    press.current = null;
    setIsGrabbed(false);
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
              // The held pointer is this icon's wherever it is let go. A key press has no place.
              const { clientX, clientY } = event;
              const isHere =
                event.detail === 0 ||
                event.currentTarget.contains(document.elementFromPoint(clientX, clientY));
              const key = heldMode(event);
              const clicked = key === null ? command : strip.commandOf(kind, key, true);
              if (isHere && clicked !== undefined) onRun(clicked.id);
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
        <span className="ans-strip-note">{note}</span>
      )}
      <span className="ans-strip-hint" aria-hidden="true">
        {isGrabbed ? text('contextMenu.drag') : hintOf(pointed)}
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
    <div className="ans-strip-body" ref={rootRef} data-grabbed={isGrabbed}>
      {isUnder ? icons : foot}
      {isUnder ? foot : icons}
    </div>
  );
}
