// The site's sitemap.xml and robots.txt (site/make-sitemap.mjs): Quartz's sitemap plus the pages of
// the app, the manual, the privacy policy, the gallery, the tutorial and the Structorizer
// alternative, each with its language alternates. Work records (site/noindex.mjs) are left out.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { afterEach, describe, expect, it } from 'vitest';

const script = fileURLToPath(new URL('../../../../site/make-sitemap.mjs', import.meta.url));
const folders: string[] = [];

/** A fake site folder with Quartz's sitemap (one page that collides with the app, one stray "undefined") and some gallery pages. */
function fakeSite(galleryIds: { en: string[]; ko: string[]; de: string[] }): string {
  const dir = mkdtempSync(join(tmpdir(), 'ariadne-sitemap-'));
  folders.push(dir);
  writeFileSync(
    join(dir, 'sitemap.xml'),
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml"><url>\n    <loc>https://ariadnensd.com/</loc>\n    undefined\n  </url><url>\n    <loc>https://ariadnensd.com/docs/a&amp;b</loc>\n    <lastmod>2026-12-01T00:00:00.000Z</lastmod>\n  </url></urlset>',
  );
  for (const [language, ids] of Object.entries(galleryIds)) {
    for (const id of ids) {
      const folder = join(dir, 'gallery', language === 'en' ? '' : language, id);
      mkdirSync(folder, { recursive: true });
      writeFileSync(join(folder, 'index.html'), '');
    }
  }
  return dir;
}

const run = (dir: string): { sitemap: string; robots: string } => {
  execFileSync('node', [script, dir], { stdio: 'pipe' });
  return {
    sitemap: readFileSync(join(dir, 'sitemap.xml'), 'utf8'),
    robots: readFileSync(join(dir, 'robots.txt'), 'utf8'),
  };
};

afterEach(() => {
  for (const dir of folders.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

describe('sitemap.xml and robots.txt', () => {
  it('T-3027: the app, manual, privacy, gallery and tutorial pages join Quartz’s, the front page is not twice', () => {
    const { sitemap } = run(fakeSite({ en: [], ko: [], de: [] }));
    for (const path of [
      '/',
      '/de/',
      '/ko/',
      '/manual/',
      '/manual/ko/',
      '/manual/de/',
      '/privacy/',
      '/privacy/ko/',
      '/privacy/de/',
      '/gallery/',
      '/gallery/ko/',
      '/gallery/de/',
      '/tutorial/',
      '/tutorial/ko/',
      '/tutorial/de/',
    ]) {
      expect(sitemap.split(`<loc>https://ariadnensd.com${path}</loc>`)).toHaveLength(2);
    }
    expect(sitemap).toContain('<loc>https://ariadnensd.com/docs/a&amp;b</loc>');
    expect(sitemap).toContain('<lastmod>2026-12-01T00:00:00.000Z</lastmod>');
    expect(sitemap).not.toContain('undefined');
  });

  it('T-3028: every added page carries the alternates of its languages, x-default is the English one', () => {
    const { sitemap } = run(fakeSite({ en: [], ko: [], de: [] }));
    expect(sitemap).toContain(
      '<xhtml:link rel="alternate" hreflang="de" href="https://ariadnensd.com/de/"/>',
    );
    expect(sitemap).toContain(
      '<xhtml:link rel="alternate" hreflang="ko" href="https://ariadnensd.com/manual/ko/"/>',
    );
    expect(sitemap).toContain(
      '<xhtml:link rel="alternate" hreflang="x-default" href="https://ariadnensd.com/privacy/"/>',
    );
  });

  it('T-3029: a gallery page is listed when all three languages have it, not otherwise', () => {
    const { sitemap } = run(fakeSite({ en: ['kmp', 'sort'], ko: ['kmp', 'sort'], de: ['kmp'] }));
    expect(sitemap).toContain('<loc>https://ariadnensd.com/gallery/kmp/</loc>');
    expect(sitemap).toContain('<loc>https://ariadnensd.com/gallery/ko/kmp/</loc>');
    expect(sitemap).toContain('<loc>https://ariadnensd.com/gallery/de/kmp/</loc>');
    expect(sitemap).not.toContain('/gallery/sort/');
    expect(sitemap).not.toContain('/gallery/ko/sort/');
  });

  it('T-3030: robots.txt allows everything and names the sitemap, running again changes nothing', () => {
    const dir = fakeSite({ en: ['kmp'], ko: ['kmp'], de: ['kmp'] });
    const first = run(dir);
    expect(first.robots).toBe(
      'User-agent: *\nAllow: /\n\nSitemap: https://ariadnensd.com/sitemap.xml\n',
    );
    expect(run(dir)).toEqual(first);
  });

  it('T-3087: the Structorizer alternative is listed in English and German, each with the other as alternate and no Korean page', () => {
    const { sitemap } = run(fakeSite({ en: [], ko: [], de: [] }));
    const entryOf = (path: string) =>
      new RegExp(
        String.raw`<url>\s*<loc>https://ariadnensd\.com${path}</loc>([\s\S]*?)</url>`,
      ).exec(sitemap)?.[1] ?? '';
    for (const path of ['/structorizer-alternative/', '/structorizer-alternative/de/']) {
      expect(sitemap.split(`<loc>https://ariadnensd.com${path}</loc>`)).toHaveLength(2);
      const entry = entryOf(path);
      expect(entry).toContain(
        '<xhtml:link rel="alternate" hreflang="en" href="https://ariadnensd.com/structorizer-alternative/"/>',
      );
      expect(entry).toContain(
        '<xhtml:link rel="alternate" hreflang="de" href="https://ariadnensd.com/structorizer-alternative/de/"/>',
      );
      expect(entry).toContain(
        '<xhtml:link rel="alternate" hreflang="x-default" href="https://ariadnensd.com/structorizer-alternative/"/>',
      );
      expect(entry).not.toContain('hreflang="ko"');
    }
    expect(sitemap).not.toContain('/structorizer-alternative/ko/');
  });

  /** A fake site whose Quartz sitemap lists one page of each folder, plus the HTML of the given pages. */
  function builtSite(pages: Record<string, 'noindex' | 'indexed'>): string {
    const dir = fakeSite({ en: ['kmp'], ko: ['kmp'], de: ['kmp'] });
    const addresses = [
      'about',
      'about/ko',
      'docs/01-requirements/',
      'til/git-worktree',
      'atelier/how-we-work',
      'bureau/backlog',
      'chronicles/',
      'chronicles/sessions/2026-12-14',
      'tags/til',
    ];
    writeFileSync(
      join(dir, 'sitemap.xml'),
      `<urlset>${addresses.map((a) => `<url><loc>https://ariadnensd.com/${a}</loc></url>`).join('')}</urlset>`,
    );
    for (const [file, robots] of Object.entries(pages)) {
      mkdirSync(dirname(join(dir, file)), { recursive: true });
      writeFileSync(
        join(dir, file),
        robots === 'noindex'
          ? '<head><meta name="robots" content="noindex"/></head>'
          : '<head></head>',
      );
    }
    return dir;
  }

  const listed = (sitemap: string): string[] =>
    [...sitemap.matchAll(/<loc>https:\/\/ariadnensd\.com\/([^<]*)<\/loc>/g)].map((m) => m[1] ?? '');

  it('T-4084: work records (atelier, bureau, chronicles, tags) are left out, docs, TIL, about and the product pages stay', () => {
    const paths = listed(run(builtSite({})).sitemap);
    expect(paths.filter((path) => /^(atelier|bureau|chronicles|tags)\b/.test(path))).toEqual([]);
    expect(paths).toEqual(
      expect.arrayContaining([
        'about',
        'about/ko',
        'docs/01-requirements/',
        'til/git-worktree',
        '',
        'manual/',
        'tutorial/ko/',
        'gallery/de/kmp/',
        'structorizer-alternative/',
      ]),
    );
  });

  it('T-4085: a built site whose work records carry noindex and whose listed pages do not passes', () => {
    const dir = builtSite({
      'about.html': 'indexed',
      'docs/01-requirements/index.html': 'indexed',
      'atelier/how-we-work.html': 'noindex',
      'chronicles/index.html': 'noindex',
      'tags/til.html': 'noindex',
    });
    expect(() => run(dir)).not.toThrow();
  });

  it('T-4086: the build stops when a listed page carries noindex', () => {
    const dir = builtSite({ 'about/ko.html': 'noindex' });
    expect(() => run(dir)).toThrow('in sitemap.xml but noindex: https://ariadnensd.com/about/ko');
  });

  it('T-4087: the build stops when a work record lacks noindex', () => {
    const dir = builtSite({ 'chronicles/sessions/2026-12-14.html': 'indexed' });
    expect(() => run(dir)).toThrow('work record without noindex: chronicles');
  });
});
