// The gallery page's own script on the built page (M70, M88, pages/gallery.js): which diagram it
// shows, inline or as the <img> fallback, when answers come late or fail, and when the display
// scale changes. Runs the built English page in happy-dom with fetch and the scale under control.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Window } from 'happy-dom';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';

const here = new URL('./', import.meta.url);

beforeAll(() => {
  execFileSync(process.execPath, [fileURLToPath(new URL('build.mjs', here))], {
    cwd: fileURLToPath(here),
  });
});

/** A built page by its folder under the gallery ('' is /gallery/, 'kmp/' is /gallery/kmp/): its HTML and its script. */
function builtPage(folder: string) {
  const html = readFileSync(new URL(`dist/${folder}index.html`, here), 'utf8');
  const script = /<script>\s*(const galleryText[\s\S]*?)<\/script>/.exec(html)?.[1];
  if (script === undefined) throw new Error('the built page has no gallery script');
  return { script, html: html.replace(/<script>[\s\S]*?<\/script>/g, '') };
}

/** A diagram file whose lines the page snaps: one crisp-edged rect of width 1. */
const diagram = (id: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" data-test="${id}"><rect shape-rendering="crispEdges" stroke-width="1" /></svg>`;

type Answer = { resolve: (body: string) => void; reject: () => void };

let window: Window | null = null;

afterEach(async () => {
  await window?.happyDOM.close();
  window = null;
});

/**
 * Opens the built page of `folder` (and the address's `hash`) with fetch answered by hand and the
 * given display scale. A hash redirect is not followed: it is recorded in `replaced`.
 */
function openPage(folder: string, scale: number, hash = '') {
  const { html, script: pageScript } = builtPage(folder);
  const page = new Window({ url: `https://gallery.test/gallery/${folder}${hash}` });
  window = page;
  page.document.write(html);
  const replaced: string[] = [];
  const location = new Proxy(page.location, {
    get: (target, key) => {
      if (key === 'replace') return (address: string) => replaced.push(address);
      const value: unknown = Reflect.get(target, key) as unknown;
      return typeof value === 'function' ? (value as () => unknown).bind(target) : value;
    },
  });
  const fetched: string[] = [];
  const answers = new Map<string, Answer[]>();
  const queries: { media: string; onChange: () => void }[] = [];
  let devicePixelRatio = scale;
  Object.defineProperty(page, 'devicePixelRatio', { get: () => devicePixelRatio });
  Object.defineProperty(page, 'matchMedia', {
    value: (media: string) => ({
      addEventListener: (_type: string, onChange: () => void) => {
        queries.push({ media, onChange });
      },
    }),
  });
  const fetch = (file: string) => {
    fetched.push(file);
    return new Promise((resolve, reject) => {
      const list = answers.get(file) ?? [];
      list.push({
        resolve: (body) => {
          resolve({ ok: true, status: 200, text: () => Promise.resolve(body) });
        },
        reject: () => {
          reject(new Error('offline'));
        },
      });
      answers.set(file, list);
    });
  };
  // The built page runs this as a classic script with these browser globals.
  // eslint-disable-next-line @typescript-eslint/no-implied-eval -- runs the page's own script
  const run = new Function(
    'window',
    'document',
    'history',
    'location',
    'DOMParser',
    'fetch',
    pageScript,
  ) as (...globals: unknown[]) => void;
  run(page, page.document, page.history, location, page.DOMParser, fetch);

  const document = page.document;
  const link = (id: string) => {
    const found = document.querySelector(`.list a[data-id="${id}"]`);
    if (found === null) throw new Error(`no entry ${id}`);
    return found as unknown as { click: () => void; dataset: Record<string, string> };
  };
  return {
    document,
    page,
    replaced,
    fetched,
    queries,
    link,
    file: (id: string) => link(id).dataset.file ?? '',
    /** Answers the latest fetch of `id`'s file. */
    answer: (id: string, outcome: 'ok' | 'fail') => {
      const pending = answers.get(link(id).dataset.file ?? '')?.at(-1);
      if (pending === undefined) throw new Error(`nothing fetched for ${id}`);
      if (outcome === 'ok') pending.resolve(diagram(id));
      else pending.reject();
    },
    setScale: (value: number) => {
      devicePixelRatio = value;
    },
    /** The diagram shown inline (its data-test id), or null. */
    inline: () => document.querySelector('#pic > svg')?.getAttribute('data-test') ?? null,
    img: () => document.getElementById('diagram') as unknown as { hidden: boolean; src: string },
    rectWidth: () =>
      (document.querySelector('#pic > svg rect') as unknown as { style: { strokeWidth: string } })
        .style.strokeWidth,
  };
}

/** Lets fetch answers and their .then callbacks run. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('gallery page script', () => {
  it('T-1634: shows the entry of the address inline, snapped to the display scale, and reads each file once', async () => {
    const page = openPage('kmp/', 1.5);
    expect(page.fetched).toEqual([page.file('kmp')]);
    page.answer('kmp', 'ok');
    await settle();
    expect(page.inline()).toBe('kmp');
    expect(page.img().hidden).toBe(true);
    expect(page.rectWidth()).toBe(`${String(2 / 1.5)}px`);
    expect(page.document.querySelector('#pic > svg')?.getAttribute('role')).toBe('img');

    page.link('gcd').click();
    page.answer('gcd', 'ok');
    await settle();
    expect(page.inline()).toBe('gcd');
    page.link('kmp').click();
    await settle();
    expect(page.inline()).toBe('kmp');
    expect(page.fetched.filter((file) => file === page.file('kmp'))).toHaveLength(1);
  });

  it('T-1635: a late answer for an entry no longer selected does not replace the selected one', async () => {
    const page = openPage('kmp/', 1);
    page.link('gcd').click();
    page.answer('gcd', 'ok');
    await settle();
    page.answer('kmp', 'ok');
    await settle();
    expect(page.inline()).toBe('gcd');
    expect(page.document.getElementById('name')?.textContent).toContain(
      page.document.querySelector('.list a[data-id="gcd"]')?.textContent ?? '',
    );
  });

  it('T-1636: a file that cannot be read shows as the <img>, and is asked for again next time', async () => {
    const page = openPage('kmp/', 1);
    page.answer('kmp', 'fail');
    await settle();
    expect(page.inline()).toBeNull();
    expect(page.img().hidden).toBe(false);
    expect(page.img().src).toContain(page.file('kmp'));

    page.link('gcd').click();
    page.answer('gcd', 'ok');
    await settle();
    expect(page.inline()).toBe('gcd');
    expect(page.img().hidden).toBe(true);

    page.link('kmp').click();
    expect(page.fetched.filter((file) => file === page.file('kmp'))).toHaveLength(2);
    page.answer('kmp', 'ok');
    await settle();
    expect(page.inline()).toBe('kmp');
  });

  it('T-1637: when the display scale changes, snaps the shown diagram again and watches the new scale', async () => {
    const page = openPage('kmp/', 1.5);
    page.answer('kmp', 'ok');
    await settle();
    expect(page.queries.map((query) => query.media)).toEqual(['(resolution: 1.5dppx)']);
    page.setScale(1.25);
    page.queries[0]?.onChange();
    expect(page.rectWidth()).toBe(`${String(1 / 1.25)}px`);
    expect(page.queries.map((query) => query.media)).toEqual([
      '(resolution: 1.5dppx)',
      '(resolution: 1.25dppx)',
    ]);
  });

  const text = (page: ReturnType<typeof openPage>, selector: string) =>
    page.document.querySelector(selector)?.textContent ?? '';
  const heading = (page: ReturnType<typeof openPage>) => {
    const element = page.document.getElementById('name');
    return `${element?.tagName ?? ''}: ${element?.textContent ?? ''}`;
  };
  const addressOf = (page: ReturnType<typeof openPage>) => page.page.location.pathname;
  const langHrefs = (page: ReturnType<typeof openPage>) =>
    [...page.document.querySelectorAll('.links .lang')].map(
      (a) => new URL(a.getAttribute('href') ?? '', page.page.location.href).pathname,
    );
  const press = (page: ReturnType<typeof openPage>, key: string) => {
    page.document.body.dispatchEvent(
      new page.page.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
    );
  };

  it("T-3010: an old link with a hash that names an entry is sent on to that entry's page in the same language", () => {
    const english = openPage('', 1, '#kmp');
    expect(english.replaced).toEqual(['https://gallery.test/gallery/kmp/']);
    const korean = openPage('ko/', 1, '#dijkstra');
    expect(korean.replaced).toEqual(['https://gallery.test/gallery/ko/dijkstra/']);
    const german = openPage('de/', 1, '#bubble-sort');
    expect(german.replaced).toEqual(['https://gallery.test/gallery/de/bubble-sort/']);
  });

  it('T-3011: a hash that names no entry is ignored and the page shows its own entry', () => {
    const page = openPage('', 1, '#how');
    expect(page.replaced).toEqual([]);
    expect(heading(page)).toBe('H2: Bubble sort');
    const entry = openPage('kmp/', 1, '#nothing');
    expect(entry.replaced).toEqual([]);
    expect(heading(entry)).toBe('H1: KMP string search as a Nassi–Shneiderman diagram');
  });

  it("T-3012: a click shows the entry and pushes its page's address; the back button shows the list page again", async () => {
    const page = openPage('', 1);
    expect(heading(page)).toBe('H2: Bubble sort');
    expect(text(page, '#intro h1')).toBe('Algorithm Gallery');
    const before = page.page.history.length;
    page.link('kmp').click();
    page.answer('kmp', 'ok');
    await settle();
    expect(addressOf(page)).toBe('/gallery/kmp/');
    expect(page.page.history.length).toBe(before + 1);
    expect(heading(page)).toBe('H1: KMP string search as a Nassi–Shneiderman diagram');
    expect(page.document.title).toBe(
      'KMP string search as a Nassi–Shneiderman diagram – AriadneNSD',
    );
    expect(page.document.querySelectorAll('h1')).toHaveLength(1);
    expect(page.document.getElementById('intro')?.classList.contains('crumb')).toBe(true);
    expect(page.document.querySelector('#intro a')?.getAttribute('href')).toBe(
      'https://gallery.test/gallery/',
    );
    expect(page.inline()).toBe('kmp');

    page.page.history.back();
    await settle();
    expect(addressOf(page)).toBe('/gallery/');
    expect(heading(page)).toBe('H2: Bubble sort');
    expect(text(page, '#intro h1')).toBe('Algorithm Gallery');
    expect(page.document.title).toBe('Algorithm Gallery – AriadneNSD');
  });

  it('T-3013: ↑ ↓ Home End change the entry and replace the address without adding history entries', async () => {
    const page = openPage('bubble-sort/', 1);
    const before = page.page.history.length;
    press(page, 'ArrowDown');
    expect(addressOf(page)).toBe('/gallery/selection-sort/');
    press(page, 'ArrowUp');
    press(page, 'ArrowUp');
    expect(addressOf(page)).toBe('/gallery/linear-search/');
    press(page, 'ArrowDown');
    await settle();
    expect(addressOf(page)).toBe('/gallery/bubble-sort/');
    expect(page.page.history.length).toBe(before);
    expect(heading(page)).toBe('H1: Bubble sort as a Nassi–Shneiderman diagram');
  });

  it('T-3014: the language links point to the same entry in the other languages, and follow every move', () => {
    const page = openPage('de/kmp/', 1);
    expect(langHrefs(page)).toEqual(['/gallery/kmp/', '/gallery/ko/kmp/']);
    page.link('gcd').click();
    expect(addressOf(page)).toBe('/gallery/de/gcd/');
    expect(langHrefs(page)).toEqual(['/gallery/gcd/', '/gallery/ko/gcd/']);
    press(page, 'ArrowDown');
    const next = addressOf(page).split('/').at(-2) ?? '';
    expect(next).not.toBe('gcd');
    expect(langHrefs(page)).toEqual([`/gallery/${next}/`, `/gallery/ko/${next}/`]);
    expect(heading(page)).toMatch(/^H1: .* als Struktogramm$/);
    expect(page.document.title).toMatch(/ als Struktogramm – AriadneNSD$/);
  });

  it('T-3015: the "how it works" section is shown, filled in and hidden as the entry changes, and the narrow-screen select does the same as a click', async () => {
    const page = openPage('bubble-sort/', 1);
    const how = page.document.getElementById('how') as unknown as { hidden: boolean };
    expect(how.hidden).toBe(false);
    expect(text(page, '#how-text')).toContain('n - 1');
    page.link('kmp').click();
    expect(how.hidden).toBe(true);
    expect(text(page, '#how-text')).toBe('');
    const select = page.document.querySelector('.pick select') as unknown as {
      value: string;
      dispatchEvent: (event: unknown) => void;
    };
    select.value = 'maximum';
    select.dispatchEvent(new page.page.Event('change', { bubbles: true }));
    await settle();
    expect(addressOf(page)).toBe('/gallery/maximum/');
    expect(how.hidden).toBe(false);
    expect(text(page, '#how-text')).toContain('maximum');
    expect(text(page, '#how > h2')).toBe('How it works');
  });

  it('T-3016: the page shows the entry of the address after the back and forward buttons, and the language links go back to the lists', async () => {
    const page = openPage('ko/', 1);
    expect(langHrefs(page)).toEqual(['/gallery/', '/gallery/de/']);
    page.link('kmp').click();
    page.link('gcd').click();
    expect(langHrefs(page)).toEqual(['/gallery/gcd/', '/gallery/de/gcd/']);
    page.page.history.back();
    await settle();
    expect(addressOf(page)).toBe('/gallery/ko/kmp/');
    expect(heading(page)).toContain('KMP');
    page.page.history.back();
    await settle();
    expect(addressOf(page)).toBe('/gallery/ko/');
    expect(langHrefs(page)).toEqual(['/gallery/', '/gallery/de/']);
    expect(heading(page)).toMatch(/^H2: /);
  });
});
