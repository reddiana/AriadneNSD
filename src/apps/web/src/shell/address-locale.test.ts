import { describe, expect, it } from 'vitest';

import { addressLocale, siteRootPath, startLocale } from './address-locale';

describe('language of the address', () => {
  it('T-3020: /de/ and /ko/ ask for their language, in all the spellings the servers answer', () => {
    expect(addressLocale('/de/')).toBe('de');
    expect(addressLocale('/de')).toBe('de');
    expect(addressLocale('/ko/index.html')).toBe('ko');
    expect(addressLocale('/AriadneNSD/ko/')).toBe('ko');
  });

  it('T-3021: the front page, other folders and the other languages’ pages say nothing', () => {
    expect(addressLocale('/')).toBeUndefined();
    expect(addressLocale('/index.html')).toBeUndefined();
    expect(addressLocale('/en/')).toBeUndefined();
    expect(addressLocale('/fr/')).toBeUndefined();
    expect(addressLocale('/de/foo/')).toBeUndefined();
  });

  it('T-3022: the screen language is the saved setting, then the address, then the browser', () => {
    expect(startLocale('ko', '/de/', 'en-US')).toBe('ko');
    expect(startLocale(undefined, '/de/', 'ko-KR')).toBe('de');
    expect(startLocale('auto', '/', 'ko-KR')).toBe('ko');
    expect(startLocale(undefined, '/', 'fr-FR')).toBe('en');
  });

  it('T-3023: the site root is the path without the language folder', () => {
    expect(siteRootPath('/de/')).toBe('/');
    expect(siteRootPath('/ko/index.html')).toBe('/');
    expect(siteRootPath('/')).toBe('/');
    expect(siteRootPath('/index.html')).toBe('/');
    expect(siteRootPath('/AriadneNSD/de')).toBe('/AriadneNSD/');
  });
});
