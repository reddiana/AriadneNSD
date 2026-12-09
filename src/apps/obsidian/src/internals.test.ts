// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';

import type { SetViewStateHost, ViewStateLike } from './internals';
import { redirectedState, refreshEmbeds, wrapSetViewState } from './internals';
import { isNsSvgPath } from './paths';

describe('opening .ns.svg in the NS diagram tab (R-OBS-05, R-OBS-06)', () => {
  it('T-2570: the image view of an .ns.svg becomes our view; other states stay', () => {
    const ns: ViewStateLike = { type: 'image', state: { file: 'a/b.ns.svg' } };
    expect(redirectedState(ns, 'ns', isNsSvgPath).type).toBe('ns');
    expect(redirectedState(ns, 'ns', isNsSvgPath).state).toEqual({ file: 'a/b.ns.svg' });
    const plain: ViewStateLike = { type: 'image', state: { file: 'plain.svg' } };
    expect(redirectedState(plain, 'ns', isNsSvgPath)).toBe(plain);
    const markdown: ViewStateLike = { type: 'markdown', state: { file: 'x.ns.svg' } };
    expect(redirectedState(markdown, 'ns', isNsSvgPath)).toBe(markdown);
    expect(redirectedState({ type: 'image' }, 'ns', isNsSvgPath).type).toBe('image');
  });

  it('T-2571: the wrapper passes the changed state on, and unloading puts the original back', async () => {
    const seen: string[] = [];
    const original: SetViewStateHost['setViewState'] = function (state) {
      seen.push(`${String(this === host)}:${state.type}`);
      return Promise.resolve();
    };
    const host: SetViewStateHost = { setViewState: original };
    const restore = wrapSetViewState(host, 'ns', isNsSvgPath);
    await host.setViewState({ type: 'image', state: { file: 'a.ns.svg' } });
    await host.setViewState({ type: 'image', state: { file: 'a.svg' } });
    expect(seen).toEqual(['true:ns', 'true:image']);
    restore();
    expect(host.setViewState).toBe(original);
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
