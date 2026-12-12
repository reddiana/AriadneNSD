// Builds the algorithm gallery (M70, option G3; one page per algorithm, M113) into dist/: the
// English list page dist/index.html (/gallery/), the Korean one dist/ko/index.html (/gallery/ko/)
// and the German one dist/de/index.html (/gallery/de/), the same split as the user guide
// (DR-0020), and for every entry its own page <list page>/<id>/index.html (/gallery/kmp/,
// /gallery/ko/kmp/ ...) so a search for "Struktogramm Bubblesort" finds it. A list of the
// algorithms on the left, the selected diagram large on the right.
//
// The entries come from generated/gallery.json and the pictures from generated/*.ns.svg, which
// `pnpm --filter @ariadne-nsd/web gallery-images` writes. They are read here at build time, so a
// regenerated diagram flows through without touching this script.
import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';

const root = new URL('./', import.meta.url);
const dist = new URL('dist/', root);
const generated = new URL('generated/', root);
const diaryAssets = new URL('../../../diary/assets/', root);

/** The site's address, for the Open Graph tags (they need absolute URLs). */
const site = 'https://ariadnensd.com';
const github = 'https://github.com/reddiana/AriadneNSD';
/** Selected when the address has no hash (or one that names no entry). */
const defaultId = 'bubble-sort';
const categories = ['school', 'classic', 'hard', 'fun'];
/** The page languages, English first; each page links to the others under these names. */
const langs = ['en', 'ko', 'de'];
const langNames = { en: 'English', ko: '한국어', de: 'Deutsch' };
const ogLocales = { en: 'en_US', ko: 'ko_KR', de: 'de_DE' };

/** A sentence for the meta description: `what` may or may not end with its own period. */
const sentence = (what) => {
  const trimmed = what.trim();
  return /[.!?。]$/.test(trimmed) ? trimmed : `${trimmed}.`;
};

const text = {
  en: {
    title: 'Algorithm Gallery',
    description: (n) =>
      `${n} algorithms, from bubble sort to Raft, drawn as Nassi–Shneiderman diagrams. Open any of them in the AriadneNSD editor and change it.`,
    lead: (n) =>
      `${n} algorithms, from bubble sort to Raft, drawn as Nassi–Shneiderman diagrams (NS diagrams). Open any of them in the editor and change it.`,
    category: {
      school: 'For the classroom',
      classic: 'Classics',
      hard: 'The hard ones',
      fun: 'For fun',
    },
    listLabel: 'Algorithms',
    pick: 'Algorithm',
    keys: '↑ ↓ to browse',
    open: 'Open in editor',
    download: 'Download .ns.svg',
    about:
      'An .ns.svg file is a picture that shows anywhere, and AriadneNSD opens it again for editing.',
    wide: 'Wide diagram: scroll sideways.',
    alt: (name) => `${name}, as a Nassi–Shneiderman diagram`,
    heading: (name) => `${name} as a Nassi–Shneiderman diagram`,
    entryDescription: (name, what) =>
      `${name} as a Nassi–Shneiderman diagram (NS chart): ${sentence(what)} Open it in the editor and change it, or download it as a picture.`,
    how: 'How it works',
    editor: 'Editor',
    guide: 'User guide',
    tutorial: 'Tutorial',
    privacy: 'Privacy',
    made: 'Every diagram here was drawn with AriadneNSD, a free NS diagram editor.',
  },
  ko: {
    title: '알고리즘 갤러리',
    description: (n) =>
      `버블 정렬부터 Raft까지 알고리즘 ${n}개를 NS 차트(Nassi–Shneiderman 다이어그램)로 그렸습니다. 어느 것이든 AriadneNSD 편집기에서 열어 고쳐 볼 수 있습니다.`,
    lead: (n) =>
      `버블 정렬부터 Raft까지 알고리즘 ${n}개를 NS 차트(Nassi–Shneiderman 다이어그램)로 그렸습니다. 어느 것이든 편집기에서 열어 고쳐 볼 수 있습니다.`,
    category: { school: '수업용', classic: '고전', hard: '어려운 것', fun: '재미' },
    listLabel: '알고리즘',
    pick: '알고리즘',
    keys: '↑ ↓ 로 넘겨 보기',
    open: '편집기에서 열기',
    download: '.ns.svg 받기',
    about:
      '.ns.svg 파일은 어디서나 보이는 그림이면서, AriadneNSD에서 다시 열어 편집할 수 있습니다.',
    wide: '넓은 그림: 옆으로 스크롤해 보세요.',
    alt: (name) => `${name}의 NS 차트`,
    heading: (name) => `${name} NS 차트`,
    entryDescription: (name, what) =>
      `NS 차트로 그린 ${name}: ${sentence(what)} 편집기에서 열어 고치거나 그림으로 받으세요.`,
    how: '이렇게 동작합니다',
    editor: '편집기',
    guide: '사용법',
    tutorial: '튜토리얼',
    privacy: '개인정보 처리방침',
    made: '여기의 그림은 모두 무료 NS 차트 편집기 AriadneNSD로 그렸습니다.',
  },
  de: {
    title: 'Algorithmengalerie',
    description: (n) =>
      `${n} Algorithmen, von Bubblesort bis Raft, als Struktogramme (Nassi-Shneiderman-Diagramme) gezeichnet. Öffnen Sie einen beliebigen davon im Editor AriadneNSD und passen Sie ihn an.`,
    lead: (n) =>
      `${n} Algorithmen, von Bubblesort bis Raft, als Struktogramme (Nassi-Shneiderman-Diagramme) gezeichnet. Öffnen Sie einen beliebigen davon im Editor und passen Sie ihn an.`,
    category: {
      school: 'Für den Unterricht',
      classic: 'Klassiker',
      hard: 'Anspruchsvoll',
      fun: 'Zum Spaß',
    },
    listLabel: 'Algorithmen',
    pick: 'Algorithmus',
    keys: '↑ ↓ zum Blättern',
    open: 'Im Editor öffnen',
    download: '.ns.svg herunterladen',
    about:
      'Eine .ns.svg-Datei ist ein Bild, das überall angezeigt wird, und AriadneNSD öffnet sie wieder zum Bearbeiten.',
    wide: 'Breites Diagramm: seitlich scrollen.',
    alt: (name) => `${name} als Struktogramm`,
    heading: (name) => `${name} als Struktogramm`,
    entryDescription: (name, what) =>
      `${name} als Struktogramm (Nassi-Shneiderman-Diagramm): ${sentence(what)} Im Editor öffnen und anpassen oder als Bild herunterladen.`,
    how: 'So funktioniert es',
    editor: 'Editor',
    guide: 'Benutzerhandbuch',
    tutorial: 'Anleitung',
    privacy: 'Datenschutz',
    made: 'Alle Diagramme hier wurden mit AriadneNSD gezeichnet, einem kostenlosen Struktogramm-Editor.',
  },
};

/** The folder of a language's pages under /gallery/. */
const langDir = (lang) => (lang === 'en' ? '' : `${lang}/`);

/**
 * Where a page sits, relative paths from it, and its absolute address. A list page (no `entry`)
 * is /gallery/, /gallery/ko/ or /gallery/de/ and shows the default entry; an algorithm page is
 * <list page>/<id>/ and one level deeper, so every relative path gets one more `../`.
 */
function pageOf(lang, entry) {
  const up = '../'.repeat((lang === 'en' ? 0 : 1) + (entry === undefined ? 0 : 1));
  const guide = lang === 'en' ? '' : `${lang}/`;
  return {
    lang,
    entry,
    out: `${langDir(lang)}${entry === undefined ? '' : `${entry.id}/`}index.html`,
    up,
    app: `${up}../`,
    manual: `${up}../manual/${guide}`,
    tutorial: `${up}../tutorial/${guide}`,
    privacy: `${up}../privacy/${guide}`,
    url: `${site}/gallery/${langDir(lang)}${entry === undefined ? '' : `${entry.id}/`}`,
  };
}

/** The absolute address of the page of `entry` (or the list page) in `lang`. */
const urlOf = (lang, entry) => pageOf(lang, entry).url;

/** The relative address of the list page in `lang` from `page`. */
const pathTo = (page, lang) => `${page.up}${langDir(lang)}` || './';

/** The relative address of an algorithm page in the language of `page`: its sibling folder. */
const entryHref = (page, id) => `${page.entry === undefined ? '' : '../'}${id}/`;

const escapeHtml = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

/** Reads gallery.json and fails loudly on an entry the page cannot show. */
async function readEntries() {
  const entries = JSON.parse(await readFile(new URL('gallery.json', generated), 'utf8'));
  if (!Array.isArray(entries) || entries.length === 0)
    throw new Error('gallery.json has no entries');
  for (const entry of entries) {
    if (!categories.includes(entry.category)) {
      throw new Error(`gallery.json: ${entry.id} has an unknown category "${entry.category}"`);
    }
    for (const lang of langs) {
      for (const field of ['name', 'what', 'files', 'links']) {
        if (typeof entry[field]?.[lang] !== 'string') {
          throw new Error(`gallery.json: ${entry.id} has no ${field}.${lang}`);
        }
      }
      if (entry.how !== undefined && typeof entry.how[lang] !== 'string') {
        throw new Error(`gallery.json: ${entry.id} has how but no how.${lang}`);
      }
      if (typeof entry.sizes?.[lang]?.width !== 'number') {
        throw new Error(`gallery.json: ${entry.id} has no sizes.${lang}`);
      }
    }
  }
  if (!entries.some((entry) => entry.id === defaultId)) {
    throw new Error(`gallery.json has no ${defaultId} (the default entry)`);
  }
  return entries;
}

/** JSON for a <script type="application/ld+json">: `<` is escaped so text cannot close the tag. */
const safeJson = (value) =>
  JSON.stringify(value)
    .replaceAll('<', '\\u003c')
    .replaceAll('\u2028', '\\u2028')
    .replaceAll('\u2029', '\\u2029');

/** Structured data of what the page shows: the list of algorithms, or one diagram and its trail. */
function jsonLd(page, entries, first, t) {
  const context = 'https://schema.org';
  if (page.entry === undefined) {
    return safeJson({
      '@context': context,
      '@type': 'CollectionPage',
      '@id': `${page.url}#page`,
      name: t.title,
      description: t.description(entries.length),
      url: page.url,
      inLanguage: page.lang,
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: entries.length,
        itemListElement: entries.map((entry, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: entry.name[page.lang],
          url: urlOf(page.lang, entry),
        })),
      },
    });
  }
  const name = t.heading(first.name[page.lang]);
  const listUrl = urlOf(page.lang, undefined);
  return safeJson({
    '@context': context,
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${page.url}#page`,
        url: page.url,
        name,
        inLanguage: page.lang,
        primaryImageOfPage: { '@id': `${page.url}#diagram` },
        breadcrumb: { '@id': `${page.url}#breadcrumb` },
      },
      {
        '@type': 'ImageObject',
        '@id': `${page.url}#diagram`,
        contentUrl: `${site}/gallery/files/${first.files[page.lang]}`,
        name,
        description: first.what[page.lang],
        encodingFormat: 'image/svg+xml',
        inLanguage: page.lang,
        width: first.sizes[page.lang].width,
        height: first.sizes[page.lang].height,
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${page.url}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: t.title, item: listUrl },
          { '@type': 'ListItem', position: 2, name: first.name[page.lang], item: page.url },
        ],
      },
    ],
  });
}

function render(page, entries, css, script) {
  const t = text[page.lang];
  const n = entries.length;
  const groups = categories
    .map((category) => ({ category, items: entries.filter((e) => e.category === category) }))
    .filter((group) => group.items.length > 0);

  const item = (entry) => {
    const size = entry.sizes[page.lang];
    const how = entry.how?.[page.lang];
    return `<li><a href="${escapeHtml(entryHref(page, entry.id))}" data-id="${escapeHtml(entry.id)}" data-what="${escapeHtml(entry.what[page.lang])}"${how === undefined ? '' : ` data-how="${escapeHtml(how)}"`} data-file="${page.up}files/${escapeHtml(entry.files[page.lang])}" data-link="${escapeHtml(entry.links[page.lang])}" data-w="${String(size.width)}" data-h="${String(size.height)}">${escapeHtml(entry.name[page.lang])}</a></li>`;
  };
  const list = groups
    .map(
      ({ category, items }) =>
        `<h2>${escapeHtml(t.category[category])}</h2>\n<ul>\n${items.map(item).join('\n')}\n</ul>`,
    )
    .join('\n');
  const options = groups
    .map(
      ({ category, items }) =>
        `<optgroup label="${escapeHtml(t.category[category])}">${items
          .map(
            (entry) =>
              `<option value="${escapeHtml(entry.id)}">${escapeHtml(entry.name[page.lang])}</option>`,
          )
          .join('')}</optgroup>`,
    )
    .join('');

  const algorithm = page.entry !== undefined;
  const first = page.entry ?? entries.find((entry) => entry.id === defaultId);
  const firstName = first.name[page.lang];
  const firstSize = first.sizes[page.lang];
  const firstFile = `${page.up}files/${first.files[page.lang]}`;
  const firstHow = first.how?.[page.lang];
  const pageTitle = `${algorithm ? t.heading(firstName) : t.title} – AriadneNSD`;
  const description = algorithm
    ? t.entryDescription(firstName, first.what[page.lang])
    : t.description(n);
  const ogImage = `${site}/gallery/og-image.png`;
  const others = langs.filter((lang) => lang !== page.lang);
  const alternates = langs
    .map((lang) => `<link rel="alternate" hreflang="${lang}" href="${urlOf(lang, page.entry)}" />`)
    .concat(`<link rel="alternate" hreflang="x-default" href="${urlOf('en', page.entry)}" />`)
    .join('\n');
  const langLinks = others
    .map((lang) => {
      const base = pathTo(page, lang);
      const href = algorithm ? `${base}${first.id}/` : base;
      return `<a class="lang" href="${href}" hreflang="${lang}" lang="${lang}" data-base="${base}">${escapeHtml(langNames[lang])}</a>`;
    })
    .join('');
  const listHref = algorithm ? '../' : './';
  const heading = algorithm ? 'h1' : 'h2';

  return `<!doctype html>
<html lang="${page.lang}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(pageTitle)}</title>
<meta name="description" content="${escapeHtml(description)}" />
<link rel="canonical" href="${page.url}" />
${alternates}
<link rel="icon" href="${page.up}logo.svg" type="image/svg+xml" />
<meta property="og:type" content="website" />
<meta property="og:site_name" content="AriadneNSD" />
<meta property="og:title" content="${escapeHtml(pageTitle)}" />
<meta property="og:description" content="${escapeHtml(description)}" />
<meta property="og:url" content="${page.url}" />
<meta property="og:image" content="${ogImage}" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:locale" content="${ogLocales[page.lang]}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${escapeHtml(pageTitle)}" />
<meta name="twitter:description" content="${escapeHtml(description)}" />
<meta name="twitter:image" content="${ogImage}" />
<script type="application/ld+json">${jsonLd(page, entries, first, t)}</script>
<style>
${css.trim()}
</style>
</head>
<body>
<header class="top">
<a class="brand" href="${page.app}"><img src="${page.up}logo-large.svg" width="36" height="36" alt="" /><img class="word" src="${page.up}wordmark.svg" width="149" height="19" alt="AriadneNSD" /></a>
<nav class="links"><a href="${page.app}">${escapeHtml(t.editor)}</a><a href="${page.manual}">${escapeHtml(t.guide)}</a><a href="${page.tutorial}">${escapeHtml(t.tutorial)}</a><a href="${github}">GitHub</a>${langLinks}</nav>
</header>
<div class="intro${algorithm ? ' crumb' : ''}" id="intro">
${algorithm ? `<p><a href="${listHref}">${escapeHtml(t.title)}</a></p>` : `<h1>${escapeHtml(t.title)}</h1>\n<p class="lead">${escapeHtml(t.lead(n))}</p>`}
</div>
<div class="split">
<nav class="list" aria-label="${escapeHtml(t.listLabel)}">
${list}
<p class="keys" aria-hidden="true">${escapeHtml(t.keys)}</p>
</nav>
<main class="view" data-list="${listHref}">
<label class="pick"><span>${escapeHtml(t.pick)}</span><select>${options}</select></label>
<div class="head">
<${heading} id="name">${escapeHtml(algorithm ? t.heading(firstName) : firstName)}</${heading}>
<p id="what">${escapeHtml(first.what[page.lang])}</p>
</div>
<div class="actions">
<a id="open" class="button fill" href="${escapeHtml(first.links[page.lang])}">${escapeHtml(t.open)}</a>
<a id="download" class="button" href="${escapeHtml(firstFile)}" download="${escapeHtml(first.id)}.ns.svg">${escapeHtml(t.download)}</a>
</div>
<p class="wide-note" id="wide" hidden>${escapeHtml(t.wide)}</p>
<div class="pic" id="pic" tabindex="0">
<img id="diagram" src="${escapeHtml(firstFile)}" width="${String(firstSize.width)}" height="${String(firstSize.height)}" alt="${escapeHtml(t.alt(first.name[page.lang]))}" />
</div>
<section class="how" id="how"${firstHow === undefined ? ' hidden' : ''}>
<h2>${escapeHtml(t.how)}</h2>
<p id="how-text">${escapeHtml(firstHow ?? '')}</p>
</section>
<p class="about">${escapeHtml(t.about)}</p>
</main>
</div>
<footer class="foot">
<p>${escapeHtml(t.made)}</p>
<p><a href="${page.app}">${escapeHtml(t.editor)}</a> · <a href="${page.manual}">${escapeHtml(t.guide)}</a> · <a href="${page.tutorial}">${escapeHtml(t.tutorial)}</a> · <a href="${github}">GitHub</a> · <a href="${page.privacy}">${escapeHtml(t.privacy)}</a></p>
</footer>
<script>
const galleryText = ${JSON.stringify({
    title: t.title,
    lead: t.lead(n),
    suffix: ' – AriadneNSD',
    heading: t.heading('{name}'),
    alt: t.alt('{name}'),
    defaultId,
  })};
${script.trim()}
</script>
<!-- Cloudflare Web Analytics: counts page views without cookies. Loaded only on the real site, never on localhost or in tests. -->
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

const entries = await readEntries();
const css = await readFile(new URL('pages/style.css', root), 'utf8');
const script = [
  await readFile(new URL('pages/crisp-lines.js', root), 'utf8'),
  await readFile(new URL('pages/gallery.js', root), 'utf8'),
].join('\n');

// Empties dist/ rather than removing it, so a local server started in it keeps serving.
await mkdir(dist, { recursive: true });
for (const name of await readdir(dist)) {
  await rm(new URL(name, dist), { recursive: true, force: true });
}
for (const folder of ['files/']) {
  await mkdir(new URL(folder, dist), { recursive: true });
}
for (const entry of entries) {
  for (const lang of langs) {
    const file = entry.files[lang];
    await cp(new URL(file, generated), new URL(`files/${file}`, dist));
  }
}
// The tab icon is the small logo, the header the large one (DR-0006: the small one only below 32px).
await cp(new URL('2026-10-10-logo-aegean-lady-tiny.svg', diaryAssets), new URL('logo.svg', dist));
await cp(
  new URL('2026-12-12-logo-aegean-lady-rounded-min.svg', diaryAssets),
  new URL('logo-large.svg', dist),
);
await cp(
  new URL('2026-10-11-wordmark-n1-warm-grey.svg', diaryAssets),
  new URL('wordmark.svg', dist),
);
await cp(new URL('pages/og-image.png', root), new URL('og-image.png', dist));
let count = 0;
for (const lang of langs) {
  const listed = [undefined, ...entries];
  for (const entry of listed) {
    const page = pageOf(lang, entry);
    await mkdir(new URL('./', new URL(page.out, dist)), { recursive: true });
    await writeFile(new URL(page.out, dist), render(page, entries, css, script));
    count += 1;
  }
}
process.stdout.write(
  `gallery: ${String(entries.length)} entries → ${String(count)} pages (a list page and an algorithm page per entry, in en, ko and de)\n`,
);
