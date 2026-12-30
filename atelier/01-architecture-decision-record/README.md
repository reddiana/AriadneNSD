---
title: 아키텍처 결정 기록
tags:
  - plan
updated: 2026-12-05
---

# 아키텍처 결정 기록

(← [[atelier/README|아뜰리에]])

코드의 구조, 모델, 파일 형식, 기술 선택에 관한 결정입니다. 아키텍처가 아닌 결정은 [[atelier/02-decision-record/README|결정 기록(DR)]]에 같은 형식으로 둡니다(2026-10-17 → [[dr-0001-split-decision-records|DR-0001]]). 그때 옮긴 열 개의 번호(0011, 0013, 0015, 0019, 0020, 0023, 0024, 0025, 0027, 0028)는 비워 두고 다시 쓰지 않습니다. 다루는 것에 따라 묶었고, 묶음 안에서는 번호 순서입니다.

### 기록하는 법

| 번호 | 제목 | 상태 |
| --- | --- | --- |
| [[0001-record-architecture-decisions\|0001]] | ADR로 아키텍처 결정을 기록한다 | 승인 |

### 배포 대상과 기술

| 번호 | 제목 | 상태 |
| --- | --- | --- |
| [[0002-three-targets-shared-core\|0002]] | 세 대상 배포 + 공유 코어 모노레포 | 승인 |
| [[0003-typescript\|0003]] | 구현 언어 TypeScript | 승인 |
| [[0009-desktop-framework\|0009]] | 데스크톱 프레임워크 (Electron / Tauri) | 제안됨 |
| [[0010-ui-framework\|0010]] | UI 프레임워크: 둘레의 화면 부품은 React로 | 승인 |
| [[0012-google-drive-integration\|0012]] | Google Drive 연동은 웹 버전 위에 얹는다 | 승인 |
| [[0036-code-layout\|0036]] | 코드는 `src/` 아래의 pnpm 모노레포로 두고, `core`는 패키지 하나, Obsidian의 `manifest.json` 사본은 저장소 맨 위에 둔다 | 승인 |
| [[0038-build-and-test-tools\|0038]] | 빌드는 Vite(웹) · esbuild(Obsidian), 시험은 Vitest · fast-check · Playwright, 코드 검사는 ESLint + Prettier, 시험 파일은 소스 옆 | 승인 |
| [[0053-lazy-screen-language-catalogs\|0053]] | 화면 언어의 문구는 영어만 첫 다운로드에 두고, 다른 언어는 쓸 때 받는다(`core`의 `lazyCatalog`). 그림 글자의 카탈로그는 동기 그대로 | 승인 |
| [[0061-first-download-only-what-first-screen-needs\|0061]] | 첫 다운로드에는 첫 화면이 쓰는 코드만 둔다(`editor` · `core`는 `sideEffects: false`로 갤러리를 걷어 냄, 서브세터는 첫 저장 때, `.nsd` 읽기 · 쓰기는 따로 된 진입점 `@ariadne-nsd/core/nsd`로 열 때 · 내보낼 때) | 승인 |
| [[0062-obsidian-plugin-build-and-release\|0062]] | Obsidian 플러그인은 글꼴 · wasm을 압축해 `main.js`에 싣고, Vite로 빌드하고, 플러그인만의 번호(0.1.0부터, 태그에 `v` 없음)로 이 저장소에 Release를 낸다(BRAT에서 판 고정). R1의 공통 후보는 웹에 둔다 | 승인 |
| [[0063-versions-per-shell-and-core\|0063]] | 셸마다 자기 버전을 갖고, 함께 쓰는 `core` · `editor` · `fonts`는 core 버전 하나를 가진다(About에 둘 다). 오를 때는 스크립트가 검사한다. 코드는 한 저장소, Release 전용 저장소는 배포 채널이 요구할 때만 | 승인 |
| [[0064-version-per-package\|0064]] | `core` · `editor` · `fonts`는 저마다 자기 버전을 갖고(core 버전은 `packages/core`의 것), 셸은 번들하는 패키지의 버전이 오를 때 오른다(skill은 core · fonts만). About에 셸 · core · editor | 승인 |
| [[0065-diagram-width-and-wrap\|0065]] | 다이어그램의 정한 폭은 내용(`Diagram.width`, 파일 형식 버전 4)에 두고, 레이아웃은 자연 폭 → 폭 나누기(넓은 갈래부터) → 그 폭으로 줄바꿈한 두 패스로 잰다 | 제안됨 |
| [[0066-diagram-position\|0066]] | 다이어그램의 자리는 내용(`Diagram.position`, 파일 형식 버전 5)에 두고, 하나라도 있으면 문서 전체를 그 자리로 놓으며(자리 없는 것은 앞 다이어그램 아래), 겹침은 레이아웃이 오른쪽 · 아래로 밀어 푼다 | 제안됨 |
| [[0069-block-comments\|0069]] | 주석은 블록과 다이어그램의 선택 필드(`comment`, 파일 형식 버전 6)로 두고, 보일지는 뷰 상태(`view.comments`)에 둔다. Structorizer와 코드의 주석도 여기에 담는다 | 제안됨 |
| [[0067-interaction-concepts-as-types\|0067]] | UX의 조작 개념 넷을 코드의 타입으로 둔다: 조작 상태를 읽는 값 하나(`Interaction`), 알림의 종류는 문구 키의 접두어에서 `level`을 파생, 문서의 종류와 읽기 전용의 이유, 수식 키 → 삽입 방식의 함수 하나 | 승인 |
| [[0050-claude-skill-bundle-and-distribution\|0050]] | Claude skill은 앱의 코드를 Node 스크립트 하나로 번들해 커밋하고, Release의 zip과 플러그인 마켓플레이스로 배포한다 | 승인 |
| [[0051-cloudflare-web-analytics\|0051]] | 방문 수는 Cloudflare Web Analytics로 쿠키 없이 센다 | 승인 |

### 편집 모델

| 번호 | 제목 | 상태 |
| --- | --- | --- |
| [[0004-structure-editor\|0004]] | 구조 편집기: 트리 모델 + 자동 레이아웃 | 승인 |
| [[0008-contiguous-selection\|0008]] | 선택은 같은 부모 아래 연속 범위 | 승인 |
| [[0021-event-and-method\|0021]] | Event와 Method를 구분한다 (낮은 아치 머리, 호출 블록은 Method만) | 승인 |
| [[0022-call-name-follows-head\|0022]] | 호출 블록의 이름은 Method의 머리를 따른다 (인자와 결과만 적음) | 승인 |
| [[0049-call-without-method-is-named\|0049]] | Method가 없는 호출 블록은 이름 호출 하나로 (`external` · `lost`를 `named`로 합침) | 승인 |
| [[0052-endless-exit-parallel-blocks\|0052]] | 무한 반복 · 탈출 · 병렬 처리를 블록 종류로 더한다 (`endless` · `exit` · `parallel`, 형식 버전은 그대로) | 승인 |
| [[0057-merge-for-into-while\|0057]] | For 블록을 While에 합친다 (`for` 종류를 빼고 형식 버전 2, v1→v2 마이그레이션이 `"for"`를 `"while"`로) | 승인 |
| [[0058-try-block\|0058]] | 예외 처리(Try) 블록을 더한다 (`try`: try 본문 · catch 하나 이상 · finally 없어도 됨, 형식 버전 3) | 승인 |
| [[0068-duplicate-name-by-language\|0068]] | 헤더 이름의 중복은 문서의 언어(`textKind`)에 따라 판단한다: 일반 텍스트 · Java · C++는 괄호 안까지, 그 밖은 이름만 비교 | 제안됨 |

### 파일 형식과 저장

| 번호 | 제목 | 상태 |
| --- | --- | --- |
| [[0005-model-embedded-svg\|0005]] | 모델 내장 SVG를 저장 형식으로 사용 | 승인 |
| [[0006-file-extensions\|0006]] | 확장자 `.ns` / `.ns.svg` | 승인 |
| [[0007-json-serialization\|0007]] | 모델 직렬화 형식 JSON | 승인 |
| [[0014-drive-file-extension\|0014]] | Google Drive에서 만드는 파일은 `.ns.svg`로 저장한다 | 승인 |
| [[0016-fold-state-outside-file\|0016]] | 접힘 상태는 파일에 저장하지 않는다 | 대체됨 (→ 0018) |
| [[0017-fold-name-in-model\|0017]] | 접는 범위의 이름은 모델에 저장한다 | 승인 |
| [[0018-save-as-shown\|0018]] | 저장되는 그림은 지금 화면 그대로이고, 접힘 상태도 파일에 저장한다 (0016을 대체) | 승인 |
| [[0026-bundled-font-metrics\|0026]] | 글꼴을 번들해 텍스트 폭을 글꼴 메트릭으로 계산하고, 저장되는 SVG에는 서브셋 글꼴을 임베드한다 | 승인 |
| [[0034-default-block-font\|0034]] | 기본 블록 글꼴은 D2Coding 보통 굵기 하나, 한자를 뺀 나머지 문자를 싣는다 | 승인 |
| [[0035-model-namespace-and-v0\|0035]] | 모델 네임스페이스 URI는 저장소 주소, 프로토타입의 v0 파일은 열지 않는다 | 승인 |
| [[0039-woff-subset-font\|0039]] | 저장 파일의 서브셋 글꼴은 WOFF로 넣고, 압축은 판을 고정한 JS zlib 라이브러리로 한다 | 승인 |
| [[0040-screen-font-slices\|0040]] | 웹의 화면 글꼴은 문자 범위의 조각으로 나눠, 화면에 나온 글자의 조각만 받는다 | 승인 |
| [[0041-drawing-locale-in-document\|0041]] | 그림의 고정 문구("참" · "거짓" 등)는 저장할 때의 화면 언어가 아니라 문서 설정의 언어를 따른다 | 승인 |
| [[0043-share-link-in-fragment\|0043]] | 공유 링크는 문서 전체를 압축해 URL의 fragment에 담는다 | 승인 |
| [[0044-document-themes\|0044]] | 문서에는 테마의 이름만 적고, 테마는 종이의 종류(밝음 · 어두움)를 가진다. 편집 레이어는 그 종류로 색을 고른다 | 승인 |
| [[0045-export-pipeline\|0045]] | 내보내기는 한 장면에서: PDF는 장면에서 직접 쓰는 작은 작성기, 텍스트 외곽선은 번들 TTF의 글리프, 그림이 고쳐졌는지는 모델 요소의 그림 지문(SHA-256)으로 안다 | 승인 |
| [[0046-site-folding-in-view\|0046]] | 펴 보인 호출 블록의 접힘은 경로마다 view.folded에 경로를 앞에 붙여 저장한다 | 승인 |
| [[0047-copy-method-folds-at-first-open\|0047]] | 호출 블록을 처음 펼 때 Method의 접기 영역을 그 자리의 접기 영역으로 복사한다 | 승인 |
| [[0048-folding-is-undoable\|0048]] | 접고 펴기도 실행 취소의 단계로 하고, undo 스택에는 내용과 접힘을 함께 저장한다 | 승인 |
| [[0059-structorizer-nsd-import-export\|0059]] | Structorizer의 `.nsd`는 새 문서로 가져오고 다이어그램 하나씩 내보낸다 (`core`의 작은 XML 읽기) | 승인 |

### 편집 엔진과 화면

| 번호 | 제목 | 상태 |
| --- | --- | --- |
| [[0029-immutable-document-undo\|0029]] | 문서는 불변 객체로 다루고, undo는 이전 스냅숏으로 돌아가는 것으로 한다 | 승인 |
| [[0030-swappable-drawing\|0030]] | 화면도 저장되는 SVG와 같은 렌더러로 그리고, 렌더링 백엔드는 교체할 수 있게 둔다 | 승인 |
| [[0031-shell-interfaces\|0031]] | editor의 필요 인터페이스 DocumentStore · SettingsStore를 셸이 구현한다 | 승인 |
| [[0032-token-highlighting\|0032]] | 구문 강조는 블록 글자의 종류마다 토크나이저 하나로 한다 | 승인 |
| [[0033-command-list-for-shells\|0033]] | editor가 제공 인터페이스 CommandRegistry · SettingsSchema를 노출하고, 셸은 그것을 호스트의 확장 지점에 등록한다 | 승인 |
| [[0037-two-pass-full-layout\|0037]] | 레이아웃은 두 단계의 순수 함수로 하고, 고칠 때마다 문서 전체를 다시 센다. 폭 테이블은 구간 목록, 없는 글자는 전각 | 승인 |
| [[0042-text-kind-keeps-block-font\|0042]] | 블록 텍스트의 언어는 글꼴을 바꾸지 않는다(모든 언어를 기본 블록 글꼴로). 언어마다의 렉서는 core에 둔다 | 승인 |
| [[0054-command-target-resolution\|0054]] | 명령의 대상과 삽입 위치는 editor의 컨테이너 트리에서 한 번에 정한다(C1 대상 결정 · C2 삽입 위치, 키보드와 드롭이 같은 삽입 위치) | 승인 |
| [[0055-block-kind-descriptor\|0055]] | 블록 종류의 사실은 core의 기술자 표 하나에 둔다(분류 · 텍스트 · 분기의 규칙 · 새 블록의 모양과 안의 줄을 읽는 접근자. 모양과 형식만 모듈마다 구분) | 승인 |
| [[0056-field-table-and-commit-defaults\|0056]] | 필드의 사실은 editor의 표 하나에, 명령 뒤의 선택과 실행 취소 묶음은 commit의 기본 규칙으로(`commit(result)`는 명령이 바꾼 것을 선택, 명령이 연 인라인 에디터의 입력은 그 명령의 단계에 합침) | 승인 |
| [[0060-block-structure-facts\|0060]] | 블록 종류의 구조는 독립된 사실(본문 · 분기 · 배치)로 기술한다(기술자 표의 분류는 본문의 유무와 분기의 규칙에서 파생, 분기의 규칙에 배치와 마지막 분기의 규칙, 컨테이너 트리의 블록 노드는 본문의 항목과 분기를 따로 보유, 블록 종류와의 비교는 고유 기능의 파일에서만. Try를 추가한 결과의 검토에서 정함) | 승인 |

새 결정은 [[0000-template|ADR 템플릿]]을 복사해서 다음 번호(0069부터)로 만들고, 위 목록의 맞는 묶음에 한 줄을 더합니다.

상태(ADR · DR 같음): **제안됨**(검토 중) → **승인** → (필요하면) **대체됨** / **폐기**. 메인테이너가 결정을 맡겨 Claude가 대신 승인한 것은 **승인(위임)**: 메인테이너가 확인하면 **승인**으로 고친다

2026-10-12까지 ADR은 `docs/03-adr/`에 있었습니다. `docs/`에는 최종 모습만 두기로 하면서 이곳으로 옮겼습니다.
