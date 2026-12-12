// The lite skill (lite/, plugin ariadne-nsd-lite) for the Anthropic Directory, which takes scripts
// only from Verified organizations: instructions only, no nsd.mjs. Claude makes the uncompressed
// #ns1.u. link itself, so its documents are tested here: the plugin holds no program, the parts it
// shares with the full skill are the same text, and its examples and links open in the app.
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { parseModelJson } from '@ariadne-nsd/core';
import schema from '@ariadne-nsd/core/model.schema.json' with { type: 'json' };
import { browserDeflate, readShareLink } from '@ariadne-nsd/web/share-link';
import { Ajv2020 } from 'ajv/dist/2020.js';
import { describe, expect, it } from 'vitest';

import { files } from '../scripts/zip-skill.mjs';
import { jsonExamples, modelOf } from './test-support';

const pkg = fileURLToPath(new URL('../', import.meta.url));
const repository = resolve(pkg, '../../..');
const lite = join(pkg, 'lite');
const liteSkill = join(lite, 'skills/ariadne-nsd-lite');
const fullSkill = join(pkg, 'plugin/skills/ariadne-nsd');
const text = (path: string): string => readFileSync(path, 'utf8').replaceAll('\r\n', '\n');
const json = (path: string): Record<string, unknown> =>
  JSON.parse(readFileSync(path, 'utf8')) as Record<string, unknown>;
const documents = [
  'SKILL.md',
  ...readdirSync(join(liteSkill, 'references')).map((name) => `references/${name}`),
];

/** The part of a Markdown text from a heading line to the next heading of the same or a higher level. */
function section(markdown: string, heading: string): string {
  const start = markdown.indexOf(`\n${heading}\n`);
  if (start < 0) {
    throw new Error(`no heading "${heading}"`);
  }
  const level = /^#+/.exec(heading)?.[0].length ?? 0;
  const rest = markdown.slice(start + 1);
  const next = rest
    .split('\n')
    .findIndex(
      (line, at) => at > 0 && /^#+ /.test(line) && (/^#+/.exec(line)?.[0].length ?? 0) <= level,
    );
  return next < 0 ? rest : rest.split('\n').slice(0, next).join('\n');
}

/** encodeURIComponent, with ( and ) encoded too: the rule the lite SKILL.md gives for its links. */
const encode = (value: string): string =>
  encodeURIComponent(value).replace(
    /[()]/g,
    (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`,
  );

describe('the lite skill', () => {
  it('T-3088 · R-SKILL-01: the lite plugin holds only text and its own SKILL.md, is not in our marketplace, and has the package’s version', () => {
    const manifest = json(join(lite, '.claude-plugin/plugin.json'));
    expect(manifest).toMatchObject({
      name: 'ariadne-nsd-lite',
      displayName: 'AriadneNSD Lite',
      // The Directory's listing shows them; its compliance step points at the privacy policy.
      privacyPolicyUrl: 'https://ariadnensd.com/privacy/',
      documentationUrl: 'https://ariadnensd.com/manual/#claude-skill',
    });
    expect(manifest.version).toBe(json(join(pkg, 'package.json')).version);

    const skill = text(join(liteSkill, 'SKILL.md'));
    const frontMatter = /^---\n([\s\S]*?)\n---\n/.exec(skill)?.[1] ?? '';
    expect(/^name: (.+)$/m.exec(frontMatter)?.[1]).toBe('ariadne-nsd-lite');
    const description = /^description: (.+)$/m.exec(frontMatter)?.[1] ?? '';
    expect(description.length).toBeGreaterThan(100);
    expect(description.length).toBeLessThanOrEqual(1024);
    expect(skill.split('\n').length).toBeLessThanOrEqual(500);

    // No script or other program: the Directory takes those only from Verified organizations.
    const names = files(lite).map((path: string) =>
      path.slice(lite.length + 1).replaceAll('\\', '/'),
    );
    expect(
      names.filter((name: string) => !/\.(md|json|png)$|\/(LICENSE|NOTICE)$/.test(name)),
    ).toEqual([]);
    for (const name of ['LICENSE', 'NOTICE']) {
      expect(
        readFileSync(join(liteSkill, name)).equals(readFileSync(join(repository, name))),
        name,
      ).toBe(true);
    }

    const marketplace = json(join(repository, '.claude-plugin/marketplace.json'));
    const listed = (marketplace.plugins as ReadonlyArray<{ readonly name?: unknown }>).map(
      (entry) => entry.name,
    );
    expect(listed).not.toContain('ariadne-nsd-lite');

    for (const path of documents) {
      for (const [, target = ''] of text(join(liteSkill, path)).matchAll(/\]\(([^)#:]+\.md)\)/g)) {
        expect(
          () => readFileSync(join(liteSkill, path, '..', target)),
          `${path} → ${target}`,
        ).not.toThrow();
      }
    }
  });

  it('T-3089 · R-SKILL-01: the lite skill’s model JSON, block table, rules and examples are the full skill’s text', () => {
    const full = text(join(fullSkill, 'SKILL.md'));
    const own = text(join(liteSkill, 'SKILL.md'));
    const shared = (markdown: string): string =>
      [
        section(markdown, '## Model JSON').slice(
          0,
          section(markdown, '## Model JSON').indexOf('\n### '),
        ),
        section(markdown, '### Blocks'),
        // The rules are the same; only the heading says who refuses a model that breaks one.
        section(
          markdown,
          markdown.includes('### Rules (a link')
            ? '### Rules (a link that breaks one does not open)'
            : '### Rules (`check` refuses a model that breaks one)',
        )
          .split('\n')
          .slice(1)
          .join('\n'),
        jsonExamples(section(markdown, '### Example: find the largest value'))[0]?.text,
        section(markdown, '### Example: a Case'),
      ].join('\n');
    expect(shared(own)).toBe(shared(full));
    expect(text(join(liteSkill, 'references/code-to-blocks.md'))).toBe(
      text(join(fullSkill, 'references/code-to-blocks.md')),
    );
  });

  it('T-3090 · R-SKILL-01 · R-WEB-10: every JSON example in the lite skill opens, and its link is the example’s envelope encoded as SKILL.md says and opens in the app', async () => {
    const validate = new Ajv2020({ strict: true }).compile(schema);
    let opened = 0;
    for (const path of documents) {
      for (const example of jsonExamples(text(join(liteSkill, path)))) {
        const at = `${path}:${String(example.line)}`;
        if (example.skip !== null) {
          continue;
        }
        const model = modelOf(example);
        const parsed = parseModelJson(JSON.stringify(model));
        expect(parsed.ok ? '' : `${parsed.reason}: ${parsed.detail}`, at).toBe('');
        expect(validate(model) ? '' : JSON.stringify(validate.errors), at).toBe('');
        opened += 1;
      }
    }
    expect(opened).toBe(7);

    const skill = text(join(liteSkill, 'SKILL.md'));
    const links = [...skill.matchAll(/^https:\/\/ariadnensd\.com\/#(ns1\.u\.\S+)$/gm)].map(
      (match) => match[1] ?? '',
    );
    expect(links).toHaveLength(1);
    const example =
      jsonExamples(section(skill, '### Example: find the largest value'))[0]?.text ?? '';
    const envelope = JSON.stringify({ name: 'max.ns.svg', model: JSON.parse(example) as unknown });
    expect(links[0]).toBe(`ns1.u.${encode(envelope)}`);
    const read = await readShareLink(links[0] ?? '', browserDeflate());
    expect(read.ok ? '' : `${read.reason}: ${read.detail}`).toBe('');
    if (read.ok) {
      expect(read.name).toBe('max.ns.svg');
      const parsed = parseModelJson(JSON.stringify(read.model));
      expect(parsed.ok ? '' : `${parsed.reason}: ${parsed.detail}`).toBe('');
    }
  });
});
