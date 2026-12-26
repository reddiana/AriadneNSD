// The gallery page is read top to bottom, so a picture wider than its frame would scroll sideways.
// Such a picture is arranged in rows: the diagrams keep their order, and as many stand side by
// side as fit the frame. A single diagram wider than the frame is narrowed and its text wraps.
import { type Doc, geometry, layout } from '@ariadne-nsd/core';

/** The widest a gallery picture may be: the frame in a 1280px window with a page scrollbar. */
export const galleryFrameWidth = 945;

const gap = geometry['space.diagram'];
const margins = 2 * geometry['space.paper'];

/** Returns the document arranged to fit `frameWidth`; one that fits already stays as it is. */
export function fitGalleryFrame(doc: Doc, frameWidth = galleryFrameWidth): Doc {
  if (layout(doc).width <= frameWidth) return doc;
  const room = frameWidth - margins;
  const withDiagrams = (diagrams: Doc['content']['diagrams']): Doc => ({
    ...doc,
    content: { ...doc.content, diagrams },
  });
  // Measured in the whole document: a call shows the name of the Method it calls.
  const sizesIn = (measured: Doc) => {
    const { boxes } = layout(measured);
    return measured.content.diagrams.map((diagram) => {
      const box = boxes.get(diagram.id);
      if (box === undefined) throw new Error(`diagram ${diagram.id} has no box`);
      return { width: Math.ceil(box.width), height: Math.ceil(box.height) };
    });
  };
  const natural = sizesIn(doc);
  const diagrams = doc.content.diagrams.map((diagram, index) =>
    (natural[index]?.width ?? 0) > room ? { ...diagram, width: room } : diagram,
  );
  const sizes = sizesIn(withDiagrams(diagrams));

  // The rows with the smallest total height: best[i] arranges the diagrams from i on.
  type Rows = { readonly height: number; readonly ends: ReadonlyArray<number> };
  const best: Rows[] = [];
  best[sizes.length] = { height: 0, ends: [] };
  for (let start = sizes.length - 1; start >= 0; start -= 1) {
    let width = -gap;
    let height = 0;
    for (let end = start + 1; end <= sizes.length; end += 1) {
      const added = sizes[end - 1];
      const rest = best[end];
      if (added === undefined || rest === undefined) break;
      width += gap + added.width;
      height = Math.max(height, added.height);
      // A row holds one diagram even when that one cannot be narrowed enough.
      if (width > room && end > start + 1) break;
      const total = height + (rest.ends.length > 0 ? gap + rest.height : 0);
      const current = best[start];
      if (current === undefined || total < current.height) {
        best[start] = { height: total, ends: [end, ...rest.ends] };
      }
    }
  }

  const ends = new Set(best[0]?.ends);
  let x = 0;
  let y = 0;
  let rowHeight = 0;
  return withDiagrams(
    diagrams.map((diagram, index) => {
      if (ends.has(index)) {
        x = 0;
        y += rowHeight + gap;
        rowHeight = 0;
      }
      const position = { x, y };
      x += (sizes[index]?.width ?? 0) + gap;
      rowHeight = Math.max(rowHeight, sizes[index]?.height ?? 0);
      return { ...diagram, position };
    }),
  );
}
