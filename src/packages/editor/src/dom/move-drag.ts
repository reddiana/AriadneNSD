// Dragging a diagram by its grip to put it anywhere (UX DG1, ADR-0066, 03-editor 3.2). The grip
// is drawn on the overlay, never saved. While it is dragged the session draws the document with
// the new places without committing; the release commits one undo step with every place.
import type { Box, Id, LayoutResult } from '@ariadne-nsd/core';
import { geometry } from '@ariadne-nsd/core';

import type { Point } from '../input/hit-test';
import type { Place } from '../session/diagram-places';
import { drawnBoxes, placesAfterMove } from '../session/diagram-places';
import type { EditorSession } from '../session/session';
import { diagramOf } from '../state/selection';
import { diagramAt } from './width-drag';

/** The grip's size (drawing px): six dots, 12 wide and 20 high. */
export const moveHandleWidth = 12;
export const moveHandleHeight = 20;

/** How far left of the diagram's left edge the grip ends. */
export const moveHandleGap = 2;

/** How close, in screen px, an edge has to be to another diagram's same edge to snap to it. */
export const snapDistance = 6;

/** The grab zone of a diagram's move handle: left of the top edge, outside the diagram. */
export function moveHandleZone(box: Box): Box {
  return {
    x: box.x - moveHandleGap - moveHandleWidth,
    y: box.y,
    width: moveHandleWidth,
    height: Math.min(moveHandleHeight, box.height),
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

/** The diagram whose move handle is at a drawing point, or `null`. */
export function moveHandleAt(layout: LayoutResult, point: Point): Id | null {
  return layout.diagrams.find((each) => contains(moveHandleZone(each.box), point))?.id ?? null;
}

/** Which grip the overlay draws: the diagram's, and whether it is under the pointer or held. */
export type MoveHandle = { readonly diagram: Id; readonly isActive: boolean };

/** A guide line the overlay draws while a diagram snaps to another (layout coordinates). */
export type SnapGuide = {
  readonly x1: number;
  readonly y1: number;
  readonly x2: number;
  readonly y2: number;
};

/** What the move drag needs from the canvas view. */
export type MoveDragHost = {
  readonly canvas: HTMLDivElement;
  readonly session: EditorSession;
  readonly toDrawing: (clientX: number, clientY: number) => Point;
  readonly schedule: () => void;
  /** Whether a block drag or a width drag is going on: no grip then. */
  readonly isOtherDragging: () => boolean;
};

type Held = {
  readonly diagram: Id;
  readonly pointerId: number;
  /** Where every diagram was drawn at the press, in `position` coordinates. */
  readonly starts: ReadonlyMap<Id, Box>;
  /** The press point relative to the held diagram's left top corner. */
  readonly grab: Point;
  places: Map<Id, Place> | null;
  guides: ReadonlyArray<SnapGuide>;
};

/** Whether the device cannot hover: a touch screen shows the grip of the selected diagram. */
function cannotHover(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia('(hover: none)').matches;
}

/** The move handles of one canvas view: hover, drag, snap. */
export class MoveDrag {
  private held: Held | null = null;
  private hovered: Id | null = null;
  private onHandle: Id | null = null;

  constructor(private readonly host: MoveDragHost) {}

  /** Whether a diagram is being dragged. */
  get isDragging(): boolean {
    return this.held !== null;
  }

  /** The guide lines to draw while the held diagram snaps. */
  get guides(): ReadonlyArray<SnapGuide> {
    return this.held?.guides ?? [];
  }

  /**
   * The grip to draw: the held one, the one under the pointer, or the one of the diagram under
   * the pointer; on a device that cannot hover, the one of the diagram with the selection. None
   * in a read-only document or while a block or a width is dragged.
   */
  get handle(): MoveHandle | null {
    if (this.held !== null) {
      return { diagram: this.held.diagram, isActive: true };
    }
    const session = this.host.session;
    if (session.state.readOnly || this.host.isOtherDragging()) {
      return null;
    }
    if (this.onHandle !== null) {
      return { diagram: this.onHandle, isActive: true };
    }
    if (this.hovered !== null) {
      return { diagram: this.hovered, isActive: false };
    }
    if (cannotHover()) {
      const selected = diagramOfSelection(session);
      return selected === null ? null : { diagram: selected, isActive: false };
    }
    return null;
  }

  /** The pointer moved over the canvas (no press). Returns whether the grip to draw changed. */
  hover(clientX: number, clientY: number): boolean {
    const point = this.host.toDrawing(clientX, clientY);
    const layout = this.host.session.state.layout;
    const onHandle = moveHandleAt(layout, point);
    const over = onHandle ?? diagramAt(layout, point) ?? null;
    return this.setHover(over, onHandle);
  }

  /** The pointer left the canvas. Returns whether the grip to draw changed. */
  leave(): boolean {
    return this.setHover(null, null);
  }

  private setHover(hovered: Id | null, onHandle: Id | null): boolean {
    const isChanged = hovered !== this.hovered || onHandle !== this.onHandle;
    this.hovered = hovered;
    this.onHandle = onHandle;
    this.host.canvas.classList.toggle('ans-on-move-handle', onHandle !== null);
    return isChanged;
  }

  /** The diagram whose grip is at a client point, or `null` (none in a read-only document). */
  handleAt(clientX: number, clientY: number): Id | null {
    const session = this.host.session;
    if (session.state.readOnly || this.host.isOtherDragging()) {
      return null;
    }
    const point = this.host.toDrawing(clientX, clientY);
    return moveHandleAt(session.state.layout, point);
  }

  /** A press: holds the grip under it. Returns whether it did (the press is the grip's). */
  press(event: PointerEvent): boolean {
    const diagram = this.handleAt(event.clientX, event.clientY);
    if (diagram === null) {
      return false;
    }
    // Every diagram stays where it is drawn now, so the first drag freezes the automatic places.
    const starts = drawnBoxes(this.host.session.state.layout);
    const box = starts.get(diagram);
    if (box === undefined) {
      return false;
    }
    const point = this.host.toDrawing(event.clientX, event.clientY);
    const paper = geometry['space.paper'];
    this.held = {
      diagram,
      pointerId: event.pointerId,
      starts,
      grab: { x: point.x - paper - box.x, y: point.y - paper - box.y },
      places: null,
      guides: [],
    };
    this.host.canvas.classList.add('ans-on-move-handle', 'ans-is-moving');
    this.host.canvas.setPointerCapture(event.pointerId);
    this.host.schedule();
    return true;
  }

  /** The held diagram follows the pointer, snapping to the edges of the others (Alt: no snap). */
  move(event: PointerEvent): void {
    const held = this.held;
    if (held?.pointerId !== event.pointerId) {
      return;
    }
    const paper = geometry['space.paper'];
    const point = this.host.toDrawing(event.clientX, event.clientY);
    let x = Math.round(point.x - paper - held.grab.x);
    let y = Math.round(point.y - paper - held.grab.y);
    let guides: ReadonlyArray<SnapGuide> = [];
    if (!event.altKey) {
      const zoom = this.host.session.state.zoom;
      const snapped = snap(held.starts, held.diagram, { x, y }, snapDistance / zoom);
      x = snapped.x;
      y = snapped.y;
      guides = snapped.guides.map((guide) => ({
        x1: guide.x1 + paper,
        y1: guide.y1 + paper,
        x2: guide.x2 + paper,
        y2: guide.y2 + paper,
      }));
    }
    held.guides = guides;
    const places = placesAfterMove(held.starts, held.diagram, { x, y });
    if (held.places !== null || differs(startPlaces(held.starts), places)) {
      held.places = places;
      this.host.session.previewDiagramPositions(places);
    }
    this.host.schedule();
  }

  /** Lets go: `isCommit` sets the places in one undo step, otherwise the drag is undone. */
  end(isCommit: boolean): void {
    const held = this.held;
    if (held === null) {
      return;
    }
    this.held = null;
    this.host.canvas.classList.remove('ans-is-moving');
    this.host.canvas.classList.toggle('ans-on-move-handle', this.onHandle !== null);
    if (isCommit && held.places !== null && differs(startPlaces(held.starts), held.places)) {
      this.host.session.commitDiagramPositions(held.places);
    } else {
      this.host.session.cancelDiagramPositions();
    }
    this.host.schedule();
  }
}

function startPlaces(starts: ReadonlyMap<Id, Box>): Map<Id, Place> {
  return new Map([...starts].map(([id, box]) => [id, { x: box.x, y: box.y }]));
}

function differs(a: ReadonlyMap<Id, Place>, b: ReadonlyMap<Id, Place>): boolean {
  for (const [id, place] of b) {
    const other = a.get(id);
    if (other?.x !== place.x || other.y !== place.y) {
      return true;
    }
  }
  return false;
}

function diagramOfSelection(session: EditorSession): Id | null {
  const selection = session.state.selection;
  if (selection === null) {
    return null;
  }
  return diagramOf(session.index(), selection);
}

/**
 * Pulls the held diagram's left, right, top or bottom edge to the same edge of another diagram
 * when it is within `distance` drawing px, and says where to draw the guide lines (UX DG1). The
 * nearest edge wins on each axis.
 */
export function snap(
  starts: ReadonlyMap<Id, Box>,
  held: Id,
  at: Place,
  distance: number,
): { x: number; y: number; guides: SnapGuide[] } {
  const box = starts.get(held);
  if (box === undefined) {
    return { ...at, guides: [] };
  }
  const others = [...starts].filter(([id]) => id !== held).map(([, other]) => other);
  let bestX: { delta: number; other: Box; edge: 'left' | 'right' } | null = null;
  let bestY: { delta: number; other: Box; edge: 'top' | 'bottom' } | null = null;
  for (const other of others) {
    const xs: ReadonlyArray<[number, 'left' | 'right']> = [
      [other.x - at.x, 'left'],
      [other.x + other.width - (at.x + box.width), 'right'],
    ];
    for (const [delta, edge] of xs) {
      if (
        Math.abs(delta) <= distance &&
        (bestX === null || Math.abs(delta) < Math.abs(bestX.delta))
      ) {
        bestX = { delta, other, edge };
      }
    }
    const ys: ReadonlyArray<[number, 'top' | 'bottom']> = [
      [other.y - at.y, 'top'],
      [other.y + other.height - (at.y + box.height), 'bottom'],
    ];
    for (const [delta, edge] of ys) {
      if (
        Math.abs(delta) <= distance &&
        (bestY === null || Math.abs(delta) < Math.abs(bestY.delta))
      ) {
        bestY = { delta, other, edge };
      }
    }
  }
  const x = bestX === null ? at.x : Math.round(at.x + bestX.delta);
  const y = bestY === null ? at.y : Math.round(at.y + bestY.delta);
  const guides: SnapGuide[] = [];
  if (bestX !== null) {
    const line = bestX.edge === 'left' ? x : x + box.width;
    guides.push({
      x1: line,
      x2: line,
      y1: Math.min(y, bestX.other.y),
      y2: Math.max(y + box.height, bestX.other.y + bestX.other.height),
    });
  }
  if (bestY !== null) {
    const line = bestY.edge === 'top' ? y : y + box.height;
    guides.push({
      y1: line,
      y2: line,
      x1: Math.min(x, bestY.other.x),
      x2: Math.max(x + box.width, bestY.other.x + bestY.other.width),
    });
  }
  return { x, y, guides };
}
