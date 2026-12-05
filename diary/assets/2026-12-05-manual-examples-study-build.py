# Builds M107 (manual-examples-study.html) from the candidate diagrams drawn with the
# ariadne-nsd skill's engine (nsd.mjs save). Usage: python <this> <folder of .ns.svg>
import base64
import pathlib
import sys

src = pathlib.Path(sys.argv[1])
out = pathlib.Path(__file__).with_name('2026-12-05-manual-examples-study.html')


def img(name, alt):
    data = base64.b64encode((src / f'{name}.ns.svg').read_bytes()).decode()
    return f'<img src="data:image/svg+xml;base64,{data}" alt="{alt}">'


def fig(name, cap):
    return f'<figure>{img(name, cap)}<figcaption>{cap}</figcaption></figure>'


def pair(a, ca, b, cb):
    return f'<div class="row">{fig(a, ca)}<span class="to">→</span>{fig(b, cb)}</div>'


def option(n, title, body, rec=False):
    tag = ' <span class="rec">추천</span>' if rec else ''
    return f'<div class="opt"><h3>{n}. {title}{tag}</h3>{body}</div>'


sections = []

sections.append(('Q1', '"블록" 절의 첫 그림: 처리 · If · Case · While · Do-While', '''
<p class="now">지금: <code>x ← read()</code> 아래에 빈 If, 빈 Case(<code>cmd</code>), 빈 While(<code>i &lt; n</code>),
빈 Do-While(<code>until done</code>)을 쌓은 그림. 블록 대부분이 <code>∅</code>이고 서로 상관이 없다. 선택 테두리(주황)도 찍혀 있다.</p>
''' + option(1, '프로그램 하나에 다섯 블록 — 학생 n명의 성적', '''
<p>한 프로그램 안에 다섯 블록이 모두 들어간다. 빈 칸이 없다. 대신 그림이 크고 겹쳐 있어 블록 하나하나를 찾기는 2번보다 어렵다.</p>
<div class="row">''' + fig('b1-grades', 'For(While)로 n명, Do-While로 0~100만 받기, If로 합격, Case로 등급') + '</div>') + option(2, '블록마다 작은 예제 하나 — 넷을 따로 찍어 표의 줄 곁에', '''
<p>교과서(독일 학교 자료, 위키백과)가 블록을 가르치는 방식. 그림마다 블록 하나가 주인공이고 처리 블록은 모든 그림에 있다.
표의 각 줄(If · Case · While · Do-While) 곁에 그 그림을 두거나, 그림 넷을 두 줄로 나란히 둔다.
Case는 Q4의 분기 삽입 그림과 같은 예제(등급)라 이어서 읽힌다.</p>
<div class="row">''' + fig('b2-if', 'If: 짝수와 홀수') + fig('b2-case', 'Case: 점수로 등급') + fig('b2-while', 'While: 10부터 거꾸로 세기') + fig('b2-dowhile', 'Do-While: 1~100이 들어올 때까지 다시 묻기') + '</div>', rec=True)))

sections.append(('Q2', '"블록" 절의 둘째 그림: 무한 반복과 탈출', '''
<p class="now">지금: <code>connect()</code> · <code>msg ← receive()</code> · <code>msg = quit</code> · 병렬 처리(<code>shut down</code>, <code>save(log)</code>, <code>close(socket)</code>).
서버 코드라 처음 보는 분께는 낯설다.</p>
''' + option(1, '메뉴 — "끝"을 넣으면 빠져나감', '''<p>조사한 교육 자료가 무한 반복 + 탈출의 예로 드는 것(메뉴, 0이면 종료). 가장 짧다.</p>
<div class="row">''' + fig('e2-menu', '명령을 읽어 실행하다가 "끝"이면 break') + '</div>', rec=True) + option(2, '숫자 맞히기 게임', '''<p>재미있고 If 안에 If가 들어가 조금 더 길다. 탈출 앞에 처리 블록이 있는 모습도 보인다.</p>
<div class="row">''' + fig('e1-guess', '맞히면 "정답!" 하고 break, 아니면 크다 · 작다') + '</div>')))

sections.append(('Q3', '병렬 처리 블록을 어디에 둘까', '''
<p class="now">지금: "블록" 절의 둘째 그림, 본문 글, 표에 있고, "감싸기 · 풀기, 분기 삽입" 절의 본문에도 두 문장이 있다.
조사한 학교 자료 세 곳에는 병렬 처리가 없고, 위키백과는 그림 한 장 · 한 줄로만 소개한다.</p>
''' + option(1, '그림과 본문에서 빼고 표의 맨 끝으로 — "드물게 쓰는 블록"', '''<p>"블록" 절의 그림 · 본문 글에서 병렬 처리를 빼고, 표의 맨 아래(호출 다음)에 둔다.
"감싸기 · 풀기, 분기 삽입" 절의 병렬 처리 문장은 본문에서 빼 절 끝의 팁 한 줄로 옮긴다. 그림은 없다.</p>''', rec=True)
    + option(2, '절 끝에 작은 그림 하나와 함께 — 아침 준비', '''<p>1번처럼 앞에서 빼되, "블록" 절 끝에 "여러 일을 함께" 소단락을 두고 일상 예제 그림 하나.</p>
<div class="row">''' + fig('p2-breakfast', '커피를 내리는 동안 빵을 굽고, 둘 다 끝나면 아침 먹기') + '</div>')
    + option(3, '절 끝에 작은 그림 하나와 함께 — 내려받기 둘', '''<p>2번과 같은 자리, 프로그램다운 예제.</p>
<div class="row">''' + fig('p3-download', '두 파일을 함께 내려받고, 둘 다 오면 보여 주기') + '</div>')))

sections.append(('Q4', '"분기 삽입" 그림: Case에 분기 하나 더', '''
<p class="now">지금: 빈 Case <code>cmd</code>(분기 <code>1</code> · <code>2</code> · default 모두 <code>∅</code>)에서 <code>1</code>을 선택하고 <code>o</code>로 <code>3</code>을 삽입.
라벨 <code>3</code>이 <code>1</code>과 <code>2</code> 사이에 들어가 순서도 어색하다.</p>
<p>세 안 모두 마지막 분기를 선택하고 <code>o</code>로 오른쪽에 삽입한다(그림의 오른쪽은 새 분기, 아직 <code>∅</code>).</p>
''' + option(1, '등급 하나 더 — "7" → C', '''<p>Q1의 2번(Case: 점수로 등급)과 같은 예제라 이어 읽힌다.</p>''' + pair('c1-before', '분기 라벨 8을 선택한 채', 'c1-after', 'o로 오른쪽에 삽입하고 7을 적음'), rec=True)
    + option(2, '메뉴 하나 더 — "3"', pair('c2-before', '분기 라벨 2를 선택한 채', 'c2-after', 'o로 삽입하고 3을 적음'))
    + option(3, '계산기에 연산 하나 더 — "×"', pair('c3-before', '분기 라벨 −를 선택한 채', 'c3-after', 'o로 삽입하고 ×를 적음'))))

sections.append(('Q5', '"감싸기 · 풀기" 그림 (지금은 없음)', '''
<p class="now">지금: 이 절에는 감싸기 그림이 없다(5분 둘러보기의 3단계에 While로 감싸기 그림 · 움직이는 그림이 있음).</p>
''' + option(1, 'If로 감싸기 — 0으로 나누지 않게', '''<p>If로 감싸면 선택한 블록이 참 분기에 들어간다는 것을 보여 준다. 풀기는 오른쪽 → 왼쪽. 둘러보기(While)와 겹치지 않는다.</p>''' + pair('w1-before', '아래 두 블록을 선택한 채', 'w1-after', 's i로 If로 감싸고 x ≠ 0을 적음'), rec=True)
    + option(2, 'For로 감싸기 — 세 번 인사', pair('w2-before', '블록 하나를 선택한 채', 'w2-after', 's w로 감싸고 for i ← 1 to 3을 적음'))
    + option(3, '그림 없이 그대로', '<p>둘러보기의 그림으로 충분하다고 보고 글만 둔다.</p>')))

body = '\n'.join(
    f'<section id="{q.lower()}"><h2>{q}. {t}</h2>{html}</section>' for q, t, html in sections
)

page = f'''<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>M107 사용법 예제 시안</title>
<style>
/* VOICE calm study sheet; IDEA a teacher's worksheet of candidate pictures; PICTURE the real diagrams;
   COLOUR white paper, ink, one blue accent for 추천; TYPE Noto Sans KR; LAYOUT questions stacked, options as rows */
:root{{color-scheme:light dark;--bg:light-dark(#fff,#15181c);--ink:light-dark(#16191d,#e6e8eb);--mute:light-dark(#5b636d,#9aa3ad);--line:light-dark(#dde1e6,#2c3239);--card:light-dark(#f6f7f9,#1d2126);--acc:light-dark(#1f5fbf,#7fb0ff)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 "Noto Sans KR",system-ui,sans-serif;overflow-x:clip}}
main{{max-width:1240px;margin:0 auto;padding:clamp(24px,4vw,56px) max(4vw,16px)}}
h1{{font-size:clamp(28px,4vw,40px);line-height:1.1;margin:0 0 12px}}
h2{{font-size:24px;margin:48px 0 8px;padding-top:16px;border-top:1px solid var(--line)}}
h3{{font-size:18px;margin:0 0 6px}}
p{{max-width:70ch}} .now{{color:var(--mute)}}
.opt{{background:var(--card);border-radius:10px;padding:16px 18px;margin:14px 0}}
.rec{{font-size:13px;color:#fff;background:var(--acc);border-radius:99px;padding:2px 10px;vertical-align:2px}}
.row{{display:flex;flex-wrap:wrap;gap:18px;align-items:center}}
figure{{margin:0;background:#fff;border:1px solid var(--line);border-radius:8px;padding:12px}}
figure img{{display:block;max-width:100%;height:auto}}
figcaption{{font-size:13px;color:#5b636d;margin-top:8px;max-width:34ch}}
.to{{font-size:28px;color:var(--mute)}}
nav{{display:flex;flex-wrap:wrap;gap:12px;font-size:15px}} nav a{{color:var(--acc)}}
code{{font-size:.92em}}
</style></head><body><main>
<h1>M107 사용법 예제 시안</h1>
<p>사용법(찾아보기)의 "블록" 절과 "감싸기 · 풀기, 분기 삽입" 절의 그림을, 처음 보는 분이 바로 알아볼 수 있는 예제로 바꾸려는 시안입니다.
예제는 위키백과(영어 · 독일어)와 독일 학교 · 대학의 Struktogramm 자료가 쓰는 알고리즘(짝수 · 홀수, 성적 등급, 메뉴, 입력 다시 묻기)을 빌려
AriadneNSD로 새로 그렸습니다. 아래 그림은 앱이 저장하는 그림 그대로이고, 사용법에는 앱 화면에서 찍어 세 언어로 넣습니다(글자는 언어마다 옮김).</p>
<p>질문마다 번호 하나를 골라 주세요(예: "Q1 2, Q2 1, Q3 1, Q4 1, Q5 1"). 추천은 파란 딱지입니다.</p>
<nav>{''.join(f'<a href="#{q.lower()}">{q}</a>' for q, _, _ in sections)}</nav>
{body}
<h2>참고한 곳</h2>
<p><a href="https://en.wikipedia.org/wiki/Nassi%E2%80%93Shneiderman_diagram">Wikipedia: Nassi–Shneiderman diagram</a> ·
<a href="https://de.wikipedia.org/wiki/Nassi-Shneiderman-Diagramm">Wikipedia (de): Nassi-Shneiderman-Diagramm</a> ·
<a href="https://www.igpm.rwth-aachen.de/Download/ws2021/cpp/nassi.pdf">RWTH C++ 강의 자료</a> ·
<a href="https://scratch-project.github.io/school-notes/informatik/Materiellen/Struktogramme-Loesungen.pdf">Struktogramme 연습 풀이</a>.
그림은 옮기지 않고 알고리즘만 빌렸습니다.</p>
</main></body></html>
'''
out.write_text(page, encoding='utf-8')
print(out, len(page))
