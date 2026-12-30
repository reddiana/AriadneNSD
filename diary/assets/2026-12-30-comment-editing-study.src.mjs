// M128의 화면 코드. 그림은 앱의 core가 그리고, 편집 칸 · 선택 · 표시만 여기서 얹는다.
import { blockTextPlace, createDoc, renderDoc, themeFor, toSvg } from '@ariadne-nsd/core';

let count = 0;
const id = (letter = 'b') => `${letter}${++count + 100}`;
const seq = (blocks) => ({ blocks, folds: [] });
const br = (blocks) => ({ id: id('r'), body: seq(blocks) });
const note = (comment) => (comment ? { comment } : {});
const p = (text, c) => ({ id: id(), kind: 'process', text, ...note(c) });
const exit = (text, c) => ({ id: id(), kind: 'exit', text, ...note(c) });
const If = (text, yes, no, c) => ({ id: id(), kind: 'if', text, yes: br(yes), no: br(no), ...note(c) });
const While = (text, body, c) => ({ id: id(), kind: 'while', text, body: seq(body), ...note(c) });
const DoWhile = (text, body, c) => ({ id: id(), kind: 'doWhile', text, body: seq(body), ...note(c) });
const Call = (diagram, args, result, c) => ({ id: id(), kind: 'call', target: { kind: 'local', diagram }, args, result, siteFolds: [], ...note(c) });
const dia = (head, blocks, c) => ({ id: id('d'), head, body: seq(blocks), ...note(c) });
const method = (text) => ({ kind: 'method', text });
const event = (text) => ({ kind: 'event', text });
const docOf = (diagrams, settings = {}, view = {}) => {
  const base = createDoc();
  return {
    content: { ...base.content, settings: { ...base.content.settings, locale: 'ko', ...settings }, diagrams },
    view: { ...base.view, ...view },
  };
};

const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};
const $ = (q) => document.querySelector(q);

/** 문서를 그려 놓는다. 표시 · 편집 칸은 돌려준 `stage`에 얹는다. */
function draw(host, doc) {
  const { scene, layout } = renderDoc(doc);
  const svg = toSvg(scene);
  const stage = el('div', 'stage');
  stage.style.width = `${svg.width}px`;
  stage.style.height = `${svg.height}px`;
  stage.style.background = scene.paper;
  const art = el('div');
  art.innerHTML = `<svg width="${svg.width}" height="${svg.height}" viewBox="${svg.viewBox}">${svg.content}</svg>`;
  stage.append(art);
  host.replaceChildren(stage);
  return { stage, layout };
}
const at = (node, box) => Object.assign(node.style, { left: `${box.x}px`, top: `${box.y}px`, width: `${box.width}px`, height: `${box.height}px` });
function overlay(stage, className, box, text) {
  const node = el('div', className, text);
  at(node, box);
  stage.append(node);
  return node;
}
/** 편집 칸처럼 보이는 상자(움직이지 않는 그림용). */
const field = (stage, box, text, isNote) => overlay(stage, `field${isNote ? ' note' : ''}`, box, text);
function marks(doc, stage, layout, kind) {
  if (kind === 'none') return;
  const texts = new Map();
  const walk = (s) => s.blocks.forEach((b) => {
    if (b.comment) texts.set(b.id, b.comment);
    for (const inner of [b.body, b.yes?.body, b.no?.body]) if (inner) walk(inner);
  });
  doc.content.diagrams.forEach((d) => { if (d.comment) texts.set(d.id, d.comment); walk(d.body); });
  for (const owner of layout.hiddenComments) {
    const box = layout.boxes.get(owner);
    const isHead = owner.startsWith('d');
    const top = isHead && doc.content.settings.headStyle === 'shape' ? 16 : 0;
    const mark = el('button', `mark ${kind}`);
    mark.type = 'button';
    mark.setAttribute('aria-label', `주석: ${texts.get(owner)}`);
    mark.style.left = `${box.x + box.width - 18}px`;
    mark.style.top = `${box.y + top}px`;
    const color = themeFor('default').colors['syntax.comment'];
    mark.innerHTML = kind === 'corner'
      ? `<svg width="18" height="16"><path d="M9 .5h8.5v8.5z" fill="${color}"/></svg>`
      : `<svg width="18" height="16"><path d="M3.5 2.5h11v8h-6l-3 3v-3h-2z" fill="#fff" stroke="${color}"/></svg>`;
    mark.append(el('span', 'tip', texts.get(owner)));
    stage.append(mark);
  }
}

// Q2. 편집하는 모습
function editing() {
  const make = () => docOf([dia(null, [p('lo ← 0'), While('while lo < hi', [p('mid ← (lo + hi) / 2')], '답은 언제나 lo와 hi 사이')])]);
  const place = (host, paint) => {
    const doc = make();
    const { stage, layout } = draw($(host), doc);
    const owner = doc.content.diagrams[0].body.blocks[1].id;
    const node = layout.nodes.find((n) => n.id === owner);
    paint(stage, node.comment.box, node.head, node);
  };
  place('#q2-tab', (stage, strip, head) => {
    field(stage, { ...strip, height: strip.height + 2 }, '답은 언제나 lo와 hi 사이', true);
    overlay(stage, 'faint', head);
  });
  place('#q2-one', (stage, strip, head) => {
    const box = field(stage, { ...strip, height: strip.height + head.height + 14 }, '답은 언제나 lo와 hi 사이', true);
    box.append(el('hr'), el('span', 'plain', 'while lo < hi'));
  });
  place('#q2-side', (stage, strip, head) => {
    overlay(stage, 'selected', { ...strip, height: strip.height + head.height + 32 });
    stage.style.marginRight = '190px';
    const panel = overlay(stage, 'panel', { x: Number.parseFloat(stage.style.width) + 4, y: 24, width: 180, height: 118 });
    panel.append(el('b', '', '주석'), el('div', 'field static note', '답은 언제나 lo와 hi 사이'));
  });
}

// Q3. 헤더
function headers() {
  const own = (d) => ({ ...d, comment: undefined, body: seq([{ id: 'b1', kind: 'process', text: d.comment }, ...d.body.blocks]) });
  const recolor = (host) => {
    for (const text of host.querySelectorAll('svg text')) {
      if (!['a는 오름차순', '1초마다 온다'].includes(text.textContent)) continue;
      text.setAttribute('fill', themeFor('default').colors['syntax.comment']);
      text.style.fontStyle = 'italic';
    }
  };
  for (const [host, change] of [['#q3-in', (d) => d], ['#q3-cell', own]]) {
    const target = $(host);
    for (const [headStyle, d] of [
      ['shape', dia(method('이진 검색(a, x)'), [p('lo ← 0')], 'a는 오름차순')],
      ['shape', dia(event('타이머'), [p('남은 시간 줄이기')], '1초마다 온다')],
      ['title', dia(method('이진 검색(a, x)'), [p('lo ← 0')], 'a는 오름차순')],
    ]) {
      const box = el('div');
      target.append(box);
      const { comment, ...rest } = change(d);
      draw(box, docOf([comment ? { ...rest, comment } : rest], { headStyle }));
      if (change === own) recolor(box);
    }
  }
}

// Q4. 펴 보인 호출 블록과 접힌 것
function opened() {
  const make = (isInside) => {
    const text = '안정 정렬이어야 함';
    const sort = dia(method('정렬(a)'), [p('작은 것부터 고른다'), p('앞으로 옮긴다', '같으면 그대로')], '제자리에서 한다');
    const call = Call(sort.id, 'a', '', text);
    const { comment, ...bare } = call;
    const target = isInside
      ? { ...sort, body: seq([{ id: 'b1', kind: 'process', text }, ...sort.body.blocks]) }
      : sort;
    return { doc: docOf([dia(null, [p('a ← 점수표'), isInside ? bare : call, p('출력 a')]), target], {}, { opened: [[call.id]] }) };
  };
  for (const [host, isInside] of [['#q4-above', false], ['#q4-inside', true]]) {
    const target = $(host);
    const { doc } = make(isInside);
    const { layout } = draw(target, doc);
    // 부르는 쪽만 보인다(오른쪽의 Method는 자른다).
    const first = layout.diagrams[0].box;
    target.firstChild.style.width = `${first.x + first.width + 24}px`;
    target.firstChild.style.height = `${first.y + first.height + 24}px`;
    target.firstChild.style.overflow = 'hidden';
    if (isInside) for (const text of target.querySelectorAll('svg text')) if (text.textContent === '안정 정렬이어야 함') {
      text.setAttribute('fill', themeFor('default').colors['syntax.comment']);
      text.style.fontStyle = 'italic';
    }
  }
  const loop = While('while lo < hi', [p('mid ← (lo + hi) / 2', '넘침 주의'), p('비교한다')], '답은 언제나 lo와 hi 사이');
  draw($('#fold-open'), docOf([dia(null, [loop])]));
  draw($('#fold-closed'), docOf([dia(null, [loop])], {}, { folded: [loop.id] }));
}

// Q5. 끈 화면
function hidden() {
  const doc = docOf([dia(method('이진 검색(a, x)'), [
    p('hi ← n', '반열린 구간'),
    While('while lo < hi', [If('a[mid] < x', [p('lo ← mid + 1')], [p('hi ← mid', '하나 줄지 않는다')], '같으면 왼쪽으로')], '답은 언제나 lo와 hi 사이'),
    exit('return lo'),
  ], 'a는 오름차순')], { headStyle: 'title' }, { comments: false });
  for (const kind of ['corner', 'bubble', 'none']) {
    const { stage, layout } = draw($(`#q5-${kind}`), doc);
    marks(doc, stage, layout, kind);
  }
}

// 해 보기: 블록을 고르고 키로 주석을 단다. 키 넷을 모두 받는다.
const lab = {
  doc: null, picked: null, edit: null, prefix: null, mark: 'corner',
};
function labDoc(headStyle) {
  return docOf([dia(method('이진 검색(a, x)'), [
    p('lo ← 0'),
    p('hi ← n', '반열린 구간'),
    While('while lo < hi', [p('mid ← (lo + hi) / 2'), If('a[mid] < x', [p('lo ← mid + 1')], [p('hi ← mid')])], '답은 언제나 lo와 hi 사이'),
    exit('return lo'),
  ])], { headStyle });
}
const mapSeq = (s, owner, change) => ({ ...s, blocks: s.blocks.map((b) => mapBlock(b, owner, change)) });
function mapBlock(b, owner, change) {
  if (b.id === owner) return change(b);
  const next = { ...b };
  if (b.body) next.body = mapSeq(b.body, owner, change);
  for (const key of ['yes', 'no']) if (b[key]) next[key] = { ...b[key], body: mapSeq(b[key].body, owner, change) };
  return next;
}
const change = (doc, owner, fn) => ({
  ...doc,
  content: { ...doc.content, diagrams: doc.content.diagrams.map((d) => (d.id === owner ? fn(d) : { ...d, body: mapSeq(d.body, owner, fn) })) },
});
function find(doc, owner) {
  let found = null;
  change(doc, owner, (x) => ((found = x), x));
  return found;
}
const withComment = (text) => (x) => {
  const { comment, ...rest } = x;
  return text.trim() === '' ? rest : { ...rest, comment: text };
};
const isHead = (owner) => owner.startsWith('d');
const withText = (text) => (x) => (isHead(x.id) ? { ...x, head: { ...x.head, text } } : { ...x, text });
const say = (text) => { $('#lab-said').textContent = text; };

function labDraw() {
  const { edit } = lab;
  // 새 주석 칸도 자리가 있어야 하므로 편집하는 동안에는 빈 주석을 한 칸짜리로 그린다.
  const shown = edit?.part === 'comment'
    ? change(lab.doc, edit.owner, (x) => ({ ...x, comment: edit.text === '' ? ' ' : edit.text }))
    : edit ? change(lab.doc, edit.owner, withText(edit.text)) : lab.doc;
  const host = $('#lab');
  const { stage, layout } = draw(host, shown);
  lab.layout = layout;
  stage.addEventListener('pointerdown', (event) => { if (event.target.closest('textarea, .mark')) return; event.preventDefault(); press(event); });
  stage.addEventListener('dblclick', (event) => { if (!event.target.closest('textarea, .mark')) twice(event); });
  marks(shown, stage, layout, lab.mark);
  if (lab.picked && !edit) {
    const box = isHead(lab.picked) ? layout.diagrams[0].head : layout.boxes.get(lab.picked);
    if (box) overlay(stage, 'selected', box);
  }
  if (!edit) return;
  const area = el('textarea', edit.part === 'comment' ? 'note' : '');
  area.setAttribute('aria-label', edit.part === 'comment' ? '주석' : '텍스트');
  area.spellcheck = false;
  area.value = edit.text;
  const box = editBox(layout, edit);
  at(area, box);
  area.addEventListener('input', () => { edit.text = area.value; edit.caret = area.selectionStart; labDraw(); });
  area.addEventListener('keydown', (event) => {
    event.stopPropagation();
    if (event.isComposing) return;
    if ((event.key === 'Enter' && !event.shiftKey) || event.key === 'Escape') { event.preventDefault(); done(); host.focus(); }
    if (event.key === 'Tab') { event.preventDefault(); const { owner, part } = edit; done(); open(owner, part === 'comment' ? 'text' : 'comment'); }
  });
  stage.append(area);
  area.focus({ preventScroll: true });
  area.setSelectionRange(edit.caret ?? area.value.length, edit.caret ?? area.value.length);
}
function editBox(layout, { owner, part }) {
  if (part === 'comment') {
    const box = layout.comments.get(owner)?.box;
    return isHead(owner) ? { x: box.x - 4, y: box.y - 2, width: Math.max(box.width, 120), height: box.height + 4 } : box;
  }
  const node = layout.nodes.find((n) => n.id === owner);
  if (node.kind !== 'diagramHead') return blockTextPlace(node).box;
  const top = node.style === 'title' ? 14 : 16;
  const end = node.comment ? node.comment.box.y : node.box.y + node.box.height;
  return { x: node.box.x, y: node.box.y + top, width: node.box.width, height: end - node.box.y - top };
}
function open(owner, part) {
  const target = find(lab.doc, owner);
  if (part === 'comment' && !lab.doc.view.comments) { toggle(true); say('주석 보기를 켰습니다'); } else say(part === 'comment' ? '주석 편집: Enter로 완료, Tab으로 텍스트 칸' : '텍스트 편집: Enter로 완료, Tab으로 주석 칸');
  lab.picked = owner;
  lab.edit = { owner, part, text: part === 'comment' ? (target.comment ?? '') : (target.text ?? target.head.text) };
  labDraw();
}
function done() {
  const { edit } = lab;
  if (!edit) return;
  lab.edit = null;
  lab.doc = change(lab.doc, edit.owner, edit.part === 'comment' ? withComment(edit.text) : withText(edit.text));
  say('');
  labDraw();
}
function hit(event) {
  const frame = $('#lab .stage').getBoundingClientRect();
  const [x, y] = [event.clientX - frame.left, event.clientY - frame.top];
  const inside = (b) => x >= b.x && x < b.x + b.width && y >= b.y && y < b.y + b.height;
  const region = lab.layout.regions.filter((r) => inside(r.box)).at(-1);
  const owner = region?.blockId ?? region?.diagramId ?? null;
  const strip = owner && lab.layout.comments.get(owner)?.box;
  return { owner, isComment: Boolean(strip && inside(strip)) };
}
function press(event) {
  const { owner } = hit(event);
  if (lab.edit) done();
  lab.picked = owner;
  labDraw();
  $('#lab').focus({ preventScroll: true });
}
function twice(event) {
  const { owner, isComment } = hit(event);
  if (owner) open(owner, isComment ? 'comment' : 'text');
}
function toggle(on) {
  lab.doc = { ...lab.doc, view: { ...lab.doc.view, comments: on } };
  $('#lab-comments').checked = on;
}
function keys(event) {
  if (lab.edit || !lab.picked || event.isComposing) return;
  const was = lab.prefix;
  lab.prefix = null;
  $('#lab-hint').hidden = true;
  const isComment =
    (was === 'g' && event.code === 'KeyC') ||
    (event.key === 'F2' && event.shiftKey) ||
    (event.code === 'KeyN' && !event.ctrlKey && !event.metaKey) ||
    (event.key === '/' && (event.ctrlKey || event.metaKey));
  if (isComment) { event.preventDefault(); open(lab.picked, 'comment'); return; }
  if (event.code === 'KeyG' && !event.ctrlKey && !event.metaKey) { event.preventDefault(); lab.prefix = 'g'; $('#lab-hint').hidden = false; return; }
  if (event.key === 'Enter' || (event.key === 'F2' && !event.shiftKey)) { event.preventDefault(); open(lab.picked, 'text'); }
}
function playground() {
  const start = () => { lab.doc = labDoc($('#lab-title').checked ? 'title' : 'shape'); lab.edit = null; toggle(true); lab.picked = lab.doc.content.diagrams[0].body.blocks[0].id; labDraw(); };
  $('#lab').addEventListener('keydown', keys);
  $('#lab').addEventListener('focusout', (event) => { if (event.target.matches?.('textarea') && event.target.isConnected && !$('#lab').contains(event.relatedTarget)) setTimeout(done); });
  $('#lab-comments').addEventListener('change', (event) => { done(); toggle(event.target.checked); labDraw(); });
  $('#lab-title').addEventListener('change', (event) => { done(); lab.doc = { ...lab.doc, content: { ...lab.doc.content, settings: { ...lab.doc.content.settings, headStyle: event.target.checked ? 'title' : 'shape' } } }; labDraw(); });
  $('#lab-mark').addEventListener('change', (event) => { lab.mark = event.target.value; labDraw(); });
  $('#lab-edit').addEventListener('click', () => { if (lab.picked) open(lab.picked, 'comment'); });
  $('#lab-reset').addEventListener('click', start);
  start();
}
document.addEventListener('click', (event) => {
  const mark = event.target.closest('.mark');
  for (const other of document.querySelectorAll('.mark.open')) if (other !== mark) other.classList.remove('open');
  mark?.classList.toggle('open');
});
document.fonts.ready.then(() => { editing(); headers(); opened(); hidden(); playground(); });
