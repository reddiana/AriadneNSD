// M118의 화면 코드. 앱의 core(레이아웃 · 그리기)를 그대로 묶어 쓰고, 입력 칸만 안마다 다르게 둔다.
import { blockTextPlace, createDoc, renderDoc, themeFor, toSvg } from '@ariadne-nsd/core';

const PADX = 10;
const PADY = 7;
const LINE = 18;
const seq = (...blocks) => ({ blocks, folds: [] });
let count = 0;
const id = () => `s${++count}`;
const p = (text) => ({ id: id(), kind: 'process', text });
const br = (...b) => ({ id: id(), body: seq(...b) });
const If = (text, yes, no) => ({ id: 'T', kind: 'if', text, yes: br(...yes), no: br(...no) });

const If2 = (text, yes, no) => ({ ...If(text, yes, no), id: id() });

const samples = {
  short: { name: '보통', make: (t) => [p('읽기 x'), If(t, [p('y = 1')], [p('y = -1')]), p('출력 y')], text: 'x > 0' },
  uneven: { name: '갈래 폭이 다를 때', make: (t) => [If(t, [p('total = total + price * count')], [p('skip')])], text: 'count > 0' },
  long: { name: '긴 글', make: (t) => [If(t, [p('승인')], [p('거절')])], text: 'amount <= limit && isActive' },
  lines: { name: '여러 줄', make: (t) => [If(t, [p('저장')], [p('오류 표시')])], text: '이름이 있고\n나이 >= 18' },
  empty: { name: '방금 삽입한 빈 조건', make: (t) => [p('읽기 x'), If(t, [p('')], [p('')])], text: '' },
  narrow: {
    name: '좁은 칸(중첩)',
    make: (t) => [{ id: 'O', kind: 'if', text: 'a > b', yes: br(If(t, [p('1')], [p('2')])), no: br(p('3')) }],
    text: 'a > c',
  },
  case: {
    name: 'Case',
    make: (t) => [{
      id: 'T', kind: 'case', text: t,
      arms: [{ id: id(), label: "'A'", body: seq(p('우수')) }, { id: id(), label: "'B'", body: seq(p('보통')) }],
      otherwise: br(p('다시')),
    }],
    text: 'grade',
  },
  process: {
    name: '처리 블록',
    make: (t) => [p('준비'), { id: 'T', kind: 'process', text: t }, If2('cmd > 0', [p('실행')], [p('끝내기')])],
    text: 'cmd = 읽기()',
  },
  loop: {
    name: '반복 조건',
    make: (t) => [p('i = 0'), { id: 'T', kind: 'while', text: t, body: seq(p('i = i + 1')) }, p('출력 i')],
    text: 'i < n',
  },
  parallel: {
    name: '병렬 처리',
    make: (t) => [{ id: 'T', kind: 'parallel', text: t, branches: [br(p('메일 보내기')), br(p('기록 남기기'))] }],
    text: '동시에',
  },
};

const options = {
  A: '지금: 칸 전체를 종이 색으로 덮음',
  B: '블록 색 그대로 + 사선 · 라벨',
  C: '글자 둘레만 작은 입력 칸',
  D: '종이 색 바탕 + 사선 · 라벨',
};

/**
 * 블록 전체를 쓰는 입력 칸의 테두리: 원래 선에서 몇 px 안쪽(`inset`), 굵기(`line`).
 * `short`는 배포된 버전(a453373)처럼 칸이 오른쪽 · 아래 선에 1px 모자란 것.
 */
const places = {
  now: { name: '지금 배포된 것', inset: 0, line: 2, short: 1 },
  over2: { name: '겹치기 2px ★', inset: 0, line: 2, short: 0 },
  over: { name: '겹치기 1px', inset: 0, line: 1, short: 0 },
  in1: { name: '안쪽 1px', inset: 1, line: 1, short: 0 },
  in2: { name: '안쪽 2px', inset: 2, line: 1, short: 0 },
  in3: { name: '안쪽 3px', inset: 3, line: 1, short: 0 },
};
const placeNames = Object.entries(places).map(([key, { name }]) => [key, name]);

function render(sample, text, theme) {
  const base = createDoc();
  const content = {
    ...base.content,
    settings: { ...base.content.settings, theme, locale: 'ko' },
    diagrams: [{ ...base.content.diagrams[0], head: null, body: seq(...samples[sample].make(text)) }],
  };
  return renderDoc({ ...base, content });
}

/** 살아 있는 다이어그램 하나: `option`의 입력 칸이 늘 열려 있다. `S`는 선택만 한 모습. */
function mount(host, option, sample, theme) {
  const stage = document.createElement('div');
  stage.className = 'stage';
  const art = document.createElement('div');
  const frame = document.createElement('div');
  const area = document.createElement('textarea');
  frame.className = 'frame';
  area.className = 'area';
  area.spellcheck = false;
  area.setAttribute('aria-label', `${option} ${samples[sample].name}`);
  area.value = samples[sample].text;
  stage.append(art, frame, area);
  host.append(stage);
  if (option === 'S') area.style.display = 'none';

  const draw = () => {
    const colors = themeFor(theme).colors;
    const orange = themeFor(theme).kind === 'dark' ? '#f08a4b' : '#d0500b';
    const { scene, layout } = render(sample, area.value, theme);
    const node = layout.nodes.find((n) => n.id === 'T');
    const head = node.kind === 'parallel' ? node.top : node.head;
    const isBand = node.kind === 'parallel';
    const border = places[option];
    const elements = border || option === 'S' || option === 'A' ? scene.elements : scene.elements.flatMap((e) => {
      if (e.blockId !== 'T') return [e];
      if (e.kind === 'text' && e.fontSize === 13) return [];
      if (option === 'D' && e.kind === 'rect') {
        return isBand
          ? [e, { ...e, x: head.x, y: head.y, width: head.width, height: head.height, fill: colors.paper }]
          : [{ ...e, fill: colors.paper }];
      }
      return [e];
    });
    const svg = toSvg({ ...scene, elements });
    art.innerHTML = `<svg width="${svg.width}" height="${svg.height}" viewBox="${svg.viewBox}">${svg.content}</svg>`;
    stage.style.width = `${svg.width}px`;
    stage.style.height = `${svg.height}px`;
    stage.style.background = colors.paper;

    const place = (el, x, y, w, h) => Object.assign(el.style, {
      left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px`,
    });
    if (option === 'S') {
      place(frame, node.box.x, node.box.y, node.box.width + 1, node.box.height + 1);
      frame.style.border = `3px solid ${orange}`;
      return;
    }
    area.style.color = colors['text.primary'];
    area.style.caretColor = colors['text.primary'];
    if (border) {
      const { inset, line, short } = border;
      // 앱과 같은 셈: 왼쪽 · 위 선은 box 안의 첫 1px, 오른쪽 · 아래 선은 box 바로 밖의 1px. 글자 자리는 그대로.
      const { box } = blockTextPlace(node);
      frame.style.display = 'none';
      place(area, box.x + inset, box.y + inset, box.width - 2 * inset + 1 - short, box.height - 2 * inset + 1 - short);
      Object.assign(area.style, {
        background: colors.paper, textAlign: 'left', border: `${line}px solid ${orange}`, padding: `${PADY - line - inset}px ${PADX - line - inset}px`,
      });
      return;
    }
    if (option === 'A') {
      frame.style.display = 'none';
      place(area, head.x, head.y, head.width, head.height);
      Object.assign(area.style, { background: colors.paper, border: `2px solid ${orange}`, padding: '5px 8px' });
      return;
    }
    // 글자는 다이어그램이 그리는 바로 그 자리에: 꼭짓점 위, 칸 안으로 밀어 넣음.
    const half = node.text.width / 2;
    const last = node.columns?.at(-1)?.label?.column.x;
    const vertex = isBand ? head.x + head.width / 2 : node.splitX ?? last;
    const cx = Math.min(Math.max(vertex, head.x + half + PADX), head.x + head.width - half - PADX);
    const top = head.y + PADY - (isBand ? 0 : 2);
    const lines = area.value.split('\n').length;
    if (option === 'C') {
      frame.style.display = 'none';
      const w = Math.max(node.text.width + 14, 56);
      const x = Math.min(Math.max(cx - w / 2, head.x + 2), head.x + head.width - w - 2);
      place(area, x, top - 3, w, lines * LINE + 6);
      Object.assign(area.style, { background: colors.paper, border: `2px solid ${orange}`, padding: '1px 0' });
      return;
    }
    const halo = option === 'D' ? colors.paper : isBand ? colors['block.loop'] : colors['block.branch'];
    const room = Math.min(cx - head.x, head.x + head.width - cx);
    place(frame, head.x, head.y, head.width + 1, head.height + 1);
    frame.style.border = `2px solid ${orange}`;
    place(area, cx - room, top, 2 * room, lines * LINE);
    const ring = [];
    for (let a = 0; a < 16; a++) {
      const t = (a * Math.PI) / 8;
      for (const r of [1.5, 3]) ring.push(`${(r * Math.cos(t)).toFixed(2)}px ${(r * Math.sin(t)).toFixed(2)}px 0 ${halo}`);
    }
    Object.assign(area.style, { background: 'transparent', border: '0', padding: '0', textShadow: ring.join(',') });
  };
  area.addEventListener('input', draw);
  draw();
  return area;
}

/** 블록 전체가 입력 칸인 상황. 테두리 자리의 비교에만 쓴다. */
const whole = ['process', 'loop'];
const state = { option: 'C', sample: 'short', theme: 'default' };
const $ = (q) => document.querySelector(q);

function playground() {
  const host = $('#play');
  host.replaceChildren();
  const area = mount(host, state.option, state.sample, state.theme);
  area.focus({ preventScroll: true });
  area.select();
}
function gallery() {
  const host = $('#gallery');
  host.replaceChildren();
  for (const key of Object.keys(samples).filter((k) => !whole.includes(k))) {
    const h = document.createElement('h3');
    h.textContent = samples[key].name;
    const row = document.createElement('div');
    row.className = 'cells';
    for (const o of ['S', ...Object.keys(options)]) {
      const cell = document.createElement('figure');
      const cap = document.createElement('figcaption');
      cap.textContent = o === 'S' ? '선택만 함' : `${o}${o === 'D' ? ' ★' : ''}`;
      const box = document.createElement('div');
      cell.append(cap, box);
      row.append(cell);
      mount(box, o, key, state.theme);
    }
    host.append(h, row);
  }
}
const themeNames = [['default', '밝은 테마'], ['dark', '어두운 테마'], ['high-contrast', '고대비'], ['print', '흑백 인쇄']];
function figure(row, label) {
  const cell = document.createElement('figure');
  const cap = document.createElement('figcaption');
  cap.textContent = label;
  const box = document.createElement('div');
  cell.append(cap, box);
  row.append(cell);
  return box;
}
/** 모서리 하나를 6배로: 왼쪽 위 또는 오른쪽 아래. */
function lens(host, key, sample, theme, corner) {
  const { inset, short } = places[key];
  const view = document.createElement('div');
  view.className = 'lens';
  const inner = document.createElement('div');
  view.append(inner);
  host.append(view);
  const area = mount(inner, key, sample, theme);
  area.tabIndex = -1;
  const at = (name) => parseFloat(area.style[name]);
  const x = corner === 'start' ? at('left') - inset - 5 : at('left') + at('width') + inset + short - 11;
  const y = corner === 'start' ? at('top') - inset - 5 : at('top') + at('height') + inset + short - 11;
  inner.style.transform = `scale(6) translate(${-x}px, ${-y}px)`;
}
const border = { place: 'over2', sample: 'process', theme: 'default' };
function borderPlay() {
  const host = $('#border-play');
  host.dataset.theme = border.theme;
  const at = scrollY;
  host.replaceChildren();
  mount(host, border.place, border.sample, border.theme).focus({ preventScroll: true });
  scrollTo(0, at);
}
function borders() {
  for (const [q, theme, sample] of [['#border-light', 'default', 'process'], ['#border-loop', 'default', 'loop'], ['#border-dark', 'dark', 'process']]) {
    for (const [key, name] of placeNames) mount(figure($(q), name), key, sample, theme);
  }
  for (const [key, name] of placeNames) {
    const box = figure($('#border-zoom'), name);
    box.className = 'lenses';
    lens(box, key, 'process', 'default', 'start');
    lens(box, key, 'process', 'default', 'end');
  }
  borderPlay();
}
function radios(q, name, entries, on = state, change = null) {
  const host = $(q);
  for (const [value, label] of entries) {
    const l = document.createElement('label');
    const i = document.createElement('input');
    i.type = 'radio';
    i.name = q;
    i.value = value;
    i.checked = on[name] === value;
    i.addEventListener('change', () => {
      on[name] = value;
      if (change) return change();
      document.body.dataset.theme = state.theme;
      playground();
      if (name === 'theme') gallery();
    });
    l.append(i, ` ${label}`);
    host.append(l);
  }
}
radios('#options', 'option', Object.entries(options).map(([k, v]) => [k, `${k} ${v}${k === 'D' ? ' ★' : ''}`]));
radios('#samples', 'sample', Object.entries(samples).filter(([k]) => !whole.includes(k)).map(([k, v]) => [k, v.name]));
radios('#themes', 'theme', themeNames);
radios('#border-insets', 'place', placeNames, border, borderPlay);
radios('#border-samples', 'sample', whole.map((k) => [k, samples[k].name]), border, borderPlay);
radios('#border-themes', 'theme', themeNames, border, borderPlay);
document.fonts.ready.then(() => { gallery(); playground(); borders(); });
