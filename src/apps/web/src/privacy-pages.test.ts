// The privacy policy (06-web 5.3): three static pages at /privacy/, /privacy/de/ and /privacy/ko/,
// and the links to them from every part of the site.
import { describe, expect, it } from 'vitest';

import galleryBuild from '../../gallery/build.mjs?raw';
import galleryScript from '../../gallery/pages/gallery.js?raw';
import galleryStyle from '../../gallery/pages/style.css?raw';
import manualCopy from '../../manual/pages/copy.js?raw';
import manualRefDe from '../../manual/pages/ref-de.html?raw';
import manualRefEn from '../../manual/pages/ref-en.html?raw';
import manualRefKo from '../../manual/pages/ref-ko.html?raw';
import manualStyle from '../../manual/pages/style.css?raw';
import appPage from '../index.html?raw';

import manualDe from '../../manual/pages/de.html?raw';
import manualEn from '../../manual/pages/en.html?raw';
import manualKo from '../../manual/pages/ko.html?raw';
import siteConfig from '../../../../site/quartz.config.ts?raw';
import siteLayout from '../../../../site/quartz.layout.ts?raw';
import sitePatch from '../../../../site/patch-quartz.mjs?raw';
import privacyDe from '../privacy/de.html?raw';
import privacyEn from '../privacy/en.html?raw';
import privacyKo from '../privacy/ko.html?raw';
import privacyStyle from '../privacy/style.css?raw';
import { privacyUrl } from './app';

const pages = [
  { lang: 'en', html: privacyEn, name: 'Seil Suh', others: ['de/', 'ko/'] },
  { lang: 'de', html: privacyDe, name: 'Seil Suh', others: ['../', '../ko/'] },
  { lang: 'ko', html: privacyKo, name: '서세일', others: ['../', '../de/'] },
] as const;

const sectionIds = (html: string): string[] =>
  [...html.matchAll(/<h2 id="([a-z]+)">/g)].map((match) => match[1] ?? '');

describe('privacy pages', () => {
  it('T-2461: the three pages have the same sections in the same order, and one on their own country’s law', () => {
    const [en, ...rest] = pages.map((page) => sectionIds(page.html));
    expect(en).toEqual([
      'controller',
      'browser',
      'hosting',
      'statistics',
      'email',
      'transfers',
      'not',
      'retention',
      'rights',
      'country',
      'changes',
    ]);
    for (const ids of rest) expect(ids).toEqual(en);
  });

  it('T-2462: each page names its language, links the other two and the editor, and says the German text counts', () => {
    for (const page of pages) {
      expect(page.html).toContain(`<html lang="${page.lang}">`);
      for (const other of page.others) {
        expect(page.html).toContain(`<link rel="alternate" hreflang=`);
        expect(page.html).toContain(`href="${other}"`);
      }
      expect(page.html).toContain(
        page.lang === 'en' ? '<a class="brand" href="../">' : '<a class="brand" href="../../">',
      );
    }
    expect(pages[0].html).toContain('the German version is the one that counts');
    expect(pages[1].html).toContain('maßgeblich ist die deutsche Fassung');
    expect(pages[2].html).toContain('독일어판이 원본');
  });

  it('T-2463: the controller is the operator’s name and report@ariadnensd.com, no other address', () => {
    for (const page of pages) {
      expect(page.html).toContain(`<dd>${page.name}</dd>`);
      expect([...new Set(page.html.match(/[\w.+-]+@[\w-]+\.[\w.]+/g))]).toEqual([
        'report@ariadnensd.com',
      ]);
      expect(page.html).not.toMatch(/gmail\.com/i);
    }
  });

  it('T-2464: the pages ask no other server for anything and carry no analytics beacon', () => {
    expect(privacyStyle).not.toMatch(/url\(|@import/);
    for (const page of pages) {
      expect(page.html).not.toMatch(/<script/i);
      expect(page.html).not.toMatch(/<(img|iframe|link)[^>]+(src|href)="https?:/i);
      expect(page.html).toContain('<link rel="stylesheet" href="');
    }
  });

  it('T-2465: the three pages carry the same date', () => {
    const dates = [
      /Last updated: (\d+) November (\d{4})/.exec(pages[0].html)?.slice(1),
      /Stand: (\d+)\. November (\d{4})/.exec(pages[1].html)?.slice(1),
      /(\d{4})년 11월 (\d+)일 기준/.exec(pages[2].html)?.slice(1).reverse(),
    ];
    expect(dates[0]).toBeDefined();
    expect(dates[1]).toEqual(dates[0]);
    expect(dates[2]).toEqual(dates[0]);
  });
});

describe('links to the privacy pages', () => {
  it('T-2460 · R-NFR-04: Help › Privacy Policy opens the page in the screen language', () => {
    expect([privacyUrl('en'), privacyUrl('ko'), privacyUrl('de')]).toEqual([
      'privacy/',
      'privacy/ko/',
      'privacy/de/',
    ]);
  });

  it('T-2466: the user guide links the page in its own language', () => {
    expect(manualEn).toContain('<a href="../privacy/">Privacy</a>');
    expect(manualKo).toContain('<a href="../../privacy/ko/">개인정보 처리방침</a>');
    expect(manualDe).toContain('<a href="../../privacy/de/">Datenschutz</a>');
  });

  it('T-2467: the documentation site links the page in its footer and loads it for real', () => {
    expect(siteLayout).toContain('Privacy: "/privacy/"');
    expect(siteLayout).toContain('"개인정보 처리방침": "/privacy/ko/"');
    expect(siteLayout).toContain('Datenschutz: "/privacy/de/"');
    // Quartz's page switching would replace only the body of a page it did not make.
    expect(sitePatch).toContain('privacy\\\\/');
  });

  it('T-2468: the documentation site takes no font, style or script from another server', () => {
    expect(siteConfig).toContain('fontOrigin: "local"');
    expect(siteConfig).not.toContain('Plugin.Latex(');
    expect(sitePatch).toContain('/static/fonts/fonts.css');
    expect(sitePatch).toContain('/static/mermaid/mermaid.esm.min.mjs');
  });
});

describe('what the privacy pages promise', () => {
  it('T-2471: the app, the user guide and the gallery load nothing from another server but the analytics beacon', () => {
    // A new outside service here must be told in the privacy pages first (sections 3, 4 and 7).
    const sources = {
      'web/index.html': appPage,
      'manual/pages/en.html': manualEn,
      'manual/pages/ko.html': manualKo,
      'manual/pages/de.html': manualDe,
      'manual/pages/ref-en.html': manualRefEn,
      'manual/pages/ref-ko.html': manualRefKo,
      'manual/pages/ref-de.html': manualRefDe,
      'manual/pages/style.css': manualStyle,
      'manual/pages/copy.js': manualCopy,
      'gallery/build.mjs': galleryBuild,
      'gallery/pages/gallery.js': galleryScript,
      'gallery/pages/style.css': galleryStyle,
    };
    const loads = [
      /<(?:script|img|iframe|video|audio|source)[^>]*\ssrc="(https?:[^"]+)"/g,
      /<link[^>]*\shref="(https?:[^"]+)"/g,
      /\.src\s*=\s*['"](https?:[^'"]+)['"]/g,
      /url\(\s*['"]?(https?:[^'")]+)/g,
      /@import\s+['"](https?:[^'"]+)/g,
      /fetch\(\s*['"](https?:[^'"]+)/g,
    ];
    for (const [file, text] of Object.entries(sources)) {
      const outside = loads.flatMap((pattern) =>
        [...text.matchAll(pattern)].map((match) => match[1] ?? ''),
      );
      expect(
        outside.filter((url) => url !== 'https://static.cloudflareinsights.com/beacon.min.js'),
        file,
      ).toEqual([]);
    }
  });
});
