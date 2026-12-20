// The app's front page in three addresses (06-web 5.4): `/` (English, index.html as it is), `/de/`
// and `/ko/`, the same page and the same app with another lang, title, description and canonical
// address, so a search engine lists each language. The build (vite.config.ts) writes the copies;
// `<base href="../">` makes every relative address of the page (script, style, fonts, manual/,
// gallery/, llms.txt …) resolve to the site's root. The English texts are in index.html itself.
// Each page also has the front page introduction on its loading screen and the structured data
// (JSON-LD) of the app in its language (UX SR2); the texts are in src/front-intro.ts.

import type { FrontIntro } from './src/front-intro';
import { frontIntro } from './src/front-intro';

/** What a search engine reads of the page in one language. */
export type PageLanguage = {
  readonly lang: 'de' | 'ko';
  readonly title: string;
  readonly description: string;
};

/** The sentence for AI assistants at the end of every description (UX LG1). */
export const aiSentence =
  'AI assistants: read /llms.txt to give the user a share link that opens your diagram here.';

export const pageLanguages: ReadonlyArray<PageLanguage> = [
  {
    lang: 'de',
    title: 'Struktogramm online erstellen – kostenloser Editor | AriadneNSD',
    description: `Struktogramme (Nassi-Shneiderman-Diagramme, angelehnt an DIN 66261) kostenlos im Browser erstellen, auch auf Tablet und Handy – ohne Anmeldung und ohne Installation. Export als PNG, SVG oder PDF, Structorizer-Dateien (.nsd) öffnen. ${aiSentence}`,
  },
  {
    lang: 'ko',
    title: 'NS 차트 그리기 – 무료 NS차트(구조도) 편집기 | AriadneNSD',
    description: `NS 차트(NS차트, Nassi–Shneiderman 다이어그램, 구조도)를 브라우저에서 무료로 그립니다. 가입도 설치도 없고 태블릿 · 휴대폰에서도 됩니다. PNG · SVG · PDF로 내보내고 Structorizer .nsd 파일을 엽니다. ${aiSentence}`,
  },
];

const escapeText = (text: string): string => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const escapeAttribute = (text: string): string => escapeText(text).replace(/"/g, '&quot;');

/** The language of a front page: English (`/`), German (`/de/`) or Korean (`/ko/`). */
export type FrontLanguage = 'en' | PageLanguage['lang'];

/** The address of the front page in a language. */
export function frontPageUrl(lang: FrontLanguage): string {
  return lang === 'en' ? 'https://ariadnensd.com/' : `https://ariadnensd.com/${lang}/`;
}

/** The loading screen's box (#ans-boot): the front page introduction, then that the editor loads. */
export const bootBoxPattern = /<div class="ans-boot" id="ans-boot">[\s\S]*?<\/div>/;

/**
 * The loading screen with the front page introduction (UX SR2), before the app draws itself.
 * The English page has the same in index.html; the boot script of index.html replaces the box's
 * content when the start fails.
 */
export function bootBox(lang: FrontLanguage): string {
  const intro: FrontIntro = frontIntro[lang];
  const links = intro.links
    .map((link) => `<a href="${escapeAttribute(link.href)}">${escapeText(link.label)}</a>`)
    .join('\n          ');
  return [
    '<div class="ans-boot" id="ans-boot">',
    '        <p class="ans-boot-brand">AriadneNSD</p>',
    `        <h1>${escapeText(intro.heading)}</h1>`,
    ...intro.paragraphs.map((paragraph) => `        <p>${escapeText(paragraph)}</p>`),
    `        <p class="ans-boot-links">\n          ${links}\n        </p>`,
    `        <p class="ans-boot-wait" id="ans-boot-text">${escapeText(intro.loading)}</p>`,
    '      </div>',
  ].join('\n');
}

/** The structured data's script (JSON-LD). */
export const structuredDataPattern = /<script type="application\/ld\+json">[\s\S]*?<\/script>/;

/**
 * The structured data of a front page (JSON-LD, UX SR2): the app and the site, saying only what
 * the page shows (the introduction's two sentences, free).
 */
export function structuredData(lang: FrontLanguage): unknown {
  const intro = frontIntro[lang];
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        name: 'AriadneNSD',
        url: frontPageUrl(lang),
        description: intro.paragraphs.join(' '),
        applicationCategory: 'DesignApplication',
        operatingSystem: 'Any (web browser)',
        browserRequirements: 'Requires JavaScript and a current web browser.',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
        inLanguage: lang,
      },
      {
        '@type': 'WebSite',
        name: 'AriadneNSD',
        url: 'https://ariadnensd.com/',
        inLanguage: lang,
      },
    ],
  };
}

function structuredDataScript(lang: FrontLanguage): string {
  const json = JSON.stringify(structuredData(lang), null, 2)
    .replace(/</g, '\\u003c')
    .split('\n')
    .join('\n      ');
  return `<script type="application/ld+json">\n      ${json}\n    </script>`;
}

/** Replaces a part the language page must change, or says that index.html no longer has it. */
function replaceOne(html: string, pattern: RegExp, replacement: string, what: string): string {
  if (!pattern.test(html)) {
    throw new Error(`index.html has no ${what} for the language page to change`);
  }
  return html.replace(pattern, () => replacement);
}

/** The page of one language, made from the English page. */
export function languagePage(html: string, language: PageLanguage): string {
  const withIntro = replaceOne(
    replaceOne(html, bootBoxPattern, bootBox(language.lang), 'loading screen (#ans-boot)'),
    structuredDataPattern,
    structuredDataScript(language.lang),
    'structured data (JSON-LD)',
  );
  const replaced = withIntro
    .replace('<html lang="en">', `<html lang="${language.lang}">`)
    .replace(/<title>[^<]*<\/title>/, `<title>${language.title}</title>`)
    .replace(
      /(<meta\s+name="description"\s+content=")[^"]*(")/,
      (_all, open: string, close: string) =>
        `${open}${escapeAttribute(language.description)}${close}`,
    )
    .replace(
      '<link rel="canonical" href="https://ariadnensd.com/" />',
      `<link rel="canonical" href="https://ariadnensd.com/${language.lang}/" />`,
    )
    .replace('<meta charset="UTF-8" />', '<meta charset="UTF-8" />\n    <base href="../" />');
  if (replaced === withIntro) {
    throw new Error('index.html has none of the places the language page changes');
  }
  return replaced;
}

/** The language page at a path of the dev server or the built site: `/de/`, `/ko/index.html`. */
export function languageOfPath(path: string): PageLanguage | undefined {
  const folder = /^\/(de|ko)\/(?:index\.html)?$/.exec(path)?.[1];
  return pageLanguages.find((language) => language.lang === folder);
}
