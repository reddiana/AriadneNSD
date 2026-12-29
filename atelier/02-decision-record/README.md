---
title: 결정 기록
tags:
  - plan
updated: 2026-10-25
---

# 결정 기록

(← [[atelier/README|아뜰리에]])

아키텍처는 아니지만 까닭을 남겨 둘 결정입니다: 일하는 순서, 조작과 모습, 이름 · 로고 · 라이선스. 형식과 상태, "이후 변경"을 다는 법은 ADR과 같습니다. 파일은 `decisions/`에 있고 이름은 `dr-NNNN-…`입니다. 조작과 화면의 작은 결정은 DR 파일 대신 같은 폴더의 [[ux-decisions|UX 결정 모음]]에 한 항목씩 있습니다(2026-10-18 → DR-0012). DR-0002~0011은 2026-10-17에 ADR에서 옮겨 온 것이고, 옛 번호는 아래 표와 각 기록의 "이후 변경"에 있습니다.

### 기록하는 법

| 번호 | 제목 | 상태 | 옛 번호 |
| --- | --- | --- | --- |
| [[dr-0001-split-decision-records\|0001]] | 아키텍처가 아닌 결정은 ADR과 나눠 결정 기록(DR)으로 적는다 | 승인 | |
| [[dr-0012-decisions-in-atelier\|0012]] | 결정의 원본은 모두 `atelier/`에. 작은 UX 결정은 UX 결정 모음 하나에 | 승인 | |
| [[dr-0016-requirement-ids\|0016]] | 요구사항은 모두 `R-` ID(`R-WEB-02`)를 받아 표에, ID는 불변, 철회한 것은 변경 기록으로 | 승인 | |
| [[dr-0017-code-language-and-commits\|0017]] | 코드의 주석은 영어, 커밋은 Conventional Commits에 한국어 본문, 코딩 가이드는 `docs/07-coding-guide` | 승인 | |
| [[dr-0022-test-ids\|0022]] | 테스트마다 ID(`T-0001`, 불변), 이름 앞의 다른 ID는 "확인하는 것", 테스트 목록은 한국어(번역 표) | 승인 | |

### 일하는 순서

| 번호 | 제목 | 상태 | 옛 번호 |
| --- | --- | --- | --- |
| [[dr-0002-development-order\|0002]] | 개발 순서: 웹 → Obsidian → 데스크톱 | 승인 | ADR-0011 |
| [[dr-0015-mvp-scope\|0015]] | MVP는 `P0`에 매일 쓰는 편집(Case · For · 감싸기 · 복사 · 갈래)을 더한 범위, 우선순위 태그는 기능의 우선순위 | 승인 | |
| [[dr-0018-release-stages\|0018]] | MVP 다음의 단계: 웹 베타와 1.0의 문턱, 파일 형식을 약속하는 때, Obsidian을 시작하는 때, 버전 번호 | 제안됨 | |
| [[dr-0032-obsidian-community-listing-in-beta\|0032]] | Obsidian 플러그인은 베타(`0.x`)로 커뮤니티 목록에 등록하고, Obsidian 1.0은 웹 1.0 뒤의 안정판 | 승인 | |
| [[dr-0023-hub-and-side-sessions\|0023]] | 서브 세션은 허브 하나가 주제마다 열고, 긴 작업(push · E2E · 전체 검사)은 허브가 허락한다 | 승인 | |
| [[dr-0026-cloud-for-settled-work\|0026]] | 정한 일과 긴 일만 클라우드 회의실에 맡기고, 판단하는 일은 PC에 둔다 (메모리를 저장소로 합친 뒤 작은 결함 하나로 시험) | 승인 | |
| [[dr-0030-claude-runs-agy\|0030]] | 검토와 큰 읽기는 Claude가 agy를 직접 돌려(`agy -p`) Gemini에게 맡기고, 구현 묶음은 메인테이너가 띄운다 | 승인 | |
| [[dr-0027-pricing-policy\|0027]] | 가격 정책의 첫 결정: 유료로 낼 대상 하나를 정하고, 나머지는 1.0 뒤에도 무료 | 대체됨 → 0033 | |
| [[dr-0033-free-targets-stay-free\|0033]] | 가격 정책: 웹 · Obsidian · 데스크톱 · Claude skill · Google Drive · IDE 플러그인은 1.0 뒤에도 무료 | 승인 | |
| [[dr-0014-light-use-cases\|0014]] | 요구사항에 유즈케이스를 두고, 실패가 비싼 흐름(열기 · 저장 · 노트에 넣기)만 자세히 쓴다 | 승인 | |

### 펴내기 · 배포

| 번호 | 제목 | 상태 | 옛 번호 |
| --- | --- | --- | --- |
| [[dr-0020-user-guide\|0020]] | 사용법은 둘러보기 + 찾아보기의 한 페이지, 전 · 후 그림(어려운 곳은 움직이는 그림), Vim 키와 표준 키를 나란히, 영어와 한국어 | 승인 | |
| [[dr-0021-domain-and-front-page\|0021]] | 사이트는 `ariadnensd.com`, 첫 화면은 앱(소개는 `/about`), 비공개 보고는 `report@ariadnensd.com`, 후원 버튼은 베타 뒤 | 승인 | |
| [[dr-0013-publish-docs-github-pages\|0013]] | 설계 문서는 GitHub Pages 한 사이트에 Quartz로 펴낸다 (`docs/` + `atelier/`, 앱은 `/app/`, 매뉴얼은 `/manual/`) | 승인 | |
| [[dr-0028-keep-site-url-with-permalink\|0028]] | 펴낸 문서를 옮기면 머리말 `permalink`에 옛 사이트 주소를 단다 | 제안됨 | |
| [[dr-0029-lite-skill-for-directory\|0029]] | Anthropic Directory에는 스크립트 없는 가벼운 skill 판 `ariadne-nsd-lite`를 낸다(전체 판은 우리 마켓플레이스) | 승인 | |

### 조작과 모습

| 번호 | 제목 | 상태 | 옛 번호 |
| --- | --- | --- | --- |
| [[dr-0003-default-visual-style\|0003]] | 기본 시각 스타일은 차분한 바탕 + 옅은 색조, 색은 테마로 분리 | 승인 | ADR-0013 |
| [[dr-0004-highlight-region-border\|0004]] | 강조 영역은 굵은 테두리로 그린다 | 폐기 | ADR-0015 |
| [[dr-0009-vim-keys\|0009]] | 단축키에 Vim 키를 들이고, 키 배열은 하나로 둔다 (`Esc`는 받아들임, `a` + 종류로 넣기, `dd`는 잘라내기) | 승인 | ADR-0025 |
| [[dr-0024-ten-interaction-principles\|0024]] | 조작의 원칙을 열 개로 다시 묶는다 (보이는 대로 다룬다, 선택한 것이 대상이다, 받아들이기는 넓게 만들기는 좁게를 더함) | 대체됨 → 0025 | |
| [[dr-0025-five-grand-principles\|0025]] | 조작의 원칙을 약속 한 문장과 대원칙 다섯으로 세운다 (구조를 말하면 그림이 따라온다, 보이는 대로 다룬다, 고르고 명령한다, 손에 익은 대로, 멈춰 세우지 않는다. 원칙마다 점검 질문) | 승인 | |

### 이름 · 로고 · 라이선스

| 번호 | 제목 | 상태 | 옛 번호 |
| --- | --- | --- | --- |
| [[dr-0005-product-name\|0005]] | 제품 이름은 `AriadneNSD`, 식별자는 `ariadne-nsd` | 승인 | ADR-0019 |
| [[dr-0006-logo\|0006]] | 로고는 크노소스 벽화의 여인, 문자 로고는 `Ariadne’s NSD` | 승인 | ADR-0020 |
| [[dr-0007-license\|0007]] | Apache-2.0으로 공개하고 NOTICE 파일을 둔다 | 승인 | ADR-0023 |
| [[dr-0008-license-scope\|0008]] | 코드는 Apache-2.0, 글은 CC BY 4.0, 로고는 허락하지 않는다 | 대체됨 → 0010 | ADR-0024 |
| [[dr-0010-study-pages-cc-by\|0010]] | 시안과 스파이크 페이지는 글로 보아 CC BY 4.0으로 공개한다 (프로토타입과 스크립트는 Apache-2.0 그대로) | 승인 | ADR-0027 |
| [[dr-0031-user-diagrams-and-tutorial-license\|0031]] | 사용자의 다이어그램에는 아무 권리도 주장하지 않고, 튜토리얼 · 사용법 · 갤러리 페이지는 CC BY 4.0이다 | 승인 | |
| [[dr-0011-repo-name\|0011]] | GitHub 저장소 이름은 `AriadneNSD`로 한다 (패키지 · 플러그인 id는 `ariadne-nsd` 그대로) | 승인 | ADR-0028 |
| [[dr-0019-bundled-font-name\|0019]] | 번들 글꼴의 이름은 `AriadneNSD Mono` (D2Coding은 OFL의 예약 이름, 비례폭은 `AriadneNSD Sans`) | 승인 | |

새 결정은 [[dr-0000-template|DR 템플릿]]을 복사해서 다음 번호(0034부터)로 만들고, 위 목록의 맞는 묶음에 한 줄을 더합니다.

상태(ADR · DR 같음): **제안됨**(검토 중) → **승인** → (필요하면) **대체됨** / **폐기**
