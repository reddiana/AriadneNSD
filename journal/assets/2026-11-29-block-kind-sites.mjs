// Counts where the code handles block kinds (ADR-0055, the block kind descriptor spike). Run it
// from the repository root:
//
//   node journal/assets/2026-11-29-block-kind-sites.mjs            both tables, this checkout
//   node journal/assets/2026-11-29-block-kind-sites.mjs --json     the same as JSON
//   node journal/assets/2026-11-29-block-kind-sites.mjs --check    the rule below; exit 1 when broken
//   node journal/assets/2026-11-29-block-kind-sites.mjs --kinds=doWhile
//                                    the second table for other kinds (comma separated)
//
// It reads `src/packages/core` and `src/packages/editor` (source files only: no tests, test
// support, examples, gallery or the spike's `legacy/` oracle) with comments taken out, and prints
// two tables.
//
// 1. Kind branches: lines that compare a `kind` with a block kind (`case 'if':`,
//    `kind === 'call'`, `kind !== 'process'`), the way the review of 2026-11-28 counted them.
//    Other unions use some of the same names (a layout node's `kind: 'call'`, an edit field's),
//    so a few lines are not about blocks; the count is an upper bound.
// 2. Files that name the three kinds added on 2026-11-28 (`endless`, `exit`, `parallel`): the
//    files that have to change to add those kinds again. That is the measure of QA-12.
//
// The rule `--check` tests (ADR-0055): outside the descriptor, the shape modules, the formats, the
// key table and the catalogs ("logic" below), code may compare a block's kind only with one of the
// kinds that have features of their own (`call`, `if`, `case`, and `process`, the empty block),
// one kind at a time. A comparison with any other kind, or with two kinds in one line, is a
// classification the descriptor should make.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = process.cwd();
const packages = ['src/packages/core', 'src/packages/editor'];
const kinds = ['process', 'if', 'case', 'while', 'doWhile', 'for', 'endless', 'exit', 'parallel', 'call'];
const kindsOption = process.argv.find((arg) => arg.startsWith('--kinds='));
const added = kindsOption?.slice('--kinds='.length).split(',') ?? ['endless', 'exit', 'parallel'];

const skipped = [
  /\.test\.tsx?$/,
  /\.bench\.ts$/,
  /[\\/]legacy[\\/]/,
  /[\\/]examples[\\/]/,
  /[\\/]gallery[\\/]/,
  /[\\/]rules[\\/]/,
  /[\\/]node[\\/]/,
  /[\\/]scripts[\\/]/,
  /test-support\.tsx?$/,
  /render[\\/]testing\.ts$/,
];

function* files(dir) {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === 'dist' || name === 'coverage') {
      continue;
    }
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      yield* files(path);
    } else if (/\.(ts|tsx|json)$/.test(name) && !skipped.some((pattern) => pattern.test(path))) {
      yield path;
    }
  }
}

/** The source with comments blanked, strings kept. A small scanner, enough for this code. */
function withoutComments(source) {
  let out = '';
  let at = 0;
  let quote = null;
  while (at < source.length) {
    const two = source.slice(at, at + 2);
    const one = source[at];
    if (quote !== null) {
      out += one;
      if (one === '\\') {
        out += source[at + 1] ?? '';
        at += 2;
        continue;
      }
      if (one === quote) {
        quote = null;
      }
      at += 1;
    } else if (two === '//') {
      const end = source.indexOf('\n', at);
      at = end < 0 ? source.length : end;
    } else if (two === '/*') {
      const end = source.indexOf('*/', at + 2);
      const cut = source.slice(at, end < 0 ? source.length : end + 2);
      out += cut.replace(/[^\n]/g, '');
      at += cut.length;
    } else {
      if (one === "'" || one === '"' || one === '`') {
        quote = one;
      }
      out += one;
      at += 1;
    }
  }
  return out;
}

const branch = new RegExp(
  `case '(${kinds.join('|')})'|kind\\s*(===|!==)\\s*'(${kinds.join('|')})'`,
  'g',
);
// A kind as a word of the code: a string, a key, part of a name (`Endless`, `unwrappedParallel`).
const named = new RegExp(
  `(?<![A-Za-z])(${added.join('|')})(?![a-z])|(${added.map((kind) => kind[0].toUpperCase() + kind.slice(1)).join('|')})(?![a-z])`,
  'g',
);

/** What a file is, for the report: where a kind may be handled, and where it should not be. */
function areaOf(path) {
  const rules = [
    [/model[\\/]types\.ts$/, 'model type'],
    [/model[\\/]block-kinds\.ts$/, 'descriptor'],
    [/block-kind-ui\.ts$/, 'key, toolbar, icon'],
    [/ui[\\/]icons\.tsx$/, 'key, toolbar, icon'],
    [/core[\\/]src[\\/](layout|render|export)[\\/]/, 'shape'],
    [/core[\\/]pdf[\\/]/, 'shape'],
    [/core[\\/]src[\\/]format[\\/]/, 'file format'],
    [/core[\\/]schema[\\/]/, 'file format'],
    [/clipboard[\\/]clip-format\.ts$/, 'text format'],
    [/messages(\.[a-z]+)?\.ts$/, 'names'],
    [/core[\\/]src[\\/]index\.ts$/, 'public exports'],
    [/editor[\\/]src[\\/]index\.ts$/, 'public exports'],
  ];
  return rules.find(([pattern]) => pattern.test(path))?.[1] ?? 'logic';
}

const rows = [];
for (const name of packages) {
  for (const path of files(join(root, name))) {
    const text = withoutComments(readFileSync(path, 'utf8'));
    const branches = text.match(branch)?.length ?? 0;
    const names = [...new Set(text.match(named) ?? [])];
    if (branches > 0 || names.length > 0) {
      rows.push({
        file: relative(root, path).replaceAll('\\', '/'),
        package: name.split('/').at(-1),
        area: areaOf(path),
        branches,
        names,
      });
    }
  }
}

const ownFeatureKinds = new Set(['call', 'if', 'case', 'process']);
const violations = [];
for (const name of packages) {
  for (const path of files(join(root, name))) {
    if (areaOf(path) !== 'logic') {
      continue;
    }
    const file = relative(root, path).replaceAll('\\', '/');
    withoutComments(readFileSync(path, 'utf8'))
      .split('\n')
      .forEach((line, at) => {
        const found = [...line.matchAll(branch)].map((match) => match[1] ?? match[3]);
        const other = found.filter((kind) => !ownFeatureKinds.has(kind));
        if (other.length > 0 || new Set(found).size > 1) {
          violations.push({ file, line: at + 1, kinds: [...new Set(found)] });
        }
      });
  }
}

const count = (items, key) =>
  items.reduce((totals, item) => {
    totals[key(item)] = (totals[key(item)] ?? 0) + 1;
    return totals;
  }, {});

const branching = rows.filter((row) => row.branches > 0);
const naming = rows.filter((row) => row.names.length > 0);
const report = {
  kindBranches: {
    total: branching.reduce((sum, row) => sum + row.branches, 0),
    files: branching.length,
    byPackage: Object.fromEntries(
      ['core', 'editor'].map((name) => {
        const own = branching.filter((row) => row.package === name);
        return [name, { lines: own.reduce((sum, row) => sum + row.branches, 0), files: own.length }];
      }),
    ),
    byArea: Object.fromEntries(
      [...new Set(branching.map((row) => row.area))].map((area) => [
        area,
        branching.filter((row) => row.area === area).reduce((sum, row) => sum + row.branches, 0),
      ]),
    ),
    rows: branching.map(({ file, area, branches }) => ({ file, area, branches })),
  },
  filesNamingAddedKinds: {
    total: naming.length,
    byPackage: count(naming, (row) => row.package),
    byArea: count(naming, (row) => `${row.package}: ${row.area}`),
    rows: naming.map(({ file, area, names }) => ({ file, area, names })),
  },
};

if (process.argv.includes('--check')) {
  for (const { file, line, kinds: named } of violations) {
    console.log(`${file}:${String(line)}  ${named.join(' ')}`);
  }
  console.log(
    violations.length === 0
      ? 'Block kinds are classified only by the descriptor.'
      : `${String(violations.length)} lines in ${String(new Set(violations.map((v) => v.file)).size)} logic files classify block kinds themselves.`,
  );
  process.exit(violations.length === 0 ? 0 : 1);
} else if (process.argv.includes('--json')) {
  console.log(JSON.stringify(report, null, 2));
} else {
  const { kindBranches, filesNamingAddedKinds } = report;
  console.log(`Kind branches: ${kindBranches.total} lines in ${kindBranches.files} files`);
  console.log(' ', JSON.stringify(kindBranches.byPackage));
  console.log(' ', JSON.stringify(kindBranches.byArea));
  for (const row of kindBranches.rows.sort((a, b) => b.branches - a.branches)) {
    console.log(`  ${String(row.branches).padStart(3)}  ${row.area.padEnd(20)} ${row.file}`);
  }
  console.log('');
  console.log(`Files naming ${added.join(', ')}: ${filesNamingAddedKinds.total}`);
  console.log(' ', JSON.stringify(filesNamingAddedKinds.byPackage));
  console.log(' ', JSON.stringify(filesNamingAddedKinds.byArea));
  for (const row of filesNamingAddedKinds.rows.sort((a, b) => a.area.localeCompare(b.area))) {
    console.log(`  ${row.area.padEnd(20)} ${row.file}  [${row.names.join(' ')}]`);
  }
}
