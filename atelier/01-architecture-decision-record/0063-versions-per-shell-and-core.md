---
title: "ADR-0063: 셸마다 자기 버전을 갖고, 함께 쓰는 패키지는 core 버전 하나를 가지며, 코드는 한 저장소에 둔다"
tags:
  - adr
status: 승인
date: 2026-12-09
supersedes:
superseded-by:
---

# ADR-0063: 셸마다 자기 버전을 갖고, 함께 쓰는 패키지는 core 버전 하나를 가지며, 코드는 한 저장소에 둔다

> [!NOTE] 이후 변경
> - 2026-12-26: 결정 1의 "Obsidian 1.0(커뮤니티 목록)"이 바뀌었다. 목록에는 베타(`0.x`)로 등록하고, Obsidian의 `1.0.0`은 웹 1.0 뒤의 안정판이다. 커뮤니티 목록 때문에 Obsidian의 전용 저장소를 두지도 않는다 → [[dr-0032-obsidian-community-listing-in-beta|DR-0032]]
> - 2026-12-09: 결정 2의 "번호가 그대로면 `pnpm check`가 실패한다"를 구현하면서 바꿨다. 병렬로 일하는 브랜치는 번호를 올리지 않고 main을 push할 때 올리므로, `pnpm check`는 올릴 번호를 알리기만 하고 실패로 막는 검사(`pnpm versions --strict`)는 main에 push할 때 CI에서 돈다 → `src/README.md` "판을 낼 때"
> - 2026-12-10: 대안 C2(세 패키지가 core 번호 하나)를 바꿨다. `core` · `editor` · `fonts`는 저마다 자기 버전을 갖고("core 버전"은 `packages/core`의 것), 셸은 번들하는 패키지의 버전이 오를 때 오른다(skill은 editor를 번들하지 않아 editor의 변경으로 오르지 않음). About · 문제 알리기 보고서에는 셸 · core · editor의 번호가 보인다(결정 1 · 2 · 3의 해당 부분) → [[0064-version-per-package|ADR-0064]]

## 배경

지금은 저장소 전체가 버전 하나를 쓴다(`src/README.md` "판을 낼 때", [[dr-0018-release-stages|DR-0018]] S5). 그 버전이 `0.9.0`이며 여덟 곳에 적혀 있다: `apps/web` · `apps/manual` · `packages/core` · `editor` · `fonts`의 `package.json`, `packages/editor/src/version.ts`, skill의 `package.json` · `plugin.json`. T-0332 · T-1474와 Release 워크플로가 이 여덟 곳을 맞춘다. 태그는 `v0.1.0` ~ `v0.9.0`이고, 웹의 Release가 "Latest"다.

Obsidian 플러그인의 첫 판을 [[0062-obsidian-plugin-build-and-release|ADR-0062]]에 따라 플러그인만의 번호 `0.1.0`(태그 `0.1.0`)으로 만들었다. 그러자 메인테이너가 물었다(2026-12-09): "이미 v0.9.0까지 릴리즈되어 있는데 0.1.0으로 돌리는가", "아키텍처를 보면 core가 있고 셸이 있지요? 각각 버전이 따로 나가야 하지 않나요? core가 변경되면 각 셸은 버전이 증가하지만 core 변경 없이 각 셸이 변경되면 그 셸만 버전이 또 증가하는 게 맞을 것 같아요". 셸은 웹 · Obsidian으로 시작해 데스크톱 · Confluence · IDE 플러그인으로 늘고, Claude skill도 따로 배포한다([[01-requirements#2. 배포 대상]], [[01-architecture#7. 배포 구성]]).

정해야 할 사실:

- **core는 단독 배포물이 아니다.** `packages/*`는 모두 `private`이고, 각 앱이 번들해 내보내는 내용물이다. core가 사용자와 하는 약속은 앱 버전과 따로 가는 **파일 형식 버전**(지금 3, [[01-file-format#5. 버전 관리]])이다.
- **배포 경로가 둘이다.** push가 곧 배포인 것(웹은 GitHub Pages, skill은 저장소 자체가 Claude Code 마켓플레이스)과, Release를 내야 배포되는 것(Obsidian은 BRAT, 나중의 데스크톱 · VS Code 마켓플레이스 · Confluence Forge)이 있다.
- **"저장소의 최신 Release"를 읽는 채널이 있다.** Obsidian은 태그가 `manifest.json`의 버전과 글자 그대로 같아야 한다(`v` 없음). BRAT는 저장소의 Release 가운데 semver가 가장 높은 것을 고른다([[0062-obsidian-plugin-build-and-release|ADR-0062]]). Electron의 자동 업데이트(electron-updater)도 보통 저장소의 latest Release를 읽는다.
- **버전을 읽는 곳:** 웹의 도움말 › AriadneNSD에 대하여 · 문제 알리기 보고서 · perf 페이지(`editorVersion`), Obsidian 설정의 플러그인 목록(`manifest.json`), Claude Code(main의 `plugin.json`), claude.ai(Release의 zip).

## 결정 기준

- 메인테이너가 결함 보고나 About만 보고 "어느 셸의 어느 판이 어느 core에서" 생긴 일인지 안다(git을 찾아보지 않고).
- 같은 번호로 다른 앱이 배포되지 않는다(지금의 규칙, [[dr-0018-release-stages|DR-0018]] 이후 변경 2026-11-28).
- 셸만 바뀌면 그 셸만, 함께 쓰는 코드가 바뀌면 그것을 번들하는 셸이 오른다. 이 규칙을 사람이 기억하지 않아도 검사가 지킨다.
- Obsidian · BRAT · 앞으로의 배포 채널의 제약을 만족한다.
- 혼자 만들고 Claude가 돕는 규모에 맞는다: 도구 · 저장소 · 손으로 할 일이 늘지 않는다.

## 검토한 대안

### V. 무엇에 번호를 붙이나

- **V1. 지금처럼 번호 하나:**
	- 장점: 할 일이 없다.
	- 단점: 웹만 바뀌어도 Obsidian 번호가 오르고, 새 셸이 `0.9.x`에서 시작한다. Obsidian의 태그 규칙(`v` 없음)과 웹의 태그(`v0.x`)가 한 번호를 두 태그로 내야 한다.
- **V2. 셸마다 번호, core는 번호 없이 빌드 커밋을 보임:**
	- 장점: 손으로 올릴 번호가 가장 적다. 커밋 해시가 가장 정확하다.
	- 단점: 메인테이너가 `0.1.0 · 843e898`을 보고 어떤 core인지 알려면 git을 찾아야 한다.
- **V3. 셸마다 번호 + core 번호 (고름):**
	- 장점: "웹 0.9.3과 Obsidian 0.2.0이 같은 core 0.9.1"이 번호만으로 보인다. 메인테이너의 규칙과 그대로 맞는다.
	- 단점: core가 바뀔 때 올릴 번호가 하나 는다. 셸 번호와 core 번호가 비슷한 숫자로 섞여 보일 수 있다(웹 0.9.3 · core 0.9.5).
- **V4. minor는 모든 셸이 같고 patch만 셸마다:**
	- 장점: 셸들의 기능 수준이 번호에 보인다.
	- 단점: 웹의 기능 판이 Obsidian의 minor도 끌어올리거나, 셸마다 따라가지 못한 minor가 생긴다. 규칙을 기계가 지키기 어렵다.

### C. core 번호가 덮는 범위

- **C1. `packages/core`만:**
	- 단점: editor(화면 · 조작)의 결함이 core 번호에 드러나지 않는다.
- **C2. 함께 쓰는 세 패키지 `core` · `editor` · `fonts` (고름):**
	- 장점: 셸 밖의 코드는 모두 core 번호 하나로 가리킨다.
	- 단점: skill은 editor를 번들하지 않는데, editor만 바뀌어도 core 번호가 올라 skill도 오른다.

### R. 저장소

- **R1. 코드도 배포도 한 저장소(지금):**
	- 단점: "저장소의 최신 Release"를 읽는 채널(BRAT, 커뮤니티 목록, 데스크톱 자동 업데이트)이 웹의 Release와 부딪힌다.
- **R2. core와 셸마다 저장소를 나눔:**
	- 장점: 저장소마다 Release가 깔끔하다.
	- 단점: core를 npm 등에 내야 한다. core와 셸에 걸친 고침이 판 내기 · 번호 올리기를 거쳐 두세 단계가 된다. 설계 문서(`docs/`)의 자리, CI · 훅 · 규칙이 저장소 수만큼 는다.
- **R3. 코드는 한 저장소, 배포 채널이 요구할 때만 Release 전용 저장소 (고름):**
	- 장점: 코드는 지금처럼 커밋 하나로 고친다. 전용 저장소에는 코드 없이 CI가 빌드한 파일만 올리므로 그 저장소의 "latest"는 그 셸 하나만의 것이 된다.
	- 단점: 채널이 생길 때마다 저장소와 토큰이 하나씩 는다.

### T. 도구

- **T1. changesets:**
	- 장점: 모노레포의 패키지별 버전과 의존하는 패키지의 버전 올리기를 해 준다.
	- 단점: 태그가 `@ariadne-nsd/obsidian@0.2.0` 모양이라 Obsidian의 태그 규칙과 맞지 않다. 변경마다 changeset 파일을 써야 하고, npm에 내는 패키지를 전제로 한다.
- **T2. 저장소의 작은 스크립트 (고름):**
	- 장점: 함께 바뀌는 곳의 검사(`pnpm co-change`)와 같은 방식이다. 규칙이 우리 것 그대로다.
	- 단점: 스크립트를 우리가 유지한다.

## 결정

메인테이너(2026-12-09)가 V3 · R3를 정했다(V3는 Claude가 처음에 V2를 추천했다가 "어느 쉘의 어느 버전이 어떤 core에서 문제가 생겼다는 것을 … 저도 쉽게 알 수 있을까요?"를 듣고 바꾼 추천). C2 · T2와 아래의 세부는 Claude의 추천이며, 메인테이너가 초안을 읽고 "이대로 승인"했다.

### 1. 번호의 단위

| 번호 | 무엇을 가리키나 | 원본 | 지금 |
| --- | --- | --- | --- |
| core 번호 | 함께 쓰는 `packages/core` · `editor` · `fonts` | 세 패키지의 `package.json`(늘 같음) | `0.9.0` |
| 웹 | `apps/web`(사이트의 `/app/`) | `apps/web/package.json` | `0.9.0` |
| Obsidian | `apps/obsidian` | `apps/obsidian/package.json` · `manifest.json` 둘 · `versions.json` | `0.1.0` |
| Claude skill | `skills/ariadne-nsd` | `package.json` · `plugin/.claude-plugin/plugin.json` | `0.9.0` |
| 앞으로의 셸 | 데스크톱 · VS Code · Confluence … | 그 앱의 `package.json`(과 채널의 manifest) | 첫 판 `0.1.0` |

- 모두 SemVer다. 1.0 전에는 기능을 더하면 `0.y.0`, 고치기만 하면 `0.y.z`. y는 메인테이너가, z는 Claude가 정한다(지금 규칙 그대로).
- `apps/manual` · `apps/gallery`는 사이트의 일부라 번호를 갖지 않는다. 갤러리의 코드가 바뀌어 동작이 바뀌면 웹의 번호가 오른다.
- 파일 형식 버전은 지금처럼 따로 간다. 앱 · core 번호와 묶지 않는다.
- 셸마다의 단계(베타 → 1.0)는 [[dr-0018-release-stages|DR-0018]]의 단계 이름을 따른다. "웹 1.0"은 웹 번호의 `1.0.0`이고, Obsidian 1.0(커뮤니티 목록)은 Obsidian 번호의 `1.0.0`이다.

### 2. 언제 오르나

```mermaid
flowchart TD
    A[바뀐 파일] --> B{"core · editor · fonts의<br/>번들되는 코드인가"}
    B -- 예 --> C[core 번호를 올린다]
    C --> D[그것을 번들하는 셸이<br/>다음 배포 때 모두 오른다]
    B -- 아니오 --> E{"셸의 번들되는 코드인가"}
    E -- 예 --> F[그 셸만 다음 배포 때 오른다]
    E -- 아니오 --> G["올리지 않는다<br/>(테스트 · 문서 · 스크립트)"]
```

- "번들되는 코드"는 테스트 · 문서 · 촬영 · 녹화 스크립트를 뺀 소스다(지금의 "앱의 동작이 바뀌면"과 같은 선). 패키지마다의 범위는 설정 파일 하나(`src/scripts/versions.json`)에 둔다. skill이 웹에서 쓰는 것은 공유 링크 모듈뿐이라 그 경로만 skill의 범위에 넣는다.
- **push가 곧 배포인 셸(웹 · skill)**: 범위 안의 코드나 core 번호가 그 셸의 번호를 마지막으로 바꾼 커밋 뒤에 바뀌었는데 번호가 그대로면 `pnpm check`가 실패한다. core 번호도 같은 방식으로 검사한다. `pnpm check`는 push 전에 도는 검사라 push마다 맞는다.
- **Release로 배포하는 셸(Obsidian · 앞으로의 데스크톱 등)**: push 때는 검사하지 않는다. core가 바뀔 때마다 판을 낼 필요는 없고 다음 판에 모아 낸다. Release 워크플로가 태그와 manifest가 같은지, 그 셸의 앞선 Release보다 높은 번호인지 검사한다.
- 검사는 태그가 아니라 "번호를 바꾼 마지막 커밋"을 기준으로 해서 태그가 없는 core도 같은 방식이다.

### 3. 어디에 보이나

- 셸의 About과 문제 알리기 보고서에 셸 번호와 core 번호를 함께 보인다(예: 웹 `0.9.1 · core 0.9.1`, Obsidian `0.1.0 · core 0.9.0`, 문구는 UX에서 정함).
- core는 core 번호를 상수로 내보내고(테스트가 세 `package.json`과 맞춤), 셸은 자기 번호를 editor에 넘긴다. 지금 editor 안의 `editorVersion`은 없어진다.
- "이 버전에서 바뀐 것"은 셸의 것이다. 웹은 웹 번호로 시작하고(T-1161), Obsidian은 Release 노트로 대신한다.
- 셸의 Release 노트 첫 줄에 core 번호를 적는다(`core 0.9.0 → 0.9.1`, 바뀌지 않았으면 `core 0.9.1`).
- skill의 `nsd.mjs`도 두 번호를 낸다(`--version`).

### 4. 태그와 Release

| 대상 | 태그 | Release |
| --- | --- | --- |
| 웹 | `v0.9.1` (지금의 `v` 태그를 이어 감) | Latest |
| Claude skill | `skill-v0.9.1` | Latest 끔, zip을 붙임 |
| Obsidian | `0.1.0` (Obsidian의 규칙, `v` 없음) | Latest 끔, `main.js` · `manifest.json` · `styles.css`를 붙임 |
| 앞으로의 셸 | `desktop-v0.1.0`처럼 셸 이름을 앞에 | Latest 끔 |
| core | 태그 없음 | 없음 |

- Release의 제목은 태그 이름 그대로다(지금 규칙).
- Release 워크플로는 태그의 모양으로 셸을 고른다(`v*` 웹: 파일 없음, `skill-v*`: skill zip, `x.y.z`: Obsidian).
- 지난 `v0.4.0` ~ `v0.9.0`에 붙은 skill zip은 그대로 둔다.

### 5. 저장소

코드는 이 저장소 하나에 둔다(R3). "저장소의 최신 Release"를 읽는 채널이 필요해지면 그 셸만 Release 전용 저장소를 둔다. 그 저장소에는 코드를 두지 않고, 이 저장소의 Release 워크플로가 빌드한 파일만 그곳의 Release로 올린다.

- Obsidian: 첫 베타는 이 저장소의 Release를 BRAT에서 판을 고정해 쓴다([[0062-obsidian-plugin-build-and-release|ADR-0062]] 그대로). 커뮤니티 목록에 올리거나 BRAT 자동 업데이트를 원할 때 전용 저장소를 둔다.
- 데스크톱: 자동 업데이트를 넣을 때 같은 길로 간다.
- VS Code 마켓플레이스 · Confluence Forge는 명령으로 올리므로 전용 저장소가 필요 없다.
- 코드 저장소를 나누는 것은 다른 사람이 한 셸을 맡거나, IntelliJ 플러그인처럼 툴체인이 아주 다른 셸이 생길 때 그 셸만 다시 본다.

### 6. 전환

- core 번호는 `0.9.0`, 웹과 skill은 `0.9.0`에서 이어 간다(돌아가지 않음). Obsidian의 첫 베타는 **`0.1.0` · core `0.9.0`**이다.
- `apps/manual` · `apps/gallery`의 `version`을 걷어 낸다.
- T-0332는 "core · editor · fonts의 번호가 같다"로, T-1161은 웹 번호로 바꾼다.
- `src/README.md` "판을 낼 때"를 셸마다의 순서로 다시 쓴다.
- 도구는 changesets를 쓰지 않고 스크립트(`src/scripts/versions.mjs`, `pnpm versions`)로 한다(T2).

## 결과

- 좋아지는 점: 셸만 바뀌면 그 셸만 오른다. 새 셸이 `0.1.0`부터 시작하고, 웹의 `v0.9.0`과 부딪히지 않는다. 결함 보고와 About의 두 번호로 셸과 core를 함께 안다. 오를 때를 사람이 기억하지 않아도 검사가 지킨다. 코드는 지금처럼 한 커밋으로 고친다.
- 감수하는 점: core 번호를 올리는 일이 하나 는다. skill은 editor만 바뀌어도 오른다(C2). 셸 번호와 core 번호가 비슷한 숫자로 섞여 보일 수 있다. Obsidian은 전용 저장소를 둘 때까지 BRAT 자동 업데이트가 없다.
- 후속 작업:
	- 구현: 버전 검사 스크립트 · 설정, `coreVersion`과 셸이 넘기는 앱 버전, About · 문제 알리기 보고서의 두 번호, T-0332 · T-1161 · T-1474의 바뀐 검사, Release 워크플로의 태그 규칙(`skill-v*`), `src/README.md` "판을 낼 때"
	- 문서: [[01-architecture#7. 배포 구성]]에 셸마다의 번호와 Release 전용 저장소, [[01-requirements#5.1 MVP 다음의 단계]]의 버전, [[07-claude-skill#7. 배포]]의 태그
	- 승인 ADR · DR의 "이후 변경": [[dr-0018-release-stages|DR-0018]](S5의 "앱의 버전"이 셸마다의 버전으로), [[0062-obsidian-plugin-build-and-release|ADR-0062]](Obsidian만이 아니라 모든 셸이 자기 번호), [[0050-claude-skill-bundle-and-distribution|ADR-0050]](skill의 태그), [[0002-three-targets-shared-core|ADR-0002]](코드는 한 저장소, 배포는 채널에 따라)
	- About에 파일 형식 버전도 보일지는 UX에서 따로 정한다
