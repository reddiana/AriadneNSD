// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';

import type { SetViewStateHost, ViewStateLike } from './internals';
import { redirectedState, refreshEmbeds, svgViewTypes, wrapSetViewState } from './internals';
import { isNsSvgPath } from './paths';

describe('opening .ns.svg in the NS diagram tab (R-OBS-05, R-OBS-06)', () => {
  const svgTypes = new Set(['image', 'diagrams-view']);

  it('T-2570: an .ns.svg opening in a view .svg opens with becomes our view; other states stay', () => {
    const ns: ViewStateLike = { type: 'image', state: { file: 'a/b.ns.svg' } };
    expect(redirectedState(ns, 'ns', isNsSvgPath, svgTypes).type).toBe('ns');
    expect(redirectedState(ns, 'ns', isNsSvgPath, svgTypes).state).toEqual({ file: 'a/b.ns.svg' });
    // Another plugin's view on the svg extension (drawio-obsidian) is redirected too.
    const drawio: ViewStateLike = { type: 'diagrams-view', state: { file: 'a.ns.svg' } };
    expect(redirectedState(drawio, 'ns', isNsSvgPath, svgTypes).type).toBe('ns');
    const plain: ViewStateLike = { type: 'diagrams-view', state: { file: 'plain.svg' } };
    expect(redirectedState(plain, 'ns', isNsSvgPath, svgTypes)).toBe(plain);
    // A side view that names the file (outline, backlinks) stays.
    const outline: ViewStateLike = { type: 'outline', state: { file: 'x.ns.svg' } };
    expect(redirectedState(outline, 'ns', isNsSvgPath, svgTypes)).toBe(outline);
    expect(redirectedState({ type: 'image' }, 'ns', isNsSvgPath, svgTypes).type).toBe('image');
  });

  it('T-2571: the wrapper passes the changed state on, and unloading puts the original back', async () => {
    const seen: string[] = [];
    const original: SetViewStateHost['setViewState'] = function (state) {
      seen.push(`${String(this === host)}:${state.type}`);
      return Promise.resolve();
    };
    const host: SetViewStateHost = { setViewState: original };
    const restore = wrapSetViewState(host, 'ns', isNsSvgPath, () => svgTypes);
    await host.setViewState({ type: 'image', state: { file: 'a.ns.svg' } });
    await host.setViewState({ type: 'image', state: { file: 'a.svg' } });
    expect(seen).toEqual(['true:ns', 'true:image']);
    restore();
    expect(host.setViewState).toBe(original);
  });

  it('T-2586: the views .svg opens with are the picture view and the one registered for svg', () => {
    expect([...svgViewTypes({})]).toEqual(['image']);
    expect([
      ...svgViewTypes({ viewRegistry: { typeByExtension: { svg: 'diagrams-view' } } }),
    ]).toEqual(['image', 'diagrams-view']);
    expect([...svgViewTypes({ viewRegistry: { typeByExtension: { svg: 'image' } } })]).toEqual([
      'image',
    ]);
  });

  it('T-3503: “Edit diagram” of drawio-obsidian opens an .ns.svg in our view, a draw.io file as before', () => {
    const types = svgViewTypes({
      viewRegistry: { typeByExtension: { svg: 'diagram', drawio: 'diagram-edit' } },
    });
    const typeFor = (file: string): string =>
      redirectedState({ type: 'diagram-edit', state: { file } }, 'ns', isNsSvgPath, types).type;
    expect(typeFor('a/b.ns.svg')).toBe('ns');
    expect(typeFor('a/b.drawio.svg')).toBe('diagram-edit');
    expect(typeFor('a/b.drawio')).toBe('diagram-edit');
  });
});

describe('pictures in notes follow the file (R-OBS-04)', () => {
  it('T-2572: every picture of the changed file in every tab gets the new URL, others stay', () => {
    const note = document.createElement('div');
    note.innerHTML = [
      '<span class="internal-embed" src="flow.ns.svg|300"><img src="old"></span>',
      '<span class="internal-embed" src="other.ns.svg"><img src="keep"></span>',
    ].join('');
    const other = document.createElement('div');
    other.innerHTML = '<span class="internal-embed" src="sub/flow.ns.svg"><img src="old"></span>';
    const resolve = (link: string): string | null =>
      link.endsWith('flow.ns.svg') ? 'sub/flow.ns.svg' : link;
    const count = refreshEmbeds(
      [
        { root: note, sourcePath: 'n.md' },
        { root: other, sourcePath: 'm.md' },
      ],
      'sub/flow.ns.svg',
      'app://flow?123',
      resolve,
    );
    expect(count).toBe(2);
    const sources = [...note.querySelectorAll('img'), ...other.querySelectorAll('img')].map((img) =>
      img.getAttribute('src'),
    );
    expect(sources).toEqual(['app://flow?123', 'keep', 'app://flow?123']);
  });
});
