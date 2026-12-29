// Builds the design study M123 from the template and the real editor's screen.
//   1. Copy `…-study.capture.tsx` to src/packages/editor/src/ui/zz-capture.test.tsx and, in
//      src/packages/editor, run: CAPTURE_DIR=<folder> npx vitest run src/ui/zz-capture.test.tsx
//      (then delete the copy).
//   2. node 2026-12-29-warning-toast-study.mjs <folder>
import { readFileSync, writeFileSync } from 'node:fs';

const folder = process.argv[2];
const here = (name) => new URL(name, import.meta.url);
const read = (name) => readFileSync(`${folder}/${name}`, 'utf8');

// The page shows the app in boxes: a box is the "window" (container queries), and high contrast is
// a class of the box, not the setting of the OS.
const boxed = (css) =>
  css
    .replace(/@media \((max-width: \d+px)\)/g, '@container app ($1)')
    .replace(/@media \(prefers-contrast: more\)/g, '.hc');

const names = { maze: '미로 찾기.ns.svg', 'merge-sort': '병합 정렬.ns.svg', 'vending-machine': '자판기.ns.svg' };
const screens = ['maze', 'merge-sort', 'vending-machine']
  .map((id) => {
    const html = read(`${id}.html`)
      .replace(/<style>[\s\S]*?<\/style>/, '')
      .replace('ans-focus-flash', '')
      .replaceAll('test.ns.svg', names[id])
      .replace('--ans-ui-font: sans-serif', "--ans-ui-font: system-ui, 'Malgun Gothic', sans-serif");
    return `<template id="screen-${id}">${html}</template>`;
  })
  .join('\n');

const page = readFileSync(here('2026-12-29-warning-toast-study.template.html'), 'utf8')
  .replace('/*APP-CSS*/', () => boxed(read('chrome.css') + read('editor.css')))
  .replace('<!--SCREENS-->', () => screens);
writeFileSync(here('2026-12-29-warning-toast-study.html'), page);
console.log(`${Math.round(page.length / 1024)} KB`);
