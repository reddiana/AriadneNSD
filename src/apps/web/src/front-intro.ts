// The front page introduction (UX SR2): what a search engine and a first-time visitor read first,
// in the language of the page. One text in two places: the loading screen of index.html (static,
// the English one written there, /de/ and /ko/ made by site-languages.ts) and the top of the first
// visit's welcome (main.tsx gives it to the examples modal, in the screen language).

import type { Locale } from '@ariadne-nsd/core';

/** The introduction in one language. */
export type FrontIntro = {
  /** The page's main heading (h1), the words people search for. */
  readonly heading: string;
  /** What AriadneNSD is and does, a sentence each. */
  readonly paragraphs: readonly [string, string];
  /** The site's pages to read on: tutorial, algorithm gallery, user guide. */
  readonly links: ReadonlyArray<{ readonly label: string; readonly href: string }>;
  /** The heading over the examples in the welcome. */
  readonly examplesHeading: string;
  /** The line under that heading. */
  readonly examplesLead: string;
  /** The last line of the loading screen. */
  readonly loading: string;
};

/**
 * The folder of each language's pages on the site: English at the root, the others in a folder of
 * their name (`manual/ko/`). A table, so a new screen language must say where its pages are.
 */
export const pageFolders: Readonly<Record<Locale, string>> = { en: '', ko: 'ko/', de: 'de/' };

/**
 * The links, relative to the site's root like the app's own (the language pages have
 * `<base href="../">`): `tutorial/`, `gallery/de/`, `manual/ko/` ….
 */
function links(
  locale: Locale,
  [tutorial, gallery, manual]: readonly [string, string, string],
): FrontIntro['links'] {
  const folder = pageFolders[locale];
  return [
    { label: tutorial, href: `tutorial/${folder}` },
    { label: gallery, href: `gallery/${folder}` },
    { label: manual, href: `manual/${folder}` },
  ];
}

export const frontIntro: Readonly<Record<Locale, FrontIntro>> = {
  en: {
    heading: 'Nassi–Shneiderman diagram maker',
    paragraphs: [
      'AriadneNSD draws Nassi–Shneiderman diagrams (NS charts, structograms) in your browser – free, no sign-up, nothing to install, on tablets and phones too.',
      'Export PNG, SVG or PDF, and open files from Structorizer (.nsd).',
    ],
    links: links('en', ['Tutorial: how to draw a structogram', 'Algorithm gallery', 'User guide']),
    examplesHeading: 'Start with an example',
    examplesLead:
      'What you change becomes your document; open the examples again any time from Help › Examples….',
    loading: 'Loading the editor …',
  },
  de: {
    heading: 'Struktogramm online erstellen',
    paragraphs: [
      'AriadneNSD zeichnet Struktogramme (Nassi-Shneiderman-Diagramme) im Browser – kostenlos, ohne Anmeldung und ohne Installation, auch auf Tablet und Handy.',
      'Exportieren Sie als PNG, SVG oder PDF und öffnen Sie Dateien aus Structorizer (.nsd).',
    ],
    links: links('de', [
      'Anleitung: Struktogramm erstellen',
      'Beispiele aus dem Unterricht',
      'Benutzerhandbuch',
    ]),
    examplesHeading: 'Zum Einstieg ein Beispiel öffnen',
    examplesLead:
      'Was Sie ändern, wird Ihr Dokument; die Beispiele öffnen Sie jederzeit wieder über Hilfe › Beispiele….',
    loading: 'Der Editor wird geladen …',
  },
  ko: {
    heading: 'NS 차트 그리기',
    paragraphs: [
      'AriadneNSD는 NS 차트(Nassi–Shneiderman 다이어그램, 구조도)를 브라우저에서 그립니다. 무료이고 가입도 설치도 없으며, 태블릿 · 휴대폰에서도 됩니다.',
      'PNG · SVG · PDF로 내보내고, Structorizer 파일(.nsd)을 엽니다.',
    ],
    links: links('ko', ['튜토리얼: NS 차트 그리는 법', '알고리즘 갤러리', '사용법']),
    examplesHeading: '예제로 시작하기',
    examplesLead: '고친 것은 내 문서가 됩니다. 예제는 언제든 도움말 › 예제…로 다시 열 수 있습니다.',
    loading: '편집기를 불러오는 중 …',
  },
};
