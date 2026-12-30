// 진행 상황의 Mermaid gitGraph를 git 기록에서 뽑는다. 갈라진 곳 · merge의 순서 · main을 받은 곳은 모두 실제 기록이다.
// 회의실의 브랜치끼리 직접 주고받은 merge는 그리지 않는다(있으면 답에 적는다).
// 쓰는 법: node .claude/scripts/git-graph.mjs --from <태그|커밋> [--open <브랜치>=<이름>]... [--name <커밋>=<이름>]...
//   --from  그리기 시작할 main의 커밋(보통 지난 릴리즈의 태그)
//   --to    그리기를 끝낼 main의 커밋(없으면 main의 끝)
//   --open  아직 merge하지 않은 브랜치
//   --name  merge한 브랜치. <커밋>은 merge 커밋
//   --state "<회의실>=<상태>"  회의실의 이름 뒤에 붙인다(끝 · 답 기다림 · 진행)
//   --skip  줄로 그리지 않고 "앞의 N커밋"에 접을 merge 커밋(답에 접었다고 적는다)
//   --sha yes  시각 대신 커밋 id와 커밋 수를 적는다(기록과 대조할 때)
//   --sync yes  브랜치가 도중에 main을 받은 곳도 그린다(길어져서 보통은 뺀다)
// <이름>은 "회의실|한 일"("결함 묶음|BUG-58 · CI 도는 중"). 줄(색)은 회의실마다 하나이고, 한 일은 커밋에 적는다.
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
let to = 'main';
let isSyncShown = false;
let isShaShown = false;
const open = [];
const names = new Map();
const states = new Map();
const skips = new Set();
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i += 2) {
  const [key, value] = [argv[i], argv[i + 1]];
  if (value === undefined) fail(`${key}의 값이 없음`);
  if (key === '--from') from = sha(value);
  else if (key === '--to') to = sha(value);
  else if (key === '--sha') isShaShown = value === 'yes';
  else if (key === '--open') open.push(pair(value));
  else if (key === '--name') names.set(...pair(value));
  else if (key === '--skip') skips.add(sha(value));
  else if (key === '--state') states.set(...value.split('='));
  else if (key === '--sync') isSyncShown = value === 'yes';
  else fail(`모르는 옵션 ${key}`);
}
if (from === undefined) fail('--from이 없음');

const commits = new Map();
for (const line of lines(git('log', '--date=format:%H:%M', '--format=%H%x09%P%x09%cd%x09%s', to, ...open.map(([tip]) => tip)))) {
  const [id, parents, time, ...subject] = line.split('\t');
  commits.set(id, { parents: parents === '' ? [] : parents.split(' '), time, subject: subject.join(' ') });
}
const line = lines(git('rev-list', '--first-parent', '--reverse', to));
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
const addBranch = (tip, before, label, isOpen) => {
  const known = new Set(lines(git('rev-list', before)));
  const steps = [];
  let at = tip;
  while (!known.has(at)) {
    const [first, second] = commits.get(at).parents;
    if (first === undefined) fail(`${at.slice(0, 7)}의 부모가 없음`);
    const isSync = onMain.has(second);
    if (isSync && isSyncShown) steps.unshift({ sync: second, id: at });
    else {
      if (steps[0]?.count === undefined) steps.unshift({ count: 0, id: at });
      if (!isSync) steps[0].count += 1;
    }
    at = first;
  }
  if (steps.length === 0) return undefined;
  const [title, what] = label.replaceAll('"', "'").split('|');
  const room = states.has(title) ? `${title} (${states.get(title)})` : title;
  for (const step of steps) step.what = what;
  if (isOpen) steps.at(-1).isNow = true;
  const same = branches.find((other) => other.name === room);
  if (same !== undefined) {
    // 같은 회의실이 이어서 한 일: 같은 줄에 그린다. main에서 다시 시작했으면 그 자리를 보인다.
    if (same.tip !== at) {
      if (!onMain.has(at)) fail(`"${label}"이 갈라진 ${at.slice(0, 7)}이 그리는 범위에 없음. --from을 더 앞으로`);
      if (!lines(git('rev-list', at)).includes(same.tip)) fail(`"${room}"의 앞 일이 merge되기 전에 갈라져 한 줄로 그릴 수 없음`);
      steps.unshift({ sync: at, id: at, isRestart: true });
    }
    same.steps.push(...steps);
    same.tip = tip;
    return same;
  }
  if (!onMain.has(at)) fail(`"${label}"이 갈라진 ${at.slice(0, 7)}이 그리는 범위에 없음. --from을 더 앞으로`);
  if (room === 'main') fail('회의실의 이름이 main일 수 없음');
  const name = room;
  const branch = { name, tip, fork: at, steps, done: 0, isStarted: false };
  branches.push(branch);
  return branch;
};
const merges = new Map();
for (const id of main.slice(1)) {
  const { parents, subject } = commits.get(id);
  if (parents.length < 2 || skips.has(id)) continue;
  const label = names.get(id);
  if (label === undefined) fail(`${id.slice(0, 7)} "${subject}"이 어느 회의실의 것인지 --name으로`);
  const branch = addBranch(parents[1], parents[0], label, false);
  if (branch !== undefined) merges.set(id, { branch, until: branch.steps.length });
}
for (const [tip, label] of open) {
  if (addBranch(tip, to, label, true) === undefined) fail(`"${label}"은 이미 main에 있음`);
}

for (const title of states.keys()) {
  if (!branches.some(({ name }) => name.startsWith(`${title} (`))) fail(`--state의 "${title}"이 그래프에 없음`);
}

const out = ['gitGraph'];
let current = 'main';
const usedIds = new Set();
/** 커밋의 글: 보통은 한 일과 시각, --sha면 커밋 id. 같은 글이 둘이면 Mermaid가 헷갈려 뒤에 점을 붙인다. */
const idOf = (id, plain, withSha) => {
  let text = isShaShown ? withSha : plain;
  while (usedIds.has(text)) text += ' ·';
  usedIds.add(text);
  return `id: "${text}"`;
};
const timeOf = (id) => commits.get(id).time;
const checkout = (name) => {
  if (current !== name) out.push(`  checkout ${name === 'main' ? name : `"${name}"`}`);
  current = name;
};
const tagText = (list) => (list.length === 0 ? '' : ` tag: "${list.join(' · ')}"`);
const advance = (branch, until) => {
  for (; branch.done < until; branch.done += 1) {
    const step = branch.steps[branch.done];
    const isNow = step.isNow === true;
    const mark = tagText(isNow ? ['지금'] : []);
    checkout(branch.name);
    if (step.sync === undefined) {
      const kind = isNow ? ' type: HIGHLIGHT' : '';
      out.push(`  commit ${idOf(step.id, step.what ?? timeOf(step.id), `${step.what ?? ''} ${step.id.slice(0, 7)} (${String(step.count)}커밋)`)}${kind}${mark}`);
    } else {
      const kind = step.isRestart ? '에서 다시 시작' : ' main 받음';
      out.push(`  merge main ${idOf(step.id, `${timeOf(step.id)}${kind}`, `${step.id.slice(0, 7)}${kind}`)}${mark}`);
    }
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
  const mark = [...(tags.get(id) ?? []), ...(id === main.at(-1) && to === 'main' ? ['지금'] : [])];
  const merge = merges.get(id);
  if (merge !== undefined) advance(merge.branch, merge.until);
  checkout('main');
  if (skipped > 0 && isShaShown) out.push(`  commit id: "${id.slice(0, 7)} 앞의 ${String(skipped)}커밋"`);
  skipped = 0;
  if (merge === undefined) out.push(`  commit ${idOf(id, `main ${timeOf(id)}`, id.slice(0, 7))}${tagText(mark)}`);
  else out.push(`  merge "${merge.branch.name}" ${idOf(id, `${timeOf(id)} merge`, `${id.slice(0, 7)} merge`)}${tagText(mark)}`);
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
