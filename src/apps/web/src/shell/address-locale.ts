// The language of the address (06-web 5.4): the app answers at `/` (English), `/de/` and `/ko/`,
// the same page for every language, so a search engine can list each one. The screen language is
// the saved setting, then the language of the address, then the browser's (decided Q1); changing
// the language in the app leaves the address as it is (Q2). Read from the path, so it works the
// same on the Vite dev server as on the site.
import type { Locale } from '@ariadne-nsd/core';
import { isLocale, screenLocale } from '@ariadne-nsd/core';

/** The folder of a language other than English at the end of a path (`/de/`, `/ko/index.html`). */
const folderPattern = /\/([a-z]{2})\/(?:index\.html)?$/;

/**
 * The language a path asks for, when it ends with the folder of a screen language other than
 * English (`/de/`, `/ko`, `/de/index.html`, also under a base path such as `/AriadneNSD/ko/`).
 * Anything else, `/` included, is undefined: the address says nothing.
 */
export function addressLocale(pathname: string): Locale | undefined {
  const path = /\/(?:index\.html)?$/.test(pathname) ? pathname : `${pathname}/`;
  const folder = folderPattern.exec(path)?.[1];
  return folder !== 'en' && isLocale(folder) ? folder : undefined;
}

/** The path with the language folder taken off: where `llms.txt` and the other files of the site's root are. */
export function siteRootPath(pathname: string): string {
  const folder = addressLocale(pathname);
  if (folder === undefined) {
    return pathname.replace(/index\.html$/, '');
  }
  return pathname.replace(new RegExp(`/${folder}(?:/(?:index\\.html)?)?$`), '/');
}

/** The screen language: the saved setting, then the language of the address, then the browser's. */
export function startLocale(
  chosen: unknown,
  pathname: string,
  languageTag: string | undefined,
): Locale {
  return isLocale(chosen)
    ? chosen
    : (addressLocale(pathname) ?? screenLocale(undefined, languageTag));
}
