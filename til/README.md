---
title: Today I Learned (TIL)
tags:
  - til
updated: 2026-12-10
---

# Today I Learned (TIL)

TIL은 Today I Learned("오늘 배운 것")의 줄임말로, 개발자가 배운 것을 짧게 모아 두는 곳을 부르는 관례입니다. 여기는 메인테이너가 AriadneNSD를 만들며 **Claude에게 묻고 배운 것**을 모은 곳입니다. AriadneNSD만의 기술을 설명하는 곳이 아닙니다. 그것은 [[docs/README|설계 문서]]에 있습니다.

메인테이너는 백엔드 개발자이고 프론트엔드는 처음입니다. 그래서 프론트엔드 개념을 백엔드 경험에 빗대어 설명합니다.

이 폴더의 이름은 2026-10-25까지 `tech-notes/`(기술 노트)였습니다. 제품 고유의 기술처럼 읽혀서 바꿨습니다. 세션 기록과 타임라인에 적힌 `tech-notes/`는 그때의 기록이고, 지금의 `til/`입니다.

- 질문에 답하면서 설명한 기술은 주제마다 노트 하나로 남깁니다. (파일 이름: 영어 kebab-case, 예: `virtual-dom.md`)
- 노트에는 "한 줄 요약 → 백엔드로 비유하면 → AriadneNSD에서 어디에 쓰나 → 더 읽을거리" 순서로 씁니다.

## 노트 목록

주제별로 묶었습니다. 새 노트는 맞는 주제 아래에 한 줄 더하고, 맞는 주제가 없으면 주제를 새로 만듭니다. 파일은 모두 `til/` 바로 아래에 있습니다.

### 브라우저와 웹 페이지

- [[browser-focus-and-double-click]] — 브라우저의 포커스 표시(캔버스의 파란 선)와 더블클릭이 안 먹던 이유 (2026-10-10)
- [[keyboard-keys-and-ime]] — 키보드 입력 읽기: 글자(`key`)와 자리(`code`), 한글 입력기와 조합, 두 번 누르는 키, 브라우저가 가져가는 키 (2026-10-13)
- [[browser-storage-and-api-keys]] — 브라우저 저장소와 API 키: 서버 없는 페이지에서 AI를 부르는 법, 저장소를 읽을 수 있는 것은 누구인가, CORS (2026-10-14), 문서를 둘 곳: localStorage와 IndexedDB (2026-11-03)
- [[viewport-meta]] — 휴대폰이 페이지를 980px로 그리는 까닭: `viewport` 메타 태그 한 줄이 없으면 좁은 화면 CSS가 듣지 않는다 (2026-11-01)
- [[focus-visible]] — 포커스가 보여야 한다(WCAG 2.4.7): 보이는 방식이 하나는 있으면 된다, 잠깐 보이는 표시만으로는 모자란다 (2026-11-03)
- [[theme-aware-images]] — 테마에 따라 그림 바꾸기와 그 한계: `prefers-color-scheme`은 운영체제를 본다, GitHub의 스크립트, 브라우저 콘솔로 페이지 상태 읽기 (2026-10-11)
- [[svg-image-vs-raster]] — SVG 이미지와 WebP 그림: SVG는 메인 스레드에서 글자를 배치하고, 래스터 그림은 밖에서 풀린다. 썸네일을 바꾼 까닭과 찾은 방법 (2026-11-03)
- [[medium-image-resolution]] — Medium에 올린 그림의 해상도: 원본은 저장되지만 독자에게는 폭 1400px까지만 보낸다. 글자가 읽히는지 미리 셈하는 법 (2026-12-14)

### 글꼴과 글자

- [[text-width-and-bundled-fonts]] — 글자의 폭과 번들 글꼴: 폭은 글꼴 파일에 적혀 있다, 기기마다 달라지는 까닭 셋, 번들과 셈하기, 그림에 글꼴 조각 넣기, wasm (2026-10-13)
- [[web-font-formats]] — 글꼴 파일의 형식 TTF · WOFF · woff2: 크기와 압축, 같은 입력에서 같은 바이트가 나오게 하려면 (2026-11-01)
- [[font-slices-unicode-range]] — 글꼴을 조각으로 나눠 받기: `unicode-range`로 화면에 나온 글자의 조각만, 어떻게 나누나, 받는 양이 줄어도 첫 화면은 그대로였던 까닭 (2026-11-03)

### 그림과 시각 디자인

- [[pixel-aligned-lines]] — 선을 픽셀에 맞추기: 선은 좌표의 양쪽으로 반씩 퍼진다, 굵기가 다른 선이 어긋나는 까닭, 그림 전체를 반 픽셀 옮기기, 정수가 아닌 배율에서 굵기를 화면 픽셀의 정수배로 (2026-10-13, 2026-11-22)
- [[visual-design-basics]] — 시각 디자인 명세의 기초: UX 문서에 시각 디자인이 들어가는가, 디자인 토큰 세 단계, WCAG 대비율, 색각 이상과 흑백, 포커스 표시, claude.ai 페이지(아티팩트) (2026-10-17)
- [[logo-and-icon-assets]] — 로고와 아이콘 파일 만들기: 벡터, 사진 옮기기, 크기별 판, 윤곽선 글자, 라이선스 (2026-10-10)
- [[model-layout-render-theme]] — 모양을 바꾸는 일의 크기: 모델 · 레이아웃 · 그리기 · 테마의 네 단계, 테마로 바꿀 수 있는 것과 없는 것 (2026-10-11)

### 설계와 코드

- [[c-and-c-view]] — C&C 뷰와 그 노테이션: 모듈 · C&C · 할당 뷰, 컴포넌트 · 포트 · 커넥터, ATAM의 민감점과 상충점, draw.io로 그리는 까닭 (2026-11-17)
- [[ui-framework-choice]] — UI 프레임워크 고르기: 프레임워크가 하는 일(손으로 · 컴파일러 · 다시 부르기), 잰 크기, 개발자 층, React를 읽을 때 알아 둘 것, 그 프로그램의 메뉴에 올리기, lexer와 parser, 실행 취소의 두 층 (2026-10-18)
- [[wasm-and-shell]] — wasm과 셸: JVM 바이트코드에 견준 WebAssembly, 우리가 HarfBuzz를 wasm으로 쓰는 곳, 셸은 배포 대상마다의 바깥 프로그램(저장소 어댑터에 견줌) (2026-10-17)
- [[discriminated-union-vs-descriptor-table]] — 판별 유니온과 기술자 표: `kind`마다 switch하는 방식과 사실을 표 하나에 두는 방식, enum에 빗댐, 완전성 검사가 못 잡는 것 (2026-11-29)
- [[monorepo-and-tools]] — 모노레포와 개발 도구: `apps/`와 `packages/`의 뜻, Maven 멀티 모듈에 빗댐, 빌드 · 시험 · 코드 검사 도구를 Java 도구에 빗댄 표 (2026-10-25)

### 테스트와 빌드

- [[test-types-and-doubles]] — 테스트 유형(단위 · 통합 · E2E)과 테스트 더블, 실제 기기 없이 휴대폰 흉내 내기 (2026-11-01)
- [[benchmark-numbers]] — 속도를 잰 숫자 읽기: 중앙값과 느린 5%(p95), 워밍업, 누를 때마다 숫자가 다른 까닭 (2026-10-25)
- [[bundle-size-budget]] — 번들 사이즈 체크(bundle size budget)와 글꼴의 예약 이름(OFL Reserved Font Name) (2026-11-01)
- [[yaml-and-json]] — YAML과 JSON: 프로그램이 쓰는 글과 사람이 쓰는 글, YAML이 `yes` · `no`를 참 · 거짓으로 읽는 함정 (2026-11-02)

### 배포 대상과 출시

- [[obsidian-plugin-internals]] — Obsidian 플러그인이 파일 열기와 메뉴에 끼어드는 법 (2026-10-10)
- [[obsidian-brat-and-plugin-releases]] — BRAT과 Obsidian 플러그인의 Release: 세 파일, 베타 설치, 가장 높은 버전을 고르는 BRAT와 판 고정, 태그의 `v` (2026-12-09)
- [[drive-app-basics]] — Google Drive 앱의 기초 (2026-10-09, 시퀀스 다이어그램·client secret 추가 2026-10-10)
- [[build-output-and-releases]] — 앱은 어디로 내보내나: 빌드 결과를 커밋하지 않는 까닭, GitHub Releases, Obsidian이 저장소 맨 위의 `manifest.json`을 읽는 까닭 (2026-10-25)
- [[claude-plugin-directory]] — Claude 플러그인을 공식 목록(Anthropic Directory)에 내기: 마켓플레이스, 심사 기준, 아이콘은 한 번만, 터미널에서 긴 링크가 잘리는 까닭 (2026-11-27)

### git과 GitHub

- [[git-line-endings]] — git과 줄 끝 문자 (LF / CRLF) (2026-10-10. 2026-10-22에 "내용은 같은데 modified"를, 2026-11-21에 스크립트가 쓴 CRLF를 더함)
- [[git-history-rewrite]] — git 기록에서 파일 지우기: 지워도 남는 까닭, 기록 고쳐 쓰기, 강제 push, 바뀌는 해시 (2026-10-11)
- [[git-worktree]] — git worktree로 나란히 일하기: 작업 폴더를 여럿 꺼내 에이전트마다 하나씩, 그래도 부딪치는 포트 · 번호 (2026-11-04)
- [[github-actions-triggers]] — GitHub Actions가 언제 도나: `on:`의 `branches` · `paths`, 문서만 바뀌면 CI를 건너뛰기, YAML anchor (2026-12-05), 끝난 CI가 진행 중으로 보일 때 (2026-12-06)

### 문서와 사이트

- [[github-pages-site]] — GitHub Pages로 문서 사이트 펴내기: 저장소 하나에 사이트 하나, 정적 사이트 생성기 Quartz, GitHub Actions, 첫 화면은 README로, custom.scss, 주소가 저절로 링크가 될 때 (2026-10-18, 링크 공유 그림(og:image)과 페이스북의 캐시 2026-10-25)
- [[obsidian-links-and-anchors]] — Obsidian 링크의 앵커: 제목과 블록 ID, 블록 ID는 숨고 표의 한 줄에는 달 수 없다, 사이트에서는 줄마다 id (2026-10-26)
- [[llms-txt-and-doc-consistency]] — llms.txt(LLM용 안내서), 공유 링크의 꾸림 d · j · u, 문서와 코드의 정합성을 지키는 넷, 화면의 응답 시간 재기, hidden과 보이지 않는 글, 커밋을 막는 훅 (2026-11-10)
- [[mermaid-layout]] — Mermaid 그림의 배치 다루기: 연결이 없는 상자에서 방향이 거꾸로 듣는 까닭, 판마다 뒤집히는 좌우와 보이지 않는 연결, 묶음 제목이 가려질 때, 사이트에서 그림 안의 `%%`가 지워지는 함정 (2026-11-03)

### 일하는 방식

- [[spike-prototype-mvp]] — 스파이크, 프로토타입, MVP의 차이 (2026-10-10)
- [[two-worker-scheduling]] — 두 사람이 서로 기다리지 않게 일하는 순서: 사람-기계 작업 분석, 존슨 · 잭슨의 규칙, 동시 공학, 바통 터치 (2026-11-02)
- [[orchestrator-and-sub-sessions]] — 허브와 서브 세션: AI 에이전트 여럿을 부리는 흔한 구조 orchestrator-workers(supervisor, hub-and-spoke)와 계층형, 우리 세션 운영 (2026-11-28)
- [[claude-code-context-loading]] — Claude Code가 맥락에 싣는 것: CLAUDE.md · rules의 paths · skill · import가 실리는 때 (2026-12-05)
- [[lock-screen-and-sleep]] — 화면 잠금과 절전의 차이, 긴 작업을 맡기고 자리를 비울 때 (2026-11-19)

### 오픈소스 운영과 알리기

- [[open-source-licenses]] — 오픈소스 라이선스 고르기: MIT · Apache-2.0 · GPL, `NOTICE` 파일, 글에는 CC BY, 라이선스와 상표의 차이 (2026-10-11)
- [[names-and-registries]] — 이름을 잡아 두는 곳들: npm, 도메인, GitHub Pages와 그 비용 (2026-10-10)
- [[feedback-and-funding-channels]] — 사용자 의견 받기(Issues·Discussions·양식)와 후원·광고 채널, JetBrains 오픈소스 라이선스 (2026-10-10, 고침 2026-12-29)
- [[video-for-sharing]] — 홍보용 동영상: MP4와 WebM, GitHub README의 동영상, LinkedIn 글의 빈 줄 (2026-11-22)
- [[web-analytics]] — 정적 사이트의 방문 수 세기: 볼 수 있는 숫자들, 쿠키 없는 집계, URL에서 무엇이 나가나 (2026-11-23)
- [[search-console-and-canonical]] — Search Console의 색인 보고서 읽기, 404 · 중복 페이지와 canonical, "수정 결과 확인" (2026-12-14)
