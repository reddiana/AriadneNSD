// Making an HTML element. The editor also runs inside Obsidian, whose community plugin review asks
// for its own `createEl` in place of `document.createElement`; that function does not exist on the
// web, so the code both share makes elements by their namespace, as it already does for SVG.

const htmlNamespace = 'http://www.w3.org/1999/xhtml';

/** A new element of `document`, the same as `document.createElement(tag)` gives. */
export function createHtmlElement<Tag extends keyof HTMLElementTagNameMap>(
  document: Document,
  tag: Tag,
): HTMLElementTagNameMap[Tag] {
  return document.createElementNS(htmlNamespace, tag) as HTMLElementTagNameMap[Tag];
}
