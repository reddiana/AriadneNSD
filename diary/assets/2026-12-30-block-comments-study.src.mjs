// M124의 화면 코드. 앱의 core(레이아웃 · 그리기)를 그대로 묶어 쓰고, 주석만 안마다 다르게 더한다.
import { createDoc, renderDoc, themeFor, toSvg } from '@ariadne-nsd/core';

let count = 0;
const id = () => `s${++count}`;
const seq = (blocks) => ({ blocks, folds: [] });
const br = (blocks) => ({ id: id(), body: blocks });
// 장면의 블록. `c`는 그 블록의 주석이다. 본문은 배열로 두고 `toModel`이 모델로 바꾼다.
const p = (text, c) => ({ id: id(), kind: 'process', text, c });
const exit = (text, c) => ({ id: id(), kind: 'exit', text, c });
const If = (text, yes, no, c) => ({ id: id(), kind: 'if', text, yes: br(yes), no: br(no), c });
const While = (text, body, c) => ({ id: id(), kind: 'while', text, body, c });
const DoWhile = (text, body, c) => ({ id: id(), kind: 'doWhile', text, body, c });
const Endless = (body, c) => ({ id: id(), kind: 'endless', body, c });
const Case = (text, arms, otherwise, c) => ({
  id: id(), kind: 'case', text, arms: arms.map(([label, body]) => ({ ...br(body), label })), otherwise: br(otherwise), c,
});
const Par = (text, branches, c) => ({ id: id(), kind: 'parallel', text, branches: branches.map(br), c });
const Try = (body, label, handler, c) => ({ id: id(), kind: 'try', body, catches: [{ ...br(handler), label }], finally: null, c });
const Call = (name, args, result, c) => ({ id: id(), kind: 'call', target: { kind: 'named', name }, args, result, siteFolds: [], c });

const samples = {
  search: {
    name: 'M82의 장면(이진 검색)', textKind: 'plain', mark: '//', head: '이진 검색(a, x)', c: 'a는 오름차순',
    make: () => [
      p('lo ← 0'),
      p('hi ← n', '반열린 구간'),
      While('while lo < hi', [
        p('mid ← (lo + hi) / 2', '넘침 주의'),
        If('a[mid] < x', [p('lo ← mid + 1')], [p('hi ← mid')]),
      ], '불변식: x 이상인 첫 자리는\nlo와 hi 사이에 있다'),
      p('return lo'),
    ],
  },
  python: {
    name: 'Python 코드', textKind: 'python', mark: '#', head: 'withdraw(account, amount)', c: '계좌에서 돈을 찾는다',
    make: () => [
      If('amount > account.balance', [exit('raise NotEnough()')], [p('')], '잔액보다 많이는 찾을 수 없다'),
      Call('lock', 'account', '', '다른 거래가 끼어들지 못하게'),
      p('account.balance -= amount'),
      Call('unlock', 'account', ''),
      p('return account.balance', '새 잔액'),
    ],
  },
  sentence: {
    name: '문장(수업용)', textKind: 'plain', mark: '//', head: '라면 끓이기', c: null,
    make: () => [
      p('물 550ml를 냄비에 붓는다', '종이컵으로 세 컵쯤'),
      DoWhile('물이 끓을 때까지', [p('기다린다')], '뚜껑을 덮으면 빨리 끓는다'),
      Case('무엇을 넣나?', [['달걀', [p('달걀을 풀어 넣는다')]], ['파', [p('썰어 넣는다')]]], [p('')], '하나만 고른다'),
      p('4분 끓인다'),
    ],
  },
  long: {
    name: '긴 주석', textKind: 'plain', mark: '//', head: '평균(목록)', c: null,
    make: () => [
      If('개수 = 0', [exit('return 0')], [p('')], '빈 목록이면 0으로 나누게 되므로 먼저 돌아간다. 부르는 쪽은 0을 "값 없음"으로 다룬다'),
      p('return 합 / 개수'),
    ],
  },
};
const kinds = [
  ['처리', () => [p('hi ← n', '반열린 구간')]],
  ['If', () => [If('x > 0', [p('저장')], [p('')], '음수는 버린다')]],
  ['Case', () => [Case('등급', [['A', [p('우수')]], ['B', [p('보통')]]], [p('다시')], '점수표의 등급')]],
  ['While', () => [While('i < n', [p('i ← i + 1')], '끝까지 센다')]],
  ['Do-While', () => [DoWhile('입력이 틀린 동안', [p('다시 묻는다')], '한 번은 묻는다')]],
  ['무한 반복', () => [Endless([p('명령 처리')], '전원이 꺼질 때까지')]],
  ['탈출', () => [exit('return 0', '빈 목록')]],
  ['병렬 처리', () => [Par('', [[p('메일')], [p('기록')]], '차례는 상관없다')]],
  ['Try', () => [Try([p('파일 읽기')], 'e', [p('빈 값')], '파일이 없을 수 있다')]],
  ['호출', () => [Call('정렬', 'a', 'b', '안정 정렬이어야 함')]],
];

const fills = { process: 'block.process', exit: 'block.process', if: 'block.branch', case: 'block.branch', while: 'block.loop', doWhile: 'block.loop', endless: 'block.loop', parallel: 'block.loop', try: 'block.try', call: 'block.call' };
const inText = new Set(['process', 'exit', 'if', 'case', 'while', 'doWhile']);

/** 장면을 안(`option`)에 맞는 모델로. `notes`에는 주석을 가진 블록의 id → 주석을 모은다. */
function toModel(blocks, option, mark, notes) {
  const inner = (list) => seq(toModel(list, option, mark, notes));
  return blocks.flatMap((source) => {
    const { c, ...block } = source;
    for (const key of ['yes', 'no', 'otherwise', 'finally']) if (block[key]) block[key] = { ...block[key], body: inner(block[key].body) };
    for (const key of ['arms', 'branches', 'catches']) if (block[key]) block[key] = block[key].map((b) => ({ ...b, body: inner(b.body) }));
    if (Array.isArray(block.body)) block.body = inner(block.body);
    if (!c) return [block];
    notes.set(block.id, { text: c, kind: block.kind });
    if (option === 'field') return [{ id: `c:${block.id}`, kind: 'process', text: c }, block];
    if (option === 'flow') return [{ id: `n:${block.id}`, kind: 'process', text: c }, block];
    if (option === 'text') {
      const lines = c.split('\n').map((l) => `${mark} ${l}`).join('\n');
      return inText.has(block.kind) ? [{ ...block, text: `${lines}\n${block.text}` }] : [{ id: id(), kind: 'process', text: lines }, block];
    }
    return [block];
  });
}

/** 그린다. 안: `field` 주석 칸(위 줄) · `mark` 주석 칸(표시만) · `flow` 흐름 안의 블록 · `text` 블록 글자 안 · `off` 주석 없음. */
function render({ textKind, mark, head, c, make }, option, theme) {
  const notes = new Map();
  const base = createDoc();
  const blocks = toModel(make(), option, mark, notes);
  if (c) {
    notes.set('head', { text: c, kind: 'head' });
    if (option === 'field') blocks.unshift({ id: 'c:head', kind: 'process', text: c });
    if (option === 'flow') blocks.unshift({ id: 'n:head', kind: 'process', text: c });
    if (option === 'text') blocks.unshift({ id: id(), kind: 'process', text: `${mark} ${c}` });
  }
  const content = {
    ...base.content,
    settings: { ...base.content.settings, theme, textKind, locale: 'ko', headStyle: 'title' },
    diagrams: [{ ...base.content.diagrams[0], head: head ? { kind: 'method', text: head } : null, body: seq(blocks) }],
  };
  const { scene, layout } = renderDoc({ ...base, content });
  const colors = themeFor(theme).colors;
  const boxes = new Map(layout.nodes.filter((n) => n.box).map((n) => [n.id, n.box]));
  const line = (blockId, points, stroke, dash = null) => ({ kind: 'polyline', blockId, points, stroke, strokeWidth: 1, dash, isRoundCap: false });
  const seen = new Set();
  const elements = scene.elements.flatMap((e) => {
    const [tag, owner] = e.blockId.split(':');
    if (e.kind === 'text' && owner) {
      const words = e.runs.map((r) => r.text).join('');
      return [{ ...e, y: e.y - (tag !== 'c' ? 0 : owner === 'head' ? 6 : 2), x: e.x + (tag === 'c' && notes.get(owner).kind === 'call' ? 7 : 0) - (owner === 'head' && tag === 'c' ? 10 : 0),
        fill: colors['syntax.comment'], runs: [{ text: words, weight: 400, isItalic: true }] }];
    }
    if (e.kind === 'rect' && tag === 'n') {
      const { x, y, width: w, height: h } = e;
      return [{ ...e, fill: colors.paper }, line(e.blockId, [[x + 3, y + 3], [x + w - 3, y + 3], [x + w - 3, y + h - 3], [x + 3, y + h - 3], [x + 3, y + 3]], colors['text.muted'], [4, 3])];
    }
    if (e.kind === 'rect' && tag === 'c') {
      if (owner === 'head') return [];
      const kind = notes.get(owner).kind;
      const bars = kind === 'call' ? [7, e.width - 7].map((dx) => line(e.blockId, [[e.x + dx, e.y], [e.x + dx, e.y + e.height]], colors['line.structure'])) : [];
      return [{ ...e, fill: colors[fills[kind]] }, ...bars];
    }
    // 제목 아래의 줄은 다이어그램의 주석 아래로 내린다.
    const under = boxes.get('c:head');
    if (e.kind === 'polyline' && under && e.points.every(([, y]) => y === under.y)) return [];
    // 주석 줄과 블록 사이에는 선이 없다. 블록의 첫 사각형 바로 뒤에 바탕색으로 지운다.
    if (e.kind === 'rect' && boxes.has(`c:${e.blockId}`) && !seen.has(e.blockId)) {
      seen.add(e.blockId);
      return [e, { ...line(e.blockId, [[e.x + .5, e.y], [e.x + e.width - .5, e.y]], e.fill), strokeWidth: 2 }];
    }
    return [e];
  });
  return { svg: toSvg({ ...scene, elements }), notes, boxes, layout, colors, theme };
}

const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};
/** 그림 하나를 놓는다. `isMarked`면 주석마다 말풍선 표시를 얹는다(누르거나 올리면 글이 보임). */
function mount(host, sample, option, theme = 'default', { isMarked = option === 'mark', openFirst = false } = {}) {
  const { svg, notes, boxes, colors } = render(sample, option, theme);
  const stage = el('div', 'stage');
  stage.style.width = `${svg.width}px`;
  stage.style.height = `${svg.height}px`;
  stage.style.background = colors.paper;
  const art = el('div');
  art.innerHTML = `<svg width="${svg.width}" height="${svg.height}" viewBox="${svg.viewBox}">${svg.content}</svg>`;
  stage.append(art);
  if (isMarked) {
    let index = 0;
    for (const [owner, { text }] of notes) {
      const box = owner === 'head' ? { x: 24, y: 24, width: svg.width - 48 } : boxes.get(owner);
      const mark = el('button', `mark${openFirst && index++ === 0 ? ' open' : ''}`);
      mark.type = 'button';
      mark.setAttribute('aria-label', `주석: ${text}`);
      mark.style.left = `${box.x + box.width - 20}px`;
      mark.style.top = `${box.y + 2}px`;
      mark.innerHTML = `<svg width="18" height="16" viewBox="0 0 18 16"><path d="M3.5 2.5h11v8h-6l-3 3v-3h-2z" fill="${colors.paper}" stroke="${colors['syntax.comment']}"/></svg>`;
      mark.append(el('span', 'tip', text));
      stage.append(mark);
    }
  }
  host.append(stage);
  return svg;
}
function figure(host, label, isDark = false) {
  const cell = el('figure', isDark ? 'night' : '');
  const box = el('div', 'scroll');
  cell.append(el('figcaption', '', label), box);
  host.append(cell);
  return box;
}
const $ = (q) => document.querySelector(q);

const options = {
  field: '1 블록의 맨 윗줄 ★',
  mark: '2 표시만',
  flow: '3 흐름 안의 블록',
  text: '4 두지 않음(글자 안에)',
};
const themeNames = [['default', '밝은 테마'], ['dark', '어두운 테마'], ['high-contrast', '고대비'], ['print', '흑백 인쇄']];

function fixed() {
  for (const option of Object.keys(options)) mount($(`#q1-${option}`), samples.search, option);
  for (const [name, make] of kinds) mount(figure($('#kinds'), name), { textKind: 'plain', mark: '//', make }, 'field');
  const pay = samples.python;
  mount($('#on-screen'), pay, 'field');
  mount($('#on-saved'), pay, 'field');
  mount($('#off-screen'), pay, 'off', 'default', { isMarked: true });
  mount($('#off-saved'), pay, 'off');
  mount($('#code-result'), {
    textKind: 'python', mark: '#', head: 'withdraw(account, amount)', c: '계좌에서 돈을 찾는다.', make: pay.make,
  }, 'field');
  mount($('#code-drop'), { ...pay, c: null }, 'off');
  for (const [theme, name] of themeNames) mount(figure($('#themes-row'), name, theme === 'dark' || theme === 'high-contrast'), samples.search, 'field', theme);
}
const state = { option: 'field', sample: 'python', theme: 'default' };
function play() {
  const host = $('#play');
  host.replaceChildren();
  const svg = mount(host, samples[state.sample], state.option, state.theme);
  $('#size').textContent = `그림 크기 ${Math.round(svg.width)} × ${Math.round(svg.height)}`;
}
function radios(q, key, entries) {
  for (const [value, label] of entries) {
    const l = el('label');
    const i = el('input');
    Object.assign(i, { type: 'radio', name: key, value, id: `${key}-${value}`, checked: state[key] === value });
    i.addEventListener('change', () => { state[key] = value; play(); });
    l.append(i, ` ${label}`);
    $(q).append(l);
  }
}
radios('#options', 'option', Object.entries(options));
radios('#samples', 'sample', Object.entries(samples).map(([k, v]) => [k, v.name]));
radios('#themes', 'theme', themeNames);
document.addEventListener('click', (event) => {
  const mark = event.target.closest('.mark');
  for (const open of document.querySelectorAll('.mark.open')) if (open !== mark) open.classList.remove('open');
  mark?.classList.toggle('open');
});
document.fonts.ready.then(() => { fixed(); play(); });
