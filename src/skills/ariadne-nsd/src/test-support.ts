// What the skill's tests share: an example model and the fonts read from the fonts package.
import { blockFont } from '@ariadne-nsd/fonts';
import { createNodeSubsetter, readFontFile } from '@ariadne-nsd/fonts/node';

import type { SaveFonts } from './engine';

/** The guide's example (/llms.txt): one Method with a counting While, an If and an empty branch. */
export const maxModel =
  '{"format":"ariadne-nsd","version":6,"settings":{"textKind":"plain","theme":"default","headStyle":"title","locale":"en"},"diagrams":[{"id":"d1","head":{"kind":"method","text":"max(a, n)"},"body":[{"id":"b1","kind":"process","text":"m = a[0]"},{"id":"b2","kind":"while","text":"for i = 1 to n - 1","body":[{"id":"b3","kind":"if","text":"a[i] > m","yes":{"id":"r1","body":[{"id":"b4","kind":"process","text":"m = a[i]"}]},"no":{"id":"r2","body":[{"id":"b5","kind":"process","text":""}]}}]},{"id":"b6","kind":"process","text":"return m"}]}],"view":{"folded":[],"opened":[],"bands":true,"comments":true,"resultSymbol":"←"}}';

/** The block font and the subsetter, read as the bundle unpacks them, from the fonts package. */
export async function nodeFonts(): Promise<SaveFonts> {
  return { ttf: await readFontFile(blockFont.files.ttf), subsetter: await createNodeSubsetter() };
}

// The ```json examples of the skills' documents (doctest): found in the text, and the model each
// stands for. Used by the tests of both skill folders (skill-doc.test.ts, lite.test.ts).

export type Example = {
  readonly line: number;
  readonly text: string;
  readonly skip: string | null;
};

/** The ```json blocks of a text, with the reason when the line before says to skip it. */
export function jsonExamples(text: string): Example[] {
  const lines = text.split('\n');
  const examples: Example[] = [];
  for (let index = 0; index < lines.length; index += 1) {
    if (lines[index]?.trim() !== '```json') {
      continue;
    }
    const end = lines.findIndex((line, at) => at > index && line.trim() === '```');
    const before = [...lines.slice(0, index)].reverse().find((line) => line.trim() !== '') ?? '';
    const skip = /<!-- doctest: skip: (.+?) -->/.exec(before)?.[1] ?? null;
    examples.push({ line: index + 1, text: lines.slice(index + 1, end).join('\n'), skip });
    index = end;
  }
  return examples;
}

/** The model an example stands for: itself, or a model around a single block. */
export function modelOf(example: Example): unknown {
  const value = JSON.parse(example.text) as Record<string, unknown>;
  if ('format' in value) {
    return value;
  }
  if ('kind' in value) {
    return {
      format: 'ariadne-nsd',
      version: 6,
      settings: { textKind: 'plain', theme: 'default', headStyle: 'title', locale: 'en' },
      diagrams: [{ id: 'd1', body: [value] }],
      view: { folded: [], opened: [], bands: true, comments: true, resultSymbol: '←' },
    };
  }
  throw new Error(`line ${String(example.line)}: not a model or a block`);
}
