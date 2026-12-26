// Builds two static parts of the site into dist/, laid out as on the site:
// - the structogram tutorial ("How to draw a structogram"): dist/tutorial/index.html (/tutorial/),
//   dist/tutorial/de/ (/tutorial/de/) and dist/tutorial/ko/ (/tutorial/ko/), the same split as the
//   gallery and the user guide;
// - the Structorizer alternative page (UX SR3): dist/structorizer-alternative/index.html
//   (/structorizer-alternative/) and dist/structorizer-alternative/de/, English and German only.
// The site build copies dist/tutorial/ to /tutorial/ and dist/structorizer-alternative/ to
// /structorizer-alternative/.
//
// The prose lives in pages/<lang>.html (tutorial) and pages/structorizer-alternative.<lang>.html:
// body fragments that start with an <h1>. This script wraps them in the page template (header,
// meta tags, JSON-LD, footer, inlined CSS), builds the tutorial's table of contents from its
// <h2 id="…"> headings and fills in the placeholders:
//   {{editor}} {{gallery}} {{manual}} {{privacy}}  relative addresses of the app, the gallery, the
//                                      user guide and the privacy policy
//   {{alternative}}                    the Structorizer alternative page of the language (en, de)
//   {{symbol ID|ALT}}                  a symbol picture (generated/symbols.json)
//   {{example ID|ALT}}                 a gallery diagram (../gallery/generated/gallery.json)
// An unknown placeholder or id, an <h2> without an id, or a leftover "{{" fails the build.
//
// The pictures come from generated/*.ns.svg, which `pnpm --filter @ariadne-nsd/web
// tutorial-images` writes.
import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const root = new URL('./', import.meta.url);
// The tests build other texts into other folders: TUTORIAL_PAGES and TUTORIAL_DIST name them.
const folderUrl = (path) => pathToFileURL(path.endsWith('/') ? path : `${path}/`);
const pagesDir =
  process.env.TUTORIAL_PAGES === undefined
    ? new URL('pages/', root)
    : folderUrl(process.env.TUTORIAL_PAGES);
const dist =
  process.env.TUTORIAL_DIST === undefined
    ? new URL('dist/', root)
    : folderUrl(process.env.TUTORIAL_DIST);
const generated = new URL('generated/', root);
const galleryGenerated = new URL('../gallery/generated/', root);
const diaryAssets = new URL('../../../diary/assets/', root);

/** The site's address, for the Open Graph tags (they need absolute URLs). */
const site = 'https://ariadnensd.com';
const github = 'https://github.com/reddiana/AriadneNSD';
const ogImage = `${site}/gallery/og-image.png`;
/** The license of the tutorial's text and diagrams, and how to credit them (as in README.md). */
const licenseUrl = 'https://creativecommons.org/licenses/by/4.0/';
const credit = `<strong>AriadneNSD (${github})</strong>`;
const licenseLink = (deed) => `<a rel="license" href="${licenseUrl}${deed}">CC BY 4.0</a>`;
/** The tutorial's languages, English first; each page links to the others under these names. */
const langs = ['en', 'ko', 'de'];
const langNames = { en: 'English', ko: '한국어', de: 'Deutsch' };
const ogLocales = { en: 'en_US', ko: 'ko_KR', de: 'de_DE' };

/**
 * The two parts this script builds: where they go on the site, their languages and fragments.
 * The Structorizer alternative has no Korean page (UX SR3: Structorizer is little known in Korea).
 */
const parts = {
  tutorial: {
    folder: 'tutorial',
    langs,
    fragment: (lang) => `${lang}.html`,
    ogType: 'article',
  },
  alternative: {
    folder: 'structorizer-alternative',
    langs: ['en', 'de'],
    fragment: (lang) => `structorizer-alternative.${lang}.html`,
    ogType: 'website',
  },
};

const text = {
  en: {
    title: 'How to draw a structogram (Nassi–Shneiderman diagram) – AriadneNSD',
    description:
      'How to draw a structogram (Nassi–Shneiderman diagram): every symbol explained with pictures, classroom examples, and a free structogram editor that runs in your browser – no sign-up, no installation.',
    alternativeTitle: 'Structorizer alternative in the browser – AriadneNSD',
    alternativeDescription:
      'A Structorizer alternative that runs in your browser: AriadneNSD draws Nassi–Shneiderman diagrams with nothing to install, opens Structorizer .nsd files and exports them back as .nsd.',
    editor: 'Editor',
    tutorial: 'Tutorial',
    gallery: 'Algorithm gallery',
    guide: 'User guide',
    privacy: 'Privacy',
    contents: 'Contents',
    tryIt: 'Try it in the editor',
    download: 'Download .ns.svg',
    inGallery: 'In the gallery',
    openEditor: 'Open in the editor',
    made: 'Every diagram here was drawn with AriadneNSD, a free structogram editor.',
    license: `The text and diagrams of this tutorial are licensed under ${licenseLink('')}. Please credit the source as ${credit}. The license does not cover the AriadneNSD name or logo. The font inside the diagram files (SIL Open Font License 1.1) puts no extra conditions on using the diagrams.`,
    level: 'Secondary school, vocational training',
    teaches: 'Nassi–Shneiderman diagrams (structograms)',
  },
  de: {
    title: 'Struktogramm erstellen: Anleitung mit Beispielen – AriadneNSD',
    description:
      'Struktogramm erstellen Schritt für Schritt: die Symbole nach DIN 66261 mit Bildern erklärt, Beispiele aus dem Unterricht und ein kostenloser Struktogramm-Editor im Browser – ohne Anmeldung und ohne Installation.',
    alternativeTitle: 'Structorizer-Alternative im Browser – AriadneNSD',
    alternativeDescription:
      'Eine Structorizer-Alternative im Browser: AriadneNSD zeichnet Struktogramme ohne Installation, öffnet Structorizer-Dateien (.nsd) und exportiert sie wieder als .nsd.',
    editor: 'Editor',
    tutorial: 'Anleitung',
    gallery: 'Algorithmengalerie',
    guide: 'Benutzerhandbuch',
    privacy: 'Datenschutz',
    contents: 'Inhalt',
    tryIt: 'Im Editor ausprobieren',
    download: '.ns.svg herunterladen',
    inGallery: 'In der Galerie',
    openEditor: 'Im Editor öffnen',
    made: 'Alle Diagramme hier wurden mit AriadneNSD gezeichnet, einem kostenlosen Struktogramm-Editor.',
    license: `Texte und Diagramme dieser Anleitung stehen unter der Lizenz ${licenseLink('deed.de')}. Bitte geben Sie als Quelle ${credit} an. Die Lizenz gilt nicht für Name und Logo von AriadneNSD. Die Schrift in den Diagrammdateien (SIL Open Font License 1.1) bringt für die Nutzung der Diagramme keine weiteren Bedingungen mit sich.`,
    level: 'Sekundarstufe, Berufsausbildung',
    teaches: 'Struktogramme (Nassi-Shneiderman-Diagramme)',
  },
  ko: {
    title: 'NS 차트(구조도) 그리는 법: 기호와 예제 – AriadneNSD',
    description:
      'NS 차트(Nassi–Shneiderman 다이어그램, 구조도)를 그리는 법: 기호 하나하나를 그림으로 설명하고, 수업용 예제와 가입 · 설치 없이 브라우저에서 쓰는 무료 NS 차트 편집기를 소개합니다.',
    editor: '편집기',
    tutorial: '튜토리얼',
    gallery: '알고리즘 갤러리',
    guide: '사용법',
    privacy: '개인정보 처리방침',
    contents: '목차',
    tryIt: '편집기에서 해 보기',
    download: '.ns.svg 받기',
    inGallery: '갤러리에서 보기',
    openEditor: '편집기에서 열기',
    made: '여기의 그림은 모두 무료 NS 차트 편집기 AriadneNSD로 그렸습니다.',
    license: `이 튜토리얼의 글과 그림은 ${licenseLink('deed.ko')}으로 사용할 수 있습니다. 출처를 ${credit}로 밝혀 주세요. 이 라이선스에 AriadneNSD의 이름과 로고는 들지 않습니다. 그림 파일에 든 글꼴(SIL Open Font License 1.1) 때문에 그림에 더 붙는 조건은 없습니다.`,
    level: '중등 교육, 직업 교육',
    teaches: 'NS 차트(Nassi–Shneiderman 다이어그램, 구조도)',
  },
};

/** The folder of a language's pages under a part's folder. */
const langDir = (lang) => (lang === 'en' ? '' : `${lang}/`);

/** Where a page sits: relative paths from it to the files and to the other parts of the site. */
function pageOf(partName, lang) {
  const part = parts[partName];
  const up = lang === 'en' ? '' : '../';
  const top = `${up}../`;
  return {
    part: partName,
    lang,
    out: `${part.folder}/${langDir(lang)}index.html`,
    up,
    app: top,
    tutorial: `${top}tutorial/${langDir(lang)}`,
    gallery: `${top}gallery/${langDir(lang)}`,
    manual: `${top}manual/${langDir(lang)}`,
    privacy: `${top}privacy/${langDir(lang)}`,
    alternative: parts.alternative.langs.includes(lang)
      ? `${top}${parts.alternative.folder}/${langDir(lang)}`
      : undefined,
    url: `${site}/${part.folder}/${langDir(lang)}`,
  };
}

const escapeHtml = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

/** The plain text of an HTML snippet: no tags, entities decoded, white space folded. */
const textOf = (html) =>
  html
    .replace(/<[^>]*>/g, '')
    .replaceAll('&nbsp;', ' ')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&amp;', '&')
    .replace(/\s+/g, ' ')
    .trim();

/** JSON for a <script type="application/ld+json">: `<` is escaped so text cannot close the tag. */
const safeJson = (value) => JSON.stringify(value).replaceAll('<', '\\u003c');

const readJson = async (url) => JSON.parse(await readFile(url, 'utf8'));

/** Checks that a manifest entry has what the page needs in every language. */
function checkEntry(source, entry, fields) {
  for (const lang of langs) {
    for (const field of fields) {
      if (typeof entry[field]?.[lang] !== 'string') {
        throw new Error(`${source}: ${entry.id} has no ${field}.${lang}`);
      }
    }
    if (typeof entry.sizes?.[lang]?.width !== 'number') {
      throw new Error(`${source}: ${entry.id} has no sizes.${lang}`);
    }
  }
}

/** One picture with its caption: `lines` are the caption's parts (HTML), `file` the .ns.svg. */
function figure(page, entry, alt, captionLines) {
  const size = entry.sizes[page.lang];
  const file = entry.files[page.lang];
  return `<figure class="symbol"><img src="${page.up}files/${escapeHtml(file)}" width="${String(size.width)}" height="${String(size.height)}" alt="${escapeHtml(alt)}" loading="lazy" /><figcaption>${captionLines.join('')}</figcaption></figure>`;
}

/** Replaces the placeholders of a fragment for one page. */
function fill(fragment, page, source, symbols, examples, usedExamples) {
  const t = text[page.lang];
  return fragment.replace(/\{\{([^{}]*)\}\}/g, (match, inner) => {
    const body = String(inner).trim();
    switch (body) {
      case 'editor':
        return page.app;
      case 'gallery':
        return page.gallery;
      case 'manual':
        return page.manual;
      case 'privacy':
        return page.privacy;
      case 'alternative':
        if (page.alternative === undefined) {
          throw new Error(`${source}: there is no Structorizer alternative page in ${page.lang}`);
        }
        return page.alternative;
      default:
    }
    const m = /^(symbol|example)\s+([^|\s]+)\s*\|(.*)$/s.exec(body);
    if (m === null) throw new Error(`unknown placeholder ${match} in ${source}`);
    const [, kind, id, alt] = m;
    if (kind === 'symbol') {
      const symbol = symbols.find((s) => s.id === id);
      if (symbol === undefined) throw new Error(`unknown symbol id "${id}" in ${match}`);
      return figure(page, symbol, alt.trim(), [
        `<span class="links"><a href="${escapeHtml(symbol.links[page.lang])}">${escapeHtml(t.tryIt)}</a> · <a href="${page.up}files/${escapeHtml(symbol.files[page.lang])}" download="${escapeHtml(symbol.id)}.ns.svg">${escapeHtml(t.download)}</a></span>`,
      ]);
    }
    const example = examples.find((e) => e.id === id);
    if (example === undefined) throw new Error(`unknown example id "${id}" in ${match}`);
    usedExamples.add(example);
    return figure(page, example, alt.trim(), [
      `<span class="name">${escapeHtml(example.name[page.lang])}</span>`,
      `<span class="links"><a href="${page.gallery}${escapeHtml(example.id)}/">${escapeHtml(t.inGallery)}</a> · <a href="${escapeHtml(example.links[page.lang])}">${escapeHtml(t.openEditor)}</a></span>`,
    ]);
  });
}

/** Inserts the table of contents after the first paragraph that follows the <h1>. */
function withToc(html, page, source) {
  const headings = [...html.matchAll(/<h2\b([^>]*)>([\s\S]*?)<\/h2>/g)].map((m) => {
    const id = /\sid="([^"]+)"/.exec(m[1])?.[1];
    if (id === undefined) {
      throw new Error(`${source}: an <h2> without an id: ${m[0]}`);
    }
    return { id, label: m[2].replace(/<[^>]*>/g, '').trim() };
  });
  if (headings.length === 0) return html;
  const h1End = html.indexOf('</h1>');
  const pEnd = h1End < 0 ? -1 : html.indexOf('</p>', h1End);
  if (pEnd < 0) throw new Error(`${source}: no paragraph after the <h1>`);
  const at = pEnd + '</p>'.length;
  const items = headings
    .map(({ id, label }) => `<li><a href="#${escapeHtml(id)}">${escapeHtml(label)}</a></li>`)
    .join('\n');
  const toc = `\n<nav class="toc" aria-label="${escapeHtml(text[page.lang].contents)}">\n<p class="toc-title">${escapeHtml(text[page.lang].contents)}</p>\n<ol>\n${items}\n</ol>\n</nav>`;
  return html.slice(0, at) + toc + html.slice(at);
}

/** The questions and answers of the page's <dl> lists, as plain text (for the FAQPage). */
function questionsOf(html, source) {
  const questions = [];
  for (const [, list] of html.matchAll(/<dl\b[^>]*>([\s\S]*?)<\/dl>/g)) {
    const pairs = [...list.matchAll(/<dt\b[^>]*>([\s\S]*?)<\/dt>\s*<dd\b[^>]*>([\s\S]*?)<\/dd>/g)];
    if (pairs.length !== (list.match(/<dt\b/g) ?? []).length) {
      throw new Error(`${source}: every <dt> of a <dl> needs one <dd> right after it`);
    }
    for (const [, question, answer] of pairs) {
      questions.push({ question: textOf(question), answer: textOf(answer) });
    }
  }
  return questions;
}

/**
 * The page's structured data (JSON-LD), only what the page shows: the tutorial is an Article that
 * is a LearningResource, with a FAQPage from its questions; the alternative page is a WebPage
 * about AriadneNSD.
 */
function jsonLd(page, body, title, description, source) {
  const t = text[page.lang];
  const headline = textOf(/<h1\b[^>]*>([\s\S]*?)<\/h1>/.exec(body)?.[1] ?? '');
  if (page.part === 'alternative') {
    return safeJson({
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: title,
      headline,
      description,
      inLanguage: page.lang,
      url: page.url,
      about: {
        '@type': 'SoftwareApplication',
        name: 'AriadneNSD',
        url: `${site}/`,
        applicationCategory: 'DesignApplication',
        operatingSystem: 'Web browser',
        isAccessibleForFree: true,
      },
    });
  }
  const graph = [
    {
      '@type': ['Article', 'LearningResource'],
      headline,
      description,
      inLanguage: page.lang,
      url: page.url,
      image: ogImage,
      license: licenseUrl,
      learningResourceType: 'Tutorial',
      educationalLevel: t.level,
      teaches: t.teaches,
    },
  ];
  const questions = questionsOf(body, source);
  if (questions.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      inLanguage: page.lang,
      url: page.url,
      mainEntity: questions.map(({ question, answer }) => ({
        '@type': 'Question',
        name: question,
        acceptedAnswer: { '@type': 'Answer', text: answer },
      })),
    });
  }
  return safeJson({ '@context': 'https://schema.org', '@graph': graph });
}

/** Whether a page shows a diagram: every such page needs the script that evens out its lines
 * (.claude/rules/doc-pictures.md). */
const hasDiagram = (body) => /<img[^>]*\.ns\.svg"/.test(body);

function render(page, body, css, script, source) {
  const t = text[page.lang];
  const part = parts[page.part];
  const isTutorial = page.part === 'tutorial';
  const title = isTutorial ? t.title : t.alternativeTitle;
  const description = isTutorial ? t.description : t.alternativeDescription;
  const others = part.langs.filter((lang) => lang !== page.lang);
  const alternates = part.langs
    .map(
      (lang) => `<link rel="alternate" hreflang="${lang}" href="${pageOf(page.part, lang).url}" />`,
    )
    .concat(`<link rel="alternate" hreflang="x-default" href="${pageOf(page.part, 'en').url}" />`)
    .join('\n');
  const langLinks = others
    .map((lang) => {
      const href = `${page.up}${langDir(lang)}` || './';
      return `<a class="lang" href="${href}" hreflang="${lang}" lang="${lang}">${escapeHtml(langNames[lang])}</a>`;
    })
    .join('');
  // The alternative page also leads to the tutorial; the tutorial does not lead to itself.
  const tutorialLink = isTutorial ? '' : `<a href="${page.tutorial}">${escapeHtml(t.tutorial)}</a>`;
  const tutorialFoot = isTutorial
    ? ''
    : ` · <a href="${page.tutorial}">${escapeHtml(t.tutorial)}</a>`;
  const made = isTutorial ? `<p>${escapeHtml(t.made)}</p>\n<p>${t.license}</p>\n` : '';
  return `<!doctype html>
<html lang="${page.lang}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}" />
<link rel="canonical" href="${page.url}" />
${alternates}
<link rel="icon" href="${page.up}logo.svg" type="image/svg+xml" />
<meta property="og:type" content="${part.ogType}" />
<meta property="og:site_name" content="AriadneNSD" />
<meta property="og:title" content="${escapeHtml(title)}" />
<meta property="og:description" content="${escapeHtml(description)}" />
<meta property="og:url" content="${page.url}" />
<meta property="og:image" content="${ogImage}" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:locale" content="${ogLocales[page.lang]}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${escapeHtml(title)}" />
<meta name="twitter:description" content="${escapeHtml(description)}" />
<meta name="twitter:image" content="${ogImage}" />
<script type="application/ld+json">${jsonLd(page, body, title, description, source)}</script>
<style>
${css.trim()}
</style>
</head>
<body>
<header class="top">
<a class="brand" href="${page.app}"><img src="${page.up}logo-large.svg" width="36" height="36" alt="" /><img class="word" src="${page.up}wordmark.svg" width="149" height="19" alt="AriadneNSD" /></a>
<nav class="links"><a href="${page.app}">${escapeHtml(t.editor)}</a>${tutorialLink}<a href="${page.gallery}">${escapeHtml(t.gallery)}</a><a href="${page.manual}">${escapeHtml(t.guide)}</a><a href="${github}">GitHub</a>${langLinks}</nav>
</header>
<main class="article">
${body.trim()}
</main>
<footer class="foot">
${made}<p><a href="${page.app}">${escapeHtml(t.editor)}</a>${tutorialFoot} · <a href="${page.gallery}">${escapeHtml(t.gallery)}</a> · <a href="${page.manual}">${escapeHtml(t.guide)}</a> · <a href="${github}">GitHub</a> · <a href="${page.privacy}">${escapeHtml(t.privacy)}</a></p>
</footer>
${script === '' ? '' : `<script>\n${script.trim()}\n</script>\n`}<!-- Cloudflare Web Analytics: counts page views without cookies. Loaded only on the real site, never on localhost or in tests. -->
<script>
  // ?nocount keeps this browser out of the count, ?count counts it again (06-web 5.2).
  var cfOff = false;
  try {
    var cfKey = 'ariadne-nsd.setting.nocount', cfQuery = new URLSearchParams(location.search);
    if (cfQuery.has('nocount')) localStorage.setItem(cfKey, 'true');
    else if (cfQuery.has('count')) localStorage.removeItem(cfKey);
    cfOff = localStorage.getItem(cfKey) === 'true';
  } catch (e) {}
  // Browsers that ask not to be tracked (Global Privacy Control, Do Not Track) are not counted.
  if (navigator.globalPrivacyControl === true || navigator.doNotTrack === '1') cfOff = true;
  if (!cfOff && /(^|[.])ariadnensd[.]com$/.test(location.hostname)) {
    var cfBeacon = document.createElement('script');
    cfBeacon.type = 'module';
    cfBeacon.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    cfBeacon.setAttribute('data-cf-beacon', '{"token": "b248de05a82341d081728426e6cc5878"}');
    document.body.appendChild(cfBeacon);
  }
</script>
<!-- End Cloudflare Web Analytics -->
</body>
</html>
`;
}

const symbols = await readJson(new URL('symbols.json', generated));
for (const symbol of symbols) checkEntry('symbols.json', symbol, ['files', 'links']);
const examples = await readJson(new URL('gallery.json', galleryGenerated));
for (const example of examples) checkEntry('gallery.json', example, ['name', 'files', 'links']);
const css = await readFile(new URL('pages/style.css', root), 'utf8');
// The diagrams get even lines at any display scale, by the gallery's rule.
const script = [
  await readFile(new URL('../gallery/pages/crisp-lines.js', root), 'utf8'),
  await readFile(new URL('pages/crisp-pictures.js', root), 'utf8'),
].join('\n');

// Renders every page first, so a bad fragment fails before dist/ is touched.
const usedExamples = new Set();
const pagesOut = [];
for (const [partName, part] of Object.entries(parts)) {
  for (const lang of part.langs) {
    const page = pageOf(partName, lang);
    const source = `pages/${part.fragment(lang)}`;
    const fragment = await readFile(new URL(part.fragment(lang), pagesDir), 'utf8');
    if (!fragment.trimStart().startsWith('<h1')) {
      throw new Error(`${source} must start with an <h1>`);
    }
    const filled = fill(fragment, page, source, symbols, examples, usedExamples);
    const body = partName === 'tutorial' ? withToc(filled, page, source) : filled;
    const html = render(page, body, css, hasDiagram(body) ? script : '', source);
    if (html.includes('{{')) throw new Error(`${source}: a "{{" is left in the page`);
    pagesOut.push({ page, html });
  }
}

// Empties dist/ rather than removing it, so a local server started in it keeps serving.
await mkdir(dist, { recursive: true });
for (const name of await readdir(dist)) {
  await rm(new URL(name, dist), { recursive: true, force: true });
}
const tutorialDist = new URL(`${parts.tutorial.folder}/`, dist);
await mkdir(new URL('files/', tutorialDist), { recursive: true });
for (const symbol of symbols) {
  for (const lang of langs) {
    await cp(
      new URL(symbol.files[lang], generated),
      new URL(`files/${symbol.files[lang]}`, tutorialDist),
    );
  }
}
for (const example of usedExamples) {
  for (const lang of langs) {
    await cp(
      new URL(example.files[lang], galleryGenerated),
      new URL(`files/${example.files[lang]}`, tutorialDist),
    );
  }
}
// Each part has its own copy of the logos, so it works wherever the site puts it.
// The tab icon is the small logo, the header the large one (DR-0006: the small one only below 32px).
for (const part of Object.values(parts)) {
  const partDist = new URL(`${part.folder}/`, dist);
  await mkdir(partDist, { recursive: true });
  await cp(
    new URL('2026-10-10-logo-aegean-lady-tiny.svg', diaryAssets),
    new URL('logo.svg', partDist),
  );
  await cp(
    new URL('2026-12-12-logo-aegean-lady-rounded-min.svg', diaryAssets),
    new URL('logo-large.svg', partDist),
  );
  await cp(
    new URL('2026-10-11-wordmark-n1-warm-grey.svg', diaryAssets),
    new URL('wordmark.svg', partDist),
  );
}
for (const { page, html } of pagesOut) {
  await mkdir(new URL('./', new URL(page.out, dist)), { recursive: true });
  await writeFile(new URL(page.out, dist), html);
}
process.stdout.write(
  `tutorial: ${String(symbols.length)} symbols, ${String(usedExamples.size)} gallery examples → ${String(pagesOut.length)} pages (tutorial en, ko, de; structorizer-alternative en, de)\n`,
);
