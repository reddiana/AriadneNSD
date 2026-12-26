// The algorithm gallery's build (M70): every language page list every entry of gallery.json, and
// every link and picture on them leads somewhere that exists.
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

type Lang = 'en' | 'ko' | 'de';
type Entry = {
  id: string;
  category: string;
  name: Record<Lang, string>;
  files: Record<Lang, string>;
  links: Record<Lang, string>;
  what: Record<Lang, string>;
  how?: Record<Lang, string>;
};

const here = new URL('./', import.meta.url);
const dist = new URL('dist/', here);
const entries = JSON.parse(
  readFileSync(new URL('generated/gallery.json', here), 'utf8'),
) as Entry[];
const pages: { lang: Lang; path: string }[] = [
  { lang: 'en', path: 'index.html' },
  { lang: 'ko', path: 'ko/index.html' },
  { lang: 'de', path: 'de/index.html' },
];
const html = {} as Record<Lang, string>;
const langs: Lang[] = ['en', 'ko', 'de'];
/** The folder of a language's pages under the gallery. */
const folder = (lang: Lang) => (lang === 'en' ? '' : `${lang}/`);
const entryHtml = (lang: Lang, id: string) =>
  readFileSync(new URL(`${folder(lang)}${id}/index.html`, dist), 'utf8');

const decode = (value: string) =>
  value
    .replaceAll('&quot;', '"')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&amp;', '&');
const attributes = (page: string, name: string) =>
  [...page.matchAll(new RegExp(String.raw`\s${name}="([^"]*)"`, 'g'))].map((m) =>
    decode(m[1] ?? ''),
  );

const temp: string[] = [];
afterAll(() => {
  for (const dir of temp) rmSync(dir, { recursive: true, force: true });
});

/**
 * Builds a copy of the gallery that has `changed` as its entries, laid out as in the repository so
 * that the build finds its files; returns the copy's dist/.
 */
function buildWith(changed: Entry[]): string {
  const dir = mkdtempSync(join(tmpdir(), 'ariadne-gallery-'));
  temp.push(dir);
  const copy = join(dir, 'src', 'apps', 'gallery');
  for (const name of ['build.mjs', 'pages', 'generated']) {
    cpSync(fileURLToPath(new URL(name, here)), join(copy, name), { recursive: true });
  }
  const logos = readFileSync(new URL('build.mjs', here), 'utf8').matchAll(/'(2026-[^']+\.svg)'/gu);
  for (const [, logo = ''] of logos) {
    cpSync(
      fileURLToPath(new URL(`../../../diary/assets/${logo}`, here)),
      join(dir, 'diary', 'assets', logo),
    );
  }
  writeFileSync(join(copy, 'generated', 'gallery.json'), JSON.stringify(changed));
  execFileSync(process.execPath, [join(copy, 'build.mjs')]);
  return join(copy, 'dist');
}

beforeAll(() => {
  execFileSync(process.execPath, [fileURLToPath(new URL('build.mjs', here))], {
    cwd: fileURLToPath(here),
  });
  for (const { lang, path } of pages) html[lang] = readFileSync(new URL(path, dist), 'utf8');
});

describe('gallery build', () => {
  it('T-1488: lists every gallery.json entry, under its name, on both language pages', () => {
    for (const { lang } of pages) {
      for (const entry of entries) {
        const anchor = new RegExp(
          String.raw`<a href="(?:\.\./)?${entry.id}/" data-id="${entry.id}"[^>]*>([^<]*)</a>`,
        );
        expect(decode(anchor.exec(html[lang])?.[1] ?? ''), `${lang} ${entry.id}`).toBe(
          entry.name[lang],
        );
        expect(html[lang]).toContain(`data-link="${entry.links[lang]}"`);
        expect(entry.links[lang]).toMatch(/^https:\/\/ariadnensd\.com\/#ns1\./);
      }
    }
  });

  it('T-1489: every relative link and picture on the pages points to a built file', () => {
    for (const { lang, path } of pages) {
      const base = new URL(path, dist);
      const targets = [
        ...attributes(html[lang], 'src'),
        ...attributes(html[lang], 'href'),
        ...attributes(html[lang], 'data-file'),
      ].filter((target) => !/^(https?:|#)/.test(target));
      expect(targets.length).toBeGreaterThan(entries.length);
      for (const target of targets) {
        const url = new URL(target, base);
        // Links out of the gallery (the app, the user guide) are other parts of the site.
        if (!url.href.startsWith(dist.href)) continue;
        const file = url.pathname.endsWith('/') ? new URL('index.html', url) : url;
        expect(existsSync(file), `${lang}: ${target}`).toBe(true);
      }
      for (const entry of entries) {
        expect(html[lang]).toContain(
          `data-file="${lang === 'en' ? '' : '../'}files/${entry.files[lang]}"`,
        );
      }
    }
  });

  it('T-1632: the page script snaps the diagram lines (crisp-lines.js) before the gallery script uses them', () => {
    for (const { lang } of pages) {
      const snap = html[lang].indexOf('function snapCrispStrokes(');
      expect(snap, lang).toBeGreaterThan(0);
      expect(
        html[lang].indexOf('snapCrispStrokes(svg, window.devicePixelRatio)'),
        lang,
      ).toBeGreaterThan(snap);
    }
  });

  it('T-1490: the pages link to each other, to the app and to the user guide of their language', () => {
    expect(html.en).toMatch(/<a class="lang" href="ko\/" hreflang="ko"/);
    expect(html.ko).toMatch(/<a class="lang" href="..\/" hreflang="en"/);
    expect(attributes(html.en, 'href')).toEqual(expect.arrayContaining(['../', '../manual/']));
    expect(attributes(html.ko, 'href')).toEqual(
      expect.arrayContaining(['../../', '../../manual/ko/']),
    );
    expect(html.en).toContain(
      '<meta property="og:image" content="https://ariadnensd.com/gallery/og-image.png" />',
    );
  });

  it('T-1563 · R-NFR-04: the German page links to the other two, to the German user guide, and they link to it', () => {
    expect(html.de).toMatch(/<a class="lang" href="..\/" hreflang="en"/);
    expect(html.de).toMatch(/<a class="lang" href="..\/ko\/" hreflang="ko"/);
    expect(html.en).toMatch(/<a class="lang" href="de\/" hreflang="de"/);
    expect(html.ko).toMatch(/<a class="lang" href="..\/de\/" hreflang="de"/);
    expect(attributes(html.de, 'href')).toEqual(
      expect.arrayContaining(['../../', '../../manual/de/']),
    );
    expect(html.de).toContain('<html lang="de">');
    expect(html.de).toContain('<meta property="og:locale" content="de_DE" />');
  });

  it('T-2470: the footer of each page links the privacy policy of its language (06-web 5.3)', () => {
    expect(html.en).toContain('<a href="../privacy/">Privacy</a></p>');
    expect(html.ko).toContain('<a href="../../privacy/ko/">개인정보 처리방침</a></p>');
    expect(html.de).toContain('<a href="../../privacy/de/">Datenschutz</a></p>');
  });

  it('T-3039: the header and footer of each list page link to the tutorial of its language', () => {
    expect(html.en).toContain('<a href="../tutorial/">Tutorial</a>');
    expect(html.ko).toContain('<a href="../../tutorial/ko/">튜토리얼</a>');
    expect(html.de).toContain('<a href="../../tutorial/de/">Anleitung</a>');
    for (const lang of langs) expect(html[lang].split('tutorial/').length - 1).toBe(2);
  });

  it('T-3000: every entry has a page of its own in each language, next to the list pages', () => {
    expect(entries.length).toBeGreaterThanOrEqual(35);
    let count = 0;
    for (const entry of entries) {
      for (const lang of langs) {
        const file = new URL(`${folder(lang)}${entry.id}/index.html`, dist);
        expect(existsSync(file), `${lang} ${entry.id}`).toBe(true);
        count += 1;
      }
    }
    expect(count).toBe(entries.length * 3);
    for (const { path } of pages) expect(existsSync(new URL(path, dist)), path).toBe(true);
  });

  it('T-3001: an algorithm page has its own title, h1, description, canonical, hreflang alternates and social tags', () => {
    const suffix = ' – AriadneNSD';
    const headings: Record<Lang, (name: string) => string> = {
      en: (name) => `${name} as a Nassi–Shneiderman diagram`,
      ko: (name) => `${name} NS 차트`,
      de: (name) => `${name} als Struktogramm`,
    };
    for (const entry of entries) {
      for (const lang of langs) {
        const page = entryHtml(lang, entry.id);
        const heading = headings[lang](entry.name[lang]);
        const label = `${lang} ${entry.id}`;
        expect(decode(/<title>([^<]*)<\/title>/.exec(page)?.[1] ?? ''), label).toBe(
          heading + suffix,
        );
        expect(decode(/<h1 id="name">([^<]*)<\/h1>/.exec(page)?.[1] ?? ''), label).toBe(heading);
        expect(page.match(/<h1[ >]/g), label).toHaveLength(1);
        const description = decode(/name="description" content="([^"]*)"/.exec(page)?.[1] ?? '');
        expect(description, label).toContain(entry.name[lang]);
        expect(description, label).toContain(entry.what[lang].replace(/[.!?]$/, ''));
        expect(description, label).not.toMatch(/[.!?]\.|:\s*:/);
        for (const tag of ['og:title', 'twitter:title']) {
          expect(page, label).toContain(`content="${heading}${suffix}"`);
          expect(page, label).toContain(tag);
        }
        const url = `https://ariadnensd.com/gallery/${folder(lang)}${entry.id}/`;
        expect(page, label).toContain(`<link rel="canonical" href="${url}" />`);
        expect(page, label).toContain(`<meta property="og:url" content="${url}" />`);
        for (const other of langs) {
          expect(page, label).toContain(
            `<link rel="alternate" hreflang="${other}" href="https://ariadnensd.com/gallery/${folder(other)}${entry.id}/" />`,
          );
        }
        expect(page, label).toContain(
          `<link rel="alternate" hreflang="x-default" href="https://ariadnensd.com/gallery/${entry.id}/" />`,
        );
        expect(page, label).toContain(
          '<meta property="og:image" content="https://ariadnensd.com/gallery/og-image.png" />',
        );
      }
    }
  });

  it('T-3002: the relative paths of the deep pages reach the files, logo, app, user guide, privacy policy and the other pages', () => {
    for (const entry of entries) {
      for (const lang of langs) {
        const label = `${lang} ${entry.id}`;
        const page = entryHtml(lang, entry.id);
        const base = new URL(`${folder(lang)}${entry.id}/index.html`, dist);
        const up = lang === 'en' ? '../' : '../../';
        expect(page, label).toContain(`<link rel="icon" href="${up}logo.svg"`);
        expect(page, label).toContain(`<img src="${up}logo-large.svg"`);
        expect(page, label).toContain(`<img class="word" src="${up}wordmark.svg"`);
        expect(page, label).toContain(`data-file="${up}files/${entry.files[lang]}"`);
        expect(page, label).toContain(`<a class="brand" href="${up}../">`);
        expect(page, label).toContain(
          `<a href="${up}../manual/${lang === 'en' ? '' : `${lang}/`}">`,
        );
        expect(page, label).toContain(
          `<a href="${up}../privacy/${lang === 'en' ? '' : `${lang}/`}">`,
        );
        // The gallery's own files and pages exist; the app, guide and policy lie outside dist.
        const targets = [
          ...attributes(page, 'src'),
          ...attributes(page, 'href'),
          ...attributes(page, 'data-file'),
        ].filter((target) => !/^(https?:|#)/.test(target));
        for (const target of targets) {
          const url = new URL(target, base);
          if (!url.href.startsWith(dist.href)) continue;
          const file = url.pathname.endsWith('/') ? new URL('index.html', url) : url;
          expect(existsSync(file), `${label}: ${target}`).toBe(true);
        }
        // The list links lead to the sibling folders, the language links to the same entry.
        expect(page, label).toContain(`<a href="../${entry.id}/" data-id="${entry.id}"`);
        for (const other of langs.filter((l) => l !== lang)) {
          expect(page, label).toContain(`<a class="lang" href="${up}${folder(other)}${entry.id}/"`);
        }
      }
    }
  });

  it('T-3003: the "how it works" section is in the HTML of the pages of the entries that have a "how", and only shown there', () => {
    const headings: Record<Lang, string> = {
      en: 'How it works',
      ko: '이렇게 동작합니다',
      de: 'So funktioniert es',
    };
    expect(entries.filter((entry) => entry.how !== undefined).length).toBeGreaterThan(0);
    for (const entry of entries) {
      for (const lang of langs) {
        const label = `${lang} ${entry.id}`;
        const page = entryHtml(lang, entry.id);
        const section =
          /<section class="how" id="how"( hidden)?>\s*<h2>([^<]*)<\/h2>\s*<p id="how-text">([^<]*)<\/p>/.exec(
            page,
          );
        expect(section, label).not.toBeNull();
        expect(decode(section?.[2] ?? ''), label).toBe(headings[lang]);
        if (entry.how === undefined) {
          expect(section?.[1], label).toBe(' hidden');
          expect(section?.[3], label).toBe('');
        } else {
          expect(section?.[1], label).toBeUndefined();
          expect(decode(section?.[3] ?? ''), label).toBe(entry.how[lang]);
          expect(page, label).toContain(
            `data-how="${entry.how[lang].replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')}"`,
          );
        }
      }
    }
  });

  it('T-3004: a list page keeps the intro h1 and shows bubble sort; an algorithm page has the title as a small line back to the list', () => {
    for (const { lang } of pages) {
      expect(html[lang].match(/<h1[ >]/g), lang).toHaveLength(1);
      expect(html[lang]).toContain('<div class="intro" id="intro">\n<h1>');
      expect(html[lang]).toContain('<h2 id="name">');
      expect(html[lang]).toContain('data-id="bubble-sort"');
      expect(html[lang]).toMatch(
        /bubble sort to Raft|버블 정렬부터 Raft까지|von Bubblesort bis Raft/,
      );
      expect(html[lang]).not.toMatch(
        /binary search to Raft|이진 탐색부터 Raft|von der binären Suche bis Raft/,
      );
      const bubble = entries.find((entry) => entry.id === 'bubble-sort');
      expect(html[lang]).toContain(`id="name">${bubble?.name[lang] ?? ''}</h2>`);
      const algorithm = entryHtml(lang, 'kmp');
      expect(algorithm).toContain('<div class="intro crumb" id="intro">\n<p><a href="');
      expect(algorithm).not.toContain('class="lead"');
    }
    expect(entryHtml('de', 'kmp')).toContain(
      '<div class="intro crumb" id="intro">\n<p><a href="../">Algorithmengalerie</a></p>',
    );
    expect(entryHtml('ko', 'kmp')).toContain('<a href="../">알고리즘 갤러리</a>');
    expect(entryHtml('en', 'kmp')).toContain('<a href="../">Algorithm Gallery</a>');
  });

  /** The JSON-LD blocks of a built page, parsed. */
  const jsonLd = (source: string) =>
    [...source.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(
      (match) => JSON.parse(match[1] ?? '') as Record<string, unknown>,
    );
  const site = 'https://ariadnensd.com/gallery/';

  it('T-3060: the main picture has its src in the HTML on list pages and algorithm pages, without a <noscript> copy', () => {
    for (const lang of langs) {
      const bubble = entries.find((entry) => entry.id === 'bubble-sort');
      const kmp = entries.find((entry) => entry.id === 'kmp');
      const cases = [
        { source: html[lang], up: lang === 'en' ? '' : '../', entry: bubble },
        { source: entryHtml(lang, 'kmp'), up: lang === 'en' ? '../' : '../../', entry: kmp },
      ];
      for (const { source, up, entry } of cases) {
        const file = entry?.files[lang] ?? '';
        expect(source).toMatch(new RegExp(`<img id="diagram" src="${up}files/${file}" `));
        expect(source).not.toContain('<noscript>');
        expect(existsSync(new URL(`files/${file}`, dist))).toBe(true);
      }
    }
  });

  it('T-3061: a list page has a CollectionPage JSON-LD with an ItemList of every algorithm page', () => {
    for (const lang of langs) {
      const blocks = jsonLd(html[lang]);
      expect(blocks).toHaveLength(1);
      const block = blocks[0] as Record<string, unknown> & {
        mainEntity: { itemListElement: { position: number; name: string; url: string }[] };
      };
      expect(block['@context']).toBe('https://schema.org');
      expect(block['@type']).toBe('CollectionPage');
      expect(block.inLanguage).toBe(lang);
      expect(block.url).toBe(`${site}${folder(lang)}`);
      expect(String(block.name).length).toBeGreaterThan(0);
      expect(String(block.description).length).toBeGreaterThan(0);
      const items = block.mainEntity.itemListElement;
      expect(items).toHaveLength(entries.length);
      items.forEach((item, index) => {
        const entry = entries[index];
        expect(item.position).toBe(index + 1);
        expect(item.name).toBe(entry?.name[lang]);
        expect(item.url).toBe(`${site}${folder(lang)}${entry?.id ?? ''}/`);
        expect(existsSync(new URL(`${folder(lang)}${entry?.id ?? ''}/index.html`, dist))).toBe(
          true,
        );
      });
    }
  });

  it('T-3062: an algorithm page has JSON-LD with an ImageObject of its .ns.svg file and a breadcrumb back to the list page', () => {
    for (const lang of langs) {
      for (const entry of entries) {
        const blocks = jsonLd(entryHtml(lang, entry.id));
        expect(blocks).toHaveLength(1);
        const graph = (blocks[0]?.['@graph'] ?? []) as Record<string, unknown>[];
        const pageUrl = `${site}${folder(lang)}${entry.id}/`;
        const image = graph.find((node) => node['@type'] === 'ImageObject');
        expect(image?.contentUrl).toBe(`${site}files/${entry.files[lang]}`);
        expect(existsSync(new URL(`files/${entry.files[lang]}`, dist))).toBe(true);
        expect(image?.encodingFormat).toBe('image/svg+xml');
        expect(image?.inLanguage).toBe(lang);
        expect(image?.description).toBe(entry.what[lang]);
        expect(String(image?.name)).toContain(entry.name[lang]);
        const web = graph.find((node) => node['@type'] === 'WebPage');
        expect(web?.url).toBe(pageUrl);
        expect(web?.name).toBe(image?.name);
        const crumbs = graph.find((node) => node['@type'] === 'BreadcrumbList') as
          { itemListElement: { position: number; name: string; item: string }[] } | undefined;
        expect(crumbs?.itemListElement.map((item) => item.item)).toEqual([
          `${site}${folder(lang)}`,
          pageUrl,
        ]);
        expect(crumbs?.itemListElement[1]?.name).toBe(entry.name[lang]);
      }
    }
  });

  it('T-3063: the JSON-LD cannot close its script tag: "<" in the text is escaped as \\u003c', () => {
    // No text of the gallery has a "<", so a copy of the build is fed one.
    const text = 'a < b && c </script> d';
    const fed = buildWith(
      entries.map((entry) =>
        entry.id === 'kmp'
          ? { ...entry, name: { ...entry.name, en: text }, what: { ...entry.what, en: text } }
          : entry,
      ),
    );
    for (const path of ['index.html', 'kmp/index.html']) {
      const page = readFileSync(join(fed, path), 'utf8');
      const raw = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(page)?.[1] ?? '';
      expect(raw, path).not.toContain('<');
      expect(raw, path).toContain('\\u003c/script>');
      // The text reads back as it was written.
      expect(JSON.stringify(JSON.parse(raw)), path).toContain(text);
    }
  });
});
