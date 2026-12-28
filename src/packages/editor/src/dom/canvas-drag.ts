// Drag and drop on the diagram area (03-editor 3.2): dragging blocks of the diagram and new blocks
// from the toolbar, the drag label, and scrolling at the canvas edge. The canvas view draws the
// drop place from `current`.
import type { Id, Locale } from '@ariadne-nsd/core';
import { hasText } from '@ariadne-nsd/core';

import { runDrop } from '../commands/drop-command';
import type { DragWrapMessageKey, MessageKey } from '../i18n/messages';
import { formatMessage } from '../i18n/messages';
import type { DragSource, Drop } from '../input/drop';
import { findDrop } from '../input/drop';
import type { Point } from '../input/hit-test';
import { ancestorsOf } from '../model/doc-index';
import type { EditorSession } from '../session/session';
import type { Selection } from '../state/selection';
import { foldBlocks, selectBlock, selectFold, selectedBlocks, targetOf } from '../state/selection';

/** A press must move this far before it is a drag (03-editor 3.2). */
export const dragThreshold = 4;

/** Dragging this close to the canvas edge scrolls that way (03-editor 3.2). */
export const autoScrollEdge = 32;

/**
 * What the label beside the cursor says instead of the dragged text: the result of a drop that
 * wraps ("If로 감싸기") or makes a new Method on the empty space (M105 Q2), or `null`.
 */
export function dropLabelKey(drop: Drop | null): MessageKey | null {
  if (drop === null) {
    return null;
  }
  switch (drop.action.kind) {
    case 'extract':
      return 'drag.extract';
    case 'newMethod':
    case 'newMethodCall':
      return 'drag.newMethod';
    case 'put':
    case 'wrap': {
      const key: DragWrapMessageKey | null = drop.wraps === null ? null : `drag.wrap.${drop.wraps}`;
      return key;
    }
  }
}

/** A drag in progress. */
export type DragState = {
  readonly source: DragSource;
  readonly label: string;
  drop: Drop | null;
  client: Point;
  scrollFrame: number | null;
  /** Window listeners of a drag that came from the toolbar. */
  readonly stop: AbortController | null;
};

/** What dragging needs from the canvas view. */
export type DragHost = {
  readonly canvas: HTMLDivElement;
  readonly dragLabel: HTMLDivElement;
  readonly session: EditorSession;
  readonly locale: () => Locale;
  readonly toDrawing: (clientX: number, clientY: number) => Point;
  readonly schedule: () => void;
  readonly focus: () => void;
  readonly clearHover: () => void;
};

/** The drag of one canvas view. */
export class CanvasDrag {
  private drag: DragState | null = null;

  constructor(private readonly host: DragHost) {}

  /** The drag in progress, or `null`. */
  get current(): DragState | null {
    return this.drag;
  }

  /** Starts dragging the selection, or `block` alone when it is outside the selection. */
  startBlocksDrag(block: Id, event: PointerEvent): void {
    const session = this.host.session;
    const index = session.index();
    const state = session.state;
    const selected = selectedBlocks(index, state.selection);
    const target = targetOf(state.selection);
    let source: DragSource;
    if (target !== null && ancestorsOf(index, block).some((id) => selected.includes(id))) {
      source = { kind: 'blocks', target, blocks: selected };
    } else {
      session.select(selectBlock(index, block));
      source = {
        kind: 'blocks',
        target: { kind: 'blocks', first: block, last: block },
        blocks: [block],
      };
    }
    const [first] = source.blocks;
    const firstBlock = first === undefined ? undefined : index.blocks.get(first)?.block;
    const text = firstBlock !== undefined && hasText(firstBlock) ? firstBlock.text : '';
    this.beginDrag(source, text.split('\n')[0] ?? '', null, event);
  }

  /** Starts dragging a folded row: all the blocks of its branch or body (UX DF4). */
  startRowDrag(row: Selection, event: PointerEvent): void {
    const session = this.host.session;
    session.select(row);
    const index = session.index();
    const blocks = selectedBlocks(index, row);
    const target = targetOf(row);
    if (target === null || blocks.length === 0) {
      return;
    }
    const [first] = blocks;
    const firstBlock = first === undefined ? undefined : index.blocks.get(first)?.block;
    const text = firstBlock !== undefined && hasText(firstBlock) ? firstBlock.text : '';
    this.beginDrag({ kind: 'blocks', target, blocks }, text.split('\n')[0] ?? '', null, event);
  }

  /**
   * Starts dragging a whole fold region of the model: pressed on its name band or its folded
   * cell (M87 F2). The region and its blocks move together, by the drop rules of blocks.
   */
  startFoldDrag(fold: Id, event: PointerEvent): void {
    const session = this.host.session;
    const index = session.index();
    const blocks = foldBlocks(index, fold);
    if (blocks.length === 0) {
      return;
    }
    session.select(selectFold(fold, []));
    const owner = index.folds.get(fold);
    const mark =
      owner === undefined
        ? undefined
        : index.seqs.get(owner)?.seq.folds.find((item) => item.id === fold);
    const [first] = blocks;
    const firstBlock = first === undefined ? undefined : index.blocks.get(first)?.block;
    // The label is the region's name, or its first block's text as for dragged blocks.
    const blockText = firstBlock !== undefined && hasText(firstBlock) ? firstBlock.text : '';
    const text = mark?.name ?? blockText;
    const label = text.split('\n')[0] ?? '';
    this.beginDrag({ kind: 'blocks', target: { kind: 'fold', fold }, blocks }, label, null, event);
  }

  /** Starts dragging a new block from a block icon (the UI calls this after 4 px). */
  startNewBlockDrag(source: DragSource, label: string, event: PointerEvent): void {
    if (this.host.session.state.readOnly) {
      this.host.session.notify('reason.readOnly');
      return;
    }
    const stop = new AbortController();
    const window = this.host.canvas.ownerDocument.defaultView;
    if (window === null) {
      return;
    }
    window.addEventListener(
      'pointermove',
      (e) => {
        this.moveDrag(e.clientX, e.clientY);
      },
      { signal: stop.signal },
    );
    window.addEventListener(
      'pointerup',
      () => {
        this.endDrag(true);
      },
      { signal: stop.signal },
    );
    window.addEventListener(
      'pointercancel',
      () => {
        this.endDrag(false);
      },
      { signal: stop.signal },
    );
    window.addEventListener(
      'keydown',
      (e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          this.endDrag(false);
        }
      },
      { signal: stop.signal, capture: true },
    );
    this.beginDrag(source, label, stop, event);
  }

  private beginDrag(
    source: DragSource,
    label: string,
    stop: AbortController | null,
    event: PointerEvent,
  ): void {
    this.endDrag(false);
    this.host.clearHover();
    this.drag = {
      source,
      label,
      drop: null,
      client: { x: event.clientX, y: event.clientY },
      scrollFrame: null,
      stop,
    };
    this.host.canvas.classList.add('ans-is-dragging');
    this.moveDrag(event.clientX, event.clientY);
  }

  moveDrag(clientX: number, clientY: number): void {
    const drag = this.drag;
    if (drag === null) {
      return;
    }
    const { canvas, dragLabel, session } = this.host;
    drag.client = { x: clientX, y: clientY };
    const rect = canvas.getBoundingClientRect();
    const isInside =
      clientX >= rect.left &&
      clientX <= rect.right &&
      clientY >= rect.top &&
      clientY <= rect.bottom;
    const state = session.state;
    drag.drop = isInside
      ? findDrop(
          state.layout,
          session.index(),
          this.host.toDrawing(clientX, clientY),
          drag.source,
          state.selection,
          session.tree(),
        )
      : null;
    canvas.classList.toggle('ans-cannot-drop', drag.drop === null);
    const labelKey = dropLabelKey(drag.drop);
    const label = labelKey === null ? drag.label : formatMessage(this.host.locale(), labelKey);
    dragLabel.textContent = label;
    dragLabel.classList.toggle('ans-is-hidden', label === '');
    dragLabel.style.left = `${String(clientX + 14)}px`;
    dragLabel.style.top = `${String(clientY + 14)}px`;
    if (isInside && drag.scrollFrame === null) {
      this.autoScroll();
    }
    this.host.schedule();
  }

  private autoScroll(): void {
    const drag = this.drag;
    if (drag === null) {
      return;
    }
    const canvas = this.host.canvas;
    const rect = canvas.getBoundingClientRect();
    const speed = (distance: number): number =>
      distance < autoScrollEdge
        ? Math.ceil(((autoScrollEdge - distance) / autoScrollEdge) * 16)
        : 0;
    const { x, y } = drag.client;
    const dx = speed(x - rect.left) > 0 ? -speed(x - rect.left) : speed(rect.right - x);
    const dy = speed(y - rect.top) > 0 ? -speed(y - rect.top) : speed(rect.bottom - y);
    if (dx === 0 && dy === 0) {
      drag.scrollFrame = null;
      return;
    }
    canvas.scrollBy(dx, dy);
    drag.scrollFrame = window.requestAnimationFrame(() => {
      if (this.drag === drag) {
        drag.scrollFrame = null;
        this.moveDrag(drag.client.x, drag.client.y);
      }
    });
  }

  /** Ends a drag; `isDrop` runs what the drop place says, otherwise nothing happens. */
  endDrag(isDrop: boolean): void {
    const drag = this.drag;
    if (drag === null) {
      return;
    }
    this.drag = null;
    drag.stop?.abort();
    if (drag.scrollFrame !== null) {
      window.cancelAnimationFrame(drag.scrollFrame);
    }
    this.host.canvas.classList.remove('ans-is-dragging', 'ans-cannot-drop');
    this.host.dragLabel.classList.add('ans-is-hidden');
    if (isDrop && drag.drop !== null) {
      runDrop(this.host.session, { ...drag.drop.action, at: drag.client });
      this.host.focus();
    }
    this.host.schedule();
  }
}
