// Dragging the right edge of a diagram to set its width (UX LT3, ADR-0065, 03-editor 3.2). The
// handle is drawn on the overlay, never saved; while it is dragged the session draws the
// document at the new width without committing, and the release commits one undo step.
import type { Box, Id, LayoutResult } from '@ariadne-nsd/core';

import type { Point } from '../input/hit-test';
import type { EditorSession } from '../session/session';

/** How far the handle's grab zone reaches into a diagram from its right edge. */
export const widthHandleInside = 4;

/** How far the handle's grab zone reaches out past a diagram's right edge. */
export const widthHandleOutside = 6;

/** The grab zone of a diagram's width handle: a strip along its right edge, full height. */
export function widthHandleZone(box: Box): Box {
  return {
    x: box.x + box.width - widthHandleInside,
    y: box.y,
    width: widthHandleInside + widthHandleOutside,
    height: box.height,
  };
}

function contains(box: Box, point: Point): boolean {
  return (
    point.x >= box.x &&
    point.x <= box.x + box.width &&
    point.y >= box.y &&
    point.y <= box.y + box.height
  );
}

/** The diagram whose width handle is at a drawing point, or `null`. */
export function widthHandleAt(layout: LayoutResult, point: Point): Id | null {
  return layout.diagrams.find((each) => contains(widthHandleZone(each.box), point))?.id ?? null;
}

/** The diagram at a drawing point, its handle's zone included, or `null`. */
export function diagramAt(layout: LayoutResult, point: Point): Id | null {
  return (
    layout.diagrams.find(
      (each) => contains(each.box, point) || contains(widthHandleZone(each.box), point),
    )?.id ?? null
  );
}

/** Which handle the overlay draws: the diagram's, and whether it is under the pointer or held. */
export type WidthHandle = { readonly diagram: Id; readonly isActive: boolean };

/** What the width drag needs from the canvas view. */
export type WidthDragHost = {
  readonly canvas: HTMLDivElement;
  readonly dragLabel: HTMLDivElement;
  readonly session: EditorSession;
  readonly toDrawing: (clientX: number, clientY: number) => Point;
  readonly schedule: () => void;
};

type Held = {
  readonly diagram: Id;
  readonly pointerId: number;
  /** How far right of the diagram's right edge the press was, kept while dragging. */
  readonly grab: number;
  readonly smallest: number;
  width: number;
  hasMoved: boolean;
};

/** The width handles of one canvas view: hover, drag, double-click. */
export class WidthDrag {
  private held: Held | null = null;
  private hovered: Id | null = null;
  private onHandle: Id | null = null;

  constructor(private readonly host: WidthDragHost) {}

  /** Whether a handle is being dragged. */
  get isDragging(): boolean {
    return this.held !== null;
  }

  /**
   * The handle to draw: the held one, the one under the pointer, or the one of the diagram under
   * the pointer. None in a read-only document.
   */
  get handle(): WidthHandle | null {
    if (this.held !== null) {
      return { diagram: this.held.diagram, isActive: true };
    }
    if (this.host.session.state.readOnly) {
      return null;
    }
    if (this.onHandle !== null) {
      return { diagram: this.onHandle, isActive: true };
    }
    return this.hovered === null ? null : { diagram: this.hovered, isActive: false };
  }

  /** The pointer moved over the canvas (no press). Returns whether the handle to draw changed. */
  hover(clientX: number, clientY: number): boolean {
    const point = this.host.toDrawing(clientX, clientY);
    const layout = this.host.session.state.layout;
    return this.setHover(diagramAt(layout, point), widthHandleAt(layout, point));
  }

  /** The pointer left the canvas. Returns whether the handle to draw changed. */
  leave(): boolean {
    return this.setHover(null, null);
  }

  private setHover(hovered: Id | null, onHandle: Id | null): boolean {
    const isChanged = hovered !== this.hovered || onHandle !== this.onHandle;
    this.hovered = hovered;
    this.onHandle = onHandle;
    this.host.canvas.classList.toggle('ans-on-width-handle', onHandle !== null);
    return isChanged;
  }

  /** The diagram whose handle is at a client point, or `null` (none in a read-only document). */
  handleAt(clientX: number, clientY: number): Id | null {
    const session = this.host.session;
    if (session.state.readOnly) {
      return null;
    }
    return widthHandleAt(session.state.layout, this.host.toDrawing(clientX, clientY));
  }

  /** A press: holds the handle under it. Returns whether it did (the press is the handle's). */
  press(event: PointerEvent): boolean {
    const diagram = this.handleAt(event.clientX, event.clientY);
    const box = this.boxOf(diagram);
    if (diagram === null || box === null) {
      return false;
    }
    const point = this.host.toDrawing(event.clientX, event.clientY);
    this.held = {
      diagram,
      pointerId: event.pointerId,
      grab: point.x - (box.x + box.width),
      smallest: this.host.session.smallestDiagramWidth(diagram) ?? box.width,
      width: box.width,
      hasMoved: false,
    };
    this.host.canvas.classList.add('ans-on-width-handle');
    this.host.canvas.setPointerCapture(event.pointerId);
    this.host.schedule();
    return true;
  }

  /**
   * The held handle follows the pointer: the diagram is drawn at the new width, never below its
   * smallest (UX LT3). The width is measured from the diagram's left edge as it is drawn now.
   */
  move(event: PointerEvent): void {
    const held = this.held;
    if (held?.pointerId !== event.pointerId) {
      return;
    }
    const box = this.boxOf(held.diagram);
    if (box === null) {
      return;
    }
    const point = this.host.toDrawing(event.clientX, event.clientY);
    const width = Math.max(held.smallest, Math.round(point.x - held.grab - box.x));
    if (width !== held.width || !held.hasMoved) {
      held.width = width;
      held.hasMoved = true;
      this.host.session.previewDiagramWidth(held.diagram, width);
    }
    this.showLabel(event.clientX, event.clientY, width);
    this.host.schedule();
  }

  /** Lets go: `isCommit` sets the width in one undo step, otherwise the drag is undone. */
  end(isCommit: boolean): void {
    const held = this.held;
    if (held === null) {
      return;
    }
    this.held = null;
    this.host.dragLabel.classList.add('ans-is-hidden');
    this.host.canvas.classList.toggle('ans-on-width-handle', this.onHandle !== null);
    if (isCommit && held.hasMoved) {
      this.host.session.commitDiagramWidth(held.diagram, held.width);
    } else {
      this.host.session.cancelDiagramWidth();
    }
    this.host.schedule();
  }

  /** A double click on a handle returns its diagram to the automatic width (UX LT3). */
  reset(clientX: number, clientY: number): boolean {
    const diagram = this.handleAt(clientX, clientY);
    if (diagram === null) {
      return false;
    }
    this.host.session.commitDiagramWidth(diagram, null);
    this.host.schedule();
    return true;
  }

  private boxOf(diagram: Id | null): Box | null {
    if (diagram === null) {
      return null;
    }
    return this.host.session.state.layout.diagrams.find((each) => each.id === diagram)?.box ?? null;
  }

  private showLabel(clientX: number, clientY: number, width: number): void {
    const label = this.host.dragLabel;
    label.textContent = `${String(width)} px`;
    label.classList.remove('ans-is-hidden');
    label.style.left = `${String(clientX + 14)}px`;
    label.style.top = `${String(clientY + 14)}px`;
  }
}
