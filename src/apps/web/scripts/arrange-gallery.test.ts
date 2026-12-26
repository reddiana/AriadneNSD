import { layout, locales } from '@ariadne-nsd/core';
import { gallery } from '@ariadne-nsd/editor';
import { expect, it } from 'vitest';

import { fitGalleryFrame, galleryFrameWidth } from './arrange-gallery';

const build = (id: string, locale: (typeof locales)[number]) => {
  const entry = gallery.find((candidate) => candidate.id === id);
  if (entry === undefined) throw new Error(`no gallery entry ${id}`);
  return entry.build({ headStyle: 'title', locale });
};

it('T-3715 · R-WEB-12: every gallery picture fits its frame, so none scrolls sideways in a 1280px window', () => {
  for (const entry of gallery) {
    for (const locale of locales) {
      const doc = fitGalleryFrame(entry.build({ headStyle: 'title', locale }));
      expect(layout(doc).width, `${entry.id} ${locale}`).toBeLessThanOrEqual(galleryFrameWidth);
    }
  }
});

it('T-3716 · R-WEB-12: a picture that fits stays as it is; a wide one keeps its order and puts diagrams side by side where they fit', () => {
  const small = build('quicksort', 'en');
  expect(fitGalleryFrame(small)).toBe(small);

  const wide = build('red-black-tree', 'en');
  const arranged = fitGalleryFrame(wide).content.diagrams;
  expect(arranged.map((diagram) => diagram.id)).toEqual(
    wide.content.diagrams.map((diagram) => diagram.id),
  );
  const [insert, fixup, left, right] = arranged.map((diagram) => diagram.position);
  expect(insert).toEqual({ x: 0, y: 0 });
  expect(fixup?.x).toBe(0);
  // The two rotations share a row.
  expect(left?.x).toBe(0);
  expect(right?.y).toBe(left?.y);
  expect(right?.x).toBeGreaterThan(0);
});
