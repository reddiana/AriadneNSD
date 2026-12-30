// 진행 상황의 Mermaid gitGraph를 git 기록에서 뽑는다. 갈라진 곳 · merge의 순서 · main을 받은 곳은 모두 실제 기록이다.
// 쓰는 법: node .claude/scripts/git-graph.mjs --from <태그|커밋> [--open <브랜치>=<이름>]... [--name <커밋>=<이름>]...
//   --from  그리기 시작할 main의 커밋(보통 지난 릴리즈의 태그)
//   --open  아직 merge하지 않은 브랜치. 이름에 상태를 붙인다("결함 묶음 · CI 도는 중")
//   --name  merge한 브랜치의 이름. <커밋>은 merge 커밋. 없으면 merge 커밋의 제목
import { execFileSync } from 'node:child_process';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const fail = (message) => {
  console.error(`그리지 않음: ${message}`);
  process.exit(1);
};
const lines = (text) => (text === '' ? [] : text.split('\n'));
const sha = (ref) => git('rev-parse', '--verify', `${ref}^{commit}`);
const pair = (text) => {
  const at = text.lastIndexOf('=');
  if (at < 0) fail(`"${text}"에 =<이름>이 없음`);
  return [sha(text.slice(0, at)), text.slice(at + 1)];
};

let from;
const open = [];
const names = new Map();
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i += 2) {
  const [key, value] = [argv[i], argv[i + 1]];
  if (value === undefined) fail(`${key}의 값이 없음`);
  if (key === '--from') from = sha(value);
  else if (key === '--open') open.push(pair(value));
  else if (key === '--name') names.set(...pair(value));
  else fail(`모르는 옵션 ${key}`);
}
if (from === undefined) fail('--from이 없음');

const commits = new Map();
for (const line of lines(git('log', '--format=%H%x09%P%x09%s', 'main', ...open.map(([tip]) => tip)))) {
  const [id, parents, ...subject] = line.split('\t');
  commits.set(id, { parents: parents === '' ? [] : parents.split(' '), subject: subject.join(' ') });
}
const line = lines(git('rev-list', '--first-parent', '--reverse', 'main'));
const start = line.indexOf(from);
if (start < 0) fail('--from이 main의 줄에 없음');
const main = line.slice(start);
const onMain = new Set(main);
const tags = new Map();
for (const row of lines(git('for-each-ref', '--format=%(refname:short) %(objectname) %(*objectname)', 'refs/tags'))) {
  const [tag, object, peeled] = row.split(' ');
  const id = peeled || object;
  tags.set(id, [...(tags.get(id) ?? []), tag]);
}

// 브랜치마다: 갈라진 곳까지 첫 부모를 따라 내려가며, main을 받은 곳에서 끊는다.
const branches = [];
const used = new Set(['main']);
const addBranch = (tip, before, label, isOpen) => {
  const known = new Set(lines(git('rev-list', before)));
  const steps = [];
  let at = tip;
  while (!known.has(at)) {
    const [first, second] = commits.get(at).parents;
    if (first === undefined) fail(`${at.slice(0, 7)}의 부모가 없음`);
    if (onMain.has(second)) steps.unshift({ sync: second, id: at });
    else if (steps[0]?.count === undefined) steps.unshift({ count: 1, id: at });
    else steps[0].count += 1;
    at = first;
  }
  if (steps.length === 0) return undefined;
  const parent = branches.find((other) => other.tip === at);
  if (parent !== undefined && !isOpen) {
    parent.steps.push(...steps);
    parent.tip = tip;
    return parent;
  }
  if (!onMain.has(at)) fail(`"${label}"이 갈라진 ${at.slice(0, 7)}이 그리는 범위에 없음. --from을 더 앞으로`);
  let name = label.replaceAll('"', "'");
  while (used.has(name)) name += ' (다시)';
  used.add(name);
  const branch = { name, tip, fork: at, steps, isOpen, done: 0, isStarted: false };
  branches.push(branch);
  return branch;
};
const merges = new Map();
for (const id of main.slice(1)) {
  const { parents, subject } = commits.get(id);
  if (parents.length < 2) continue;
  const branch = addBranch(parents[1], parents[0], names.get(id) ?? subject.replace(/^Merge:? */, ''), false);
  if (branch !== undefined) merges.set(id, { branch, until: branch.steps.length });
}
for (const [tip, label] of open) {
  if (addBranch(tip, 'main', label, true) === undefined) fail(`"${label}"은 이미 main에 있음`);
}

const out = ['gitGraph'];
let current = 'main';
const checkout = (name) => {
  if (current !== name) out.push(`  checkout ${name === 'main' ? name : `"${name}"`}`);
  current = name;
};
const tagText = (list) => (list.length === 0 ? '' : ` tag: "${list.join(' · ')}"`);
const advance = (branch, until) => {
  for (; branch.done < until; branch.done += 1) {
    const step = branch.steps[branch.done];
    const isNow = branch.isOpen && branch.done === branch.steps.length - 1;
    const mark = tagText(isNow ? ['지금'] : []);
    checkout(branch.name);
    if (step.sync === undefined) {
      const kind = isNow ? ' type: HIGHLIGHT' : '';
      out.push(`  commit id: "${step.id.slice(0, 7)} (${String(step.count)}커밋)"${kind}${mark}`);
    } else out.push(`  merge main id: "${step.id.slice(0, 7)} main 받음"${mark}`);
  }
};
const needed = new Set([from, main.at(-1), ...merges.keys(), ...tags.keys()]);
for (const { fork, steps } of branches) {
  needed.add(fork);
  for (const { sync } of steps) if (sync !== undefined) needed.add(sync);
}
let skipped = 0;
for (const id of main) {
  if (!needed.has(id)) {
    skipped += 1;
    continue;
  }
  const mark = [...(tags.get(id) ?? []), ...(id === main.at(-1) ? ['지금'] : [])];
  const merge = merges.get(id);
  if (merge !== undefined) advance(merge.branch, merge.until);
  checkout('main');
  if (skipped > 0) out.push(`  commit id: "${id.slice(0, 7)} 앞의 ${String(skipped)}커밋"`);
  skipped = 0;
  if (merge === undefined) out.push(`  commit id: "${id.slice(0, 7)}"${tagText(mark)}`);
  else out.push(`  merge "${merge.branch.name}" id: "${id.slice(0, 7)} merge"${tagText(mark)}`);
  for (const branch of branches) {
    if (branch.fork === id) {
      checkout('main');
      out.push(`  branch "${branch.name}"`);
      current = branch.name;
      branch.isStarted = true;
    }
    if (!branch.isStarted) continue;
    const at = branch.steps.findIndex(({ sync }, k) => k >= branch.done && sync === id);
    if (at >= 0) advance(branch, at + 1);
  }
}
for (const branch of branches) advance(branch, branch.steps.length);
console.log(out.join('\n'));
