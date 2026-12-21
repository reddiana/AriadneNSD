// The privacy policy (06-web 5.3): three static pages at /privacy/, /privacy/de/ and /privacy/ko/,
// and Help › Privacy Policy. The links from the other parts of the site: scripts/site-privacy.test.ts.
import { describe, expect, it } from 'vitest';

import privacyDe from '../privacy/de/index.html?raw';
import privacyEn from '../privacy/index.html?raw';
import privacyKo from '../privacy/ko/index.html?raw';
import logoCopy from '../privacy/logo-large.svg?raw';
import wordmarkCopy from '../privacy/wordmark.svg?raw';
import logo from '../../../../diary/assets/2026-12-12-logo-aegean-lady-rounded-min.svg?raw';
import wordmark from '../../../../diary/assets/2026-10-11-wordmark-n1-warm-grey.svg?raw';
import { privacyUrl } from './app';

const pages = [
  { lang: 'en', html: privacyEn, name: 'Seil Suh', others: ['de/', 'ko/'] },
  { lang: 'de', html: privacyDe, name: 'Seil Suh', others: ['../', '../ko/'] },
  { lang: 'ko', html: privacyKo, name: '서세일', others: ['../', '../de/'] },
] as const;

/** The text with its line breaks as spaces, so wrapping does not matter. */
const flat = (html: string): string => html.replace(/\s+/g, ' ');

const sectionIds = (html: string): string[] =>
  [...html.matchAll(/<h2 id="([a-z]+)">/g)].map((match) => match[1] ?? '');

describe('privacy pages', () => {
  it('T-2461: the three pages have the same sections in the same order, and one on the law by place of residence', () => {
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

  it('T-2462: each page names its language, links the other two and the editor, and says the English text counts', () => {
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
    expect(flat(pages[0].html)).toContain('this English version prevails');
    expect(flat(pages[1].html)).toContain('ist die englische Fassung maßgeblich');
    expect(flat(pages[2].html)).toContain('영어판이 원본');
  });

  it('T-3174: every page carries the parts for the EU, Germany, the UK, Switzerland and Korea, with the same number of items in each section', () => {
    // What applies depends on where the visitor lives, not on the language they read.
    const shape = (html: string): string[] =>
      html
        .slice(html.indexOf('<h2 id="controller">'))
        .split(/(?=<h[23] id=)/)
        .map((part) => {
          const id = /id="([a-z]+)"/.exec(part)?.[1] ?? '';
          const count = (tag: string): number => part.split(`<${tag}>`).length - 1;
          return `${id}: ${String(count('li'))} items, ${String(count('tr'))} rows`;
        });
    for (const page of pages) {
      const regions = [...page.html.matchAll(/<h3 id="([a-z]+)">/g)].map((match) => match[1]);
      expect(regions).toEqual(['eu', 'de', 'uk', 'ch', 'kr']);
      expect(shape(page.html)).toEqual(shape(privacyEn));
    }
  });

  it('T-3040: the header shows the large picture logo and the word logo, as the gallery, tutorial and user guide do', () => {
    for (const page of pages) {
      const up = page.lang === 'en' ? '' : '../';
      // The brand link as Prettier wraps it: the two pictures, nothing else.
      const brand = /<a class="brand"[^>]*>([\s\S]*?)<\/a>/.exec(page.html)?.[1] ?? '';
      const pictures = [...brand.matchAll(/<img\s([^>]*?)\s*\/>/g)].map((match) =>
        flat(match[1] ?? ''),
      );
      expect(pictures).toEqual([
        `src="${up}logo-large.svg" width="36" height="36" alt=""`,
        `class="word" src="${up}wordmark.svg" width="149" height="19" alt="AriadneNSD"`,
      ]);
    }
    // The files beside the pages are copies of the logos in diary/assets (DR-0006).
    expect(logoCopy).toBe(logo);
    expect(wordmarkCopy).toBe(wordmark);
  });

  it('T-2463: the controller is the operator’s name and report@ariadnensd.com; the only other addresses are GitHub’s and Cloudflare’s', () => {
    for (const page of pages) {
      expect(page.html).toMatch(new RegExp(`(Name|이름): ${page.name}<br />`));
      expect([...new Set(page.html.match(/[\w.+-]+@[\w-]+\.[\w.]+/g))].sort()).toEqual([
        'dpo@cloudflare.com',
        'dpo@github.com',
        'report@ariadnensd.com',
      ]);
      expect(page.html).not.toMatch(/gmail\.com/i);
    }
  });

  it('T-2464: the pages ask no other server for anything and carry no analytics beacon', () => {
    const styles = pages.map((page) => /<style>([\s\S]*?)<\/style>/.exec(page.html)?.[1]);
    // Each page carries the same style, so it shows the same opened from the repository.
    expect(styles[0]).toBeDefined();
    expect(styles[1]).toBe(styles[0]);
    expect(styles[2]).toBe(styles[0]);
    expect(styles[0]).not.toMatch(/url\(|@import/);
    for (const page of pages) {
      expect(page.html).not.toMatch(/<script/i);
      // rel="canonical" names the page's own address for search engines; the browser fetches nothing.
      const fetched = page.html.replace(/<link rel="canonical"[^>]*>/g, '');
      expect(fetched).not.toMatch(/<(img|iframe|link)[^>]+(src|href)="https?:/i);
      expect(page.html).not.toMatch(/<link rel="stylesheet"/);
    }
  });

  it('T-2465: the three pages carry the same date', () => {
    // [day, month number, year]; English and German name the month, Korean numbers it.
    const monthNames = {
      en: 'january february march april may june july august september october november december',
      de: 'januar februar märz april mai juni juli august september oktober november dezember',
    };
    const monthOf = (language: 'en' | 'de', name: string | undefined): string =>
      String(monthNames[language].split(' ').indexOf(name?.toLowerCase() ?? '') + 1);
    const english = /Last updated: (\d+) (\p{L}+) (\d{4})/u.exec(pages[0].html);
    const german = /Stand: (\d+)\. (\p{L}+) (\d{4})/u.exec(pages[1].html);
    const korean = /시행일: (\d{4})년 (\d+)월 (\d+)일/.exec(pages[2].html);
    expect(english).not.toBeNull();
    const date = [english?.[1], monthOf('en', english?.[2]), english?.[3]];
    expect(date).not.toContain('0');
    expect([german?.[1], monthOf('de', german?.[2]), german?.[3]]).toEqual(date);
    expect([korean?.[3], korean?.[2], korean?.[1]]).toEqual(date);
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
});
