// The app's front page in three addresses (06-web 5.4): the English page is index.html, /de/ and
// /ko/ are made from it (site-languages.ts, vite.config.ts).
import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { aiSentence, languageOfPath, languagePage, pageLanguages } from '../site-languages';

const index = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

describe('language pages', () => {
  it('T-3024: the English page has title, description, canonical address and all hreflang links', () => {
    expect(index).toContain(
      '<title>Nassi–Shneiderman diagram editor (Struktogramm) – AriadneNSD</title>',
    );
    expect(index).toMatch(/content="Draw Nassi–Shneiderman diagrams[^"]*"/);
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
      expect(page.endsWith(index.slice(index.indexOf('</head>')))).toBe(true);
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
});
