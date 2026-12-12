// The skill's documents, run as tests (doctest, as for /llms.txt): every ```json example in SKILL.md
// and its references opens with the app's parser and passes the model's JSON Schema, the lists of
// values it names are core's lists, and the files it links to exist.
import { readdirSync, readFileSync } from 'node:fs';

import {
  blockKinds,
  headStyles,
  locales,
  parseModelJson,
  textKinds,
  themeIds,
} from '@ariadne-nsd/core';
import schema from '@ariadne-nsd/core/model.schema.json' with { type: 'json' };
import { Ajv2020 } from 'ajv/dist/2020.js';
import { describe, expect, it } from 'vitest';

import { jsonExamples, modelOf } from './test-support';

const skill = new URL('../plugin/skills/ariadne-nsd/', import.meta.url);
const read = (path: string): string =>
  readFileSync(new URL(path, skill), 'utf8').replaceAll('\r\n', '\n');
const documents = [
  'SKILL.md',
  ...readdirSync(new URL('references/', skill)).map((name) => `references/${name}`),
];
const validate = new Ajv2020({ strict: true }).compile(schema);

/** Values as code, joined with commas, or with commas and a last "or". */
function listed(values: ReadonlyArray<string>, last: 'or' | ','): string {
  const marked = values.map((value) => `\`${value}\``);
  return last === ','
    ? marked.join(', ')
    : `${marked.slice(0, -1).join(', ')} or ${marked.at(-1) ?? ''}`;
}

describe('the skill’s documents (doctest)', () => {
  it('T-1469 · R-SKILL-01: every JSON example in SKILL.md and its references opens and passes the schema, or says why it is not checked', () => {
    let opened = 0;
    let skipped = 0;
    for (const path of documents) {
      for (const example of jsonExamples(read(path))) {
        const at = `${path}:${String(example.line)}`;
        if (example.skip !== null) {
          skipped += 1;
          continue;
        }
        const model = modelOf(example);
        const parsed = parseModelJson(JSON.stringify(model));
        expect(parsed.ok ? '' : `${parsed.reason}: ${parsed.detail}`, at).toBe('');
        expect(validate(model) ? '' : JSON.stringify(validate.errors), at).toBe('');
        opened += 1;
      }
    }
    expect({ opened, skipped }).toEqual({ opened: 7, skipped: 1 });
  });

  it('T-1470 · R-SKILL-01: SKILL.md names core’s lists of values, and its block table has every kind', () => {
    const text = read('SKILL.md');
    expect(text).toContain(`The block kinds are ${listed(blockKinds, ',')}.`);
    expect(text).toContain(`for syntax colors only: ${listed(textKinds, ',')}.`);
    expect(text).toContain(`\`settings.theme\`: ${listed(themeIds, 'or')}.`);
    expect(text).toContain(`\`settings.headStyle\`: ${listed(headStyles, 'or')}.`);
    expect(text).toContain(`\`settings.locale\`: ${listed(locales, 'or')}`);
    const table = text.slice(text.indexOf('| Block | JSON |'));
    const rows = table.slice(0, table.indexOf('\n\n'));
    const kinds = [...rows.matchAll(/"id":"b\d+","kind":"(\w+)"/g)].map((match) => match[1]);
    expect(kinds).toEqual([...blockKinds]);
  });

  it('T-1471 · R-SKILL-01: SKILL.md has the front matter a skill needs, and every file it links to exists', () => {
    const text = read('SKILL.md');
    const frontMatter = /^---\n([\s\S]*?)\n---\n/.exec(text)?.[1] ?? '';
    expect(/^name: (.+)$/m.exec(frontMatter)?.[1]).toBe('ariadne-nsd');
    const description = /^description: (.+)$/m.exec(frontMatter)?.[1] ?? '';
    expect(description.length).toBeGreaterThan(100);
    expect(description.length).toBeLessThanOrEqual(1024);
    for (const path of documents) {
      const base = new URL(path, skill);
      for (const [, target = ''] of read(path).matchAll(/\]\(([^)#:]+\.md)\)/g)) {
        expect(() => readFileSync(new URL(target, base)), `${path} → ${target}`).not.toThrow();
      }
    }
  });
});
