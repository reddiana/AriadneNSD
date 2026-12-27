[English](README.md) | 한국어

<p align="center">
  <img src="diary/assets/2026-10-10-logo-aegean-lady-rounded.svg" width="160" alt="AriadneNSD 로고: 크노소스 벽화의 여인">
</p>

<h1 align="center">
  <img src="diary/assets/2026-10-11-wordmark-n1-warm-grey.svg" width="340" alt="AriadneNSD">
</h1>

NS 차트([Nassi-Shneiderman Diagram](https://en.wikipedia.org/wiki/Nassi%E2%80%93Shneiderman_diagram)) 편집기입니다. 블록을 고르고 감싸는 **구조 편집**으로 다이어그램을 그리면, 레이아웃은 자동으로 맞춰집니다. 저장 파일(`.ns.svg`)은 그냥 SVG라서 README나 블로그에 넣으면 그림으로 보이고, 같은 파일을 편집기에서 다시 열면 고칠 수 있습니다. 그림과 편집용 파일을 따로 챙기지 않아도 됩니다.

<p align="center" style="display:flex;justify-content:center;align-items:flex-start;gap:16px;flex-wrap:wrap">
  <img src="diary/assets/2026-11-02-readme-dijkstra.ns.svg" width="300" hspace="4" alt="NS 차트 예: 다익스트라 최단 경로">
  <img src="diary/assets/2026-11-02-readme-merge-sort.ns.svg" width="286" hspace="4" alt="NS 차트 예: 병합 정렬">
</p>
<p align="center"><sub>AriadneNSD로 그린 NS 차트: 다익스트라 최단 경로(왼쪽)와 병합 정렬(오른쪽)</sub></p>

> [!TIP]
> **웹 베타를 브라우저에서 바로 써 볼 수 있습니다:**<br>
> <a href="https://ariadnensd.com/" target="_blank" rel="noopener"><img src="diary/assets/2026-11-21-readme-beta-button.svg" height="32" alt="AriadneNSD Beta" align="absmiddle"></a><br>
> 웹 베타입니다. 설치 없이 열리고, 서버 없이 내 컴퓨터의 파일에 저장합니다(Chrome · Edge. Firefox · Safari는 내려받기). 사이트는 쿠키 없이 방문 수만 셉니다. 사용법은 [ariadnensd.com/manual/ko/](https://ariadnensd.com/manual/ko/), 키는 도움말 › 단축키 목록(`?`)에 있습니다.<br>
> Structorizer 파일(`.nsd`)도 열고, 그 형식으로 내보낼 수 있습니다.<br>
> 이름난 알고리즘을 NS 차트로 그려 모은 [알고리즘 갤러리](https://ariadnensd.com/gallery/ko/)도 있습니다.<br>
> Claude를 쓴다면 [AriadneNSD 스킬](https://ariadnensd.com/manual/ko/#claude-skill)을 설치해 대화 중에 다이어그램을 만들고, 코드를 그리고, 받은 다이어그램을 고칠 수 있습니다.

## Claude 스킬

Claude에게 "이 함수를 NS 차트로 그려 줘"라고 하면 `.ns.svg` 파일과 공유 링크를 만들어 줍니다. 코드를 다이어그램으로 옮기고, 받은 다이어그램을 읽고 고칠 수도 있습니다. 한 번 설치하면 따로 부르지 않아도 Claude가 알아서 씁니다.

**Claude Code:** 터미널에서 두 명령을 차례로 실행합니다(마켓플레이스 등록 → 설치). 대화창에서 `/plugin marketplace add …`로도 되고, 데스크톱 앱에서는 `/plugin`이 플러그인 창을 여니 거기서 `reddiana/AriadneNSD`를 추가합니다.

```sh
claude plugin marketplace add reddiana/AriadneNSD
claude plugin install ariadne-nsd@ariadne-nsd
```

**claude.ai:** 플러그인 화면에서 추가 › 마켓플레이스 추가 › 저장소에서 추가를 고르고 `reddiana/AriadneNSD`를 넣은 뒤, AriadneNSD 플러그인을 추가합니다(설정 › 기능의 "코드 실행 및 파일 생성"을 켜 두어야 합니다).

자세한 것은 [사용법의 AI 꼭지](https://ariadnensd.com/manual/ko/#claude-skill)에 있습니다.

## Obsidian 플러그인 (베타)

[Obsidian](https://obsidian.md/) 볼트의 `.ns.svg` 파일을 웹과 같은 편집기가 든 NS 다이어그램 탭으로 열고, 고친 것은 알아서 저장합니다. 노트에 새 다이어그램을 넣거나, 예제를 골라 새 파일로 열고 시작할 수도 있습니다. 데스크톱 Obsidian 1.8.7 이상에서 동작합니다.

베타는 [Obsidian의 커뮤니티 플러그인 목록](https://community.obsidian.md/plugins/ariadne-nsd)에 있습니다.

1. Obsidian의 설정 › 커뮤니티 플러그인에서 "탐색"을 누릅니다.
2. "AriadneNSD"를 검색해 설치하고 켭니다.

> [!NOTE]
> **지금은 베타입니다.** 요구사항 · 아키텍처 · 상세 설계를 바탕으로 코드를 [`src/`](src/README.md)에서 만들고 있고, 웹은 만든 것이 위의 주소에 올라갑니다. 데스크톱 앱은 아직 설계 단계입니다.

## 이 저장소를 읽는 법

<!-- site:skip -->
이 저장소의 문서는 [Obsidian](https://obsidian.md/)으로 쓰고 읽도록 만들었습니다. `[[위키링크]]`, 블록 ID, 태그, 콜아웃을 쓰기 때문에 GitHub에서는 문서 사이의 링크가 동작하지 않고 일부가 글자 그대로 보입니다. 아래 두 가지 방법 가운데 하나로 읽어 주세요.

> [!TIP]
> **1. 웹 사이트에서 읽기 (설치 없이):** **https://ariadnensd.com/about/ko**
> 설계 문서(`docs/`), 아뜰리에(`atelier/`), 배운 것(`til/`, Today I Learned)을 펴낸 사이트입니다. 링크와 그림이 Obsidian처럼 동작합니다. `main`에 올릴 때마다 새로 펴냅니다.
>
> **2. Obsidian으로 읽기:** 저장소를 내려받은 뒤(`git clone` 또는 Code → Download ZIP), Obsidian에서 **Open folder as vault**로 저장소 폴더를 엽니다. [`docs/README.md`](docs/README.md)에서 시작하세요. 사이트에 없는 여정 기록(`diary/`의 대부분)도 함께 읽을 수 있습니다.
<!-- /site:skip -->

| 폴더                                    | 내용                                                     |
| ------------------------------------- | ------------------------------------------------------ |
| [`docs/`](docs/README.md)             | 애플리케이션 문서: 요구사항, 아키텍처, UX 설계, 상세 설계, 파일 형식 명세          |
| [`src/`](src/README.md)               | 코드: pnpm 모노레포(모델 · 레이아웃 · 파일 형식의 `core`, 글꼴의 `fonts`, 편집 화면의 `editor`, 웹 앱, 사용법 · 알고리즘 갤러리 페이지, Obsidian 플러그인, Claude 스킬). 개발을 시작하는 법은 [`src/README.md`](src/README.md) |
| [`atelier/`](atelier/README.md)       | 아뜰리에: 결정 기록(아키텍처는 ADR, 그 밖은 DR), 시안 · 프로토타입 목록, 스파이크의 글, 일하는 방식 |
| [`bureau/`](bureau/README.md)         | 늘 여는 문서: 현재 상태, 할 일, 답을 기다리는 것, inbox, 결함, 커버리지 |
| [`chronicles/`](chronicles/README.md) | 지나온 기록: 세션 기록, 철회한 요구사항, 홍보, 다 끝난 문서, 이름 이야기 |
| [`diary/`](diary/README.md)       | 여정 기록: 타임라인, Claude Code 초보자의 배움 기록                    |
| [`til/`](til/README.md)               | Today I Learned: 백엔드 개발자가 프론트엔드를 배우며 정리한 것                  |
| [`site/`](site/)                      | 펴낸 사이트(GitHub Pages, Quartz)의 설정과 빌드 스크립트                  |

## 로드맵

웹에서 먼저 다듬고, 같은 편집기를 Obsidian 플러그인과 데스크톱 앱으로 넓힙니다. 웹은 MVP → 베타 → 1.0을 거칩니다.

| 마일스톤 | 상태 | 내용 |
| --- | --- | --- |
| 웹 MVP | 완료 | 블록을 고르고 감싸는 구조 편집, Event · Method 헤더와 호출 블록, 예제, PNG 내보내기(0.1). 0.2에서 아래 1.0의 기능을 이미 더했습니다. 링크를 아는 사람이 써 보았습니다 |
| **웹 베타** | **진행 중** (0.13) | 널리 알리기 시작합니다. 사용법과 문제 알리기 채널을 갖추고, 아래 1.0의 기능을 판마다 더합니다 |
| **Claude 스킬 베타** | **진행 중** (0.11) | 웹 베타와 함께 냈습니다. Claude가 다이어그램을 그리고, 코드를 다이어그램으로 옮기고, 받은 다이어그램을 읽고 고칩니다. 이 저장소의 Claude Code 플러그인 마켓플레이스에서 설치하거나, claude.ai에는 Release의 zip으로 올립니다 |
| **Obsidian 베타** | **진행 중** (0.3) | 웹 베타와 함께 냈습니다. Obsidian의 커뮤니티 플러그인 목록에서 설치합니다 |
| 웹 1.0 | 예정 | 웹의 `P1` 기능 모두, 파일에 남는 이름과 문구, 키 배치를 굳히고, 모든 기능을 다루는 사용법(접기 · Method로 빼기 · 호출 블록 펴 보기 · 구문 강조 · 테마 · 공유 URL · PDF · 인쇄 · 고대비 화면은 0.2에 이미 들어옴) |
| Obsidian 1.0 | 예정 | 웹 1.0 뒤에 내는 안정판입니다. 커뮤니티 플러그인 목록에는 지금 베타가 올라 있습니다 |
| 데스크톱 앱 | 예정 | 내 컴퓨터의 `.ns` · `.ns.svg` 파일을 바로 열어 편집 |
| 그 뒤 | 예정 | Google Drive 연동, Confluence 앱, IDE 플러그인(VSCode · IntelliJ) |

괄호 안은 지금 버전입니다. 버전은 웹 · Claude 스킬 · Obsidian 플러그인마다 따로 매깁니다. 웹과 Obsidian 플러그인은 번호가 달라도 같은 편집기로 만듭니다. 정확한 번호는 [Releases](https://github.com/reddiana/AriadneNSD/releases)에 있습니다.

예정인 것에는 날짜를 정하지 않았습니다. 단계를 정한 과정은 [DR-0018](atelier/02-decision-record/dr-0018-release-stages.md)에, 기능마다의 우선순위는 [요구사항](docs/01-requirements/01-requirements.md)에 있습니다.

## 가격

유료는 Confluence 앱 하나뿐입니다. 나머지는 모두 무료이고, 1.0 뒤에도 계속 무료입니다: 웹 앱 · Obsidian 플러그인 · 데스크톱 앱 · Claude 스킬 · Google Drive 연동 · IDE 플러그인. 지금 무료인 것이 나중에 유료로 바뀌지 않습니다. 무료로 쓸 수 있다는 것과 아래 라이선스(코드와 글을 어떻게 써도 되는지)는 별개입니다.

## 어떻게 만들고 있나

이 프로젝트는 **Claude Code를 처음 쓰는 백엔드 개발자**가 AI와 함께 프론트엔드 앱을 만들어 가는 과정이기도 합니다. 그 과정에서 겪은 실수와 배움도 그대로 남깁니다. 누구라도 이 기록을 따라가 보며 "나도 해 볼 수 있겠다"는 용기를 얻기를 바랍니다.

1. **설계:** 요구사항부터 UX · 아키텍처 · 상세 설계까지 문서로 먼저 썼습니다. 결정의 근거는 결정 기록(ADR · DR)으로, 세션마다 의논한 것은 세션 기록으로 남깁니다.
2. **시안과 프로토타입:** 말로 견주기 어려운 것은 그림으로 그려 놓고 골랐고, 버릴 프로토타입으로 요구사항을 써 보았습니다. 페이지마다 무엇을 비교해 왜 골랐는지 적혀 있습니다: [`atelier/03-sketchbook/README.md`](atelier/03-sketchbook/README.md), 먼저 볼 페이지를 고른 안내는 [`chronicles/sketches.md`](chronicles/sketches.md)
3. **MVP:** 그 설계대로 코드를 [`src/`](src/README.md)에서 새로 짜서 [v0.1.0](https://github.com/reddiana/AriadneNSD/releases/tag/v0.1.0)으로 펴냈고, 웹 1.0의 기능을 더한 [v0.2.0](https://github.com/reddiana/AriadneNSD/releases/tag/v0.2.0)까지 냈습니다.
4. **웹 베타:** [v0.3.0](https://github.com/reddiana/AriadneNSD/releases/tag/v0.3.0)부터 널리 알리고 써 보며 다듬습니다. [v0.4.0](https://github.com/reddiana/AriadneNSD/releases/tag/v0.4.0)에서 Claude 스킬을 더했고, Obsidian 플러그인은 [0.1.0](https://github.com/reddiana/AriadneNSD/releases/tag/0.1.0)부터 베타로 냈습니다.

처음부터 지금까지의 흐름은 [`diary/timeline.md`](diary/timeline.md)에, AI와 일하는 법을 배워 간 기록은 [`diary/learning-claude-code.md`](diary/learning-claude-code.md)에 있습니다.

## 이름

`AriadneNSD`는 "아리아드네의 NS 차트"입니다. 그리스 신화에서 [아리아드네](https://ko.wikipedia.org/wiki/%EC%95%84%EB%A6%AC%EC%95%84%EB%93%9C%EB%84%A4)는 미궁에 들어가는 테세우스에게 실타래를 건네, 그 실을 따라 되돌아 나올 수 있게 했습니다. 그래서 "아리아드네의 실(Ariadne's Thread)"은 복잡한 곳에서 길을 잃지 않게 해 주는 것을 뜻합니다. 코드라는 미궁을 지나는 실이 NS 차트(NSD)라는 생각으로, 문자 로고에서는 `Ariadne’s NSD`라고 적습니다. 글로 적을 때의 이름은 언제나 `AriadneNSD`입니다.

더 긴 이야기는 [`chronicles/name-story.md`](chronicles/name-story.md)에 있습니다.

## 로고

크노소스 궁전의 벽화 "푸른 옷의 여인들"에서 가운데 여인을 옮겨 그렸습니다. 아리아드네는 크노소스의 공주이고, 미궁에서 길을 잃지 않게 실타래를 건넨 사람입니다.
바탕 그림은 메트로폴리탄 미술관이 CC0로 공개한 Emile Gilliéron의 모사화 사진입니다. 자세한 것은 [`chronicles/logo-source.md`](chronicles/logo-source.md)에 있습니다.

## 만든 사람

AriadneNSD는 개인 개발자 서세일(Seil Suh)이 만들고 관리합니다. 연락처: [report@ariadnensd.com](mailto:report@ariadnensd.com)

**개인정보:** 웹 편집기에서 그린 다이어그램은 브라우저 밖으로 나가지 않습니다. 사이트는 쿠키 없이 방문 수를 셉니다. 개인정보 처리방침: [한국어](https://ariadnensd.com/privacy/ko/) · [English](https://ariadnensd.com/privacy/) · [Deutsch](https://ariadnensd.com/privacy/de/)

## 라이선스

누구나 가져다 사용하고, 고치고, 팔 수 있습니다. 가져다 사용했다고 알려 주세요.

| 대상                                                                                | 라이선스                                                                                         |
| --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| 코드 (소스 코드, 프로토타입, 스크립트)                                                           | [Apache License 2.0](LICENSE). 가져다 사용한 배포물에 [`NOTICE`](NOTICE) 파일의 글을 함께 실어 주세요              |
| 글 (이 README를 비롯한 저장소의 모든 문서, 튜토리얼 · 사용법 · 갤러리 페이지와 그 안의 그림 · 동영상, 시안과 스파이크 페이지) | [CC BY 4.0](LICENSE-docs). 출처를 `AriadneNSD (https://github.com/reddiana/AriadneNSD)`로 밝혀 주세요 |
| 글꼴 (`src/packages/fonts`와 Claude skill에 들고 `.ns.svg` 파일에 넣는 D2Coding의 서브셋 `AriadneNSD Mono`) | [SIL Open Font License 1.1](src/packages/fonts/assets/OFL.txt). Copyright (c) 2015, NAVER Corporation |
| 로고 (그림 로고와 문자 로고의 그림 파일)                                                          | 허락하지 않습니다. 이 프로젝트를 가리키는 데에만 사용할 수 있습니다                                                       |
| 이름 (`AriadneNSD`)                                                                 | 허락하지 않습니다. 가져다 만든 제품에 이 이름을 붙일 수 없습니다. "AriadneNSD를 가져다 사용했다"고 알리는 데에는 사용할 수 있습니다            |

위의 라이선스는 코드와 글과 글꼴을 사용할 권리만 줍니다. 이름과 로고를 사용할 권리는 주지 않습니다.

AriadneNSD로 그린 다이어그램의 권리는 그린 사람에게 있습니다. 우리는 아무 권리도 주장하지 않습니다. 파일에 든 글꼴 때문에 다이어그램에 붙는 조건은 없습니다. 우리 예제를 고쳐 만들었다면, 예제에서 그대로 남긴 부분에는 CC BY 4.0이 적용됩니다.

저장소에는 남의 것도 들어 있습니다. 이것들에는 우리 라이선스가 적용되지 않습니다:

- 로고의 바탕이 된 사진: 메트로폴리탄 미술관이 CC0로 공개한 Emile Gilliéron의 "푸른 옷의 여인들" 모사화 사진.
- YouTube Shorts 동영상(`diary/assets/2026-12-10-youtube-darn-thing-bgm.mp4`)의 음악: Kevin MacLeod(incompetech.com)의 "Amazing Plan", CC BY 4.0. 끝 효과음 "Magic Chime"은 YouTube 오디오 보관함의 것입니다.
- 그 동영상과 그것을 찍는 스크립트(`src/apps/web/promo/`)에 든 아스키아트 순서도 "Does the Darn Thing work?": 작자를 알 수 없는, 널리 알려진 오래된 농담입니다. 고치지 않고 그대로 실었습니다.
- 몇몇 시안과 스파이크 페이지에 넣은 견본 글꼴 조각(Pretendard와 다른 글꼴 후보, 각 글꼴의 SIL Open Font License 1.1). 그 페이지 맨 아래에 적어 두었습니다.
