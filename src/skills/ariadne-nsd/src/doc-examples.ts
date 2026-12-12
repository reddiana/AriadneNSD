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
      version: 3,
      settings: { textKind: 'plain', theme: 'default', headStyle: 'title', locale: 'en' },
      diagrams: [{ id: 'd1', body: [value] }],
      view: { folded: [], opened: [], bands: true, resultSymbol: '←' },
    };
  }
  throw new Error(`line ${String(example.line)}: not a model or a block`);
}
