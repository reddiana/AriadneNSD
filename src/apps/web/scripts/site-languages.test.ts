// The app's front page in three addresses (06-web 5.4): the English page is index.html, /de/ and
// /ko/ are made from it (site-languages.ts, vite.config.ts).
import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { frontIntro } from '../src/front-intro';
import type { FrontLanguage } from '../site-languages';
import {
  aiSentence,
  bootBox,
  bootBoxPattern,
  frontPageUrl,
  languageOfPath,
  languagePage,
  pageLanguages,
  structuredData,
  structuredDataPattern,
} from '../site-languages';

const index = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

/** The front pages as the site serves them: English as written, German and Korean made from it. */
const frontPages: ReadonlyArray<[FrontLanguage, string]> = [
  ['en', index],
  ...pageLanguages.map((language): [FrontLanguage, string] => [
    language.lang,
    languagePage(index, language),
  ]),
];

/** HTML without the line breaks and indents Prettier chooses: the same page to a browser. */
const flat = (html: string): string =>
  html.replace(/\s+/g, ' ').replace(/> /g, '>').replace(/ </g, '<');

function part(html: string, pattern: RegExp): string {
  const found = pattern.exec(html)?.[0];
  if (found === undefined) {
    throw new Error(`no ${String(pattern)} in the page`);
  }
  return found;
}

function jsonLd(html: string): unknown {
  return JSON.parse(
    part(html, structuredDataPattern)
      .replace(/^<script[^>]*>/, '')
      .replace(/<\/script>$/, ''),
  );
}

describe('language pages', () => {
  it('T-3024: the English page has title, description, canonical address and all hreflang links', () => {
    expect(index).toContain(
      '<title>Nassi–Shneiderman Diagram Maker Online (NS chart, structogram) – AriadneNSD</title>',
    );
    expect(index).toMatch(/content="Make Nassi–Shneiderman diagrams[^"]*"/);
    expect(index).toContain(`${aiSentence}"`);
    expect(index).toContain('<link rel="canonical" href="https://ariadnensd.com/" />');
    for (const [hreflang, href] of [
      ['en', ''],
      ['de', 'de/'],
      ['ko', 'ko/'],
      ['x-default', ''],
    ] as [string, string][]) {
      expect(index).toContain(
        `<link rel="alternate" hreflang="${hreflang}" href="https://ariadnensd.com/${href}" />`,
      );
    }
    // The guide for AI assistants stays as it was (UX LG1, LG7).
    expect(index).toContain('<section id="for-ai" hidden>');
    expect(index).toContain('href="/llms.txt"');
  });

  it('T-3025: a language page changes lang, title, description and canonical address, and sets the base', () => {
    for (const language of pageLanguages) {
      const page = languagePage(index, language);
      expect(page).toContain(`<html lang="${language.lang}">`);
      expect(page).toContain(`<title>${language.title}</title>`);
      expect(page).toContain(`content="${language.description}"`);
      const forAi = index.indexOf('<section id="for-ai" hidden>');
      expect(page.endsWith(index.slice(forAi))).toBe(true);
      expect(page).toContain(
        `<link rel="canonical" href="https://ariadnensd.com/${language.lang}/" />`,
      );
      expect(page).not.toContain('<link rel="canonical" href="https://ariadnensd.com/" />');
      expect(page.indexOf('<base href="../" />')).toBeLessThan(page.indexOf('<title>'));
      expect(page.indexOf('<base href="../" />')).toBeGreaterThan(0);
      expect(page).toContain('<section id="for-ai" hidden>');
      expect(page).toContain(`${aiSentence}"`);
    }
  });

  it('T-3026: the dev server and the built site answer /de/ and /ko/ with their page', () => {
    expect(languageOfPath('/de/')?.lang).toBe('de');
    expect(languageOfPath('/ko/index.html')?.lang).toBe('ko');
    expect(languageOfPath('/')).toBeUndefined();
    expect(languageOfPath('/manual/ko/')).toBeUndefined();
  });

  it('T-3041 · UX SR2: the titles and descriptions of the three front pages are the decided ones, each with the sentence for AI assistants', () => {
    const description = (html: string): string | undefined =>
      /<meta\s+name="description"\s+content="([^"]*)"/.exec(html)?.[1];
    expect(description(index)).toBe(
      `Make Nassi–Shneiderman diagrams (NS charts, structograms) online, free, in the browser and on tablets – no sign-up, nothing to install. Export PNG, SVG or PDF, open Structorizer .nsd files. ${aiSentence}`,
    );
    const titles = Object.fromEntries(
      frontPages.map(([lang, html]) => [lang, /<title>([^<]*)<\/title>/.exec(html)?.[1]]),
    );
    expect(titles).toEqual({
      en: 'Nassi–Shneiderman Diagram Maker Online (NS chart, structogram) – AriadneNSD',
      de: 'Struktogramm online erstellen – kostenloser Editor | AriadneNSD',
      ko: 'NS 차트 그리기 – 무료 NS차트(구조도) 편집기 | AriadneNSD',
    });
    for (const [, html] of frontPages) {
      expect(description(html)?.endsWith(` ${aiSentence}`)).toBe(true);
      expect(description(html)).not.toContain('…');
    }
  });

  it('T-3042 · UX SR2: the English loading screen is the front page introduction of front-intro.ts, with the links and the loading line', () => {
    expect(flat(part(index, bootBoxPattern))).toBe(flat(bootBox('en')));
    const box = part(index, bootBoxPattern);
    expect(box).toContain('<h1>Nassi–Shneiderman diagram maker</h1>');
    for (const href of ['tutorial/', 'gallery/', 'manual/']) {
      expect(box).toContain(`href="${href}"`);
    }
    expect(box).toContain('Loading the editor …');
    expect(box).not.toContain('불러오는 중');
  });

  it('T-3043 · UX SR2: /de/ and /ko/ show the introduction, links and loading line in their language, and keep the boot script and the parts for AI', () => {
    for (const language of pageLanguages) {
      const page = languagePage(index, language);
      const intro = frontIntro[language.lang];
      const box = part(page, bootBoxPattern);
      expect(box).toBe(bootBox(language.lang));
      expect(box).toContain(`<h1>${intro.heading}</h1>`);
      for (const paragraph of intro.paragraphs) {
        expect(box).toContain(`<p>${paragraph}</p>`);
      }
      for (const link of intro.links) {
        expect(box).toContain(`<a href="${link.href}">${link.label}</a>`);
      }
      expect(box).toContain(intro.loading);
      expect(box).not.toContain(frontIntro.en.heading);
      expect(page.match(/<h1>/g)).toHaveLength(1);
      // The boot script still finds the box to show a failure; the parts for AI stay (UX LG1, LG7).
      expect(page).toContain("document.getElementById('ans-boot')");
      expect(page).toContain('<section id="for-ai" hidden>');
      expect(page).toContain('<p id="for-ai-note" class="ans-for-ai" lang="en">');
    }
  });

  it('T-3044 · UX SR2: the links of the introduction lead to the tutorial, gallery and user guide in the page’s language, under the base of the language pages', () => {
    expect(frontIntro.en.links.map((link) => link.href)).toEqual([
      'tutorial/',
      'gallery/',
      'manual/',
    ]);
    expect(frontIntro.de.links.map((link) => link.href)).toEqual([
      'tutorial/de/',
      'gallery/de/',
      'manual/de/',
    ]);
    expect(frontIntro.ko.links.map((link) => link.href)).toEqual([
      'tutorial/ko/',
      'gallery/ko/',
      'manual/ko/',
    ]);
    for (const language of pageLanguages) {
      const page = languagePage(index, language);
      // Relative links reach the site's root from /de/ and /ko/ only with the base.
      expect(page.indexOf('<base href="../" />')).toBeLessThan(page.indexOf('id="ans-boot"'));
    }
  });

  it('T-3045 · UX SR2: every front page has valid JSON-LD of the app and the site, in its language and with its own address', () => {
    for (const [lang, html] of frontPages) {
      expect(html.match(/application\/ld\+json/g)).toHaveLength(1);
      const data = jsonLd(html);
      expect(data).toEqual(structuredData(lang));
      const [app, site] = (data as { '@graph': Record<string, unknown>[] })['@graph'];
      expect(app).toMatchObject({
        '@type': 'WebApplication',
        name: 'AriadneNSD',
        url: frontPageUrl(lang),
        applicationCategory: 'DesignApplication',
        operatingSystem: 'Any (web browser)',
        offers: { '@type': 'Offer', price: '0' },
        inLanguage: lang,
      });
      expect(typeof app?.browserRequirements).toBe('string');
      // Only what the page shows: the introduction's two sentences.
      expect(app?.description).toBe(frontIntro[lang].paragraphs.join(' '));
      expect(site).toMatchObject({ '@type': 'WebSite', name: 'AriadneNSD', inLanguage: lang });
      // There is no /og-image.png on the site (Quartz serves it under /static/): no image.
      expect(app).not.toHaveProperty('image');
    }
  });
});
