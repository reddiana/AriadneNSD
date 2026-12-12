// The front page introduction (UX SR2): one text for the loading screen and the first visit's
// welcome, in every screen language.
import { locales } from '@ariadne-nsd/core';
import type { WelcomeIntro } from '@ariadne-nsd/editor';
import { describe, expect, it } from 'vitest';

import { galleryUrl, manualUrl } from './app';
import { frontIntro } from './front-intro';

describe('front page introduction', () => {
  it('T-3049 · UX SR2: every screen language has the introduction for the welcome, its links on the pages the Help menu opens', () => {
    for (const locale of locales) {
      // What main.tsx gives the examples modal for the welcome.
      const intro: WelcomeIntro = frontIntro[locale];
      expect(intro.heading.length).toBeGreaterThan(0);
      expect(intro.paragraphs).toHaveLength(2);
      expect(intro.examplesHeading.length).toBeGreaterThan(0);
      expect(intro.examplesLead).toMatch(/›/);
      expect(intro.links.map((link) => link.href)).toEqual([
        `tutorial/${manualUrl(locale).slice('manual/'.length)}`,
        galleryUrl(locale),
        manualUrl(locale),
      ]);
      expect(frontIntro[locale].loading.length).toBeGreaterThan(0);
    }
    expect(frontIntro.en.heading).toBe('Nassi–Shneiderman diagram maker');
    expect(frontIntro.de.heading).toBe('Struktogramm online erstellen');
    expect(frontIntro.ko.heading).toBe('NS 차트 그리기');
  });
});
