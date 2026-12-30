// The message catalog of core: fixed words the drawing writes itself (coding guide 8, R-NFR-04).
// UI strings live in the editor's catalog, not here.
import { fillPlaceholders } from './fill-placeholders';

/**
 * The screen languages, English first (the default, R-NFR-04). Adding a language is this line and
 * one catalog entry per catalog (QA-13); the type checker then points at every catalog to fill.
 */
export const locales = ['en', 'ko', 'de'] as const;

/** A screen language, also the language of the drawing's fixed words. */
export type Locale = (typeof locales)[number];

/** Whether a value is one of the screen languages (`locales`). */
export function isLocale(value: unknown): value is Locale {
  return locales.some((locale) => locale === value);
}

/**
 * The screen language of a BCP 47 tag such as `navigator.language`: its primary language subtag
 * when that is one of `locales` (`ko-KR` is `ko`), otherwise English.
 */
export function localeFromLanguageTag(tag: string | undefined): Locale {
  const primary = tag?.split(/[-_]/)[0]?.toLowerCase();
  return isLocale(primary) ? primary : locales[0];
}

/**
 * The screen language (R-NFR-04): the one the user chose in the preferences (`ui.locale`) if it
 * is a screen language, otherwise the language of `languageTag` (the browser's), otherwise
 * English. The one rule for every shell and the editor, so they always show the same language.
 */
export function screenLocale(chosen: unknown, languageTag: string | undefined): Locale {
  return isLocale(chosen) ? chosen : localeFromLanguageTag(languageTag);
}

/** The keys of the fixed words in the drawing. */
export type DrawingMessageKey =
  /** The label of an If's true branch when the user has not written one (UX Q24). */
  | 'if.yes'
  /** The label of an If's false branch when the user has not written one (UX Q24). */
  | 'if.no'
  /** The same two labels as truth values, where a document asks for them (`settings.ifLabels`). */
  | 'if.yesTruth'
  | 'if.noTruth'
  /** The label of a Case's default branch when the user has not written one. */
  | 'case.default'
  /**
   * The kind of a header: the small label over a header drawn like a title, and the base of a new
   * header's default name ("Event 1").
   */
  | 'head.event'
  | 'head.method'
  /** A call block whose target has no name. */
  | 'call.noName'
  /** The row of a folded branch or loop body: "⋯ {count} blocks" after the dots (R-EDIT-13). */
  | 'folded.count'
  /** The same row when it hides a single block: a count of one has its own wording. */
  | 'folded.countOne'
  /** The default name of a fold region of several blocks: its first block's text and the rest. */
  | 'fold.more'
  /** The same name when the rest is a single block (German "1 weiterer", not "1 weitere"). */
  | 'fold.moreOne'
  /** The first block's text in a default fold region name when that block has no text. */
  | 'fold.empty'
  /**
   * The words for an endless loop where its text would be (a default fold region name, copied
   * text): it has no text of its own (UX EL1).
   */
  | 'endless.name';

const catalog: Readonly<Record<Locale, Readonly<Record<DrawingMessageKey, string>>>> = {
  en: {
    'if.yes': 'true',
    'if.no': 'false',
    'if.yesTruth': 'true',
    'if.noTruth': 'false',
    'case.default': 'default',
    'head.event': 'Event',
    'head.method': 'Method',
    'call.noName': '(no name)',
    'folded.count': '{count} blocks',
    'folded.countOne': '1 block',
    'fold.more': '{text} and {count} more',
    'fold.moreOne': '{text} and 1 more',
    'fold.empty': '(empty block)',
    'endless.name': '(endless loop)',
  },
  ko: {
    'if.yes': '참',
    'if.no': '거짓',
    'if.yesTruth': '참',
    'if.noTruth': '거짓',
    'case.default': 'default',
    'head.event': 'Event',
    'head.method': 'Method',
    'call.noName': '(이름 없음)',
    'folded.count': '블록 {count}개',
    'folded.countOne': '블록 1개',
    'fold.more': '{text} 외 {count}개',
    'fold.moreOne': '{text} 외 1개',
    'fold.empty': '(빈 블록)',
    'endless.name': '(무한 반복)',
  },
  de: {
    'if.yes': 'ja',
    'if.no': 'nein',
    'if.yesTruth': 'wahr',
    'if.noTruth': 'falsch',
    'case.default': 'sonst',
    'head.event': 'Ereignis',
    'head.method': 'Methode',
    'call.noName': '(ohne Namen)',
    'folded.count': '{count} Blöcke',
    'folded.countOne': '1 Block',
    'fold.more': '{text} und {count} weitere',
    'fold.moreOne': '{text} und 1 weiterer',
    'fold.empty': '(leerer Block)',
    'endless.name': '(Endlosschleife)',
  },
};

/**
 * Returns the fixed word for a key in a locale. `{name}` placeholders take the given values.
 */
export function drawingMessage(
  locale: Locale,
  key: DrawingMessageKey,
  values: Readonly<Record<string, string | number>> = {},
): string {
  return fillPlaceholders(catalog[locale][key], values);
}

const placeholderPattern = /\{(\w+)\}/g;

/** One key of a message catalog with its text in every screen language. */
export type CatalogEntry = {
  readonly key: string;
  readonly text: Readonly<Record<Locale, string>>;
};

/** Every key of this catalog with its text in every language, for checks. */
export function drawingCatalogEntries(): ReadonlyArray<CatalogEntry> {
  return catalogEntriesOf(catalog);
}

/** Turns a catalog (a table per language) into one entry per key, keyed by the first language. */
export function catalogEntriesOf<Key extends string>(
  tables: Readonly<Record<Locale, Readonly<Record<Key, string>>>>,
): ReadonlyArray<CatalogEntry> {
  return (Object.keys(tables.en) as Key[]).map((key) => {
    const text = {} as Record<Locale, string>;
    for (const locale of locales) {
      text[locale] = tables[locale][key];
    }
    return { key, text };
  });
}

/** The tables of a catalog other than English's, each fetched by a dynamic import when first used. */
export type CatalogImports<Key extends string> = Readonly<
  Record<Exclude<Locale, 'en'>, () => Promise<Readonly<Record<Key, string>>>>
>;

/**
 * A screen string catalog whose English table is in the first download and whose other languages
 * are fetched when the screen first shows them, so a new language does not make the
 * first download bigger.
 */
export type LazyCatalog<Key extends string> = {
  /** The table of `locale` once fetched; English's before that, so a string never goes missing. */
  readonly table: (locale: Locale) => Readonly<Record<Key, string>>;
  /** Every key with its text in every language, for checks; `loadAllLocales` first. */
  readonly entries: () => ReadonlyArray<CatalogEntry>;
};

type CatalogLoader = {
  readonly isLoaded: (locale: Locale) => boolean;
  readonly load: (locale: Locale) => Promise<void>;
};

/** Every lazy catalog made so far: `loadLocale` fetches a language for all of them. */
const lazyCatalogs: CatalogLoader[] = [];

/**
 * Makes a lazy catalog and registers it, so `loadLocale` fetches its tables. Made at the top of a
 * catalog module: every catalog the page imports is registered before it starts.
 */
export function lazyCatalog<Key extends string>(
  english: Readonly<Record<Key, string>>,
  imports: CatalogImports<Key>,
): LazyCatalog<Key> {
  const tables: Partial<Record<Locale, Readonly<Record<Key, string>>>> = { en: english };
  const loading = new Map<Locale, Promise<void>>();
  lazyCatalogs.push({
    isLoaded: (locale) => tables[locale] !== undefined,
    load: (locale) => {
      if (locale === 'en' || tables[locale] !== undefined) {
        return Promise.resolve();
      }
      let promise = loading.get(locale);
      if (promise === undefined) {
        promise = imports[locale]().then(
          (table) => {
            tables[locale] = table;
          },
          (error: unknown) => {
            // Fetching may work later (back online): the next `loadLocale` tries again.
            loading.delete(locale);
            throw error;
          },
        );
        loading.set(locale, promise);
      }
      return promise;
    },
  });
  return {
    table: (locale) => tables[locale] ?? english,
    entries: () => {
      const missing = locales.filter((locale) => tables[locale] === undefined);
      if (missing.length > 0) {
        throw new Error(`Catalog languages not loaded: ${missing.join(', ')} (loadAllLocales)`);
      }
      return catalogEntriesOf(tables as Readonly<Record<Locale, Readonly<Record<Key, string>>>>);
    },
  };
}

/** Whether every lazy catalog has the strings of `locale` (English always has). */
export function isLocaleLoaded(locale: Locale): boolean {
  return lazyCatalogs.every((catalog) => catalog.isLoaded(locale));
}

/**
 * Fetches the strings of `locale` for every lazy catalog. A host awaits it before it shows the
 * screen in that language, so the screen never shows English first. Rejects when a fetch fails;
 * the strings then stay English until a later call succeeds.
 */
export async function loadLocale(locale: Locale): Promise<void> {
  await Promise.all(lazyCatalogs.map((catalog) => catalog.load(locale)));
}

/** Fetches every language of every lazy catalog: for checks of the catalogs and for tests. */
export async function loadAllLocales(): Promise<void> {
  await Promise.all(locales.map(loadLocale));
}

/**
 * What is wrong with a catalog (QA-13): a key missing or empty in a language, or a language whose
 * text has other `{name}` placeholders than English's. An empty list means none.
 */
export function catalogProblems(entries: ReadonlyArray<CatalogEntry>): ReadonlyArray<string> {
  const problems: string[] = [];
  for (const { key, text } of entries) {
    const english = placeholders(text.en);
    for (const locale of locales) {
      const value = text[locale] as string | undefined;
      if (value === undefined || value.trim() === '') {
        problems.push(`${key}: no ${locale} text`);
      } else if (placeholders(value) !== english) {
        problems.push(`${key}: ${locale} has placeholders ${placeholders(value)}, en ${english}`);
      }
    }
  }
  return problems;
}

function placeholders(text: string): string {
  return [...text.matchAll(placeholderPattern)]
    .map((match) => match[1] ?? '')
    .sort()
    .join(',');
}
