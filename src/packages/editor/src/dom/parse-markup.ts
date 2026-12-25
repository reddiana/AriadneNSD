// Turns the markup the renderer and the overlay write into elements. It parses in a document of
// its own (`DOMParser`), where nothing loads or runs, and never assigns `innerHTML`: Obsidian's
// community plugin review rejects that (04-obsidian-plugin 6).

/** The top elements of `markup`, moved into `document`. The parser is the page's own (HTML). */
export function parseMarkup(document: Document, markup: string): Element[] {
  const parsed = new DOMParser().parseFromString(markup, 'text/html');
  return [...parsed.body.children].map((element) => document.adoptNode(element));
}

/** The elements of SVG `markup` without an `<svg>` of its own, moved into `document`. */
export function parseSvgParts(document: Document, markup: string): Element[] {
  const [svg] = parseMarkup(document, `<svg xmlns="http://www.w3.org/2000/svg">${markup}</svg>`);
  return svg === undefined ? [] : [...svg.children];
}
