---
title: Obsidian 플러그인 첫 판(0.1.0)
tags:
  - implementation
updated: 2026-12-09
---

# Obsidian 플러그인 첫 판(0.1.0)

2026-12-09 회의실(Opus 5.5), 브랜치 `claude/obsidian-plugin-9393f7`. 상황실의 지시: `src/apps/obsidian`에 Obsidian 플러그인 셸을 만들어 BRAT 베타로 낼 수 있는 첫 판을 만든다. 설계 [[04-obsidian-plugin]]의 미완성을 정한 대로 채우고, 단위 · 통합 테스트와 Release 스크립트를 두고, 메인테이너가 Obsidian에서 써 본 뒤 merge.

## 흐름

1. **미결정 여쭙기.** 설계의 미결정 넷을 메인테이너가 모두 추천대로 정함: 새 파일은 첨부 파일 폴더에 `노트이름-diagram-N.ns.svg`, 빈 채로 닫으면 지우고 넣지 않음, 편집마다 자동 저장(2초), 탭은 웹과 같은 화면 → [[ux-decisions#26. 2026-12-09의 결정|UX OB1 ~ OB4]]. 기술 쪽은 글꼴 · wasm을 압축해 `main.js`에 싣기, 공통 후보는 웹에 두기.
2. **버전을 다시 정함.** 처음에 "플러그인만의 번호"를 골랐으나, BRAT가 저장소의 Release 가운데 semver가 가장 높은 것(웹의 `v0.9.x`)을 고르고 거기에 `manifest.json`이 없으면 설치에 실패함을 찾음. 메인테이너가 "BRAT이 뭔가요?", "장단점이 잘 와닿지 않네요"라고 물어 다시 설명하고, 메인테이너가 "③으로 시작하고, 정식 목록에 올릴 때 ②를 다시 보는 것 <- 기억했다가 시점에 되면 꼭 제게 상기시켜주세요."로 정함: 이 저장소에 플러그인만의 번호(0.1.0, 태그에 `v` 없음)로 Release를 내고 BRAT에서 판을 고정. 상기시킬 일은 `bureau/backlog.md` "Obsidian 플러그인"에 → [[0062-obsidian-plugin-build-and-release|ADR-0062]], TIL [[obsidian-brat-and-plugin-releases]]
3. **구현.** `FileView` + `EditorApp`의 NS 다이어그램 탭, `setViewState` 래퍼로 `.ns.svg` 가로채기, 노트 그림 갱신, Edit / Insert new / New NS diagram, `DocumentStore` · `SettingsStore`, 자동 저장, 외부 변경, 테마 · 언어, 설정 탭과 명령 팔레트. 빌드는 esbuild 대신 Vite(skill과 같은 가상 모듈 방식, [[0038-build-and-test-tools|ADR-0038]]에 "이후 변경"). 버전 스크립트, 맨 위 `manifest.json` · `versions.json`, Release 워크플로의 플러그인 job(`v` 없는 태그). 테스트 T-2555 ~ T-2586(상황실이 T-2555 ~ 2599를 나눠 줌), 함께 바뀌는 곳 규칙 C11.
4. **Obsidian에서 써 보기.** 회의실 worktree를 보관함으로 열어(`/vault`) 플러그인을 넣고 메인테이너가 써 봄. 짚은 것과 고친 것:
	- "`.ns.svg`를 열면 그냥 svg로 열립니다 … Error Not a diagram file": drawio-obsidian이 `svg` 확장자의 뷰를 제 것으로 바꿔 두어서였음. 래퍼가 지금 `svg`에 등록된 뷰에서도 돌리게 고침(9ca0660).
	- "편집화면에서 마우스 우클릭 메뉴가 한참 오른쪽에 열려요": Obsidian이 탭(`.workspace-leaf`)에 `contain: strict !important`를 주어 `position: fixed`의 기준이 탭이 됨. 우리 탭에서만 풂(92b496e).
	- "새 NS다이어그램 삽입 위치와 … NS 다이어그램 편집 위치가 일관성이 없습니다": Edit을 system 구역에서 빼 둘 다 플러그인 항목의 자리로(a3332aa, UX OB5).
	- "단축키 a 다음 메뉴에서 화살표 위 아래가 안 먹습니다": 키 힌트는 안내판이라 설계대로이고 웹도 같음. 화살표로 고르게 하는 것은 새 회의실로(메인테이너: "새 회의실 청해 줘").
5. **merge 준비.** 메인테이너: "좋습니다." 시험 파일(sandbox 노트와 그림)을 지우고, 바뀐 패키지 검사, 상황실이 전체 `pnpm check`와 draft PR의 CI(E2E 포함)를 돌려 통과. 테스트 이름의 한국어 40개를 채움.

## 발견한 위험

- 첫 판은 팝아웃 창을 지원하지 않는다: 편집기가 CSS를 주 창의 `document.head`에 넣어, 탭을 팝아웃으로 옮기면 모양이 빠질 수 있다.
- 비공개 내부 API(`setViewState` 래퍼, `app.viewRegistry`, `.internal-embed`, 탭의 `contain`)에 기댄다. Obsidian 새 버전마다 [[04-obsidian-plugin#7. Obsidian 새 버전에서 확인할 것]]을 확인한다.
- 넣을 자리는 메모리에만 있어, 새 다이어그램 탭을 닫기 전에 Obsidian을 끄면 파일만 남고 노트에 넣지 않는다.
- Obsidian의 버튼 스타일은 `styles.css`로 높이 · 그림자만 되돌렸다. 테마에 따라 더 새어 들어올 수 있다.
- `main.js`는 약 2.1MB(글꼴 · wasm 포함). 커뮤니티 목록의 크기 기준은 확인하지 않았다.

## 다음 할 일

- [ ] merge 뒤 첫 베타: `0.1.0` 태그로 Release를 "Set as the latest release"를 끄고 펴내고, BRAT에서 판 `0.1.0`을 고정해 설치해 본다.
- [ ] 커뮤니티 플러그인 목록에 올리기로 할 때 메인테이너께 상기시키기(backlog "Obsidian 플러그인").
- [ ] 첫 판에 없는 것: `.ns`가 빠진 `.svg`를 내용으로 알아보기(R-OBS-09), 리본 아이콘, 팝아웃 창, 모바일(`isDesktopOnly`).
- [ ] 키 힌트를 화살표로 고르기는 회의실 key-hint-arrows가 맡음.
