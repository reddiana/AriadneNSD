---
title: "ADR-0062: Obsidian 플러그인은 글꼴 · wasm을 main.js에 싣고, Vite로 빌드하고, 자기 번호로 낸다"
tags:
  - adr
status: 승인
date: 2026-12-09
supersedes:
superseded-by:
---

# ADR-0062: Obsidian 플러그인은 글꼴 · wasm을 main.js에 싣고, Vite로 빌드하고, 자기 번호로 낸다

> [!NOTE] 이후 변경
> - 2026-12-26: 커뮤니티 목록에 등록하면서 B(전용 저장소)를 다시 보았고, Release는 이 저장소에 계속 내기로 했다. 결정 3은 그대로다 → [[dr-0032-obsidian-community-listing-in-beta|DR-0032]]
> - 2026-12-09: Obsidian만이 아니라 모든 셸이 자기 번호를 갖고, 함께 쓰는 `core` · `editor` · `fonts`는 core 번호 하나를 갖게 되었다. 첫 베타는 `0.1.0` · core `0.9.0`. 결정 3(태그에 `v` 없음, Latest 끔, BRAT에서 판 고정)은 그대로이고, 커뮤니티 목록 때 B(전용 저장소)를 다시 보는 것은 "Release 전용 저장소는 배포 채널이 요구할 때"로 일반화되었다 → [[0063-versions-per-shell-and-core|ADR-0063]]

## 배경

Obsidian 플러그인 셸(`src/apps/obsidian`, [[04-obsidian-plugin]])의 첫 판을 BRAT 베타로 낸다. 정해야 할 것이 넷이었다([[04-obsidian-plugin#미결정 사항]]의 남은 것과 [[bureau/backlog|backlog]]).

- **번들:** 저장할 때 서브셋 글꼴([[0026-bundled-font-metrics|ADR-0026]] · [[0039-woff-subset-font|ADR-0039]])을 만들려면 hb-subset wasm(652 KB)과 TTF(1.3 MB)가 있어야 한다. 없으면 저장하지 못한다. Obsidian과 BRAT는 Release에서 `main.js` · `manifest.json` · `styles.css` 셋만 받아 설치한다. 웹처럼 따로 받을 파일을 둘 수 없다.
- **빌드 도구:** [[0038-build-and-test-tools|ADR-0038]]은 Obsidian의 빌드를 esbuild로 정했다(Obsidian의 예제 플러그인이 esbuild). 그 뒤 이 저장소의 다른 빌드는 모두 Vite이고, Claude skill은 이미 글꼴과 wasm을 압축해 한 파일에 싣는 빌드를 Vite로 한다(`src/skills/ariadne-nsd/vite.config.ts`).
- **버전:** 웹 · 패키지 · skill은 같은 번호(지금 0.9.x, 태그 `v0.9.x`)를 쓴다. Obsidian은 Release 태그가 `manifest.json`의 버전과 글자 그대로 같아야 하고(`x.y.z`만, `v` 없음), BRAT는 저장소의 Release 가운데 semver가 가장 높은 것을 골라 거기에 `manifest.json`이 없으면 설치에 실패한다(아래 판으로 내려가지 않음).
- **공통 후보의 자리:** R1 리팩토링에서 웹 셸의 `status.ts` · `opening.ts` · `shell-commands.ts`를 다른 셸과 함께 쓸 후보로 두었다([[06-web#10. 모듈과 시작 순서]], 시안 M77의 Q3).

## 결정 기준

- 설치한 뒤 네트워크 없이 저장된다
- 빌드 도구와 설정이 저장소의 나머지와 같다
- BRAT로 지금 바로 설치할 수 있고, 나중에 커뮤니티 목록에 올릴 길이 막히지 않는다
- 이 브랜치가 웹의 코드를 건드리지 않는다

## 검토한 대안

### 번들

- **A. 압축해 `main.js`에 인라인:** TTF와 wasm을 raw deflate해 base64로 싣고 첫 저장 때 `DecompressionStream`으로 푼다. 화면 글꼴 WOFF2는 이미 압축되어 있어 base64 그대로. 장점: 오프라인에서도 되고 네트워크가 없다. 단점: `main.js`가 커진다(약 2.5 MB 예상, Excalidraw 플러그인은 7 MB대).
- **B. 첫 저장 때 GitHub Release에서 받아 플러그인 폴더에 둔다:** 장점: `main.js`가 1 MB 아래. 단점: 첫 저장에 네트워크가 필요하고, Obsidian의 지침상 README에 네트워크 사용을 밝혀야 한다.

### 버전

- **A. 제품 버전과 같게:** 판마다 그 Release에 플러그인 파일도 올린다. 장점: BRAT의 자동 업데이트가 그대로 된다. 단점: 웹만 바뀐 판에도 플러그인 번호가 오르고, 목록에 올릴 때 태그 규칙(`v`)을 바꿔야 한다.
- **B. 플러그인만의 번호 + 플러그인 전용 저장소:** Release만 두는 저장소에 CI가 Release를 만든다. 장점: 번호가 깔끔하고 BRAT · 목록 모두 된다. 단점: 저장소와 토큰이 하나씩 는다.
- **C. 플러그인만의 번호, 이 저장소에 내고 BRAT에서 판을 고정:** 장점: 준비할 것이 없다. 단점: BRAT의 자동 업데이트가 없다(버전 칸에 `0.1.0`을 적어 고정, 새 판마다 손으로 바꿈).

## 결정

메인테이너(2026-12-09)가 정했다.

1. **번들: A.** 글꼴과 wasm을 `main.js`에 싣는다. 빌드의 가상 모듈 `virtual:ariadne-nsd-assets`(`src/apps/obsidian/scripts/assets.mjs`)가 만들고, 테스트도 같은 모듈로 진짜 파일을 쓴다.
2. **빌드 도구: esbuild 대신 Vite**(라이브러리 모드, CommonJS 한 파일, `obsidian` · `electron` · `@codemirror/*` · `@lezer/*`는 external). Claude가 정해 메인테이너께 알림: skill과 같은 방식이고, 설정 하나로 빌드와 테스트가 같은 가상 모듈을 쓰며, 새 도구를 들이지 않는다. [[0038-build-and-test-tools|ADR-0038]]의 Obsidian 빌드 도구를 이것으로 바꾼다.
3. **버전: 플러그인만의 번호, 0.1.0부터.** 메인테이너가 처음에는 B를 골랐다가, 장단점을 다시 견준 뒤 "③으로 시작하고, 정식 목록에 올릴 때 ②를 다시 보는 것"(C로 시작, 목록 등록 때 B를 다시 봄)으로 정했다. Release 태그는 `0.1.0`처럼 `v` 없이 버전 그대로이고, Release 워크플로가 `v`로 시작하지 않는 태그에 플러그인 파일을 올린다. 플러그인의 Release는 "Set as the latest release"를 끄고 낸다(웹의 Release가 Latest로 남게).
4. **공통 후보: 웹에 둔다.** Obsidian은 파일마다 탭이 따로 열리고 열기 · 새로 · 최근 파일 · 로컬 백업을 Obsidian이 하므로 함께 쓸 것이 적다. Obsidian 셸은 자동 저장 타이머만 작게 따로 둔다. 내보내기 명령을 Obsidian에 넣을 때 그때 `packages/editor`로 옮긴다.

## 결과

- 좋아지는 점: 설치하면 바로, 오프라인에서도 저장된다. 빌드 · 테스트의 도구가 저장소와 같다. 웹의 코드는 바뀌지 않았다.
- 감수하는 점: `main.js`가 몇 MB다. 첫 베타는 BRAT에서 판을 고정해 쓰므로 새 판을 자동으로 받지 않는다. 플러그인과 제품의 버전이 둘이다.
- 후속 작업: 커뮤니티 목록에 올리기로 할 때 B(전용 저장소)를 다시 보고 메인테이너께 먼저 알린다 → [[bureau/backlog|backlog]]의 "Obsidian 플러그인". 내보내기 명령을 Obsidian에 넣을 때 공통 후보를 옮긴다.
