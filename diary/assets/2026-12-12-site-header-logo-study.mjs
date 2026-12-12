// Builds the study page M114 (site header logo): diary/assets/2026-12-12-site-header-logo-study.html.
// usage: node diary/assets/2026-12-12-site-header-logo-study.mjs
// The pictures are the real files: the small logo (…-lady-tiny.svg), the large logo as the About
// modal carries it (src/packages/editor/src/ui/about-logo.ts) and the word logo.
import { readFileSync, writeFileSync } from 'node:fs';

const here = new URL('./', import.meta.url);
const read = (p) => readFileSync(new URL(p, here), 'utf8');
const uri = (svg) => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
const about = read('../../src/packages/editor/src/ui/about-logo.ts');
const constOf = (name) => new Function(`return ${about.match(new RegExp(`${name} =\\s*('[^']*')`))[1]}`)();
const large = constOf('aboutLogoSvg');
const tiny = read('2026-10-10-logo-aegean-lady-tiny.svg');
const word = read('2026-10-11-wordmark-n1-warm-grey.svg');

const pic = (kind, size) =>
  kind === 'tiny'
    ? `<img data-src="tiny" width="${size}" height="${size}" alt="" style="border-radius:${Math.round(size / 5)}px" />`
    : `<img data-src="large" width="${size}" height="${size}" alt="" />`;
const brand = (kind, size) =>
  `<a class="brand" href="#">${pic(kind, size)}<img data-src="word" width="149" height="19" alt="AriadneNSD" /></a>`;
const links = (items) => `<nav class="links">${items.map((t) => `<a href="#">${t}</a>`).join('')}<a class="lang" href="#">EN</a></nav>`;
const galleryTop = (kind, size) =>
  `<div class="frame"><header class="top">${brand(kind, size)}${links(['편집기', '사용법', '튜토리얼', 'GitHub'])}</header><div class="body"><h1>알고리즘 갤러리</h1><p class="muted">NS 차트로 그린 알고리즘 32개</p></div></div>`;
const tutorialTop = (kind, size) =>
  `<div class="frame"><header class="top">${brand(kind, size)}${links(['편집기', '알고리즘 갤러리', '사용법', 'GitHub'])}</header><div class="body"><h1>Struktogramm 튜토리얼</h1></div></div>`;
const manualNow = `<div class="frame manual"><nav class="side"><div class="mbrand"><a href="#">AriadneNSD</a> 사용법</div><div class="mlang"><b>한국어</b> · <a href="#">English</a> · <a href="#">Deutsch</a></div><div><div class="part">5분 둘러보기</div><ol><li>첫 블록 쓰기</li><li>블록 더 넣기</li><li>While로 감싸기</li></ol></div></nav><div class="text"><h1>AriadneNSD 사용법</h1><p class="muted">…</p></div></div>`;
const manualSide = (size) =>
  `<div class="frame manual"><nav class="side">${brand('large', size)}<div class="mtitle">사용법</div><div class="mlang"><b>한국어</b> · <a href="#">English</a> · <a href="#">Deutsch</a></div><div><div class="part">5분 둘러보기</div><ol><li>첫 블록 쓰기</li><li>블록 더 넣기</li><li>While로 감싸기</li></ol></div></nav><div class="text"><h1>AriadneNSD 사용법</h1><p class="muted">…</p></div></div>`;
const manualTop = (size) =>
  `<div class="frame"><header class="top">${brand('large', size)}${links(['편집기', '알고리즘 갤러리', '튜토리얼', 'GitHub'])}</header><div class="manual inner"><nav class="side"><div class="mtitle">사용법</div><div class="mlang"><b>한국어</b> · <a href="#">English</a> · <a href="#">Deutsch</a></div><div><div class="part">5분 둘러보기</div><ol><li>첫 블록 쓰기</li><li>블록 더 넣기</li><li>While로 감싸기</li></ol></div></nav><div class="text"><h1>AriadneNSD 사용법</h1><p class="muted">…</p></div></div></div>`;

const zoom = (kind, size) => {
  const box = size * 4;
  return `<figure><div class="zoombox" style="width:${box}px;height:${box}px"><img data-src="${kind}" width="${size}" height="${size}" alt="" style="transform:scale(4);transform-origin:0 0;image-rendering:pixelated;${kind === 'tiny' ? `border-radius:${Math.round(size / 5)}px` : ''}" /></div><figcaption>${kind === 'tiny' ? '작은 판' : '큰 판'} ${size}px (4배로 보기)</figcaption></figure>`;
};

const html = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>M114 사이트 머리의 로고</title>
<meta name="claude:search" content="A design study comparing the top-left header of a website: the small simplified picture logo next to a word logo versus the full detailed logo at 30, 36 and 40 pixels. Shows each option in light and dark themes, plus two ways to place the same header in a user guide with a sidebar table of contents." />
<style>
:root { --bg:#fff; --fg:#1b2129; --muted:#5b6573; --line:#d9dee6; --soft:#f3f5f8; --accent:#2c55c9; --sans:'IBM Plex Sans KR','Apple SD Gothic Neo','Malgun Gothic',system-ui,sans-serif; }
.dark { --bg:#15181d; --fg:#e3e7ee; --muted:#9aa4b2; --line:#2e343d; --soft:#1d2128; --accent:#7d9bf0; }
body { margin:0 auto; max-width:1040px; padding:24px 20px 64px; font:15px/1.6 var(--sans); color:#1b2129; background:#fafafa; }
h2 { margin:40px 0 6px; font-size:20px; }
h3 { margin:22px 0 6px; font-size:15.5px; }
.note { color:#5b6573; margin:0 0 10px; }
.rec { display:inline-block; background:#e6ecfb; color:#2c55c9; border-radius:4px; padding:0 6px; font-size:12.5px; margin-left:6px; }
.pair { display:grid; grid-template-columns:1fr 1fr; gap:14px; }
.frame { background:var(--bg); color:var(--fg); border:1px solid #d0d5dd; border-radius:8px; padding:0 16px 14px; overflow:hidden; }
.frame a { color:var(--accent); }
.top { display:flex; align-items:center; justify-content:space-between; gap:12px 20px; flex-wrap:wrap; padding-block:14px; border-bottom:1px solid var(--line); }
.brand { display:flex; align-items:center; gap:10px; text-decoration:none; }
.brand img { display:block; }
.links { display:flex; gap:4px 18px; flex-wrap:wrap; font-size:14px; }
.links a { color:var(--muted); text-decoration:none; }
.links .lang { color:var(--fg); border:1px solid var(--line); border-radius:4px; padding:0 8px; }
.body h1 { font-size:24px; margin:18px 0 2px; }
.muted { color:var(--muted); margin:0; }
.manual { display:grid; grid-template-columns:200px 1fr; gap:28px; padding-top:16px; }
.manual.inner { padding-top:6px; }
.side { display:grid; gap:12px; align-content:start; font-size:13.5px; }
.side ol { margin:0; padding-left:18px; }
.mbrand { font-weight:600; font-size:15px; }
.mbrand a { color:inherit; text-decoration:none; }
.mtitle { font-weight:600; font-size:15px; }
.mlang { font-size:12.5px; color:var(--muted); }
.mlang a { text-decoration:underline; }
.part { font-size:11.5px; color:var(--muted); letter-spacing:.06em; margin-bottom:4px; }
.text h1 { font-size:24px; margin:0; }
.zooms { display:flex; gap:24px; flex-wrap:wrap; }
figure { margin:0; }
.zoombox { overflow:hidden; background:#fff; border:1px solid #d0d5dd; }
figcaption { font-size:13px; color:#5b6573; margin-top:4px; }
table { border-collapse:collapse; font-size:14px; }
td, th { border:1px solid #d9dee6; padding:4px 10px; text-align:left; vertical-align:top; }
@media (max-width:760px) { .pair { grid-template-columns:1fr; } }
</style>
</head>
<body>
<h1>M114 사이트 머리의 로고 (2026-12-12)</h1>
<p class="note">알고리즘 갤러리 · 튜토리얼 · 사용법 좌측 상단의 로고를 맞추고, 문자 로고 옆 그림 로고를 원래의 큰 판으로 바꾸는 안. 그림은 모두 실제 파일이다. 각 안은 밝은 화면(왼쪽)과 어두운 화면(오른쪽).</p>

<h2>전: 지금</h2>
<p class="note">갤러리 · 튜토리얼은 작은 판(16~24px용, 진주 줄 · 고수머리 · 리본을 뺀 것)을 30px로 쓴다. 사용법은 글자만 있다.</p>
<h3>갤러리</h3>
<div class="pair">${galleryTop('tiny', 30)}<div class="dark">${galleryTop('tiny', 30)}</div></div>
<h3>사용법</h3>
<div class="pair">${manualNow}<div class="dark">${manualNow}</div></div>

<h2>두 판을 가까이서</h2>
<p class="note">같은 30px 자리에 놓고 4배로 키워 본 것. 고해상도 화면에서는 이보다 두 배 또렷하다.</p>
<div class="zooms">${zoom('tiny', 30)}${zoom('large', 30)}${zoom('large', 36)}</div>

<h2>후 1. 그림 로고의 크기</h2>
<p class="note">세 페이지 모두 큰 판으로. 문자 로고(149 × 19)는 그대로 두고 그림의 크기만 바꾼다. 머리 줄은 그림이 커진 만큼(6 ~ 10px) 높아진다.</p>
<h3>L1 · 30px: 자리는 그대로, 판만 바꿈</h3>
<div class="pair">${galleryTop('large', 30)}<div class="dark">${galleryTop('large', 30)}</div></div>
<h3>L2 · 36px <span class="rec">추천</span></h3>
<p class="note">큰 판의 진주 줄과 리본이 보이기 시작하는 크기. 문자 로고의 글자 높이(19px)와 어울리는 상한.</p>
<div class="pair">${galleryTop('large', 36)}<div class="dark">${galleryTop('large', 36)}</div></div>
<h3>L3 · 40px</h3>
<div class="pair">${galleryTop('large', 40)}<div class="dark">${galleryTop('large', 40)}</div></div>
<h3>튜토리얼 (L2)</h3>
<div class="pair">${tutorialTop('large', 36)}<div class="dark">${tutorialTop('large', 36)}</div></div>

<h2>후 2. 사용법의 머리</h2>
<p class="note">사용법은 왼쪽 목차가 고정된 다른 배치라서, 같은 머리를 어디에 둘지 고른다. 아래는 L2 크기로.</p>
<h3>U1 · 목차 맨 위에 로고 + 문자 로고, 그 아래 "사용법" <span class="rec">추천</span></h3>
<p class="note">배치는 그대로이고 목차 첫 줄만 바뀐다. 목차는 화면을 따라 내려오므로(sticky) 로고도 늘 보인다.</p>
<div class="pair">${manualSide(36)}<div class="dark">${manualSide(36)}</div></div>
<h3>U2 · 갤러리와 같은 머리 줄을 위에 더함</h3>
<p class="note">세 페이지가 완전히 같은 머리가 되고 다른 페이지로 가는 링크도 생긴다. 대신 사용법의 배치가 바뀐다(목차가 머리 줄 아래로 내려감).</p>
<div class="pair">${manualTop(36)}<div class="dark">${manualTop(36)}</div></div>

<h2>크기별 쓰임 (정하면 DR-0006 · 문서에 적을 것)</h2>
<table>
<tr><th>자리</th><th>크기</th><th>판</th></tr>
<tr><td>탭 아이콘(favicon)</td><td>16 ~ 32px</td><td>작은 판 (그대로)</td></tr>
<tr><td>사이트 머리(갤러리 · 튜토리얼 · 사용법)</td><td>30 ~ 40px</td><td>큰 판 (이번에 바꿈)</td></tr>
<tr><td>편집기의 정보 창, README, 플러그인 아이콘, OG 그림</td><td>128px 이상</td><td>큰 판 (그대로)</td></tr>
</table>
<p class="note">큰 판 파일은 92KB(gzip 32KB)라서, 사이트에는 편집기 정보 창처럼 좌표를 줄인 판(같은 모양, 약 3분의 1)을 쓴다.</p>

<script>
const src = { tiny: ${JSON.stringify(uri(tiny))}, large: ${JSON.stringify(uri(large))}, word: ${JSON.stringify(uri(word))} };
for (const img of document.querySelectorAll('img[data-src]')) img.src = src[img.dataset.src];
</script>
</body>
</html>
`;
writeFileSync(new URL('2026-12-12-site-header-logo-study.html', here), html);
process.stdout.write('wrote diary/assets/2026-12-12-site-header-logo-study.html\n');
