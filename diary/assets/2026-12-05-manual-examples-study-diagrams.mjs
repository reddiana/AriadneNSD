// Builds the candidate diagrams for M107 as .ns.svg with the skill's engine.
import { writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const nsd = process.argv[2];
const out = process.argv[3];
mkdirSync(out, { recursive: true });

let b = 0, r = 0, d = 0;
const reset = () => { b = 0; r = 0; d = 0; };
const P = (text) => ({ id: `b${++b}`, kind: 'process', text });
const E = () => P('');
const br = (body, label) => ({ id: `r${++r}`, ...(label ? { label } : {}), body: body.length ? body : [E()] });
const If = (text, yes, no) => ({ id: `b${++b}`, kind: 'if', text, yes: br(yes), no: br(no) });
const Case = (text, arms, other) => ({ id: `b${++b}`, kind: 'case', text, arms: arms.map(([l, body]) => br(body, l)), otherwise: br(other) });
const W = (text, body) => ({ id: `b${++b}`, kind: 'while', text, body });
const D = (text, body) => ({ id: `b${++b}`, kind: 'doWhile', text, body });
const L = (body) => ({ id: `b${++b}`, kind: 'endless', body });
const X = (text) => ({ id: `b${++b}`, kind: 'exit', text });
const Par = (text, branches) => ({ id: `b${++b}`, kind: 'parallel', text, branches: branches.map((x) => br(x)) });
const dia = (body) => ({ id: `d${++d}`, body });

function save(name, diagrams) {
  const model = {
    format: 'ariadne-nsd', version: 2,
    settings: { textKind: 'plain', theme: 'default', headStyle: 'title', locale: 'ko' },
    diagrams,
    view: { folded: [], opened: [], bands: true, resultSymbol: '←' },
  };
  const file = `${out}/${name}.json`;
  writeFileSync(file, JSON.stringify(model));
  execFileSync('node', [nsd, 'save', file, '-o', `${out}/${name}.ns.svg`]);
  reset();
}

// 블록 그림 1
save('b1-grades', [dia([
  W('for i ← 1 to n', [
    D('score < 0 또는 score > 100', [P('score ← read()')]),
    If('score ≥ 60', [P('result ← "합격"')], [P('result ← "불합격"')]),
    Case('score / 10', [['10, 9', [P('grade ← "A"')]], ['8', [P('grade ← "B"')]], ['7', [P('grade ← "C"')]]], [P('grade ← "F"')]),
    P('print(result, grade)'),
  ]),
])]);
save('b2-if', [dia([P('n ← read()'), If('n mod 2 = 0', [P('print("짝수")')], [P('print("홀수")')])])]);
save('b2-case', [dia([P('score ← read()'), Case('score / 10', [['10, 9', [P('print("A")')]], ['8', [P('print("B")')]]], [P('print("F")')])])]);
save('b2-while', [dia([P('n ← 10'), W('n > 0', [P('print(n)'), P('n ← n − 1')]), P('print("발사!")')])]);
save('b2-dowhile', [dia([D('n < 1 또는 n > 100', [P('print("1에서 100 사이의 수")'), P('n ← read()')]), P('print(n)')])]);

// 블록 그림 2: 무한 반복과 탈출
save('e1-guess', [dia([
  P('secret ← random(1, 100)'),
  L([
    P('guess ← read()'),
    If('guess = secret', [P('print("정답!")'), X('break')], [
      If('guess < secret', [P('print("더 크게")')], [P('print("더 작게")')]),
    ]),
  ]),
])]);
save('e2-menu', [dia([
  L([
    P('cmd ← read()'),
    If('cmd = "끝"', [X('break')], [P('run(cmd)')]),
  ]),
  P('print("안녕히 가세요")'),
])]);
// 병렬 처리
save('p2-breakfast', [dia([Par('', [[P('커피 내리기')], [P('빵 굽기')]]), P('아침 먹기')])]);
save('p3-download', [dia([Par('', [[P('a ← download(url1)')], [P('b ← download(url2)')]]), P('show(a, b)')])]);

// 분기 삽입
const grade = (extra) => Case('score / 10', [['10, 9', [P('grade ← "A"')]], ['8', [P('grade ← "B"')]], ...(extra ? [['7', []]] : [])], [P('grade ← "F"')]);
save('c1-before', [dia([grade(false)])]);
save('c1-after', [dia([grade(true)])]);
const calc = (extra) => Case('op', [['+', [P('r ← a + b')]], ['−', [P('r ← a − b')]], ...(extra ? [['×', []]] : [])], [P('print("모르는 연산")')]);
save('c3-before', [dia([calc(false)])]);
save('c3-after', [dia([calc(true)])]);
const menu = (extra) => Case('choice', [['1', [P('make("커피")')]], ['2', [P('make("녹차")')]], ...(extra ? [['3', []]] : [])], [P('print("없는 메뉴")')]);
save('c2-before', [dia([menu(false)])]);
save('c2-after', [dia([menu(true)])]);

// 감싸기 · 풀기
save('w1-before', [dia([P('x ← read()'), P('y ← 100 / x'), P('print(y)')])]);
save('w1-after', [dia([P('x ← read()'), If('x ≠ 0', [P('y ← 100 / x'), P('print(y)')], [])])]);
save('w2-before', [dia([P('print("안녕")')])]);
save('w2-after', [dia([W('for i ← 1 to 3', [P('print("안녕")')])])]);
console.log('ok');
