// Puts the results of several partial runs on the same app code together: node merge.mjs <out> <first> <others...>
// A mutant counts as caught when any run caught it. Matched by place, not by id.
import fs from 'node:fs';
const [out, first, ...others] = process.argv.slice(2);
const read = (d) => JSON.parse(fs.readFileSync(`${d}/mutants.json`, 'utf8'));
const rows = (d) => fs.readdirSync(d).filter((f) => /^results-.*\.jsonl$/.test(f)).flatMap((f) => fs.readFileSync(`${d}/${f}`, 'utf8').trim().split('\n').filter(Boolean).map(JSON.parse));
const key = (m) => [m.g, m.file, m.s, m.e, m.rep, m.op].join('|');
const all = read(first);
const id = new Map(all.map((m) => [key(m), m.id]));
const res = new Map(rows(first).map((x) => [x.id, x]));
for (const d of others) {
  const mine = read(d);
  let added = 0;
  let lost = 0;
  for (const x of rows(d)) {
    // A crashed test worker on a busy machine is not a test that failed.
    if (x.res !== 'killed' || /worker|vitest-pool|unhandled/i.test(x.killer ?? '')) continue;
    const at = id.get(key(mine[x.id]));
    if (at === undefined) lost += 1;
    else if (res.get(at)?.res !== 'killed') { res.set(at, { ...x, id: at }); added += 1; }
  }
  console.log(d.split('/').pop(), 'newly caught', added, lost ? `not matched ${lost}` : '');
}
fs.mkdirSync(out, { recursive: true });
fs.copyFileSync(`${first}/mutants.json`, `${out}/mutants.json`);
fs.writeFileSync(`${out}/results-0.jsonl`, [...res.values()].map((x) => JSON.stringify(x)).join('\n') + '\n');
const c = {};
for (const m of all) { const r = res.get(m.id).res; (c[m.g] ??= {})[r] = (c[m.g][r] ?? 0) + 1; }
console.log(JSON.stringify(c));
