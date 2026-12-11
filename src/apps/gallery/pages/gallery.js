/* global document, window, history, location, DOMParser, galleryText, snapCrispStrokes -- runs in the browser (the gallery page); build.mjs puts galleryText and crisp-lines.js before it */
// The algorithm gallery (M70, option G3; one page per algorithm, M113): picks an entry from the
// list, shows its diagram and links. Every entry has its own page (/gallery/kmp/) that works
// without this script; a click or key here only swaps the picture and texts and puts the entry
// page's address into the history, fast. An old link with a hash (/gallery/#kmp) is sent on to
// the entry's page.
// The build inlines this file at the end of <body>, so the right picture is the first one asked for.
// The picture is the .ns.svg itself, put into the page rather than shown as an <img>, so its lines
// can be snapped to whole device pixels at the display scale like in the editor (M88,
// crisp-lines.js). The <img> is only the fallback when the file cannot be read.
const links = [...document.querySelectorAll('.list a[data-id]')];
const select = document.querySelector('.pick select');
const picture = document.getElementById('diagram');
const pic = document.getElementById('pic');
const wide = document.getElementById('wide');
const whatEl = document.getElementById('what');
const open = document.getElementById('open');
const download = document.getElementById('download');
const howSection = document.getElementById('how');
const howText = document.getElementById('how-text');
const intro = document.getElementById('intro');
const view = document.querySelector('.view');
const langLinks = [...document.querySelectorAll('.links .lang')];

// The page's relative addresses are right for the address it was opened at, not for the entry
// page the history moves it to (one folder deeper than a list page), so they become absolute.
const absolute = (address) => new URL(address, location.href).href;
for (const a of document.querySelectorAll('a[href]')) {
  if (!a.getAttribute('href').startsWith('#'))
    a.setAttribute('href', absolute(a.getAttribute('href')));
}
for (const a of links) a.dataset.file = absolute(a.dataset.file);
for (const a of langLinks) a.dataset.base = absolute(a.dataset.base);
const listUrl = absolute(view.dataset.list);

const byId = (id) => links.find((a) => a.dataset.id === id);
const pathOf = (address) =>
  new URL(address).pathname.replace(/index\.html$/, '').replace(/\/?$/, '/');
/** The entry whose page is the address, or undefined on a list page (which shows the default entry). */
const entryAt = (address) => links.find((a) => pathOf(a.href) === pathOf(address));
/** The entry an old #hash link names, if any. */
const entryOfHash = () => {
  try {
    return byId(decodeURIComponent(location.hash.slice(1)));
  } catch {
    return undefined;
  }
};
const redirectHash = () => {
  const named = entryOfHash();
  if (named !== undefined) location.replace(named.href);
  return named !== undefined;
};

let current = null;
/** 'entry' on an algorithm page (its heading is the h1), 'list' on a list page showing the default entry. */
let mode = intro.classList.contains('crumb') ? 'entry' : 'list';
let nameEl = document.getElementById('name');
/** The diagram shown in the page (an <svg>), or null while there is none or the <img> shows it. */
let inline = null;
let shownWidth = picture.width;
const texts = new Map();
picture.hidden = true;

/** The text of a diagram file, read once. */
function readDiagram(file) {
  if (!texts.has(file)) {
    const text = fetch(file).then((response) => {
      if (!response.ok) throw new Error(`${file}: ${String(response.status)}`);
      return response.text();
    });
    texts.set(file, text);
    text.catch(() => texts.delete(file));
  }
  return texts.get(file);
}

/** Shows the diagram's own <svg> in the page, with its lines snapped to the display scale. */
function showInline(text, alt) {
  const parsed = new DOMParser().parseFromString(text, 'image/svg+xml').documentElement;
  if (parsed.localName !== 'svg' || parsed.namespaceURI !== 'http://www.w3.org/2000/svg') {
    throw new Error('not an SVG file');
  }
  const svg = document.importNode(parsed, true);
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', alt);
  snapCrispStrokes(svg, window.devicePixelRatio);
  if (inline === null) picture.after(svg);
  else inline.replaceWith(svg);
  inline = svg;
  picture.hidden = true;
}

/** Shows the file as an <img> when it cannot be put into the page. */
function showImage(file) {
  inline?.remove();
  inline = null;
  picture.hidden = false;
  picture.src = file;
}

// The display scale changes with the browser zoom and when the window moves to another screen.
function watchScale() {
  window.matchMedia(`(resolution: ${String(window.devicePixelRatio)}dppx)`).addEventListener(
    'change',
    () => {
      if (inline !== null) snapCrispStrokes(inline, window.devicePixelRatio);
      watchScale();
    },
    { once: true },
  );
}
watchScale();

/** Turns the page into a list page or an algorithm page: the intro, the heading's level, the title. */
function setMode(next) {
  if (next !== mode) {
    mode = next;
    const heading = document.createElement(mode === 'entry' ? 'h1' : 'h2');
    heading.id = 'name';
    nameEl.replaceWith(heading);
    nameEl = heading;
    intro.replaceChildren();
    if (mode === 'entry') {
      const back = document.createElement('a');
      back.href = listUrl;
      back.textContent = galleryText.title;
      const line = document.createElement('p');
      line.append(back);
      intro.append(line);
    } else {
      const title = document.createElement('h1');
      title.textContent = galleryText.title;
      const lead = document.createElement('p');
      lead.className = 'lead';
      lead.textContent = galleryText.lead;
      intro.append(title, lead);
    }
    intro.classList.toggle('crumb', mode === 'entry');
  }
  if (current !== null) showTexts(current);
}

/** The texts that depend on the mode and the entry; the language switch keeps the entry. */
function showTexts(link) {
  const name = link.textContent;
  nameEl.textContent = mode === 'entry' ? galleryText.heading.replace('{name}', name) : name;
  document.title =
    mode === 'entry'
      ? `${galleryText.heading.replace('{name}', name)}${galleryText.suffix}`
      : `${galleryText.title}${galleryText.suffix}`;
  for (const a of langLinks) {
    a.setAttribute(
      'href',
      mode === 'entry' ? `${a.dataset.base}${link.dataset.id}/` : a.dataset.base,
    );
  }
}

function show(link) {
  if (link === current) return;
  current = link;
  const { id, what, how, file, link: share, w, h } = link.dataset;
  for (const a of links) {
    if (a === link) a.setAttribute('aria-current', 'true');
    else a.removeAttribute('aria-current');
  }
  select.value = id;
  showTexts(link);
  whatEl.textContent = what;
  howText.textContent = how ?? '';
  howSection.hidden = how === undefined;
  open.href = share;
  download.href = file;
  download.setAttribute('download', `${id}.ns.svg`);
  const alt = galleryText.alt.replace('{name}', link.textContent);
  picture.alt = alt;
  picture.width = Number(w);
  picture.height = Number(h);
  shownWidth = Number(w);
  readDiagram(file)
    .then((text) => {
      if (current === link) showInline(text, alt);
    })
    .catch(() => {
      if (current === link) showImage(file);
    });
  pic.scrollLeft = 0;
  updateWide();
  // Keep the selected entry visible in a list that scrolls on its own.
  link.scrollIntoView({ block: 'nearest' });
}

function updateWide() {
  wide.hidden = shownWidth <= pic.clientWidth;
}

/** Selects an entry from a click or key: the address follows without adding history on every key. */
function choose(link, { push }) {
  if (link === undefined) return;
  if (mode !== 'entry' || link !== current) {
    if (push) history.pushState(null, '', link.href);
    else history.replaceState(null, '', link.href);
  }
  show(link);
  setMode('entry');
}

/** Shows what the address names: an entry's page, or the list page with the default entry. */
function showAddress() {
  const entry = entryAt(location.href);
  show(entry ?? byId(galleryText.defaultId));
  setMode(entry === undefined ? 'list' : 'entry');
}

for (const a of links) {
  a.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    choose(a, { push: true });
  });
  // Fetch the picture early while the pointer rests on the entry.
  a.addEventListener(
    'pointerenter',
    () => {
      const hint = document.createElement('link');
      hint.rel = 'prefetch';
      hint.href = a.dataset.file;
      document.head.append(hint);
    },
    { once: true },
  );
}

select.addEventListener('change', () => {
  choose(byId(select.value), { push: true });
});

window.addEventListener('hashchange', redirectHash);
window.addEventListener('popstate', showAddress);
window.addEventListener('resize', updateWide);

// ↑ ↓ (and Home, End) move through the list, from the list or from nowhere in particular. Inside
// the picture the keys scroll it, and in the select they belong to the select.
document.addEventListener('keydown', (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const target = event.target;
  const inList = target instanceof window.Element && target.closest('.list') !== null;
  if (!inList && target !== document.body) return;
  const index = links.indexOf(current);
  let next;
  if (event.key === 'ArrowDown') next = links[Math.min(index + 1, links.length - 1)];
  else if (event.key === 'ArrowUp') next = links[Math.max(index - 1, 0)];
  else if (event.key === 'Home' && inList) next = links[0];
  else if (event.key === 'End' && inList) next = links[links.length - 1];
  else return;
  event.preventDefault();
  choose(next, { push: false });
  if (inList) next.focus();
});

if (!redirectHash()) showAddress();
