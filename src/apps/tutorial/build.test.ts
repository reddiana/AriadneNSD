// The tutorial's build and the Structorizer alternative page built with it: every language page
// has its meta tags and JSON-LD, its links lead somewhere that exists, and a bad fragment fails the
// build. The texts of the pages (pages/*.html) are the author's and change, so nothing here depends
// on them beyond the placeholders being filled and the structured data matching what they show.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

type Lang = 'en' | 'ko' | 'de';
const langs: Lang[] = ['en', 'ko', 'de'];
/** The Structorizer alternative page has no Korean page (UX SR3). */
const alternativeLangs: Lang[] = ['en', 'de'];
const here = new URL('./', import.meta.url);
const dist = new URL('dist/', here);
const script = fileURLToPath(new URL('build.mjs', here));
const folder = (lang: Lang) => (lang === 'en' ? '' : `${lang}/`);
const site = 'https://ariadnensd.com';

const galleryIds = (
  JSON.parse(readFileSync(new URL('../gallery/generated/gallery.json', here), 'utf8')) as {
    id: string;
  }[]
).map((entry) => entry.id);
const symbols = JSON.parse(readFileSync(new URL('generated/symbols.json', here), 'utf8')) as {
  id: string;
  files: Record<Lang, string>;
  links: Record<Lang, string>;
}[];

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
const htmlOf = (lang: Lang) =>
  readFileSync(new URL(`tutorial/${folder(lang)}index.html`, dist), 'utf8');
const pageUrl = (lang: Lang) => `${site}/tutorial/${folder(lang)}`;
const alternativeHtmlOf = (lang: Lang) =>
  readFileSync(new URL(`structorizer-alternative/${folder(lang)}index.html`, dist), 'utf8');
const alternativeUrl = (lang: Lang) => `${site}/structorizer-alternative/${folder(lang)}`;

/** The plain text of an HTML snippet, as the build puts it into the JSON-LD. */
const textOf = (html: string) =>
  decode(html.replace(/<[^>]*>/g, ''))
    .replace(/\s+/g, ' ')
    .trim();
type JsonObject = Record<string, unknown>;
/** The page's JSON-LD: exactly one script, and `<` never appears raw inside it. */
function jsonLdOf(page: string): JsonObject {
  const scripts = [...page.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  expect(scripts).toHaveLength(1);
  const json = scripts[0]?.[1] ?? '';
  expect(json).not.toContain('<');
  return JSON.parse(json) as JsonObject;
}
const graphOf = (data: JsonObject) => (data['@graph'] ?? []) as JsonObject[];
const typesOf = (node: JsonObject) => [node['@type']].flat();
const h1Of = (page: string) => textOf(/<h1\b[^>]*>([\s\S]*?)<\/h1>/.exec(page)?.[1] ?? '');
const descriptionOf = (page: string) =>
  decode(/name="description" content="([^"]*)"/.exec(page)?.[1] ?? '');

/** Pages of the site outside this build that the pages may link to. */
const outside = (path: string) => {
  if (['/', '/de/', '/ko/'].includes(path)) return true; // the app, in its three languages
  const part = /^\/(gallery|manual|privacy)\/(?:(de|ko)\/)?(?:([a-z0-9-]+)\/)?$/.exec(path);
  if (part === null) return false;
  return part[3] === undefined || (part[1] === 'gallery' && galleryIds.includes(part[3]));
};
/**
 * Checks that every relative link and picture of a page at `address` leads to a file this build
 * made (dist/ is laid out as the site) or to a page of the site outside it.
 */
function expectLinksResolve(page: string, address: string, label: string) {
  const base = new URL(address);
  const ids = new Set(attributes(page, 'id'));
  const targets = [...attributes(page, 'src'), ...attributes(page, 'href')].filter(
    (target) => !/^(https?:|mailto:)/.test(target),
  );
  expect(targets.length).toBeGreaterThan(5);
  for (const target of targets) {
    if (target.startsWith('#')) {
      expect(ids.has(target.slice(1)), `${label}: ${target}`).toBe(true);
      continue;
    }
    const url = new URL(target, base);
    expect(url.origin, `${label}: ${target}`).toBe(site);
    if (/^\/(tutorial|structorizer-alternative)\//.test(url.pathname)) {
      const rest = url.pathname.slice(1);
      const file = new URL(rest.endsWith('/') ? `${rest}index.html` : rest, dist);
      expect(existsSync(file), `${label}: ${target}`).toBe(true);
    } else {
      expect(outside(url.pathname), `${label}: ${target}`).toBe(true);
    }
  }
}

const titles: Record<Lang, string> = {
  de: 'Struktogramm erstellen: Anleitung mit Beispielen – AriadneNSD',
  en: 'How to draw a structogram (Nassi–Shneiderman diagram) – AriadneNSD',
  ko: 'NS 차트(구조도) 그리는 법: 기호와 예제 – AriadneNSD',
};
const alternativeTitles: Partial<Record<Lang, string>> = {
  de: 'Structorizer-Alternative im Browser – AriadneNSD',
  en: 'Structorizer alternative in the browser – AriadneNSD',
};

/**
 * Builds the tutorial `fragments` (by language) into a temporary folder, with the real Structorizer
 * alternative fragments unless `alternative` gives others; returns the process result.
 */
function buildFragments(
  fragments: Record<Lang, string>,
  alternative: Partial<Record<Lang, string>> = {},
) {
  const dir = mkdtempSync(join(tmpdir(), 'ariadne-tutorial-'));
  mkdirSync(join(dir, 'pages'));
  for (const lang of langs) writeFileSync(join(dir, 'pages', `${lang}.html`), fragments[lang]);
  for (const lang of alternativeLangs) {
    const name = `structorizer-alternative.${lang}.html`;
    writeFileSync(
      join(dir, 'pages', name),
      alternative[lang] ?? readFileSync(new URL(`pages/${name}`, here), 'utf8'),
    );
  }
  const result = spawnSync(process.execPath, [script], {
    encoding: 'utf8',
    env: {
      ...process.env,
      TUTORIAL_PAGES: join(dir, 'pages'),
      TUTORIAL_DIST: join(dir, 'dist'),
    },
  });
  return { dir, result };
}

const temp: string[] = [];
afterAll(() => {
  for (const dir of temp) rmSync(dir, { recursive: true, force: true });
});

beforeAll(() => {
  execFileSync(process.execPath, [script], { cwd: fileURLToPath(here) });
});

describe('tutorial build', () => {
  it('T-3034: each page has its language, title, description, canonical, hreflang set and social tags', () => {
    for (const lang of langs) {
      const page = htmlOf(lang);
      expect(page).toContain(`<html lang="${lang}">`);
      expect(decode(/<title>([^<]*)<\/title>/.exec(page)?.[1] ?? '')).toBe(titles[lang]);
      expect(page).toContain(`<link rel="canonical" href="${pageUrl(lang)}" />`);
      for (const other of langs) {
        expect(page).toContain(
          `<link rel="alternate" hreflang="${other}" href="${pageUrl(other)}" />`,
        );
      }
      expect(page).toContain(
        `<link rel="alternate" hreflang="x-default" href="${pageUrl('en')}" />`,
      );
      const description = decode(/name="description" content="([^"]*)"/.exec(page)?.[1] ?? '');
      expect(description.length).toBeGreaterThan(80);
      expect(page).toContain(`<meta property="og:url" content="${pageUrl(lang)}" />`);
      expect(page).toContain(`content="${titles[lang]}"`);
      expect(page).toContain('<meta name="viewport"');
      expect(page).toContain('<main class="article">');
      expect(page).toContain('static.cloudflareinsights.com/beacon.min.js');
      expect(page).not.toContain('{{');
      expect(page.match(/<h1[ >]/g)).toHaveLength(1);
    }
  });

  it('T-3035: every relative link and picture leads to a built file or to a page of the site', () => {
    for (const lang of langs) {
      const page = htmlOf(lang);
      expectLinksResolve(page, pageUrl(lang), lang);
      // The header and footer lead to the app, gallery, user guide and privacy policy of the language.
      const up = lang === 'en' ? '../' : '../../';
      for (const section of ['gallery', 'manual', 'privacy']) {
        expect(attributes(page, 'href')).toContain(`${up}${section}/${folder(lang)}`);
      }
      expect(attributes(page, 'href')).toContain(up);
    }
  });

  it('T-3036: every share link opens the editor with a diagram, and the symbol files exist in every language', () => {
    for (const lang of langs) {
      const links = attributes(htmlOf(lang), 'href').filter((href) => href.startsWith(site));
      const shares = links.filter((href) => href.includes('#ns1.'));
      expect(shares.length, lang).toBeGreaterThan(0);
      for (const href of shares) {
        expect(href).toMatch(/^https:\/\/ariadnensd\.com\/#ns1\./);
      }
    }
    for (const symbol of symbols) {
      for (const lang of langs) {
        expect(symbol.links[lang]).toMatch(/^https:\/\/ariadnensd\.com\/#ns1\./);
        expect(existsSync(new URL(`tutorial/files/${symbol.files[lang]}`, dist)), symbol.id).toBe(
          true,
        );
      }
    }
  });

  it('T-3037: placeholders become pictures with links, and the table of contents lists the h2 headings', () => {
    const symbol = symbols[0];
    const id = symbol?.id ?? '';
    const fragment = (lang: Lang) =>
      `<h1>T</h1>\n<p>Intro {{editor}} {{gallery}} {{manual}} {{privacy}}</p>\n<h2 id="one">One</h2>\n{{symbol ${id}|A <b> alt}}\n<h2 id="two">Two</h2>\n{{example ${galleryIds[0] ?? ''}|Alt}}\n<p>${lang}</p>`;
    const { dir, result } = buildFragments({
      en: fragment('en'),
      ko: fragment('ko'),
      de: fragment('de'),
    });
    temp.push(dir);
    expect(result.status, result.stderr).toBe(0);
    const page = readFileSync(join(dir, 'dist', 'tutorial', 'de', 'index.html'), 'utf8');
    expect(page).toContain(`<img src="../files/${id}.de.ns.svg" width="`);
    expect(page).toContain('alt="A &lt;b&gt; alt" loading="lazy"');
    expect(page).toContain('Im Editor ausprobieren</a>');
    expect(page).toContain(`download="${id}.ns.svg">.ns.svg herunterladen</a>`);
    expect(page).toContain(`<a href="../../gallery/de/${galleryIds[0] ?? ''}/">In der Galerie</a>`);
    expect(page).toContain('Im Editor öffnen</a>');
    expect(page).toContain('<nav class="toc" aria-label="Inhalt">');
    expect(page).toContain('<li><a href="#one">One</a></li>');
    // The table of contents comes right after the first paragraph, before the first h2.
    expect(page.indexOf('class="toc"')).toBeLessThan(page.indexOf('<h2 id="one">'));
    expect(page.indexOf('class="toc"')).toBeGreaterThan(page.indexOf('</p>'));
    const english = readFileSync(join(dir, 'dist', 'tutorial', 'index.html'), 'utf8');
    expect(english).toContain('<p>Intro ../ ../gallery/ ../manual/ ../privacy/</p>');
    expect(english).toContain('Contents</p>');
  });

  it('T-3714: every page that shows a diagram has the script that evens out its lines, and only those', () => {
    const pages = [...langs.map(htmlOf), ...alternativeLangs.map(alternativeHtmlOf)];
    for (const page of pages) {
      const hasDiagram = attributes(page, 'src').some((src) => src.endsWith('.ns.svg'));
      expect(page.includes('function snapCrispStrokes(')).toBe(hasDiagram);
      expect(page.includes('function showCrisp(')).toBe(hasDiagram);
    }
    expect(htmlOf('en')).toContain('function showCrisp(');
  });

  it('T-3038: an unknown placeholder, an unknown id, an h2 without an id or a leftover "{{" fails the build', () => {
    const bad = [
      '<h1>T</h1>\n<p>x</p>\n{{nope}}',
      '<h1>T</h1>\n<p>x</p>\n{{symbol no-such-symbol|Alt}}',
      '<h1>T</h1>\n<p>x</p>\n{{example no-such-example|Alt}}',
      '<h1>T</h1>\n<p>x</p>\n<h2>No id</h2>',
      '<h1>T</h1>\n<p>x {{ broken</p>',
    ];
    for (const fragment of bad) {
      const { dir, result } = buildFragments({ en: fragment, ko: '<h1>T</h1>', de: '<h1>T</h1>' });
      temp.push(dir);
      expect(result.status, fragment).not.toBe(0);
    }
    // 빌드를 다섯 번 띄우므로 전체 검사가 나란히 돌 때 5초를 넘는다(성능 테스트 아님)
  }, 30_000);
});

describe('tutorial structured data', () => {
  it('T-3080: each tutorial page has one JSON-LD Article that is a LearningResource, with the page’s h1, description, language, address and license, and the footer names that license and the source', () => {
    for (const lang of langs) {
      const page = htmlOf(lang);
      const data = jsonLdOf(page);
      expect(data['@context']).toBe('https://schema.org');
      const articles = graphOf(data).filter((node) => typesOf(node).includes('Article'));
      expect(articles).toHaveLength(1);
      const article = articles[0] ?? {};
      expect(typesOf(article)).toContain('LearningResource');
      expect(article.headline).toBe(h1Of(page));
      expect(article.description).toBe(descriptionOf(page));
      expect(article.inLanguage).toBe(lang);
      expect(article.url).toBe(pageUrl(lang));
      expect(article.image).toBe(`${site}/gallery/og-image.png`);
      const footer = /<footer class="foot">([\s\S]*?)<\/footer>/.exec(page)?.[1] ?? '';
      expect(article.license).toBe('https://creativecommons.org/licenses/by/4.0/');
      expect(footer).toContain(`<a rel="license" href="${String(article.license)}`);
      expect(textOf(footer)).toContain('CC BY 4.0');
      expect(textOf(footer)).toContain('AriadneNSD (https://github.com/reddiana/AriadneNSD)');
      expect(String(article.educationalLevel).length).toBeGreaterThan(5);
      expect(String(article.teaches)).toMatch(/Nassi/);
    }
    expect(h1Of(htmlOf('ko'))).toBe('NS 차트(구조도) 그리는 법: 기호와 예제');
  });

  it('T-3081: the FAQPage holds every question of the page’s list, each answer as plain text', () => {
    for (const lang of langs) {
      const page = htmlOf(lang);
      const list = /<dl>([\s\S]*?)<\/dl>/.exec(page)?.[1] ?? '';
      const shown = [...list.matchAll(/<dt>([\s\S]*?)<\/dt>\s*<dd>([\s\S]*?)<\/dd>/g)].map((m) => ({
        question: textOf(m[1] ?? ''),
        answer: textOf(m[2] ?? ''),
      }));
      expect(shown.length, lang).toBeGreaterThan(3);
      const faq = graphOf(jsonLdOf(page)).find((node) => typesOf(node).includes('FAQPage'));
      const entities = (faq?.mainEntity ?? []) as {
        '@type': string;
        name: string;
        acceptedAnswer: { '@type': string; text: string };
      }[];
      expect(
        entities.map((entity) => ({ question: entity.name, answer: entity.acceptedAnswer.text })),
      ).toEqual(shown);
      for (const entity of entities) {
        expect(entity['@type']).toBe('Question');
        expect(entity.acceptedAnswer['@type']).toBe('Answer');
        expect(entity.acceptedAnswer.text).not.toMatch(/[<>]/);
      }
    }
  });

  it('T-3082: a "<" in a question is escaped as \\u003c in the JSON-LD, and a page without a list has no FAQPage', () => {
    const fragment = `<h1>T</h1>\n<p>x</p>\n<dl><dt>Is a &lt; b?</dt><dd>Write <code>&lt;/script&gt;</code>.</dd></dl>`;
    const { dir, result } = buildFragments(
      { en: fragment, ko: '<h1>T</h1>\n<p>x</p>', de: '<h1>T</h1>\n<p>x</p>' },
      {},
    );
    temp.push(dir);
    expect(result.status, result.stderr).toBe(0);
    const english = readFileSync(join(dir, 'dist', 'tutorial', 'index.html'), 'utf8');
    expect(english).toContain('"name":"Is a \\u003c b?"');
    expect(english).toContain('"text":"Write \\u003c/script>."');
    const questions = graphOf(jsonLdOf(english)).find((node) => typesOf(node).includes('FAQPage'));
    expect(questions?.mainEntity).toEqual([
      {
        '@type': 'Question',
        name: 'Is a < b?',
        acceptedAnswer: { '@type': 'Answer', text: 'Write </script>.' },
      },
    ]);
    const korean = readFileSync(join(dir, 'dist', 'tutorial', 'ko', 'index.html'), 'utf8');
    expect(graphOf(jsonLdOf(korean)).map((node) => typesOf(node))).toEqual([
      ['Article', 'LearningResource'],
    ]);
  });
});

describe('Structorizer alternative page', () => {
  it('T-3083: the English and German pages have their language, title, description, canonical, hreflang en · de · x-default and social tags', () => {
    for (const lang of alternativeLangs) {
      const page = alternativeHtmlOf(lang);
      expect(page).toContain(`<html lang="${lang}">`);
      expect(decode(/<title>([^<]*)<\/title>/.exec(page)?.[1] ?? '')).toBe(alternativeTitles[lang]);
      expect(page).toContain(`<link rel="canonical" href="${alternativeUrl(lang)}" />`);
      for (const other of alternativeLangs) {
        expect(page).toContain(
          `<link rel="alternate" hreflang="${other}" href="${alternativeUrl(other)}" />`,
        );
      }
      expect(page).toContain(
        `<link rel="alternate" hreflang="x-default" href="${alternativeUrl('en')}" />`,
      );
      expect(page).not.toContain('hreflang="ko"');
      const description = descriptionOf(page);
      expect(description).toMatch(
        lang === 'de' ? /Structorizer-Alternative/ : /Structorizer alternative/,
      );
      expect(description).toMatch(/Browser/i);
      expect(description).toContain('.nsd');
      expect(page).toContain(`<meta property="og:url" content="${alternativeUrl(lang)}" />`);
      expect(page).toContain(
        `<meta name="twitter:title" content="${alternativeTitles[lang] ?? ''}" />`,
      );
      expect(page).toContain('<main class="article">');
      expect(page).toContain('static.cloudflareinsights.com/beacon.min.js');
      expect(page).not.toContain('{{');
      expect(page.match(/<h1[ >]/g)).toHaveLength(1);
      // The button opens the editor in the page's language.
      const button = /<a class="button fill" href="([^"]*)"/.exec(page)?.[1] ?? '';
      expect(new URL(button, alternativeUrl(lang)).href).toBe(
        lang === 'en' ? `${site}/` : `${site}/de/`,
      );
    }
    expect(existsSync(new URL('structorizer-alternative/ko/index.html', dist))).toBe(false);
  });

  it('T-3084: every relative link on the alternative pages resolves, and the tutorial’s English and German questions link to them', () => {
    for (const lang of alternativeLangs) {
      const page = alternativeHtmlOf(lang);
      expectLinksResolve(page, alternativeUrl(lang), `alternative ${lang}`);
      // The header leads to the tutorial of the language and to the other language.
      const links = attributes(page, 'href').map(
        (href) => new URL(href, alternativeUrl(lang)).href,
      );
      expect(links).toContain(pageUrl(lang));
      expect(links).toContain(alternativeUrl(lang === 'en' ? 'de' : 'en'));
      const tutorialLinks = attributes(htmlOf(lang), 'href').map(
        (href) => new URL(href, pageUrl(lang)).href,
      );
      expect(tutorialLinks).toContain(alternativeUrl(lang));
    }
    expect(htmlOf('ko')).not.toContain('structorizer-alternative');
  });

  it('T-3085: each alternative page has one JSON-LD WebPage about the AriadneNSD application', () => {
    for (const lang of alternativeLangs) {
      const page = alternativeHtmlOf(lang);
      const data = jsonLdOf(page);
      expect(data['@context']).toBe('https://schema.org');
      expect(data['@type']).toBe('WebPage');
      expect(data.headline).toBe(h1Of(page));
      expect(data.description).toBe(descriptionOf(page));
      expect(data.inLanguage).toBe(lang);
      expect(data.url).toBe(alternativeUrl(lang));
      const about = data.about as JsonObject;
      expect(about['@type']).toBe('SoftwareApplication');
      expect(about.name).toBe('AriadneNSD');
      expect(about.url).toBe(`${site}/`);
    }
  });

  it('T-3086: {{alternative}} fails the build on a page whose language has no alternative page', () => {
    const { dir, result } = buildFragments({
      en: '<h1>T</h1>\n<p><a href="{{alternative}}">x</a></p>',
      ko: '<h1>T</h1>\n<p><a href="{{alternative}}">x</a></p>',
      de: '<h1>T</h1>\n<p>x</p>',
    });
    temp.push(dir);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain('no Structorizer alternative page in ko');
  });
});
