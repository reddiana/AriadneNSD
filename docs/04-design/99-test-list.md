---
title: 테스트 목록
tags:
  - design
status: 생성됨
---

# 테스트 목록

지금 코드에 있는 테스트의 목록입니다. 무엇을 왜 어떻게 테스트하는지의 원칙은 [[02-test-architecture]], 품질 속성 시나리오는 [[03-quality-attribute-scenarios]], 결함은 [[defects|결함 목록]]에 있습니다.

> [!info] 이 문서는 손으로 고치지 않습니다
> `src/scripts/test-list.mjs`가 테스트의 이름과 테스트 파일의 첫 주석에서 만듭니다(`src/`에서 `pnpm test-list`). `pnpm check`가 이 문서가 코드와 다르면 실패하므로, 테스트를 더하거나 바꾸면 이 문서도 같은 커밋에서 바뀝니다. 테스트 코드의 이름과 주석은 영어이고(→ [[dr-0017-code-language-and-commits|DR-0017]]), 이 문서에는 한국어로 옮겨 기록합니다. 번역은 `src/scripts/test-list-ko.json`에 있고, 번역이 빠진 테스트가 있으면 `pnpm check`가 실패합니다.

영역마다 유형별 테스트 수입니다.

| 영역 | E2E | 통합 | 단위 | 성능 | 합계 |
| --- | :---: | :---: | :---: | :---: | :---: |
| [[#1. 인수 테스트\|인수 테스트]] | 27 | - | - | - | 27 |
| [[#2. 편집 명령과 모델\|편집 명령과 모델]] | 11 | 41 | 532 | - | 584 |
| [[#3. 키 · 마우스 · 선택\|키 · 마우스 · 선택]] | 7 | 30 | 445 | - | 482 |
| [[#4. 메뉴 · 화면 · 시작\|메뉴 · 화면 · 시작]] | 23 | 103 | 238 | - | 364 |
| [[#5. 파일\|파일]] | 16 | 259 | 344 | - | 619 |
| [[#6. Obsidian 플러그인\|Obsidian 플러그인]] | - | 34 | 38 | - | 72 |
| [[#7. Claude skill\|Claude skill]] | - | - | 26 | - | 26 |
| [[#8. 레이아웃 · 그리기 · 글자\|레이아웃 · 그리기 · 글자]] | 2 | - | 220 | - | 222 |
| [[#9. 성능\|성능]] | 2 | - | 16 | 5 | 23 |
| [[#10. 문서와 코드의 정합성\|문서와 코드의 정합성]] | - | - | 38 | - | 38 |
| 합계 | 88 | 467 | 1897 | 5 | 2457 |

## 읽는 법

- **ID:** 테스트마다 `T-`와 네 자리 번호의 ID가 있습니다(테스트 코드의 이름 맨 앞). 번호는 바뀌지 않고, 지운 테스트의 번호는 다시 쓰지 않습니다.
- **영역:** 테스트를 그것이 확인하는 기능으로 묶었습니다(영역마다 한 절). 영역 안에서는 테스트 파일마다 제목 하나와 표 하나입니다. 제목 앞에는 유형을 말머리로 붙이고(`[E2E]`), 제목 아래 한 줄에 파일이 무엇을 확인하는지, 방법, 파일 전체가 확인하는 것을 기록하고, 표에는 그 파일의 테스트를 한 줄씩 기록합니다. 어느 파일이 어느 영역인지는 스크립트의 표(`areas`)가 정합니다.
- **유형:** **단위**는 모듈 하나(가짜 없이 함수와 그 결과), **통합**은 모듈 여럿을 함께(`editor`와 `core`를 가짜 셸이나 가짜 DOM 위에서, 골든 파일의 열기 → 저장), **E2E**는 사용자 관점(빌드한 웹 앱을 브라우저에서 열고 클릭 · 키 · 탭으로), **성능**은 벤치마크입니다. 사람이 하는 **수동** 점검은 [[02-test-architecture#5. 도구와 CI]]의 출시 전 점검표에 있습니다.
- **방법:** 테스트 도구와 기법(Vitest, 속성 기반, 골든 파일, Playwright)
- **확인하는 것:** 그 테스트가 확인하는 요구사항(`R-`), 품질 속성 시나리오(`QA-`), 인수 테스트(`AT-`), 결함(`BUG-`), UX 결정(`UX`)의 ID입니다. 테스트 여럿이 같은 것을 확인하면 같은 ID가 여러 줄에 나옵니다(예: 결함 하나를 테스트 둘이 확인).
- **이름 규칙:** 테스트 코드의 이름은 `T-0412: …`, 확인하는 것이 있으면 `T-0412 · BUG-03 · QA-19: …`입니다. 이 문서는 확인하는 것의 ID를 "확인하는 것" 칸에 옮기고, 나머지를 "테스트" 칸에 한국어로 기록합니다.

## 1. 인수 테스트

MVP를 받아들이는 기준(AT-01 ~ AT-17)을, 빌드한 웹 앱을 브라우저에서 열고 사용자처럼 조작해 확인합니다 → [[01-requirements#5.2 MVP의 인수 기준]]. 파일 1개, 테스트 27개.

### [E2E] `apps/web/e2e/acceptance.spec.ts`

MVP의 인수 테스트 AT-01 ~ AT-17(01-requirements 5.2)을 브라우저에서, 배포용 빌드로. Playwright · 테스트 27개. 파일 전체가 확인하는 것: [[01-requirements#^at|AT-01]], [[01-requirements#^at|AT-17]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0001 | 새 다이어그램을 만들고, 블록을 삽입하고, 저장한다 | [[01-requirements#^at\|AT-01]] |
| T-0002 | 저장한 파일을 다시 열면 같은 그림이고, 다시 저장하면 같은 바이트다 | [[01-requirements#^at\|AT-02]] |
| T-0003 | 블록 종류 다섯, 감싸기와 풀기, 복사와 붙여넣기, 분기 삽입과 삭제, If 라벨 편집 | [[01-requirements#^at\|AT-03]] |
| T-0004 | 키보드만으로 AT-01 | [[01-requirements#^at\|AT-04]], [[01-requirements#^r-nfr\|R-NFR-05]] |
| T-0005 | `a`+`i` 바로 뒤에 입력한 텍스트는 쉬지 않고 쳐도 새 블록에 들어간다 | [[01-requirements#^at\|AT-04]] |
| T-0006 | 텍스트를 입력하는 중의 `Ctrl`+`S`는 편집을 완료하고 저장한다 | [[01-requirements#^at\|AT-04]] |
| T-0007 | 블록 500개 문서의 편집이 100ms 안에 렌더링된다 | [[01-requirements#^at\|AT-05]] |
| T-0008 | 손상된 파일은 열지 않고, 원래 문서는 그대로 남으며 편집기도 계속 동작한다 | [[01-requirements#^at\|AT-06]] |
| T-0009 | 저장에 실패해도 잃는 것이 없고, 다음 저장이 그것을 쓴다 | [[01-requirements#^at\|AT-07]] |
| T-0010 | 저장한 파일은 화면과 같게 렌더링되고, 그 안에 글꼴이 들어 있다 | [[01-requirements#^at\|AT-08]] |
| T-0011 | 다이어그램의 두 배 크기로 PNG를 내보낸다 | [[01-requirements#^at\|AT-09]] |
| T-0012 | 같은 문서는 다른 탭에서도 같은 바이트로 저장된다(Chromium 쪽) | [[01-requirements#^at\|AT-10]] |
| T-0013 | 블록을 드래그해 이동하고, 블록 아이콘을 드래그해 삽입하고 감싼다 | [[01-requirements#^at\|AT-11]] |
| T-0014 | 복사한 블록은 블록으로, 일반 텍스트는 한 줄에 처리 블록 하나로 붙여넣는다 | [[01-requirements#^at\|AT-12]] |
| T-1388 | 다른 AI가 준 모델 JSON을 붙여넣으면 묻고 나서 새 문서로 연다 | [[01-requirements#^at\|AT-12]], [[01-requirements#^r-web\|R-WEB-11]], [[ux-decisions\|UX JP2]] |
| T-0015 | 자동 저장은 편집하고 2초 뒤에 원래 파일에 쓴다(Chromium 쪽) | [[01-requirements#^at\|AT-14]] |
| T-0016 | 최근 파일에서 파일을 다시 연다 | [[01-requirements#^at\|AT-15]] |
| T-0017 | 커맨드 팔레트에서 명령을 찾아 실행한다 | [[01-requirements#^at\|AT-16]] |
| T-0018 | `?`는 단축키 목록을, 도움말은 사용법을 연다 | [[01-requirements#^at\|AT-17]] |
| T-0019 | 키와 툴바로 실행 취소 · 다시 실행 | - |
| T-0020 | 키 · `Ctrl`+휠 · 확대 · 축소 버튼으로 줌 | - |
| T-0021 | 컨텍스트 메뉴가 선택에 맞는 명령을 보인다 | - |
| T-0022 | 내려받은 파일을 다시 열면 같은 바이트로 내려받는다 | [[01-requirements#^at\|AT-02]] |
| T-0023 | 다른 이름으로 저장은 편집기 안에서 이름을 묻고, 취소하면 편집한 것을 지킨다 | [[01-requirements#^at\|AT-07]] |
| T-0024 | 새로 고친 뒤 브라우저의 로컬 백업이 복원된다 | [[01-requirements#^at\|AT-13]] |
| T-0025 | File System Access가 없으면 저장은 내려받기가 되고, 그 사실을 한 번 알린다(Chromium 쪽) | [[01-requirements#^at\|AT-14]] |
| T-0026 | 메뉴, 상태 표시줄, 렌더링 결과의 고정 문구가 한국어다 | [[01-requirements#^r-nfr\|R-NFR-04]] |

^t-apps-web-e2e-acceptance-spec-ts

## 2. 편집 명령과 모델

블록 삽입 · 삭제 · 이동 · 감싸기, 분기, 호출과 펴 보기, 접기, 다이어그램과 헤더, 복사 · 붙여넣기가 문서를 바르게 바꾸는지, 어떤 명령을 이어도 모델의 불변식이 지켜지는지 → [[01-model]]. 파일 45개, 테스트 584개.

### [E2E] `apps/web/e2e/editing.spec.ts`

인수 테스트가 다루지 않는 편집 명령을 브라우저에서 확인합니다. Playwright · 테스트 6개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0839 | `m`이 선택한 블록을 빼고, 이름을 적으면 호출 블록이 선택되며, 새 Method는 뺀 Method 바로 뒤에 놓인다 | [[01-requirements#^r-edit\|R-EDIT-19]], [[ux-decisions\|UX XM1]], [[ux-decisions\|UX XM2]] |
| T-0840 | 헤더 없는 다이어그램에서 `m`은 묻는다: `Esc`는 그만두고, `2`는 Method 헤더를 달고, `Enter`는 뺀다 | [[01-requirements#^r-edit\|R-EDIT-19]], [[ux-decisions\|UX XM3]] |
| T-1384 | 선택한 것이 없으면 감싸기 ▾가 흐리고, 누르면 목록을 열지 않고 상태 표시줄에 이유를 알린다 | [[ux-decisions\|UX TB3]] |
| T-1443 | 이름 호출에서 gd는 그 Method를 만들고 그리로 간다. 컨텍스트 메뉴에도 있고, 실행 취소 한 번으로 되돌린다 | [[01-requirements#^r-edit\|R-EDIT-26]], [[ux-decisions\|UX CB15]] |
| T-1456 | 컨텍스트 메뉴의 "Method 풀어 넣고 지우기"는 블록들을 호출 자리에 넣고 Method를 지운다. 실행 취소 한 번으로 되돌린다 | [[01-requirements#^r-edit\|R-EDIT-27]], [[ux-decisions\|UX CB16]] |
| T-2875 | `a` `y`는 Try를 삽입하고 그 try 본문의 빈 블록을 선택한다. Try에서 `Enter`는 첫 catch 라벨을 열고, 커맨드 팔레트에서 "Add finally"를 하면 저장한 파일에 둘 다 있다 | [[01-requirements#^r-blk\|R-BLK-16]] |

^t-apps-web-e2e-editing-spec-ts

### [E2E] `apps/web/e2e/folding.spec.ts`

브라우저에서 접기와 호출 블록 펴 보기 (조작 규칙 4, R-EDIT-13, R-EDIT-14, R-EDIT-23, R-FMT-11, R-EDIT-15, R-EDIT-08). Playwright · 테스트 5개. 파일 전체가 확인하는 것: [[01-requirements#^r-edit|R-EDIT-13]], [[01-requirements#^r-edit|R-EDIT-14]], [[01-requirements#^r-edit|R-EDIT-23]], [[01-requirements#^r-fmt|R-FMT-11]], [[01-requirements#^r-edit|R-EDIT-15]], [[01-requirements#^r-edit|R-EDIT-08]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1066 | fold region: zf는 선택한 블록을 이름 붙은 칸으로 접고, 펼침 삼각형이 펴며, 파일이 그것을 저장한다 | - |
| T-1067 | fold: While에서 f는 본문을 한 줄로 접고, 방향키는 그것을 블록 하나로 지나간다 | - |
| T-1068 | peek: f는 호출 블록을 그 위치에 펴 보이고(보기만), ds는 그것을 Method의 블록들로 바꾼다 | - |
| T-1323 | 펴 보인 호출 블록에서 접어도 Method는 그대로이고, Method에서 접어도 펴 보인 호출 블록은 그대로다 | [[01-requirements#^r-edit\|R-EDIT-15]] |
| T-1361 | Method에서 접힌 채 가져온 반복문의 본문을 펴 보인 호출 블록에서만 펴고 다시 접는다 | [[01-requirements#^r-edit\|R-EDIT-15]] |

^t-apps-web-e2e-folding-spec-ts

### [통합] `packages/editor/src/session/engine.test.ts`

텍스트의 삽입과 편집(AT-03) · 명령 뒤의 선택(03-editor 2.3) · 클립보드(AT-12) · 분기(R-EDIT-11, UX MD3) · 키와 모드(08-keymap) · 보기 전용(03-editor 6.4) · 비주얼 모드(08-keymap "Visual") · 세션 자체(03-editor 3.4, 코딩 가이드 5). Vitest · 테스트 41개. 파일 전체가 확인하는 것: [[01-requirements#^at|AT-03]], [[01-requirements#^at|AT-12]], [[01-requirements#^r-edit|R-EDIT-11]], [[ux-decisions|UX MD3]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0027 | `a` + 종류 문자는 선택 뒤에 블록을 삽입하고 텍스트 편집을 연다 | [[01-requirements#^r-edit\|R-EDIT-01]] |
| T-0028 | 같은 텍스트로 입력란을 닫으면 실행 취소 단계가 남지 않는다 | [[ux-decisions\|UX MD2]] |
| T-0029 | 처리 블록(`%j`)은 빈 블록 옆에도 간다 | [[ux-decisions\|UX KP2]] |
| T-0030 | 조작 규칙 2: 빈 블록 위의 제어 블록은 그 위치를 차지한다 | - |
| T-0031 | 조작 규칙 "블록 아이콘": 선택한 것이 없으면 블록이 다이어그램 끝에 간다 | - |
| T-0032 | 삭제한 뒤에는 다음 블록, 없으면 앞 블록, 없으면 담은 블록이 선택된다 | [[ux-decisions\|UX Q19]] |
| T-0033 | 실행 취소는 선택한 것이 아직 있으면 선택을 지킨다 | [[ux-decisions\|UX Q19]] |
| T-0034 | 감싸면 새 블록이 선택되고 그 조건이 열린다 | [[01-requirements#^r-edit\|R-EDIT-06]] |
| T-0035 | 안에서 풀면 선택을 지키고, 무엇을 없앴는지 알린다 | [[01-requirements#^r-edit\|R-EDIT-07]] |
| T-0036 | 이동한 블록은 선택된 채로 남는다 | [[01-requirements#^r-edit\|R-EDIT-11]] |
| T-0037 | `dd`는 잘라내고, `p`는 새 id로 선택 뒤에 붙여넣는다 | [[01-requirements#^r-edit\|R-EDIT-10]] |
| T-0810 | ADR-0041: 텍스트로 복사하면 If의 분기 이름을 렌더링된 대로 문서의 언어로 표시한다 | - |
| T-0038 | 다른 프로그램의 텍스트는 한 줄에 처리 블록 하나가 된다 | [[01-requirements#^at\|AT-12]] |
| T-0039 | 사용자 정의 형식이 텍스트보다 먼저다 | [[01-requirements#^at\|AT-12]] |
| T-0041 | 08-keymap: `v` 다음 `j` `j`와 `y`는 범위를 복사한다 | - |
| T-0042 | 분기 라벨에서 `o`는 분기를 삽입하고 그 라벨을 연다 | [[01-requirements#^r-edit\|R-EDIT-11]] |
| T-0043 | M87 F6: 분기가 하나 남을 때까지 삭제해도 Case를 지키고 아무것도 묻지 않는다 | - |
| T-0044 | M87 F6: If에 분기를 삽입하면 바로 Case가 되고 실행 취소 한 단계이며, 그렇다고 알린다 | - |
| T-1608 | M87 F6: "Case를 If로 바꾸기"는 다이어그램 메뉴에 있고, 분기 하나가 남은 Case에서는 컨텍스트 메뉴에도 있다 | - |
| T-0045 | If의 분기 라벨은 렌더링된 문구를 담고 열린다 | [[01-requirements#^r-edit\|R-EDIT-12]] |
| T-0046 | 빈 default 칸에 텍스트를 입력하면 default 분기가 생기고, 실행 취소 한 단계다 | [[ux-decisions\|UX CD1]] |
| T-0047 | 빈 default 칸에서 삽입하면 분기가 생기고, 삭제는 아무것도 하지 않는다 | [[ux-decisions\|UX CD1]] |
| T-0048 | 조작 규칙 2: `Esc`를 두 번 누르면 선택이 풀리고, 이동 키가 그 위치로 돌아온다 | - |
| T-0049 | 키 힌트는 첫 키 뒤 0.4초에 보이고, `Esc`가 취소한다 | [[ux-decisions\|UX K1]] |
| T-0050 | 08-keymap: 표에 없는 Vim 키는 알리고, 다른 키는 브라우저로 간다 | - |
| T-0051 | 03-editor 1.1: 줌은 40%에서 300% 사이를 10%씩 움직인다 | - |
| T-0052 | 03-editor 6.4: 편집 명령은 거절하고, 이동과 복사는 그대로 된다 | - |
| T-0521 | 붙여넣기 바로 뒤의 저장은 붙여넣기를 기다린다 | - |
| T-0053 | 03-editor 5: 등록부는 명령마다 키와 제목을 준다 | - |
| T-2300 | 레지스트리에 보이는 명령마다 카탈로그에 제목이 있다 | [[03-quality-attribute-scenarios#1. 목록\|QA-12]] |
| T-0542 | `v`를 다시 누르면 비주얼 모드를 떠나고, 범위는 끝난 위치로 줄어든다 | - |
| T-0543 | `Esc`는 비주얼 모드도 같은 방법으로 떠나되, 선택은 풀지 않는다 | - |
| T-0544 | 비주얼 모드에서 명령 키는 범위에 실행되고 비주얼 모드를 끝낸다 | - |
| T-0811 | ADR-0041: rerender는 문서를 새 렌더링과 레이아웃으로 다시 그리고, 내용과 실행 취소는 그대로 둔다 | - |
| T-0550 | 불변식을 깨는 내용은 받지 않고, 문제를 기록하고 알린다 | - |
| T-0551 | 되돌릴 것이 없는 실행 취소나 다시 실행은 그렇다고 알리고 false를 반환한다 | - |
| T-0552 | 입력란 %j는 열 수 없다: %s | - |
| T-0553 | 보기 전용에서는 입력란이 열리지 않는다 | - |
| T-0554 | 입력란이 열린 동안 다이어그램의 키는 입력란에 위임한다 | - |
| T-0555 | 정의되지 않은 분기에는 라벨 텍스트가 없다 | - |
| T-0556 | `[` · `]`의 키 힌트 제목, 그리고 다른 키에는 없음 | - |

^t-packages-editor-src-session-engine-test-ts

### [단위] `packages/core/src/commands/and-then.test.ts`

명령 둘을 하나로(ADR-0056). Vitest · 테스트 1개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2407 | ADR-0056: 두 번째 명령을 첫 명령이 만든 것에 실행하고, 어느 쪽이든 거절하면 그것이 결과이며, 누구의 touched id를 실을지는 호출한 쪽이 고른다 | - |

^t-packages-core-src-commands-and-then-test-ts

### [단위] `packages/core/src/commands/block-set.test.ts`

무한 반복 · 탈출 · 병렬 처리 블록의 명령(R-BLK-15, R-BLK-12, R-BLK-13). Vitest · 테스트 12개. 파일 전체가 확인하는 것: [[01-requirements#^r-blk|R-BLK-15]], [[01-requirements#^r-blk|R-BLK-12]], [[01-requirements#^r-blk|R-BLK-13]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1526 | 새 무한 반복은 텍스트가 없고 본문에 빈 블록 하나를 가진다(UX EL1) | [[01-requirements#^r-blk\|R-BLK-15]] |
| T-1527 | 새 탈출 블록은 텍스트가 비어 있고 빈 블록의 자리를 차지한다(UX XB1) | [[01-requirements#^r-blk\|R-BLK-12]] |
| T-1528 | 새 병렬 처리 블록은 텍스트가 비어 있고 빈 분기 둘을 가진다(UX PB1) | [[01-requirements#^r-blk\|R-BLK-13]] |
| T-1529 | 블록들을 무한 반복으로, 또는 병렬 처리 블록의 첫 분기로 감싼다(UX EL1 · PB1) | [[01-requirements#^r-edit\|R-EDIT-06]] |
| T-1530 | 탈출 블록은 블록을 감쌀 수 없다(UX XB1) | [[01-requirements#^r-edit\|R-EDIT-06]] |
| T-1531 | 무한 반복이나 병렬 처리 블록을 풀면 비지 않은 분기들의 블록이 남는다 | [[01-requirements#^r-edit\|R-EDIT-07]] |
| T-1532 | 선택한 분기의 오른쪽이나 왼쪽에 라벨 없는 빈 분기를 삽입한다(UX PB1) | [[01-requirements#^r-blk\|R-BLK-13]] |
| T-1533 | 분기를 그 블록째 삭제하되 적어도 둘은 남긴다(UX PB1) | [[01-requirements#^r-blk\|R-BLK-13]] |
| T-1534 | 분기를 왼쪽이나 오른쪽으로 이동하되 양 끝을 넘지 않는다(UX PB1) | [[01-requirements#^r-blk\|R-BLK-13]] |
| T-1535 | 병렬 처리 분기에는 편집할 라벨이 없지만 블록에는 텍스트가 있다(UX PB1) | [[01-requirements#^r-blk\|R-BLK-13]] |
| T-1536 | 무한 반복에는 편집할 텍스트가 없고, 탈출 블록에는 있다(UX EL1) | [[01-requirements#^r-blk\|R-BLK-15]] |
| T-1537 | 새 블록들을 복사해 붙여넣으면 모두 새 id를 받는다 | [[01-requirements#^r-edit\|R-EDIT-10]] |

^t-packages-core-src-commands-block-set-test-ts

### [단위] `packages/core/src/commands/branch.test.ts`

Case의 분기 · If와 Case의 변환 · 빠진 default 분기. Vitest · 테스트 10개. 파일 전체가 확인하는 것: [[ux-decisions|UX MD3]], [[ux-decisions|UX CD1]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0054 | 선택한 분기의 뒤나 앞에 쓰이지 않은 번호 라벨로 분기를 삽입한다 | [[01-requirements#^r-edit\|R-EDIT-11]] |
| T-0055 | default 뒤에 삽입한 분기는 default 바로 앞에 간다 | [[01-requirements#^r-edit\|R-EDIT-11]] |
| T-0056 | If에 분기를 삽입하면 Case로 바꿀지 묻는다(UX MD3) | [[01-requirements#^r-edit\|R-EDIT-11]] |
| T-0057 | 분기를 그 블록째 삭제하고, 분기가 하나 남아도 Case로 남는다(M87 F6) | [[01-requirements#^r-edit\|R-EDIT-11]] |
| T-0058 | default와 마지막 분기, 그리고 If의 분기는 삭제할 수 없다(UX MD3) | [[01-requirements#^r-edit\|R-EDIT-11]] |
| T-0060 | 분기 하나와 default만 있는 Case는 id를 지킨 채 If가 된다 | [[01-requirements#^r-edit\|R-EDIT-11]] |
| T-0061 | 분기가 꼭 하나이고 default가 있는 Case만 바뀐다 | [[01-requirements#^r-edit\|R-EDIT-11]] |
| T-0062 | If는 참과 default 사이에 새 분기가 든 Case가 된다 | [[01-requirements#^r-edit\|R-EDIT-11]] |
| T-0063 | default가 없는 Case에 빈 default 분기를 준다 | [[ux-decisions\|UX CD1]] |
| T-0064 | default가 있는 Case, 다른 블록, 정의되지 않은 id는 거절한다 | [[ux-decisions\|UX CD1]] |

^t-packages-core-src-commands-branch-test-ts

### [단위] `packages/core/src/commands/call.test.ts`

editCall · setCallTarget · insertCall · newMethodAndCall · makeMethod. Vitest · 테스트 30개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0065 | 인자와 결과를 정하고, 각각 한 줄이다 | [[01-requirements#^r-blk\|R-BLK-07]] |
| T-0066 | 빠진 필드는 그대로 둔다 | [[01-requirements#^r-blk\|R-BLK-07]] |
| T-0067 | 무언가를 받는 Method의 비운 인자는 다시 채워진다 | [[01-requirements#^r-blk\|R-BLK-07]] |
| T-0068 | 아무것도 받지 않는 Method는 빈 인자로 호출할 수 있다 | [[01-requirements#^r-blk\|R-BLK-07]] |
| T-0069 | 이름을 입력해 호출한 블록은 적힌 그대로 편집한다 | [[01-requirements#^r-blk\|R-BLK-08]] |
| T-0070 | 01-model 4: 같은 텍스트면 내용은 그대로다 | - |
| T-0072 | 호출 블록이 아닌 블록과 정의되지 않은 블록은 거절한다 | - |
| T-0073 | 01-model 1.5: 이름 호출은 다시 Method를 호출할 수 있고, 적어 둔 것은 그대로 남는다 | - |
| T-0074 | 01-model 1.5: Method를 바꾸며 인자와 결과를 지킨다 | - |
| T-0075 | 빈 인자는 새 Method의 매개변수를 받는다 | [[01-requirements#^r-blk\|R-BLK-07]] |
| T-0076 | 01-model 1.6: 옛 호출 위치의 접기 영역은 없어진다 | - |
| T-0077 | 01-model 4: 같은 Method를 다시 호출하면 내용은 그대로다 | - |
| T-0078 | Event와 헤더 없는 다이어그램은 호출할 수 없다 | [[01-requirements#^r-blk\|R-BLK-07]] |
| T-0079 | 매개변수를 인자로 담은 호출 블록을 삽입한다 | [[01-requirements#^r-blk\|R-BLK-07]] |
| T-0080 | 아무것도 받지 않는 Method는 빈 인자를 받는다 | [[01-requirements#^r-blk\|R-BLK-07]] |
| T-0081 | 조작 규칙 2: 빈 블록의 위치를 차지한다 | - |
| T-0082 | 접기 영역의 끝에 합류하고, `inside: null`이면 다이어그램 끝처럼 밖에 남는다 | [[ux-decisions\|UX MD1]] |
| T-0083 | Method는 자기 자신을 호출할 수 있다 | [[01-requirements#^r-blk\|R-BLK-07]] |
| T-0084 | Method만 호출할 수 있다 | [[01-requirements#^r-blk\|R-BLK-07]] |
| T-0085 | 선택한 것에서 새 Method를 만들고 호출하기를 한 번에 | [[01-requirements#^r-blk\|R-BLK-07]] |
| T-1852 | 새 Method는 선택한 Method 바로 뒤에 놓인다 | [[ux-decisions\|UX NP1]] |
| T-0086 | 적은 이름이 헤더가 되고, 그 매개변수가 인자가 된다 | [[01-requirements#^r-blk\|R-BLK-07]] |
| T-0087 | 불변식 7: 새 문서에서 호출은 빈 다이어그램을 채우고, 그 다이어그램은 남는다 | - |
| T-0088 | 비거나 중복되는 이름과 없는 대상은 거절한다 | [[01-requirements#^r-blk\|R-BLK-11]] |
| T-1853 | Method는 호출을 담은 Method 바로 뒤에 놓인다 | [[01-requirements#^r-edit\|R-EDIT-26]], [[ux-decisions\|UX NP1]] |
| T-1433 | 이름 호출이 가리키는 Method를 인자와 함께 만들고 잇는다 | [[01-requirements#^r-edit\|R-EDIT-26]] |
| T-1434 | 인자가 없으면 헤더는 이름만이다 | [[01-requirements#^r-edit\|R-EDIT-26]] |
| T-1435 | 같은 이름을 호출하는 호출 블록은 모두 새 Method를 호출한다 | [[01-requirements#^r-edit\|R-EDIT-26]] |
| T-1436 | 그 이름의 Method가 이미 있으면 그것을 호출하고 새로 만들지 않는다 | [[01-requirements#^r-edit\|R-EDIT-26]] |
| T-1437 | Method를 호출하는 블록, 빈 이름, Event의 이름, 다른 블록은 거절한다 | [[01-requirements#^r-edit\|R-EDIT-26]] |

^t-packages-core-src-commands-call-test-ts

### [단위] `packages/core/src/commands/clipboard.test.ts`

복사, 잘라내기, 붙여넣기 · 복사한 다이어그램 붙여넣기(UX HC1). Vitest · 테스트 11개. 파일 전체가 확인하는 것: [[ux-decisions|UX HC1]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0089 | 복사는 하위 트리 전체와 범위 안의 접기 영역을 가져간다 | [[01-requirements#^r-edit\|R-EDIT-10]] |
| T-0090 | 붙여넣기는 새 id의 사본을 선택한 블록 뒤에 둔다 | [[01-requirements#^r-edit\|R-EDIT-10]] |
| T-1603 | M87 F4: 어느 영역에도 속하지 않는 자리에 붙여넣으면 거기서 시작하는 접기 영역 밖에 남는다 | - |
| T-0091 | 01-model 1.7: 붙여넣은 접기 영역은 새 id로 바뀐다 | - |
| T-0092 | 빈 블록에 붙여넣으면 그 위치를 차지한다 | [[01-requirements#^r-edit\|R-EDIT-10]] |
| T-0093 | 01-model 3.6: 이 문서에 없는 Method를 호출하는 블록을 붙여 넣으면 이름 호출이 된다 | - |
| T-0094 | 붙여넣기는 빈 클립과 없는 대상을 거절한다 | [[01-requirements#^r-edit\|R-EDIT-10]] |
| T-0095 | 잘라내기는 클립을 주고 블록을 삭제한다 | [[01-requirements#^r-edit\|R-EDIT-10]] |
| T-1643 | 선택한 같은 종류의 다이어그램 뒤에 새 이름으로 가며, 받는 것은 그대로 둔다 | [[ux-decisions\|UX HC1]] |
| T-1644 | 다른 종류의 다이어그램 옆이거나 선택한 것이 없으면 같은 종류의 맨 끝에 간다 | [[ux-decisions\|UX HC1]] |
| T-1645 | 자기 자신을 부르는 호출은 사본을 호출하고, 다른 호출은 이름으로 Method를 찾거나 이름을 그대로 둔다 | [[ux-decisions\|UX HC1]] |

^t-packages-core-src-commands-clipboard-test-ts

### [단위] `packages/core/src/commands/comment-survives.test.ts`

A comment stays with its block or diagram through every command that rebuilds it (R-BLK-17, ADR-0069), and goes only with the block itself. Vitest · 테스트 5개. 파일 전체가 확인하는 것: [[01-requirements#^r-blk|R-BLK-17]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-4033 | through Case to If and back, and through changes of its branches | [[01-requirements#^r-blk\|R-BLK-17]] |
| T-4034 | through every change of what a call calls | [[01-requirements#^r-blk\|R-BLK-17]] |
| T-4035 | a diagram keeps its comment through header, width and place, and pasted as a diagram; with only a comment it is not blank | [[01-requirements#^r-blk\|R-BLK-17]] |
| T-4036 | copied, moved, wrapped, unwrapped, extracted and inlined blocks keep theirs; the block that goes takes its own | [[01-requirements#^r-blk\|R-BLK-17]] |
| T-4037 | a block with only a comment is not an empty block: an insert goes beside it, and unwrapping keeps it | [[01-requirements#^r-blk\|R-BLK-17]], [[01-requirements#^r-edit\|R-EDIT-02]] |

^t-packages-core-src-commands-comment-survives-test-ts

### [단위] `packages/core/src/commands/delete.test.ts`

블록 삭제(deleteBlocks). Vitest · 테스트 6개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0096 | 선택한 범위를 그 안의 것과 함께 삭제한다 | [[01-requirements#^r-edit\|R-EDIT-01]] |
| T-0097 | 01-model 4.1: 블록이 하나도 남지 않은 줄에는 빈 블록 하나가 들어간다 | - |
| T-0098 | 01-model 4.3: 접기 영역은 남은 블록으로 줄고, 남은 것이 없으면 없어진다 | - |
| T-0099 | 접기 영역 전체를 삭제하면 그 블록들이 삭제된다 | [[01-requirements#^r-edit\|R-EDIT-01]] |
| T-0100 | 하나뿐인 빈 블록과 없는 대상은 삭제를 거절한다 | [[01-requirements#^r-edit\|R-EDIT-01]] |
| T-0101 | 다른 블록과 함께 있는 빈 블록은 삭제할 수 있다 | [[01-requirements#^r-edit\|R-EDIT-01]] |

^t-packages-core-src-commands-delete-test-ts

### [단위] `packages/core/src/commands/diagram-position.test.ts`

다이어그램의 자리 (ADR-0066, UX DG1). Vitest · 테스트 7개. 파일 전체가 확인하는 것: [[ux-decisions|UX DG1]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3143 | 자리를 정하고 반올림하며, 가장 작은 x · y가 0이 되게 모두 옮긴다 | [[ux-decisions\|UX DG1]] |
| T-3144 | 같은 자리면 내용이 그대로다 | [[ux-decisions\|UX DG1]] |
| T-3145 | 없는 다이어그램이나 수가 아닌 자리는 거절한다 | - |
| T-3146 | 01-model 3: 불변식 9는 자리를 0 이상의 정수 둘로 묶는다 | - |
| T-3147 | 모든 자리를 없애고, 자리가 없으면 거절한다 | [[ux-decisions\|UX DG1]] |
| T-3148 | 폭을 자동으로 되돌려도 자리는 그대로다 | - |
| T-3149 | 붙여 넣은 다이어그램은 복사한 것의 자리를 가져가지 않는다 | [[ux-decisions\|UX HC1]] |

^t-packages-core-src-commands-diagram-position-test-ts

### [단위] `packages/core/src/commands/diagram-width.test.ts`

다이어그램의 정한 폭(ADR-0065, UX LT3). Vitest · 테스트 5개. 파일 전체가 확인하는 것: [[ux-decisions|UX LT3]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3097 | 폭을 정하고, null이면 키를 빼서 자동 폭으로 돌아간다 | [[ux-decisions\|UX LT3]] |
| T-3098 | 같은 폭이면 내용은 그대로 둔다 | [[ux-decisions\|UX LT3]] |
| T-3099 | 양의 정수가 아닌 폭이나 없는 다이어그램은 거절한다 | - |
| T-3100 | 01-model 3: 불변식 8은 정한 폭을 양의 정수로 제한한다 | - |
| T-3101 | 붙여넣은 다이어그램은 복사한 것의 폭을 지킨다 | [[ux-decisions\|UX HC1]] |

^t-packages-core-src-commands-diagram-width-test-ts

### [단위] `packages/core/src/commands/diagram.test.ts`

헤더와 다이어그램의 명령(editHead · setHead · newDiagram · deleteDiagram · moveDiagram · setSettings · defaultHeadName) · 빈 괄호는 받는 것이 없다(R-BLK-07, UX CB18) · Method가 없어진 호출 블록은 보이던 것을 간직한다(ADR-0049). Vitest · 테스트 38개. 파일 전체가 확인하는 것: [[01-requirements#^r-blk|R-BLK-07]], [[ux-decisions|UX CB18]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0102 | Event 헤더의 텍스트를 정한다 | [[01-requirements#^r-blk\|R-BLK-10]] |
| T-0103 | Method의 이름을 바꿔도 호출 블록은 id로 그것을 가리킨다 | [[01-requirements#^r-blk\|R-BLK-11]] |
| T-0104 | 01-model 4: 같은 텍스트면 내용은 그대로다 | - |
| T-0105 | 빈 이름은 Event에서도, 이름 없는 Method에서도 거절한다 | [[01-requirements#^r-blk\|R-BLK-11]] |
| T-0106 | 다른 헤더가 가진 이름은 Event와 Method를 가리지 않고 거절한다 | [[01-requirements#^r-blk\|R-BLK-11]] |
| T-0107 | 이름은 대소문자를 가리고, 헤더는 자기 이름을 그대로 둘 수 있다 | [[01-requirements#^r-blk\|R-BLK-11]] |
| T-0108 | 괄호를 삭제하면 호출 블록의 인자가 비워진다 | [[01-requirements#^r-blk\|R-BLK-07]] |
| T-0109 | 괄호를 더하면 빈 인자가 괄호 안의 텍스트로 채워진다 | [[01-requirements#^r-blk\|R-BLK-07]] |
| T-0110 | 매개변수가 바뀌어도 적은 인자는 남는다 | [[01-requirements#^r-blk\|R-BLK-07]] |
| T-0111 | 헤더 없는 다이어그램과 정의되지 않은 다이어그램은 거절한다 | - |
| T-0112 | 헤더 없는 다이어그램에 기본 이름의 Event 헤더를 단다 | [[01-requirements#^r-blk\|R-BLK-10]] |
| T-0113 | Method 헤더를 달고, 기본 이름은 쓰고 있는 이름을 건너뛴다 | [[01-requirements#^r-blk\|R-BLK-11]] |
| T-0114 | Event를 Method로, 다시 Event로 바꾸며 텍스트를 지킨다 | [[01-requirements#^r-blk\|R-BLK-11]] |
| T-0115 | 호출 블록이 호출하는 Method는 Event가 될 수 없다 | [[01-requirements#^r-blk\|R-BLK-11]] |
| T-0116 | 종류를 바꿀 때 겹치거나 빈 이름으로 읽히는 텍스트는 거절한다 | [[01-requirements#^r-blk\|R-BLK-11]] |
| T-0117 | Method 헤더를 제거하면 그 호출 블록들이 이름 호출이 된다 | [[01-requirements#^r-blk\|R-BLK-07]] |
| T-0118 | 불변식 7: 헤더도 내용도 없이 남은 다이어그램은 사라진다 | - |
| T-0119 | 불변식 7: 하나뿐인 다이어그램은 헤더도 내용도 없어도 남는다 | - |
| T-0120 | 01-model 4: 같은 종류로 바꾸면 내용은 그대로다 | - |
| T-0121 | 새 Method는 마지막 Method 뒤에 간다 | [[01-requirements#^r-edit\|R-EDIT-18]] |
| T-0122 | 새 Event는 마지막 Event나 헤더 없는 다이어그램 뒤에 간다 | [[01-requirements#^r-edit\|R-EDIT-18]] |
| T-1850 | 선택한 같은 종류의 다이어그램 바로 뒤에 간다 | [[01-requirements#^r-edit\|R-EDIT-18]], [[ux-decisions\|UX NP1]] |
| T-1851 | 다른 종류의 다이어그램 뒤이거나 선택한 것이 없으면 같은 종류의 맨 끝에 간다 | [[ux-decisions\|UX NP1]] |
| T-0123 | 그 종류의 첫 것은 맨 앞(Event)이나 맨 뒤(Method)에 간다 | [[01-requirements#^r-edit\|R-EDIT-18]] |
| T-0124 | 불변식 7: 새 문서의 빈 다이어그램은 다른 다이어그램이 오면 없어진다 | - |
| T-0125 | 01-model 1.7: id를 주어진 생성기에서 받는다 | - |
| T-0126 | 다이어그램을 삭제한다. 그것을 호출하던 호출 블록은 이름 호출이 된다 | [[01-requirements#^r-edit\|R-EDIT-18]] |
| T-0127 | 불변식 1: 하나뿐인 다이어그램은 삭제할 수 없다 | - |
| T-0128 | 같은 종류의 앞 다이어그램과 위치를 바꾸고, 다른 종류는 건너뛴다 | [[01-requirements#^r-edit\|R-EDIT-18]] |
| T-0129 | 같은 종류의 양 끝에서는 거절한다 | [[01-requirements#^r-edit\|R-EDIT-18]] |
| T-0130 | 헤더의 모양을 바꾼다 | [[01-requirements#^r-lay\|R-LAY-10]] |
| T-0131 | 01-model 4: 같은 설정이면 내용은 그대로다 | - |
| T-0132 | "Event n"이나 "Method n"이고, n은 쓰이지 않은 가장 작은 수다 | [[01-requirements#^r-blk\|R-BLK-10]] |
| T-2442 | 문서의 그림 문구 언어로 쓴다: 독일어는 Ereignis와 Methode라고 한다 | [[01-requirements#^r-nfr\|R-NFR-04]] |
| T-1800 | 괄호 안을 비우면 인자를 지우고, 아무것도 채우지 않는다 | [[ux-decisions\|UX CB18]] |
| T-3566 | Method를 지우거나 헤더를 없애도 빈 괄호가 남는다 | [[defects#BUG-34\|BUG-34]], [[01-requirements#^r-blk\|R-BLK-08]] |
| T-3567 | 나중에 적은 인자가 빈 괄호의 자리를 대신하고, Method를 다시 만들면 reset()으로 돌아온다 | [[defects#BUG-34\|BUG-34]], [[01-requirements#^r-edit\|R-EDIT-26]] |
| T-3582 | 처음 적은 인자만 빈 괄호의 자리를 대신하고, 이름이 비는 일은 없다 | [[defects#BUG-34\|BUG-34]], [[01-requirements#^r-blk\|R-BLK-08]] |

^t-packages-core-src-commands-diagram-test-ts

### [단위] `packages/core/src/commands/edit-comment.test.ts`

The command that edits a comment (R-BLK-17, 01-model 4.1). Vitest · 테스트 3개. 파일 전체가 확인하는 것: [[01-requirements#^r-blk|R-BLK-17]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-4030 | sets, changes and removes the comment of a block of any kind, nested ones too, and nothing else | [[01-requirements#^r-blk\|R-BLK-17]] |
| T-4031 | sets and removes the comment of a diagram; line breaks become \\n | [[01-requirements#^r-blk\|R-BLK-17]] |
| T-4032 | the same comment changes nothing, and a branch, a fold region or no node is refused | [[01-requirements#^r-blk\|R-BLK-17]] |

^t-packages-core-src-commands-edit-comment-test-ts

### [단위] `packages/core/src/commands/edit-text.test.ts`

텍스트 편집(editText). Vitest · 테스트 5개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0133 | 블록의 텍스트를 정하고 나머지는 지킨다 | [[01-requirements#^r-edit\|R-EDIT-01]] |
| T-0134 | 01-model 4.4: 같은 텍스트면 내용은 그대로다 | - |
| T-0135 | If의 분기 라벨을 정하고 비운다 | [[01-requirements#^r-edit\|R-EDIT-12]] |
| T-0136 | Case의 분기 라벨을 정하되, 빈 라벨과 default 라벨은 정하지 않는다 | [[01-requirements#^r-edit\|R-EDIT-11]] |
| T-0137 | 없는 노드, 다이어그램 헤더, 호출 블록(나중 기능)은 거절한다 | [[01-requirements#^r-edit\|R-EDIT-01]] |

^t-packages-core-src-commands-edit-text-test-ts

### [단위] `packages/core/src/commands/extract.test.ts`

extractMethod(새 Method로 빼기). Vitest · 테스트 13개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0841 | 블록들이 새 Method가 되고, 그 위치에 그 Method를 호출하는 호출 블록이 남는다 | [[01-requirements#^r-edit\|R-EDIT-19]] |
| T-0842 | 새 Method는 뺀 Method 바로 뒤에 놓인다(UX XM1) | [[01-requirements#^r-edit\|R-EDIT-19]] |
| T-0843 | Event에서 빼면 새 Method는 Method의 맨 뒤에 놓인다(UX XM1) | [[01-requirements#^r-edit\|R-EDIT-19]] |
| T-0844 | 헤더 없는 다이어그램에서도, Method가 아직 없어도 뺀다 | [[01-requirements#^r-edit\|R-EDIT-19]] |
| T-0845 | 줄의 블록을 모두 빼면 그 위치에 호출 블록 하나가 남는다 | [[01-requirements#^r-edit\|R-EDIT-19]] |
| T-0846 | 분기 안의 블록은 그 안의 것과 함께 빠진다 | [[01-requirements#^r-edit\|R-EDIT-19]] |
| T-0847 | 기본 이름은 쓰지 않은 가장 작은 번호의 "Method n"이다 | [[01-requirements#^r-edit\|R-EDIT-19]] |
| T-0848 | 뺀 블록 속의 호출 블록은 뺀 Method를 그대로 호출한다(재귀) | [[01-requirements#^r-edit\|R-EDIT-19]] |
| T-0849 | 선택 안에 다 든 접기 영역은 따라가고, 선택을 품은 접기 영역은 호출 블록을 품는다 | [[01-requirements#^r-edit\|R-EDIT-19]] |
| T-0850 | 선택의 경계에 걸친 접기 영역은 없어지고 그 수를 알린다 | [[01-requirements#^r-edit\|R-EDIT-19]] |
| T-0851 | 접기 영역 하나를 빼면 그 이름이 Method의 이름이 되고 접기 영역은 없어진다 | [[01-requirements#^r-edit\|R-EDIT-19]] |
| T-0852 | 새 이름이 될 수 없는 접기 영역의 이름이면 기본 이름이 된다 | [[01-requirements#^r-edit\|R-EDIT-19]] |
| T-0853 | 선택한 것이 없거나 한 줄에 이어지지 않은 블록이면 거절한다 | [[01-requirements#^r-edit\|R-EDIT-19]] |

^t-packages-core-src-commands-extract-test-ts

### [단위] `packages/core/src/commands/fold.test.ts`

접기 영역의 명령 (01-model 4.1 "접기 영역", R-EDIT-14, R-EDIT-16, R-EDIT-23). Vitest · 테스트 10개. 파일 전체가 확인하는 것: [[01-requirements#^r-edit|R-EDIT-14]], [[01-requirements#^r-edit|R-EDIT-16]], [[01-requirements#^r-edit|R-EDIT-23]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1069 | fold: 선택한 블록들을 이름 없는 접기 영역으로 만든다 | - |
| T-1070 | fold: 블록 하나로도 되고, 이름을 줄 수 있다 | - |
| T-1071 | fold: 접기 영역은 중첩되지만, 같은 범위를 또 만들거나 끝에 걸치게 만드는 것은 거절한다 | - |
| T-1072 | fold: 블록 범위만 접기 영역이 된다 | - |
| T-1073 | fold: 접기 영역을 풀면 블록은 남고 처음 · 끝 블록이 touched가 된다 | - |
| T-1074 | fold: 이름을 바꾸고, 빈 이름은 이름을 지우며, 같은 이름은 아무것도 바꾸지 않는다 | - |
| T-1075 | fold: 텍스트 편집 명령으로도 접기 영역의 이름을 바꾼다 | - |
| T-1076 | fold: 펴 보인 곳의 접기 영역은 호출 블록에 딸리고 Method는 바뀌지 않는다 | - |
| T-1077 | fold: 같은 펴 보인 곳의 접기 영역, 두 줄에 걸친 블록, 호출 블록이 아닌 것은 거절한다 | - |
| T-1078 | fold: 펴 보인 곳의 접기 영역도 다른 접기 영역처럼 이름을 바꾸고 푼다 | - |

^t-packages-core-src-commands-fold-test-ts

### [단위] `packages/core/src/commands/inline.test.ts`

호출 블록. Vitest · 테스트 14개. 파일 전체가 확인하는 것: [[01-requirements#^r-edit|R-EDIT-08]], [[01-requirements#^r-blk|R-BLK-08]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1079 | inline: 호출 블록이 Method 블록들의 사본이 되고, Method는 그대로 남는다 | - |
| T-1080 | inline: 그 위치의 접기 영역은 보통 접기 영역이 되고, 더 안쪽 것은 안쪽 호출 블록을 따라간다 | - |
| T-1411 | inline: 자기 접기 영역을 가진 호출 자리는 그것만 들여오고 Method의 것은 들여오지 않는다(ADR-0047) | - |
| T-1081 | inline: 호출 블록 하나에서 풀기도 같고, 이 문서의 것을 부르지 않는 호출 블록은 거절한다 | - |
| T-1448 | inline method: 다른 Method와 반복 안의 것까지 모든 호출이 사본이 되고, Method는 지워진다 | [[01-requirements#^r-edit\|R-EDIT-27]], [[ux-decisions\|UX CB16]] |
| T-1449 | inline method: 접힘은 inlineCall처럼 호출 자리마다 따라간다. 제 접기 영역을 가진 자리는 그것만 가져간다 | [[01-requirements#^r-edit\|R-EDIT-27]], [[ux-decisions\|UX CB16]] |
| T-1450 | inline method: 자기를 호출하는 Method, 아무도 호출하지 않는 Method, Method가 아닌 것은 거절한다 | [[01-requirements#^r-edit\|R-EDIT-27]], [[ux-decisions\|UX CB16]] |
| T-1451 | inline method: 명령 하나라 실행 취소로 모두 돌아온다. 다른 Method의 호출은 그대로다 | [[01-requirements#^r-edit\|R-EDIT-27]], [[ux-decisions\|UX CB16]] |
| T-1082 | named call: 적은 이름을 호출하는 호출 블록을 삽입한다. 이름은 한 줄, 앞뒤 공백 없이 | - |
| T-1083 | named call: 이름은 인자와 함께 편집하고, 한 번 적은 이름은 비울 수 없다 | - |
| T-1084 | named call: 어느 호출 블록이든 적은 이름을 호출하게 바꿀 수 있다 | - |
| T-1085 | paste: 호출 블록은 id와 상관없이 이 문서에서 이름이 같은 Method를 호출한다 | - |
| T-1086 | paste: 이 문서에 그 이름이 없으면 "(이름 없음)"이 아니라 보이던 이름을 간직한다 | - |
| T-3568 | 붙여넣기: 빈 괄호를 보이던 호출은 그대로 간직한다 | [[defects#BUG-34\|BUG-34]] |

^t-packages-core-src-commands-inline-test-ts

### [단위] `packages/core/src/commands/insert.test.ts`

블록 삽입(insertBlock). Vitest · 테스트 14개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0138 | 선택한 블록 뒤에 처리 블록을 삽입한다 | [[01-requirements#^r-edit\|R-EDIT-01]] |
| T-0139 | 그 자리의 블록 앞이나 뒤에 삽입한다 | [[01-requirements#^r-edit\|R-EDIT-01]] |
| T-0140 | R-BLK-01..06: 새 제어 블록은 텍스트가 비어 있고 안의 블록도 비어 있다 | - |
| T-0141 | 빈 블록 위에 삽입한 제어 블록은 그 위치를 차지한다 | [[01-requirements#^r-edit\|R-EDIT-01]] |
| T-0142 | 빈 블록 위의 처리 블록은 아무것도 바꾸지 않는다(편집기가 그 블록을 연다) | [[01-requirements#^r-edit\|R-EDIT-01]] |
| T-0143 | besideEmpty이면 처리 블록이 빈 블록 옆에 간다 | [[ux-decisions\|UX KP2]] |
| T-2012 | ADR-0054: besideEmpty이면 제어 블록과 붙여넣은 블록도 빈 블록 옆으로 간다 | - |
| T-0144 | 분기의 블록을 선택했으면 그 분기 안에 삽입한다 | [[01-requirements#^r-edit\|R-EDIT-01]] |
| T-0146 | 01-model 4.3 (UX MD1): 안의 블록을 선택했을 때 접기의 끝에 삽입한 블록은 접기에 든다 | - |
| T-1500 | 조작 규칙 7: 본문 끝에 드롭한 블록은 거기서 끝나는 접기 영역 밖에 놓인다 | - |
| T-1583 | 조작 규칙 7: 접기 영역의 가장자리에 드롭한 블록은 그 밖에, 둘러싼 접기 영역들 안에 남는다 | - |
| T-0148 | 01-model 4.3: 접기의 양 끝 사이에 삽입한 블록은 그 안에 든다 | - |
| T-0149 | 01-model 1.7: 새 id는 주어진 생성기에서 온다 | - |
| T-0150 | 없는 블록 옆의 자리는 거절한다 | [[01-requirements#^r-edit\|R-EDIT-01]] |

^t-packages-core-src-commands-insert-test-ts

### [단위] `packages/core/src/commands/move-to.test.ts`

moveTo(드래그 앤 드롭). Vitest · 테스트 10개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0151 | 블록을 옆 반복 안으로 이동하며 id를 지킨다 | [[01-requirements#^r-edit\|R-EDIT-09]] |
| T-0152 | 빈 블록 위에 드롭한 블록은 그 위치를 차지한다 | [[01-requirements#^r-edit\|R-EDIT-09]] |
| T-0153 | 블록이 하나도 남지 않은 줄에는 빈 블록이 들어간다 | [[01-requirements#^r-edit\|R-EDIT-09]] |
| T-0154 | 제자리에 드롭한 블록은 아무것도 바꾸지 않는다 | [[01-requirements#^r-edit\|R-EDIT-09]] |
| T-1501 | 조작 규칙 7: 본문 끝에 드롭한 블록들은 거기서 끝나는 접기 영역 밖에 놓인다 | - |
| T-1584 | 조작 규칙 7: 접기 영역의 가장자리에 드롭한 블록들은 그 밖에, 둘러싼 접기 영역들 안에 남는다 | - |
| T-1900 | ADR-0054: 시퀀스 안에서 옮긴 블록은 결과가 따로 두는 접기 영역을 그대로 둔다 | - |
| T-1901 | ADR-0054: 결과가 같게 만드는 두 영역 중 하나는 사라지고, 블록을 받지 않은 영역은 늘어나지 않는다 | - |
| T-1902 | ADR-0054: 자리를 한 값으로 두면, 제자리 옆의 블록이 영역을 나가거나 들어갈 수 있고 빈 블록은 남을 수 있다 | - |
| T-0155 | 블록을 자기 안에 드롭하기는 거절한다 | [[01-requirements#^r-edit\|R-EDIT-09]] |

^t-packages-core-src-commands-move-to-test-ts

### [단위] `packages/core/src/commands/move.test.ts`

좌우 이동(분기). Vitest · 테스트 3개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0164 | Case의 분기가 라벨째 옆 분기와 위치를 바꾼다 | [[01-requirements#^r-edit\|R-EDIT-11]] |
| T-0166 | default 분기는 항상 맨 끝이고, 양 끝을 넘는 것은 거절한다 | [[01-requirements#^r-edit\|R-EDIT-11]] |
| T-0167 | If의 분기를 맞바꾸면 블록이 바뀌고, 라벨은 제자리에 있으며, 조건에 그 사실을 기록한다 | [[01-requirements#^r-edit\|R-EDIT-11]] |

^t-packages-core-src-commands-move-test-ts

### [단위] `packages/core/src/commands/new-document.test.ts`

새 문서. Vitest · 테스트 3개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0168 | 새 문서에는 빈 블록 하나를 담은 다이어그램 하나가 있다 | [[01-requirements#^r-all\|R-ALL-03]] |
| T-0169 | 헤더 모양의 기본은 "제목처럼"이고, 전달할 수도 있다(UX HS1) | [[01-requirements#^r-lay\|R-LAY-10]] |
| T-0170 | 새 문서는 아무것도 접히지 않은 채, 결과 기호 ←로 시작한다 | [[01-requirements#^r-all\|R-ALL-03]] |

^t-packages-core-src-commands-new-document-test-ts

### [단위] `packages/core/src/commands/properties.test.ts`

속성 기반 테스트(02-test-architecture 2). 속성 기반 (fast-check) · 테스트 2개. 파일 전체가 확인하는 것: [[03-quality-attribute-scenarios#1. 목록|QA-01]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0171 | 어떤 명령을 이어도 불변식이 지켜지고, 입력을 바꾸지 않는다 | [[03-quality-attribute-scenarios#1. 목록\|QA-01]] |
| T-0172 | 생성기가 뷰 상태의 id를 피해야 할 때도 id가 겹치지 않는다 | [[03-quality-attribute-scenarios#1. 목록\|QA-01]] |

^t-packages-core-src-commands-properties-test-ts

### [단위] `packages/core/src/commands/try-block.test.ts`

Try 블록의 명령(R-BLK-16). Vitest · 테스트 11개. 파일 전체가 확인하는 것: [[01-requirements#^r-blk|R-BLK-16]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2750 | descriptor는 분기가 있고, 텍스트가 없고, catch는 바뀔 수 있고, finally는 지울 수 있다고 말한다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2751 | 새 Try는 빈 본문, 빈 라벨의 catch 하나를 가지고 finally는 없다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2752 | childSeqs는 본문, catch들, finally 순으로 나열한다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2753 | 감싸기는 선택을 try 본문에 넣고, 빈 catch 하나를 두며 finally는 없다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2754 | 풀기는 try 본문만 남긴다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2755 | catch는 catch의 뒤나 앞에 삽입되고, finally 뒤에는 삽입되지 않는다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2756 | catch는 삭제되지만 마지막 catch는 거절된다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2757 | catch는 라벨과 함께 이동하고, finally는 마지막에 남는다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2758 | finally는 빈 블록 하나와 함께 더해지고, 분기처럼 삭제된다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2759 | catch 라벨은 비어 있어도 되고 Case 라벨처럼 편집한다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2760 | 불변식은 catch를 요구한다 | [[01-requirements#^r-blk\|R-BLK-16]] |

^t-packages-core-src-commands-try-block-test-ts

### [단위] `packages/core/src/commands/wrap.test.ts`

감싸기 · 풀기. Vitest · 테스트 12개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0173 | 이어진 범위를 그 위치에서 새 While로 감싼다 | [[01-requirements#^r-edit\|R-EDIT-06]] |
| T-0174 | If는 블록들을 참 분기에 담고, 거짓 분기는 비어 있다 | [[01-requirements#^r-edit\|R-EDIT-06]] |
| T-0175 | Case는 블록들을 첫 분기에 담고, 둘째 분기와 default를 갖는다 | [[01-requirements#^r-edit\|R-EDIT-06]] |
| T-0176 | 안의 접기 영역은 안으로 들어가고, 범위와 꼭 같은 영역은 감싼 블록을 둘러싼 채 남는다 | [[01-requirements#^r-edit\|R-EDIT-06]] |
| T-0177 | 처리 블록과 없는 대상은 거절한다 | [[01-requirements#^r-edit\|R-EDIT-06]] |
| T-0178 | 선택한 제어 블록을 없애고 그 안의 블록은 제자리에 남긴다 | [[01-requirements#^r-edit\|R-EDIT-07]] |
| T-0179 | If나 Case는 비지 않은 분기들을 차례로 남긴다 | [[01-requirements#^r-edit\|R-EDIT-07]] |
| T-0180 | 안의 블록을 선택했으면 그것을 담은 가장 가까운 제어 블록을 없앤다(UX Q8) | [[01-requirements#^r-edit\|R-EDIT-07]] |
| T-0181 | 감쌌다 풀면 같은 블록으로 돌아온다 | [[01-requirements#^r-edit\|R-EDIT-07]] |
| T-0182 | 안의 접기 영역은 밖으로 나오고, 블록을 둘러싼 영역은 이제 그 블록들에 걸친다 | [[01-requirements#^r-edit\|R-EDIT-07]] |
| T-0183 | 안이 빈 블록뿐인 제어 블록은, 남는 것이 없으면 빈 블록 하나를 남긴다 | [[01-requirements#^r-edit\|R-EDIT-07]] |
| T-0184 | 담은 제어 블록이 없을 때와, 이 문서의 것을 부르지 않는 호출 블록에서는 거절한다 | [[01-requirements#^r-edit\|R-EDIT-07]], [[01-requirements#^r-edit\|R-EDIT-08]] |

^t-packages-core-src-commands-wrap-test-ts

### [단위] `packages/core/src/model/block-kinds.test.ts`

블록 종류 표에서 만든 테스트(ADR-0055). Vitest · 테스트 10개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2200 | 표는 모델의 종류를 나열하고, 호출 블록도 그 안에 있다 | [[03-quality-attribute-scenarios#1. 목록\|QA-12]] |
| T-2201 | 새 블록은 불변식을 지킨다: $kind | [[03-quality-attribute-scenarios#1. 목록\|QA-12]] |
| T-2202 | 블록을 파일에 쓰고 다시 읽어도 같다: $kind | [[03-quality-attribute-scenarios#1. 목록\|QA-12]] |
| T-2203 | 블록이 배치되어 그려진다: $kind | [[03-quality-attribute-scenarios#1. 목록\|QA-12]] |
| T-2311 | 호출 블록은 불변식을 지키고, 저장 후 다시 읽어도 같으며, 그려진다 | [[03-quality-attribute-scenarios#1. 목록\|QA-12]] |
| T-2312 | 텍스트가 있는 블록을 파일에 쓰고 다시 읽어도 같다: $kind | [[03-quality-attribute-scenarios#1. 목록\|QA-12]] |
| T-2313 | `withChildSeqs`로 분기 하나를 바꿔도 바뀌지 않은 형제 분기는 공유된 채 남는다 | [[03-quality-attribute-scenarios#1. 목록\|QA-12]] |
| T-2890 | hasBody, ownBody, groupOfKind는 표와 각 블록의 모양에 맞는다 | [[03-quality-attribute-scenarios#1. 목록\|QA-12]] |
| T-2891 | canHaveLastBranch와 withLastBranch는 표의 마지막 분기 규칙을 따른다 | [[03-quality-attribute-scenarios#1. 목록\|QA-12]] |
| T-2892 | hasBranchColumns와 hasBranchStack은 표의 분기 배치를 따른다 | [[03-quality-attribute-scenarios#1. 목록\|QA-12]] |

^t-packages-core-src-model-block-kinds-test-ts

### [단위] `packages/core/src/model/head-names.test.ts`

헤더 이름의 중복은 문서의 언어에 따른다(ADR-0068) · 호출이 가리키는 Method 찾기(ADR-0068). Vitest · 테스트 7개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3975 | 오버로딩이 있는 언어에서는 받는 것이 다르면 다른 Method와 같은 이름을 쓸 수 있다 | [[01-requirements#^r-blk\|R-BLK-11]] |
| T-3976 | 낱말을 나누지 않는 공백은 세지 않고, 빈 괄호는 괄호가 없는 것과 같다 | [[01-requirements#^r-blk\|R-BLK-11]] |
| T-3977 | 중복된 헤더는 문서의 언어를 따르고, 이름이 같은 헤더를 모두 센다 | [[defects#BUG-20\|BUG-20]], [[01-requirements#^r-blk\|R-BLK-11]] |
| T-3978 | "Method 만들기"는 받는 것의 수가 같은 Method에 잇거나, 없으면 새로 만든다 | [[01-requirements#^r-edit\|R-EDIT-26]] |
| T-3979 | 같은 이름의 다른 호출은 인자의 수가 같을 때만 함께 이어진다 | [[01-requirements#^r-edit\|R-EDIT-26]] |
| T-3980 | 붙여넣은 호출은 받는 것이 같은 Method에, 없으면 그 이름의 하나뿐인 Method에 이어진다 | [[ux-decisions\|UX CB11]] |
| T-3981 | 오버로딩이 있는 언어에서는 붙여넣은 다이어그램의 이름이 그대로다 | [[ux-decisions\|UX HC1]] |

^t-packages-core-src-model-head-names-test-ts

### [단위] `packages/core/src/model/id.test.ts`

id. Vitest · 테스트 7개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0185 | 01-model 1.7: 정의된 id를 모두 문서 순서로 보인다 | - |
| T-0186 | 01-model 1.7: 새 id는 그 종류의 가장 큰 번호에 1을 더한 것이다 | - |
| T-0187 | 01-model 1.7: 같은 문서는 같은 id를 준다 | - |
| T-0188 | alsoAvoid로 전달한 id는 다시 쓰지 않는다 | - |
| T-3719 | 01-model 1.7: id가 가질 수 있는 가장 큰 번호 다음에는 쓰지 않은 가장 작은 번호를 쓴다 | - |
| T-3720 | 01-file-format 3.3: id는 접두사와 최대 15자리 번호로 되어 있다 | - |
| T-0189 | id를 읽고 다른 꼴은 거절한다 | - |

^t-packages-core-src-model-id-test-ts

### [단위] `packages/core/src/model/invariants.test.ts`

불변식 검사(checkInvariants). Vitest · 테스트 12개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0190 | 올바른 문서에는 위반이 없다 | [[01-requirements#^r-nfr\|R-NFR-01]] |
| T-0191 | 01-model 3.1: 문서에는 다이어그램이 있어야 한다 | - |
| T-0192 | 01-model 3.2: 빈 줄은 없다 | - |
| T-0193 | 01-model 3.3: id는 노드 종류를 넘어 유일하다 | - |
| T-0194 | 01-model 3.4: Case에는 분기가 있어야 한다. default가 없거나 default만 있는 Case는 괜찮다 | - |
| T-0195 | 01-model 3.4: 분기가 둘이 아닌 If(망가진 파일)를 알린다 | - |
| T-0196 | 01-model 3.5: 접기의 양 끝은 그 줄의 블록이고 순서대로다 | - |
| T-0197 | 01-model 3.5: 접기는 겹쳐 들어가거나 떨어져 있고, 같은 범위의 접기는 둘이 없다 | - |
| T-3721 | 01-model 3.5: 접기 영역은 순서와 상관없이 저마다 자기를 둘러싼 영역과 비교한다 | - |
| T-3722 | 01-model 3.10: 다이어그램은 접기 영역을 포함해 최대 200겹까지 중첩된다 | - |
| T-0198 | 01-model 3.6: 로컬 호출은 있는 Method를 가리킨다 | - |
| T-0199 | 01-model 3.7: 빈 다이어그램은 그것 하나뿐일 때만 있다 | - |

^t-packages-core-src-model-invariants-test-ts

### [단위] `packages/core/src/model/site-folded.test.ts`

펴 보인 호출 자리마다 따로 두는 접힘(01-model 2, ADR-0046). Vitest · 테스트 22개. 파일 전체가 확인하는 것: [[03-quality-attribute-scenarios#1. 목록|QA-03]], [[03-quality-attribute-scenarios#1. 목록|QA-04]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1324 | 처음 그려지는 호출 자리는 지금 Method의 접힘을 가져오고, 그 Method의 id만 가져온다 | - |
| T-1325 | 접힘을 가진 호출 자리는 뒤에 Method가 어떻게 바뀌어도 그대로다 | - |
| T-1326 | 아직 접힘이 없는 호출 자리는 Method의 접힘으로 보인다 | - |
| T-1327 | 닫힌 호출 블록 안의 호출 블록은 그려질 때 접힘을 가져오고 그 전에는 가져오지 않는다 | - |
| T-1328 | 겹쳐 펴 보인 호출 블록은 경로마다 자기 접힘을 가진다 | - |
| T-1412 | 처음 그려지는 호출 자리는 Method의 접기 영역을 가장 바깥 호출 블록에 경로마다 복사하고, Method처럼 접는다 | - |
| T-1413 | 사본은 이름을 지키고, 그 자리에 이미 있는 범위와 자기 접힘을 가진 자리는 아무것도 가져오지 않는다 | - |
| T-1414 | 자기 접기 영역을 가진 호출 자리는 Method의 접기 영역을 그리지 않고, 아직 갖지 않은 자리는 그린다 | - |
| T-1415 | Method에 접기 영역이 있는 호출 자리는 파일에 표시를 남겨, 다시 열어도 또 복사하지 않는다 | - |
| T-1329 | 호출 자리에 접힌 것이 없는 문서는 호출 자리의 접힘이 없는 문서와 같은 바이트로 저장된다 | - |
| T-1330 | Method와 똑같이 접힌 호출 자리는 기록하지 않는다. 파일을 열면 다시 가져온다 | - |
| T-1331 | Method와 다르게 접힌 호출 자리는 경로를 앞에 붙여 문서 순서로 기록한다 | - |
| T-1332 | Method는 접힌 채 펴 둔 호출 자리는 자기 접힘을 갖는다는 표시를 기록한다 | - |
| T-1333 | 닫힌 호출 자리의 접힘은 파일에 남고, 다시 저장해도 바이트가 같다 | - |
| T-1334 | 없어진 호출 자리, Method에 없는 id, 갈 수 없는 경로는 기록하지 않는다 | - |
| T-1335 | 이름을 호출하는 호출 블록은 아무것도 쓰지 않는다 | - |
| T-1336 | 다른 버전의 파일에 정의되지 않은 항목이 있어도 열리고 그려진다 | - |
| T-1337 | 호출 블록이 다른 Method를 호출하면 그 호출 블록을 지나는 경로의 접힘만 버린다 | - |
| T-1338 | Method가 없어져 이름만 남은 호출 블록은 접힘을 간직하고, 삭제를 실행 취소하면 다시 찾는다 | - |
| T-1339 | 이름 호출에서 Method를 호출하게 바꾸면 처음부터 다시 시작한다 | - |
| T-1340 | 호출 블록을 풀면 사본이 그 자리에 보이던 대로 접힌다 | - |
| T-1341 | 접힘이 없는 닫힌 호출 블록을 풀면 사본이 Method처럼 접힌다 | - |

^t-packages-core-src-model-site-folded-test-ts

### [단위] `packages/editor/src/clipboard/clip-format.test.ts`

클립보드 형식(03-editor 3.3). Vitest · 테스트 6개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2552 | ADR-0057: 옛 판에서 복사한 For 블록이 든 클립은 While로 읽힌다 | - |
| T-0200 | 복사한 블록은 다른 프로그램에는 들여쓴 줄들이다 | [[01-requirements#^r-edit\|R-EDIT-10]] |
| T-0557 | 호출 · 반복 · Case 블록도 들여쓴 줄이 된다 | [[01-requirements#^r-edit\|R-EDIT-10]] |
| T-0800 | 복사한 호출 블록은 Method 이름을 잃지 않고, 렌더링된 그대로 복사된다 | [[defects#BUG-13\|BUG-13]] |
| T-0201 | 모델 JSON을 다시 읽으면 같은 블록이다 | [[01-requirements#^r-edit\|R-EDIT-10]] |
| T-0202 | 외부에서 온 텍스트는 한 줄에 처리 블록 하나가 된다 | [[01-requirements#^at\|AT-12]] |

^t-packages-editor-src-clipboard-clip-format-test-ts

### [단위] `packages/editor/src/commands/block-set.test.ts`

편집기의 무한 반복 · 탈출 · 병렬 처리 블록. Vitest · 테스트 13개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1547 | `a` `e` · `A` `e`는 무한 반복을 삽입하고 그 본문의 빈 블록을 선택하며, 아무것도 편집하지 않는다(UX EL1) | [[01-requirements#^r-blk\|R-BLK-15]] |
| T-1548 | `a` `x`는 텍스트가 빈 탈출 블록을 삽입하고 그 텍스트를 연다(UX XB1, M84 D3) | [[01-requirements#^r-blk\|R-BLK-12]] |
| T-1549 | `a` `t`는 빈 분기 둘을 가진 병렬 처리 블록을 삽입하고 그 텍스트를 연다(UX PB1, M84 D4) | [[01-requirements#^r-blk\|R-BLK-13]] |
| T-1550 | `s` `e` · `s` `t`는 선택을 감싸고, 탈출 블록은 아무것도 감싸지 않는다(UX EL1 · PB1 · XB1) | [[01-requirements#^r-edit\|R-EDIT-06]] |
| T-1551 | 분기의 첫 블록에서 위로 가면 분기를, 한 번 더 가면 블록을 선택한다. 왼쪽 · 오른쪽 · 아래는 Case 라벨에서와 같다(M84 B1) | [[01-requirements#^r-blk\|R-BLK-13]] |
| T-1552 | 분기를 선택한 채 `a` `p`는 오른쪽에, `A` `p`는 왼쪽에 분기를 삽입한다. 새 분기는 선택되고 편집하지 않는다(M84 B1) | [[01-requirements#^r-blk\|R-BLK-13]] |
| T-1553 | `x`는 분기를 그 블록째 삭제하되 분기 둘 아래로는 줄이지 않는다(M84 B1) | [[01-requirements#^r-blk\|R-BLK-13]] |
| T-1554 | `Alt`+`→` · `Alt`+`←`는 선택한 분기를 이동한다(M84 B1) | [[01-requirements#^r-blk\|R-BLK-13]] |
| T-1555 | 분기에는 편집할 라벨이 없고, 블록의 텍스트는 블록에서 편집한다(M84 B1) | [[01-requirements#^r-blk\|R-BLK-13]] |
| T-1556 | 무한 반복에는 편집할 텍스트가 없다(UX EL1) | [[01-requirements#^r-blk\|R-BLK-15]] |
| T-1557 | 선택한 병렬 처리 분기는 그 칸 전체에 테두리를 두른다(M84 B1) | [[01-requirements#^r-blk\|R-BLK-13]] |
| T-1558 | 분기 위의 위 띠는 분기를 고르고, 아래 띠 · 잘린 끝 · 무한 반복의 띠는 블록을 고른다(M84 B1) | [[01-requirements#^r-blk\|R-BLK-13]] |
| T-1559 | 텍스트로 복사하면 무한 반복과 병렬 처리 블록은 중첩을 지킨다 | [[01-requirements#^r-edit\|R-EDIT-10]] |

^t-packages-editor-src-commands-block-set-test-ts

### [단위] `packages/editor/src/commands/call-commands.test.ts`

펴 보인 호출 블록, 그 위치의 접기 영역, 호출 블록을 Method로 바꾸기, 이름을 입력하는 호출 블록 (R-EDIT-15, R-EDIT-16, R-EDIT-08, R-BLK-08). Vitest · 테스트 46개. 파일 전체가 확인하는 것: [[01-requirements#^r-edit|R-EDIT-15]], [[01-requirements#^r-edit|R-EDIT-16]], [[01-requirements#^r-edit|R-EDIT-08]], [[01-requirements#^r-blk|R-BLK-08]], [[ux-decisions|UX CB14]], [[ux-decisions|UX CB13]], [[01-requirements#^r-edit|R-EDIT-26]], [[ux-decisions|UX CB15]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1087 | peek: 호출 블록에서 f는 펴 보이고, Method의 블록은 선택하고 복사할 수 있지만 편집할 수 없다 | - |
| T-1088 | peek: 펴 보인 안쪽에서 접으면 그 호출 블록을 접고 호출 블록을 선택한다 | - |
| T-1089 | peek: 펴 보인 안쪽에서 편 호출 블록은 경로를 갖고, 같은 Method를 세 번째로 펴면 알린다 | - |
| T-1090 | peek: 호출 블록에서 gd는 그 Method로 간다. 이름을 입력해 호출한 블록은 펼 수 없다 | - |
| T-1091 | peek: 펴 보인 곳의 zf는 그 호출 블록 자리에만 있는 접기 영역을 만들고, 이름은 같은 단계이며, zd가 푼다 | - |
| T-1416 | peek: 그 자리로 복사한 Method의 접기 영역은 그 호출 블록에서만 풀고 이름을 바꾼다 | - |
| T-1423 | Shift+↓는 그 자리의 범위를 넓히고 줄의 끝에서 멈추며, zf가 그 범위로 접기 영역을 만든다 | - |
| T-1424 | v 다음 j · k가 펴 보인 곳 밖의 블록처럼 그 자리의 범위를 넓힌다 | - |
| T-1417 | Method에서 나중에 접기 영역을 바꿔도 이미 펴 본 호출 자리에는 전달되지 않는다 | [[01-requirements#^r-edit\|R-EDIT-16]] |
| T-1418 | 펴 보인 호출 블록 안에서 편 호출 블록은 그 경로의 접기 영역을 가져온다 | [[01-requirements#^r-edit\|R-EDIT-16]] |
| T-1419 | 처음 펴기를 실행 취소하면 호출 블록이 접히고 복사한 접기 영역도 사라지며, 다시 실행하면 둘 다 돌아온다 | [[01-requirements#^r-edit\|R-EDIT-16]] |
| T-1420 | 보기 모드에서 펴면 복사는 실행 취소 단계가 아니고 문서를 바뀐 것으로 표시하지 않는다 | [[01-requirements#^r-edit\|R-EDIT-16]] |
| T-1342 | 처음 펼 때 그 순간의 Method 접힘을 가져온다 | [[01-requirements#^r-edit\|R-EDIT-15]] |
| T-1343 | 펴 보인 호출 블록에서 접어도 Method와 다른 호출 블록은 그대로다 | [[01-requirements#^r-edit\|R-EDIT-15]] |
| T-1344 | Method에서 접어도 펴 보인 호출 블록은 그대로다 | [[01-requirements#^r-edit\|R-EDIT-15]] |
| T-1345 | 겹쳐 펴 보인 안쪽 호출 블록은 경로마다 접힘을 따로 가진다 | [[01-requirements#^r-edit\|R-EDIT-15]] |
| T-1346 | 닫았다가 다시 펴면 저장한 뒤에도 그 자리에서 마지막으로 본 접힘이 보인다 | [[01-requirements#^r-edit\|R-EDIT-15]] |
| T-1347 | Method는 접힌 채 호출 블록에서 편 것은 저장한 뒤에도 펴진 채다 | [[01-requirements#^r-edit\|R-EDIT-15]] |
| T-1421 | 이전에 저장한 파일은 열 때 접기 영역을 가져오고, 다시 저장하면 바이트가 같다 | [[01-requirements#^r-fmt\|R-FMT-11]] |
| T-1349 | 펴 보인 호출 블록을 풀면 사본이 그 자리에 보이던 대로 접힌다 | [[ux-decisions\|UX CB8]] |
| T-1350 | 호출 대상을 바꾼 호출 블록은 새 Method의 접힘을 처음부터 가져온다 | [[01-requirements#^r-blk\|R-BLK-07]] |
| T-1351 | 펴 보인 호출 블록을 삭제했다가 실행 취소하면 접힘이 돌아오고, 그동안 파일에는 남지 않는다 | [[01-requirements#^r-edit\|R-EDIT-15]] |
| T-1352 | 복사해 붙인 호출 블록은 펼 때의 Method 접힘으로 열린다 | [[01-requirements#^r-edit\|R-EDIT-15]] |
| T-1353 | 새 블록은 호출 자리의 접힘이 가리키는 id를 다시 쓰지 않는다 | [[01-requirements#^r-edit\|R-EDIT-15]] |
| T-1354 | 펴 보인 곳에서 If를 접으면 그 호출 블록 자리의 분기만 접힌다 | [[01-requirements#^r-edit\|R-EDIT-15]] |
| T-1355 | 분기 라벨에서 접으면 그 분기만 접히고, 접힌 줄에서 다시 펴진다 | [[01-requirements#^r-edit\|R-EDIT-15]] |
| T-1356 | 반복문 본문의 블록에서 `zc`는 본문을 접고 `zo`는 펴며, 접힌 뒤의 `zc`는 바깥의 호출 블록을 접는다 | [[01-requirements#^r-edit\|R-EDIT-15]] |
| T-1357 | Method에서 접힌 채 가져온 분기를 그 자리에서 펴면 저장한 뒤에도 펴진 채로 남는다 | [[01-requirements#^r-edit\|R-EDIT-15]] |
| T-1358 | 겹쳐 펴 보인 호출 블록의 분기는 경로마다 따로 접힌다 | [[01-requirements#^r-edit\|R-EDIT-15]] |
| T-1359 | 그 자리에서 접힌 선택은 접힌 줄에 남고, 이동 키로 지나갔다 돌아올 수 있다 | [[01-requirements#^r-edit\|R-EDIT-15]] |
| T-1422 | 본문 전체가 그 자리의 접기 영역 하나이면 그 접기 영역을 접고, `zd`는 그 자리에서만 그것을 푼다 | [[01-requirements#^r-edit\|R-EDIT-16]] |
| T-1093 | inline: 호출 블록에서 ds는 그 위치에 Method의 블록을 접힌 모습 그대로 넣는다 | - |
| T-1094 | named call: "이름을 입력해 호출하기"는 호출 블록을 삽입하고 이름을 입력하게 하며, Tab은 칸을 돈다 | - |
| T-1095 | named call: 호출할 Method를 적은 이름으로 바꾸면 보이던 이름에서 시작한다 | - |
| T-3581 | 이름을 입력해 호출하기는 호출이 보이던 빈 괄호까지 든 이름에서 시작한다 | [[defects#BUG-34\|BUG-34]], [[ux-decisions\|UX CB6]] |
| T-1096 | paste: 복사한 호출 블록은 id가 아니라 이름으로 Method를 잇는다 | - |
| T-1438 | 이름 호출에서 gd는 그 Method를 만들고, 같은 이름의 호출을 이은 뒤 그리로 간다 | [[01-requirements#^r-edit\|R-EDIT-26]] |
| T-1439 | 컨텍스트 메뉴의 "Method 만들기"는 이름 호출에만, Method로 가기 대신 보인다 | [[01-requirements#^r-edit\|R-EDIT-26]] |
| T-1440 | 커맨드 팔레트에서도 Method를 만든다. 보기만 하는 문서는 gd를 거절한다 | [[01-requirements#^r-edit\|R-EDIT-26]] |
| T-3564 | 펴 보인 호출의 접기 영역에서 gd를 누르면 Method의 같은 영역으로, 거기에 영역이 없으면 그 블록들로 간다 | [[defects#BUG-32\|BUG-32]], [[ux-decisions\|UX CB9]] |
| T-3580 | gd는 그 영역에서 그려진 것으로 간다: 이름 띠를 끄면 그 블록들, 접힌 것 안에 있으면 그 접힌 칸 | [[defects#BUG-32\|BUG-32]], [[ux-decisions\|UX CB9]] |
| T-3565 | 이름이 아직 없는 호출은 Method를 만들 수 없고, 이름이 없다고 알린다 | [[defects#BUG-35\|BUG-35]] |
| T-1452 | 컨텍스트 메뉴에서 이 문서의 Method를 호출하는 블록과 Method 헤더에 보이고, 호출하는 곳이 없으면 흐리다 | [[01-requirements#^r-edit\|R-EDIT-27]], [[ux-decisions\|UX CB16]] |
| T-1453 | 호출 블록에서 부르면 모든 호출 자리가 블록들이 되고(접힘은 그대로), Method는 지워지며, 실행 취소 한 번으로 모두 돌아온다 | [[01-requirements#^r-edit\|R-EDIT-27]], [[ux-decisions\|UX CB16]] |
| T-1454 | Method 헤더에서(커맨드 팔레트로) 부르면 첫 호출 자리의 블록들을 선택한다 | [[01-requirements#^r-edit\|R-EDIT-27]], [[ux-decisions\|UX CB16]] |
| T-1455 | 자기를 호출하는 Method, 아무도 호출하지 않는 Method, 보기만 하는 문서에서는 거절한다 | [[01-requirements#^r-edit\|R-EDIT-27]], [[ux-decisions\|UX CB16]] |

^t-packages-editor-src-commands-call-commands-test-ts

### [단위] `packages/editor/src/commands/call-icon.test.ts`

툴바의 호출 블록 아이콘(R-BLK-07). Vitest · 테스트 11개. 파일 전체가 확인하는 것: [[01-requirements#^r-blk|R-BLK-07]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2620 | 아이콘은 블록 아이콘의 맨 끝이고, 클릭하면 삽입 명령을 실행하며 Ctrl+클릭도 그렇다 | - |
| T-2621 | 블록 사이에 드롭하면 거기서 Method를 묻고, 고른 것이 호출 블록으로 들어가며 실행 취소 한 번에 돌아간다 | - |
| T-2641 | 아무것도 선택하지 않고 드롭해 목록이 열려도 선택은 없는 채로 남는다 | - |
| T-2642 | 목록은 포인터를 놓은 자리에서 열린다: 블록 사이에 놓을 때도 빈 곳에 놓을 때도 | - |
| T-2622 | 목록에서 `Esc`를 누르면 아무것도 넣지 않고 실행 취소할 것도 남기지 않는다 | - |
| T-2623 | 목록에는 키로 호출 블록을 삽입할 때처럼 새 Method와 입력한 이름이 있다 | - |
| T-2624 | 빈 블록에 드롭하면 그 자리를 차지한다 | - |
| T-2625 | 빈 곳에 놓으면 호출 블록이 그 블록의 새 Method에 들어간다 | - |
| T-3563 | 새로 만든 그 Method의 이름 입력을 닫으면 그 안의 호출 블록을 선택한다 | [[defects#BUG-31\|BUG-31]] |
| T-2626 | 빈 곳에 드롭한 뒤 목록에서 `Esc`를 누르면 Method를 만들지 않는다 | - |
| T-2627 | 드롭 자리는 처리 블록처럼 찾고, 커서 옆의 라벨도 같은 꼴의 글이다 | - |

^t-packages-editor-src-commands-call-icon-test-ts

### [단위] `packages/editor/src/commands/command-table.test.ts`

명령 표(조작 규칙 "명령마다 받는 대상", C1; ADR-0054). Vitest · 테스트 8개. 파일 전체가 확인하는 것: [[ux-decisions|UX TG7]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2112 | 위로 올라가지 않는 행은 선택한 것만 받고, 올라가는 행은 가장 가까운 것을 받는다 | - |
| T-2116 | 행이 적용될 수 있는 선택의 종류는 그 행이 받는 것과 올라가는 곳에서 나온다 | - |
| T-2113 | 분기 안의 블록에서는 분기가 움직이고 상태 표시줄이 이름을 알리며, 분기 라벨에서는 아무 말도 하지 않는다 | [[ux-decisions\|UX TG7]] |
| T-2117 | 병렬 블록의 분기에는 이름 붙일 라벨이 없고, 바꾼 If의 안내는 남는다 | [[ux-decisions\|UX TG7]] |
| T-2114 | 빈 default 칸에서는 그 Case를 담은 분기가 움직이고, 어느 분기에도 없는 Case는 거절한다 | [[ux-decisions\|UX TG7]] |
| T-2115 | 복사는 분기의 블록을 가져가고, 거기에 만든 접기 영역이 그것을 담는다 | [[ux-decisions\|UX TG7]] |
| T-2208 | 조작 규칙 4: 펼친 호출 블록 안에 보이는 접힌 분기에 접기 영역을 만들면 분기가 펼쳐져 영역이 보이고 그 이름이 열린다 | - |
| T-2209 | 펼친 호출 블록 안에서 이름이 같은 Method의 접기 영역은 그 자리에서 지워지지 않는다 | [[01-requirements#^r-edit\|R-EDIT-16]] |

^t-packages-editor-src-commands-command-table-test-ts

### [단위] `packages/editor/src/commands/delete-selection.test.ts`

삭제나 잘라내기 뒤에 다음 것이 그려져 있지 않을 때의 선택(조작 규칙 C3). Vitest · 테스트 13개. 파일 전체가 확인하는 것: [[defects#BUG-21|BUG-21]], [[defects#BUG-22|BUG-22]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2426 | 접기 영역 앞의 블록을 삭제하면 그 영역이 선택된다 | [[defects#BUG-21\|BUG-21]] |
| T-2427 | 접기 영역 앞의 블록을 잘라내면 그 영역이 선택된다 | [[defects#BUG-21\|BUG-21]] |
| T-2428 | 접기 영역 뒤의 마지막 블록을 지우면 그 영역이 선택된다 | [[defects#BUG-21\|BUG-21]] |
| T-2429 | 접기 영역이 중첩되면 가장 바깥 영역이 선택된다 | [[defects#BUG-21\|BUG-21]] |
| T-2430 | 펴서 그려 둔 영역에서도 그 안의 블록이 선택된다 | [[defects#BUG-21\|BUG-21]] |
| T-2431 | 풀어도 나오는 것이 없으면 옆의 영역이 선택된다 | [[defects#BUG-21\|BUG-21]] |
| T-2432 | 옆 다이어그램을 삭제하면 다음 다이어그램을 시작하는 영역이 선택된다 | [[defects#BUG-21\|BUG-21]] |
| T-2433 | 삭제하면 빈 다이어그램은 실패하지 않고 삭제된다 | [[defects#BUG-22\|BUG-22]] |
| T-2434 | 잘라내면 빈 다이어그램은 실패하지 않고 삭제된다 | [[defects#BUG-22\|BUG-22]] |
| T-2435 | 옆 다이어그램의 헤더가 선택된다 | [[defects#BUG-22\|BUG-22]] |
| T-2436 | 헤더가 없으면 첫 블록이, 끝에서는 그 앞의 블록이 선택된다 | [[defects#BUG-22\|BUG-22]] |
| T-2437 | 풀어도 나오는 것이 없으면 다이어그램도 삭제된다 | [[defects#BUG-22\|BUG-22]] |
| T-2438 | 다이어그램이 없어지면 옆의 다이어그램이 선택된다 | [[defects#BUG-22\|BUG-22]] |

^t-packages-editor-src-commands-delete-selection-test-ts

### [단위] `packages/editor/src/commands/editor-commands.test.ts`

명령을 쓸 수 있는지와 거절(03-editor 5, 02-interaction-rules). Vitest · 테스트 55개. 파일 전체가 확인하는 것: [[ux-decisions|UX BL2]], [[ux-decisions|UX HC1]], [[ux-decisions|UX PS1]], [[ux-decisions|UX Q8]], [[01-requirements#^r-web|R-WEB-11]], [[ux-decisions|UX JP1]], [[ux-decisions|UX BL3]], [[ux-decisions|UX UN3]], [[ux-decisions|UX CB18]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0558 | %s는 %s를 선택했을 때 %j를 준다 | - |
| T-0559 | 거절된 명령은 아무것도 바꾸지 않고, 이유를 상태 표시줄에 경고로 알린다 | - |
| T-0797 | 빈 default 칸에서 복사 · 잘라내기를 하면 삭제할 default가 없다가 아니라 거기에 블록이 없다고 알린다 | [[defects#BUG-10\|BUG-10]] |
| T-0798 | 헤더에서 붙여넣기 · 감싸기 · 풀기를 하면 선택한 것이 없다가 아니라 헤더라서 안 된다고 알린다 | [[defects#BUG-11\|BUG-11]] |
| T-0560 | 할 일이 없으면 실행 취소 · 다시 실행 · 줌 초기화를 거절한다 | - |
| T-1604 | `o` · `a` 다음의 블록 종류와 툴바는 본문의 맨 앞, 그 자리에서 시작하는 접기 영역들 밖에 삽입한다 | - |
| T-1605 | 헤더 아래에 삽입한 호출 블록도 본문의 맨 앞에 간다 | - |
| T-1606 | `p`는 본문의 맨 앞에 붙여넣고, 헤더 위에서는 여전히 삽입과 붙여넣기를 거절한다 | - |
| T-1609 | 복사와 감싸기는 접힌 줄과 같이 그 분기의 블록을 모두 가져간다 | - |
| T-1610 | 잘라내기는 그 분기의 블록을 복사하고 분기를 삭제하며, 실행 취소 한 단계다 | - |
| T-1611 | 삭제가 분기를 거절하는 곳에서는 잘라내기도 같은 알림으로 거절하고 아무것도 복사하지 않는다 | - |
| T-1612 | 아래로 하면 블록을 오른쪽의 새 분기에, 위로 하면 왼쪽에 넣고 그 라벨을 열며, 실행 취소 한 단계다 | [[ux-decisions\|UX BL2]] |
| T-1646 | default의 오른쪽에서는 분기가 그 왼쪽에 들어가며, 삽입할 때와 같은 알림을 띄운다 | [[ux-decisions\|UX BL2]] |
| T-1647 | If에서는 Case가 되어 새 분기에 블록을 담고, 실행 취소 한 번이면 If로 돌아온다 | [[ux-decisions\|UX BL2]] |
| T-1648 | 병렬 분기에서는 새 분기를 선택만 하고, 잘라낸 분기는 다른 분기 옆에 다시 붙여넣을 수 있다 | [[ux-decisions\|UX BL2]] |
| T-1649 | 헤더에서 복사하면 다이어그램 전체를 들여쓰기 텍스트와 모델 JSON으로 가져간다 | [[ux-decisions\|UX HC1]] |
| T-1650 | 붙여넣으면 아래든 위든 어떤 선택에서든 선택한 다이어그램 뒤에 새 이름의 새 다이어그램이 되고, 그 헤더가 선택된다 | [[ux-decisions\|UX HC1]] |
| T-1651 | 블록은 현재 다이어그램의 끝에 가고 선택된다 | [[ux-decisions\|UX PS1]] |
| T-0562 | %s를 선택했을 때 %s의 이름은 %s다 | - |
| T-1363 | 분기 라벨에서 풀면 If를 풀고 나온 블록들을 선택한다 | [[ux-decisions\|UX Q8]] |
| T-1364 | 빈 default 칸에서 풀면 Case를 푼다 | [[ux-decisions\|UX Q8]] |
| T-1365 | 접기 영역에서 풀면 그것을 담은 반복 블록을 풀고 접기 영역을 선택한 채로 둔다 | [[ux-decisions\|UX Q8]] |
| T-1366 | 제어 블록에 담기지 않은 접기 영역에서는 풀 것이 없다 | [[ux-decisions\|UX Q8]] |
| T-1367 | 펼친 호출 블록 안에 보이는 접기 영역에서는 풀 수 없다 | [[01-requirements#^r-edit\|R-EDIT-15]] |
| T-1368 | 펼친 호출 블록 안에 보이는 접기 영역을 복사하면 그 블록들을 복사한다 | [[01-requirements#^r-edit\|R-EDIT-15]] |
| T-1369 | 조작 규칙: 분기 라벨에서 메뉴의 삭제는 키와 같이 그 분기를 삭제한다 | - |
| T-0563 | Case의 분기 라벨에서 처리 블록 삽입 명령은 `o`처럼 그 뒤에 분기를 더한다 | - |
| T-0564 | default 분기 뒤에 더한 분기는 그 앞에 가고, 사용자에게 그렇다고 알린다 | - |
| T-0565 | 헤더 뒤에 선택한 것이 없으면 새 블록은 그 다이어그램의 끝에 간다 | - |
| T-0566 | 분기 하나와 default가 있는 Case는 If가 되고, 선택된 채로 남는다 | - |
| T-0568 | 빈 default 칸에 붙여넣으면 붙여넣은 블록을 담은 default 분기가 생긴다 | - |
| T-0569 | 클립보드를 읽는 동안 문서가 보기 전용이 되면 붙여넣기를 버린다 | - |
| T-0570 | 빈 클립보드를 붙여넣으면 그렇다고 알린다 | - |
| T-0571 | 빈 default 칸에 삽입한 호출 블록은 default 분기를 만든다 | - |
| T-0572 | 목록이 열린 동안 문서가 보기 전용이 되면 호출 블록을 삽입하지 않는다 | - |
| T-0573 | 호출 대상으로 "새 Method"를 고르면 Method를 만들고 그 이름을 편집하며, 실행 취소 한 단계다 | - |
| T-0574 | 호출 대상 목록을 닫으면 아무것도 바뀌지 않는다 | - |
| T-0575 | %s(%s)의 다이어그램을 삭제하면 렌더링된 순서로 다음 다이어그램을 선택한다: %j | - |
| T-1389 | 붙여넣은 문서는 먼저 묻고, "새 문서로 열기"는 그것을 열며 지금 문서는 그대로 둔다 | [[01-requirements#^r-web\|R-WEB-11]], [[ux-decisions\|UX JP2]] |
| T-1390 | "텍스트로 붙여넣기"는 지금처럼 줄마다 처리 블록을 붙이고, 취소는 아무것도 하지 않는다 | [[01-requirements#^r-web\|R-WEB-11]], [[ux-decisions\|UX JP2]] |
| T-1391 | 선택한 것이 없어도 붙여넣기가 묻고, "텍스트로 붙여넣기"는 줄들을 끝에 둔다 | [[01-requirements#^r-web\|R-WEB-11]], [[ux-decisions\|UX JP2]], [[ux-decisions\|UX PS1]] |
| T-1392 | 앱에서 복사한 블록과 그 밖의 텍스트는 묻지 않고 붙는다 | [[01-requirements#^r-web\|R-WEB-11]], [[ux-decisions\|UX JP1]] |
| T-1393 | 저장은 붙여넣은 문서에 대한 질문을 기다리지 않는다 | [[01-requirements#^r-web\|R-WEB-11]], [[ux-decisions\|UX JP2]] |
| T-1656 | 분기 라벨에서의 제어 · 탈출 블록은 옆의 새 분기에 들어간다 | [[ux-decisions\|UX BL3]] |
| T-1657 | If의 분기 라벨에서 하면 If가 Case가 되고, 사용자에게 알린다 | [[ux-decisions\|UX BL3]] |
| T-1658 | 분기 라벨에서의 호출은 새 분기에 들어가고, 그 라벨이 열린다 | [[ux-decisions\|UX BL3]] |
| T-1659 | 이름이 필요한 호출은 그 이름부터 열며, 실행 취소 한 단계다 | [[ux-decisions\|UX BL3]] |
| T-1660 | 분기 라벨에서의 새 Method는 그 분기의 블록을 뺀다 | [[ux-decisions\|UX BL4]] |
| T-1661 | 분기 라벨에서 만든 접기 영역은 그 분기의 블록을 담고, 접힌 분기는 펴진다 | [[ux-decisions\|UX BL4]] |
| T-1662 | 감싸기와 그 조건은 실행 취소 한 단계다 | [[ux-decisions\|UX UN3]] |
| T-1663 | 새 분기 라벨과 새 헤더 이름은 그것을 만든 단계에 합쳐진다 | [[ux-decisions\|UX UN3]] |
| T-1664 | 이름이 중복되어 거절된 헤더 이름도 다시 입력하면 같은 단계에 합쳐진다 | [[ux-decisions\|UX UN3]] |
| T-1665 | 만든 것이 없으면 합쳐지지 않는다: 남아 있던 빈 블록의 텍스트는 따로 한 단계다 | [[ux-decisions\|UX UN3]] |
| T-1666 | 나중에 다시 편집한 것은 따로 한 단계다 | [[ux-decisions\|UX UN3]] |
| T-1801 | 삽입하면 결과 필드만 열린다 | [[ux-decisions\|UX CB18]] |

^t-packages-editor-src-commands-editor-commands-test-ts

### [단위] `packages/editor/src/commands/fold-commands.test.ts`

접기 명령과 접힌 것을 지나가는 이동 (조작 규칙 4, R-EDIT-13, R-EDIT-14, R-EDIT-23, R-FMT-11). Vitest · 테스트 23개. 파일 전체가 확인하는 것: [[01-requirements#^r-edit|R-EDIT-13]], [[01-requirements#^r-edit|R-EDIT-14]], [[01-requirements#^r-edit|R-EDIT-23]], [[01-requirements#^r-fmt|R-FMT-11]], [[ux-decisions|UX Q9]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1802 | 선택한 것에 적용하면 알림은 접었다고만 말한다 | - |
| T-1803 | 상위에 적용하면 접은 분기 · 반복 · 접기 영역을 알림이 말한다 | - |
| T-1097 | fold: If에서 f는 접을 수 있는 분기를 접고, 다시 누르면 편다 | - |
| T-1098 | fold: 분기 안의 블록에서 접으면 그 분기를 접고 접힌 줄을 선택한다 | - |
| T-1099 | fold: 단순한 블록 하나뿐인 본문은 접지 않고, 제어 블록 하나뿐인 본문은 접는다 | - |
| T-1100 | fold: 분기 라벨에서 f는 그 분기를 접고, 헤더에서는 아무것도 접지 않는다 | - |
| T-1101 | fold: 아래로 이동하면 접힌 분기를 한 줄로 지나간다 | - |
| T-2894 | 접기: 본문이 접기 영역 하나인 Try는 While처럼 그 영역을 접는다 | - |
| T-1102 | fold region: zf는 접기 영역을 만들어 접고 이름을 묻는다. Enter는 기본 이름을 둔다 | - |
| T-1103 | fold region: 만들 때 적은 이름은 같은 실행 취소 단계에 든다 | - |
| T-1104 | fold region: 이름은 나중에 텍스트 편집 명령으로 바꾸고, 비우면 기본 이름으로 돌아간다 | - |
| T-1105 | fold region: 같은 범위는 다시 만들지 않고, zd는 선택한 것을 담은 가장 작은 접기 영역을 푼다 | - |
| T-1106 | fold region: 접기 영역 안의 블록에서 접으면 그 영역을 접고, 접힌 영역은 하나로 친다 | - |
| T-1107 | fold region: 펴진 접기 영역의 첫 블록에서 위로 가면 이름 띠를 선택한다 | - |
| T-1642 | 이름 띠를 끄면 한 번의 이동으로 영역을 벗어나 자리를 바꾸고, 켜면 두 번 걸린다 | [[ux-decisions\|UX FM1]] |
| T-1108 | fold region: 이름 띠를 끈 채 선택한 접기 영역을 펴면 그 블록들을 선택한다 | - |
| T-1109 | fold: 접힘 상태와 이름을 저장하고, 열면 그대로다 | - |
| T-1426 | fold undo: f로 접은 것을 u가 펴고 U가 다시 접으며, 저장한 때로 돌아오면 문서는 바뀌지 않은 것이 된다 | - |
| T-1427 | fold undo: 접은 뒤의 편집이 먼저 되돌려지고 접힘은 남으며, 다음 실행 취소가 편다 | - |
| T-1428 | fold undo: 만들자마자 접힌 접기 영역은 실행 취소 한 번에 펴진 모습으로 사라진다 | - |
| T-1429 | fold undo: 이름 띠를 보이고 숨기는 것은 실행 취소 한 단계이며, 따로 실행 취소 · 다시 실행된다 | [[ux-decisions\|UX UN2]] |
| T-1430 | fold undo: 보기 모드에서 접으면 실행 취소 단계가 생기지 않고 문서는 저장한 그대로다 | - |
| T-1431 | fold undo: 실행 취소 뒤에 접으면 다시 실행할 것이 비워진다 | - |

^t-packages-editor-src-commands-fold-commands-test-ts

### [단위] `packages/editor/src/commands/unwrap-selection.test.ts`

제어 블록을 푼 뒤 선택되는 것(조작 규칙 C3, "풀기"; UX UW1). Vitest · 테스트 8개. 파일 전체가 확인하는 것: [[ux-decisions|UX UW1]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2413 | 반복 안의 빈 블록에서는 다음 블록이 선택된다 | - |
| T-2414 | 반복 자체를 선택하면 다음 블록이 선택된다 | - |
| T-2415 | 시퀀스의 마지막 블록은 그 앞의 블록을 선택한다 | - |
| T-2416 | 다른 블록 안에서는 같은 시퀀스의 다음 블록이 선택된다 | - |
| T-2417 | 분기가 모두 비어 있는 블록의 분기 라벨에서는 다음 블록이 선택된다 | - |
| T-2418 | 시퀀스의 유일한 블록은 그 자리를 대신하는 빈 블록을 선택한다 | - |
| T-2419 | 실행 취소 한 번으로 반복이 돌아온다 | - |
| T-2420 | 빈 분기의 빈 블록에서는 나온 것이 선택된다 | - |

^t-packages-editor-src-commands-unwrap-selection-test-ts

### [단위] `packages/editor/src/model/container-tree.test.ts`

컨테이너 트리(ADR-0054). Vitest · 테스트 3개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1903 | ADR-0054: 모든 컨테이너는 블록과 접기 영역을 담은 노드이고, 펼친 호출 블록은 그 Method를 읽기 전용으로 담는다 | - |
| T-1904 | ADR-0054 · T4: 이름 띠를 끄면 펼친 접기 영역도 노드로 남고, 그려지지 않음으로 표시된다 | - |
| T-2893 | ADR-0060: 블록 노드는 자기 본문을 items에, 분기를 branches에 가진다 | - |

^t-packages-editor-src-model-container-tree-test-ts

### [단위] `packages/editor/src/model/tree-insert.test.ts`

삽입하고 붙여넣은 블록이 가는 자리(조작 규칙 "삽입 위치", C2, T1, T4). Vitest · 테스트 13개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0147 | 01-model 4.3 (UX MD1): 선택한 접기 전체의 옆에 삽입한 블록은 밖에 남는다 | - |
| T-2005 | 둘러싼 영역과 끝을 공유하는 영역을 선택하면, 키로 삽입 · 붙여넣기가 드롭처럼 그 둘러싼 영역 안에서 이루어진다 | [[ux-decisions\|UX TG1]] |
| T-2006 | 둘러싼 영역과 시작을 공유하는 영역의 위에서는 블록이 그 둘러싼 영역 안에 있다 | [[ux-decisions\|UX TG1]] |
| T-2010 | 그런 영역을 선택하면 제어 블록, 붙여넣은 블록, 처리 블록은 그 밖으로 가고 빈 블록은 남는다 | [[ux-decisions\|UX TG1]] |
| T-2011 | 빈 블록이거나 빈 블록으로 시작하거나 끝나는 영역의 가장자리에 놓으면 그 자리를 차지하지 않고 그 옆으로 간다 | [[ux-decisions\|UX DF1]] |
| T-2007 | 끝 블록 옆에 삽입한 블록은 그 끝 블록처럼 묶이고, 그 끝을 넘어 옮긴 블록은 묶음을 떠난다 | [[ux-decisions\|UX TG2]] |
| T-2008 | 선택과 방향마다 자리가 하나(새 분기, default 칸) 나오거나 없다 | - |
| T-2009 | 그려진 컨테이너 안의 제자리에 그대로 놓은 블록은 그 자리에 남는다 | - |
| T-2210 | 블록을 바로 앞의 빈 블록에 놓으면, 바로 뒤의 빈 블록에 놓을 때처럼 그 자리를 차지한다 | [[ux-decisions\|UX TG5]] |
| T-2107 | 요소의 앞이나 뒤에 놓으면, 그 요소를 선택하고 키를 눌렀을 때와 같은 자리가 된다(C2) | - |
| T-2100 | 그려진 접기 영역 바로 뒤의 블록을 그 안쪽 끝에 놓으면 영역 안으로 들어간다 | [[ux-decisions\|UX TG5]] |
| T-2101 | 그려진 접기 영역의 마지막 블록을 영역 뒤 블록의 앞에 놓으면 영역을 떠난다 | [[ux-decisions\|UX TG5]] |
| T-2102 | 이름 띠를 끄면 영역이 그려지지 않으므로 같은 드롭은 아무것도 바꾸지 않는다(T4) | [[ux-decisions\|UX TG5]] |

^t-packages-editor-src-model-tree-insert-test-ts

### [단위] `packages/editor/src/model/tree-place.test.ts`

위아래 이동 키(R-EDIT-11, 조작 규칙 "이동", UX Q6 · FM1). Vitest · 테스트 13개. 파일 전체가 확인하는 것: [[01-requirements#^r-edit|R-EDIT-11]], [[ux-decisions|UX Q6]], [[ux-decisions|UX FM1]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1638 | 숨긴 영역에서 나오는 것과 자리 바꾸기가 한 번에 일어난다 | [[ux-decisions\|UX FM1]] |
| T-1639 | 블록은 숨긴 영역의 블록과 한 번에 하나씩 자리를 바꾸고, 영역 안에 있는 것은 그 블록들 사이에 있는 동안뿐이다 | [[ux-decisions\|UX FM1]] |
| T-1640 | 중첩된 숨긴 영역은 한 번에 벗어나고, 그려진 접힌 영역은 통째로 건너뛴다 | [[ux-decisions\|UX FM1]] |
| T-1641 | 다이어그램의 끝에서는 달라지는 것이 보이지 않으므로 이동을 거절하고, 제어 블록의 끝에서는 블록이 바로 밖으로 나간다 | [[ux-decisions\|UX FM1]] |
| T-0156 | 블록이 아래나 위의 블록과 위치를 바꾼다 | [[01-requirements#^r-edit\|R-EDIT-11]] |
| T-0157 | 블록은 제어 블록을 건너뛰고 그 안으로 들어가지 않는다 | [[01-requirements#^r-edit\|R-EDIT-11]] |
| T-0158 | 줄의 끝에서는 블록이 그것을 담은 제어 블록 밖으로 나간다 | [[01-requirements#^r-edit\|R-EDIT-11]] |
| T-0159 | 다이어그램의 맨 위나 맨 아래에서는 이동을 거절한다 | [[01-requirements#^r-edit\|R-EDIT-11]] |
| T-0160 | 01-model 4.3: 접기 영역의 끝에 있는 블록은 먼저 그 밖으로 나간다 | - |
| T-0161 | 01-model 4.3: 블록은 옆의 접기 영역 전체를 건너뛴다 | - |
| T-0162 | 01-model 4.3: 접기 영역 전체는 이름째 이동하고, 그것을 둘러싼 영역은 양 끝을 지킨다 | - |
| T-0163 | 01-model 4.3: 제어 블록 밖으로 나가는 블록은 그 제어 블록을 담은 영역에 남는다 | - |
| T-1905 | ADR-0054: 접힌 접기 영역에 숨은 블록을 옮겨도 접기 영역은 따로 남는다 | - |

^t-packages-editor-src-model-tree-place-test-ts

### [단위] `packages/editor/src/model/tree-targets.test.ts`

컨테이너 트리에서 찾은 명령의 대상(ADR-0054, 조작 규칙 "명령마다 받는 대상"). Vitest · 테스트 6개. 파일 전체가 확인하는 것: [[ux-decisions|UX FD13]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2000 | 본문 전체가 영역 하나인 반복에서는 안쪽 영역이 아니라 반복을 둘러싼 영역이 간다 | [[01-requirements#^r-edit\|R-EDIT-14]] |
| T-2001 | 전체가 영역 하나인 분기의 라벨에서는 분기를 둘러싼 영역이 간다 | [[01-requirements#^r-edit\|R-EDIT-14]] |
| T-2002 | 펼친 호출 블록 안의 분기 라벨은 그 분기를 접고, 접었다고만 알린다 | [[ux-decisions\|UX FD13]] |
| T-0165 | 블록을 옆으로 이동하면 그것을 담은 가장 가까운 분기가 이동한다 | [[01-requirements#^r-edit\|R-EDIT-11]] |
| T-2003 | 접기 영역에서도 둘러싼 분기로 올라간다 | [[01-requirements#^r-edit\|R-EDIT-11]] |
| T-2004 | 호출 위치에서 블록이 같은 두 영역 중 그려진 것만 접힌다 | [[01-requirements#^r-edit\|R-EDIT-16]] |

^t-packages-editor-src-model-tree-targets-test-ts

### [단위] `packages/editor/src/no-for-block.test.ts`

For 블록은 없다(ADR-0057). Vitest + happy-dom · 테스트 1개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2553 | ADR-0057: 블록 종류 · 명령 · 키 · 메뉴 항목 · 메시지 어디에도 For가 없다 | - |

^t-packages-editor-src-no-for-block-test-ts

### [단위] `packages/editor/src/try-block.test.ts`

편집기의 Try 블록(R-BLK-16, ADR-0058). Vitest · 테스트 30개. 파일 전체가 확인하는 것: [[01-requirements#^r-blk|R-BLK-16]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2850 | try 띠와 왼쪽 띠 기둥은 Try 블록을 선택한다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2851 | catch 띠는 그 catch를, finally 띠는 finally 분기를 선택한다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2852 | Try의 본문 블록은 그 블록 자체로 클릭된다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2853 | catch 라벨의 인라인 편집기는 catch라는 말 뒤의 자리를 덮는다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2854 | 분기는 첫 catch부터 센다(Try 본문은 분기가 아니다) | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2855 | drawnBranchLabel은 분기 라벨이나, 그림 문구의 언어로 된 그 종류의 고정된 말을 돌려준다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2856 | 본문의 끝에서 아래로 가면 다음 띠로, 띠에서는 그 본문으로 간다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2857 | 본문의 첫 블록에서 위로 가면 그 띠로, 띠에서는 위 본문의 끝으로 간다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2858 | 본문이나 띠에서 왼쪽은 Try를 선택하고, 본문들은 열이 아니다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2859 | 선택한 Try의 텍스트 편집은 첫 catch 라벨을 편집한다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2860 | catch 라벨은 `Shift`+`L`로 열고, 빈 라벨은 그대로 둔다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2861 | finally 띠에는 편집할 라벨이 없다고 알린다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2862 | catch의 라벨은 catch라는 말 뒤에 렌더링하고, 선택한 것으로 다시 읽힌다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2863 | `a` `y`는 아래에 Try를 삽입하고 그 try 본문의 빈 블록을 선택한다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2864 | `A` `y`는 위에 Try를 삽입하고 그 try 본문의 빈 블록을 선택한다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2865 | `s` `y`는 선택을 Try로 감싸고 새 Try를 선택하며, 아무것도 열지 않는다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2866 | 메뉴와 커맨드 팔레트에는 Try 명령이 있고, 툴바에는 Try 아이콘이 없다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2867 | catch에서 `o` · `O`는 그 뒤나 앞에 catch를 삽입하고 라벨을 연다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2876 | catch에서 분기 삽입 명령은 catch 아래, catch 위라고 말한다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2868 | finally에서 `o`는 마지막 catch 뒤에 catch를 삽입하고 그것이 finally 위에 들어갔다고 알리며, `O`는 아무 말도 하지 않는다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2877 | 위 · 아래는 왼쪽 · 오른쪽처럼 catch를 catch들 사이에서 이동한다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2878 | finally는 위 · 아래 · 옆으로 이동하지 않고, 그 까닭을 말한다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-3561 | 옆으로 옮길 수 없는 것은 비활성이다: finally, default, 그 안의 블록 | [[defects#BUG-33\|BUG-33]] |
| T-3560 | catch나 finally의 띠에서 →는 알림 없이 그대로다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2879 | catch들의 양 끝에서 왼쪽 · 오른쪽은 첫 catch, 마지막 catch라고 알린다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2880 | Case 라벨에서 위 · 아래는 여전히 거절되고, catch 안에서는 블록을 이동한다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2869 | 하나뿐인 catch의 삭제는 알림과 함께 거절되고, 둘이면 된다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2870 | 선택한 finally를 삭제하면 없어지고 마지막 catch가 선택된다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2871 | "finally 더하기"는 빈 finally를 더하고 그 빈 블록을 선택한다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2872 | "finally 더하기"는 catch 라벨이나 그 안의 블록에서 되고, finally가 있으면 안 된다 | [[01-requirements#^r-blk\|R-BLK-16]] |

^t-packages-editor-src-try-block-test-ts

## 3. 키 · 마우스 · 선택

키가 어느 명령으로 가는지, 이동과 선택, 두 키 조합의 힌트, 클릭 · 드래그가 어느 블록을 가리키는지, 선택 테두리와 캔버스의 포커스 → [[08-keymap]], [[02-interaction-rules]]. 파일 52개, 테스트 482개.

### [E2E] `apps/web/e2e/canvas.spec.ts`

캔버스. Playwright · 테스트 7개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0203 | 빈 캔버스를 클릭하면 `a`를 기다리던 키 힌트가 닫힌다 | [[defects#BUG-08\|BUG-08]] |
| T-0204 | 선택한 것이 없으면 포커스 테두리가 잠깐만 보인다 | [[ux-decisions\|UX CF2]] |
| T-0205 | 블록을 드래그해도 렌더링된 텍스트가 선택되지 않는다 | [[defects#BUG-09\|BUG-09]] |
| T-0206 | 빈 캔버스를 오른쪽 클릭하면 새 다이어그램, 그 아래에 파일 · 도움말 메뉴가 보인다 | [[ux-decisions\|UX CM1]], [[ux-decisions\|UX CM2]] |
| T-0522 | 오른쪽 끝 가까이의 하위 메뉴는 창 안에 머물고, `h` / `l`이 닫고 연다 | - |
| T-3175 | 컨텍스트 메뉴의 아이콘이 아래에, `Shift`로 위에 삽입하고, 전환 단추로 감싼다 | [[ux-decisions\|UX CM2]], [[ux-decisions\|UX W2]] |
| T-3176 | UX CM2 Q5: 컨텍스트 메뉴의 아이콘을 다이어그램에 끌어 놓고, 끌기가 시작되면 메뉴가 닫힌다 | - |

^t-apps-web-e2e-canvas-spec-ts

### [통합] `packages/editor/src/session/diagrams.test.ts`

헤더 선택(조작 규칙 2 "키보드로 이동하고 삽입하기") · 헤더 이름 편집(조작 규칙 "Event 헤더", "Method 헤더") · 헤더와 다이어그램의 명령(조작 규칙 "새 Method로 빼기와 새 다이어그램") · 새 Method로 빼기(조작 규칙 "새 Method로 빼기와 새 다이어그램") · 호출 블록(조작 규칙 "호출 블록"). Vitest · 테스트 29개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0207 | 첫 블록에서 `↑`는 헤더를 선택하고, `↓`는 돌아온다 | [[01-requirements#^r-blk\|R-BLK-10]] |
| T-0208 | 조작 규칙 2: 헤더에서 `←` · `→`는 렌더링된 순서로 옆 다이어그램에 간다 | - |
| T-0209 | 조작 규칙 2: 첫 이동 키는 첫 다이어그램의 헤더를 선택한다 | - |
| T-0210 | 조작 규칙 2: 헤더에서 `Esc` `Esc` 뒤에 이동 키를 누르면 다시 선택한다 | - |
| T-0211 | `Enter`는 이름을 편집하고, 편집을 완료하면 실행 취소 한 단계로 바뀐다 | [[01-requirements#^r-blk\|R-BLK-10]] |
| T-0212 | 빈 이름은 옛 이름을 되돌리고, 닫고, 이유를 알린다 | [[ux-decisions\|UX Q4]] |
| T-0213 | 중복되는 이름이면 입력란이 다시 열리고, 거기서 `Esc`는 옛 이름을 지킨다 | [[01-requirements#^r-blk\|R-BLK-11]] |
| T-0214 | 헤더 없는 다이어그램에서 `e`는 헤더를 달고 이름을 편집한다 | [[01-requirements#^r-blk\|R-BLK-10]] |
| T-0215 | 헤더에서 `m`은 종류를 바꾸고, 호출되는 Method는 Event가 될 수 없다 | [[01-requirements#^r-blk\|R-BLK-11]] |
| T-0217 | `E` · `M`은 그 종류의 새 다이어그램을 만들고 이름을 편집한다 | [[01-requirements#^r-edit\|R-EDIT-18]] |
| T-1854 | Method 안에서 `M`을 누르면 새 Method가 그 바로 뒤에 놓인다 | [[01-requirements#^r-edit\|R-EDIT-18]], [[ux-decisions\|UX NP1]] |
| T-0218 | Method 헤더를 제거하면 그 호출 블록들은 이름 호출이 되고, 첫 블록을 선택한다 | [[01-requirements#^r-blk\|R-BLK-07]] |
| T-0219 | 불변식 7: 아무것도 없는 다이어그램에서 헤더를 없애면 다이어그램도 없어진다 | - |
| T-0220 | `Shift`+`Delete`는 다이어그램을 삭제하고, 하나뿐인 다이어그램은 삭제할 수 없다 | [[01-requirements#^r-edit\|R-EDIT-18]] |
| T-0221 | 헤더에서 `Alt`+방향키는 같은 종류 안에서 다이어그램을 이동한다 | [[ux-decisions\|UX Q6]] |
| T-0854 | 블록에서 `m`을 누르면 새 Method를 만들고 이름 칸을 열며 상태 표시줄에 알린다 | [[01-requirements#^r-edit\|R-EDIT-19]] |
| T-0855 | 새 Method는 이름을 묻지 않고 뺀 Method 뒤에, Event에서 빼면 Method의 맨 뒤에 놓인다 | [[01-requirements#^r-edit\|R-EDIT-19]], [[ux-decisions\|UX XM1]] |
| T-0856 | 이름을 적고 나면 뺀 위치의 호출 블록이 선택되고, 실행 취소 한 번에 블록이 제자리로 돌아온다 | [[01-requirements#^r-edit\|R-EDIT-19]], [[ux-decisions\|UX XM2]] |
| T-0857 | 이름을 바꾸지 않고 닫으면 기본 이름으로 남고 호출 블록으로 돌아간다 | [[01-requirements#^r-edit\|R-EDIT-19]], [[ux-decisions\|UX XM2]] |
| T-0858 | 중복되는 이름이면 이름 칸이 다시 열리고, 거기서 `Esc`를 누르면 기본 이름으로 남고 뺀 위치로 돌아간다 | [[01-requirements#^r-edit\|R-EDIT-19]] |
| T-0859 | 헤더 없는 다이어그램의 블록에서 `m`은 묻는다: `1`은 빼기, `2`는 Method 헤더 달기 | [[01-requirements#^r-edit\|R-EDIT-19]], [[ux-decisions\|UX XM3]] |
| T-0860 | 메뉴에서는 헤더 없는 다이어그램에서도 묻지 않고 빼고, Method 헤더 달기와 `e`는 그대로다 | [[01-requirements#^r-edit\|R-EDIT-19]], [[ux-decisions\|UX XM3]] |
| T-0862 | 빈 default 칸에서 `m`은 뺄 블록을 선택하라고 알린다 | [[01-requirements#^r-edit\|R-EDIT-19]] |
| T-0222 | `a c`는 Method 목록을 보이고, 고른 Method를 호출하며 그 인자를 입력한다 | [[01-requirements#^r-blk\|R-BLK-07]] |
| T-0223 | "새 Method를 만들고 호출"은 Method를 만들고 그 이름을 편집한다 | [[01-requirements#^r-blk\|R-BLK-07]] |
| T-0224 | 08-keymap: 목록을 닫으면 아무것도 삽입하지 않는다 | - |
| T-0225 | 조작 규칙 "호출 블록": 아무것도 받지 않는 Method는 결과 칸만 있다 | - |
| T-1441 | Method가 없어진 호출 블록은 다른 이름 호출과 똑같이 편집한다 | - |
| T-0227 | 호출할 Method를 바꿀 때는 지금 Method에서 시작하고 텍스트를 지킨다 | [[01-requirements#^r-blk\|R-BLK-07]] |

^t-packages-editor-src-session-diagrams-test-ts

### [통합] `packages/editor/src/session/random-keys.test.ts`

무작위 키. Vitest · 테스트 1개. 파일 전체가 확인하는 것: [[03-quality-attribute-scenarios#1. 목록|QA-01]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0228 | 무작위 키 400개를 눌러도 불변식이 지켜지고, 실행 취소로 처음까지 되돌아간다(시드 ${String(seed)}) | [[03-quality-attribute-scenarios#1. 목록\|QA-01]] |

^t-packages-editor-src-session-random-keys-test-ts

### [단위] `packages/editor/src/commands/drop-command.test.ts`

드롭 실행(03-editor 3.2). Vitest · 테스트 14개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0576 | 새 블록을 삽입하면 대상 옆에 두고, 선택하고, 그 텍스트를 연다 | [[01-requirements#^r-edit\|R-EDIT-09]] |
| T-0577 | 블록 앞에 삽입하면 새 블록이 그 블록 앞에 간다 | - |
| T-0578 | 감싸면 대상을 새 제어 블록 안에 넣고, 그 블록을 선택하고, 조건을 연다 | [[01-requirements#^r-edit\|R-EDIT-09]] |
| T-0579 | 블록을 이동하면 대상 옆에 두고, 편집하지 않은 채 범위로 선택해 둔다 | [[01-requirements#^r-edit\|R-EDIT-09]] |
| T-0580 | 블록이 이미 있는 자리로의 이동은 바뀐 것이 없다고 알리고 실행 취소 단계를 더하지 않는다 | - |
| T-0801 | 분기 안의 범위를 제자리에 드롭하면 문서가 바뀌지 않았다고 알린다 | [[defects#BUG-14\|BUG-14]] |
| T-0581 | 이동하는 블록 자신 안으로의 이동은 거절하고, 아무것도 바꾸지 않으며, 이유를 알린다 | - |
| T-0582 | 보기 전용에서는 아무것도 드롭되지 않고, 상태 표시줄이 이유를 알린다 | - |
| T-0583 | 빈 default 칸에 드롭한 새 블록은 default 분기를 만들고 새 블록을 연다 | [[ux-decisions\|UX CD1]] |
| T-0584 | 빈 default 칸에 드롭한 블록은 새 default로 이동해 선택되고, 편집되지는 않는다 | [[ux-decisions\|UX CD1]] |
| T-0585 | 이미 default가 있는 Case는 빈 default 칸으로 드롭을 거절하고 아무것도 바꾸지 않는다 | - |
| T-2103 | 드롭 명령은 레지스트리에서 실행되고, 어떤 명령 목록에도 보이지 않는다 | - |
| T-2104 | 드롭은 포인터가 있는 곳에서 동작하고, 펼친 호출 블록 안에 보이는 블록이 선택된 동안에도 같다 | - |
| T-2105 | 없는 default로 끌어다 놓은 접기 영역은 새 default로 들어가고 영역으로 선택된 채 남는다 | [[ux-decisions\|UX DF2]] |

^t-packages-editor-src-commands-drop-command-test-ts

### [단위] `packages/editor/src/dom/canvas-view.test.ts`

다이어그램 영역(03-editor 1, 3). Vitest + happy-dom · 테스트 85개. 파일 전체가 확인하는 것: [[ux-decisions|UX Q2]], [[01-requirements#^r-edit|R-EDIT-09]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0586 | 호스트 안에 문서 · 오버레이 · 숨은 인라인 편집기를 담은 캔버스를 짓는다 | - |
| T-0587 | 호스트의 모양(테마)을 따른다 | - |
| T-0588 | 선택한 것이 있는지와 포커스 테두리를 지키는지를 표시한다 | - |
| T-0589 | 스테이지의 크기를 다이어그램과 줌으로 정하고, 둘레에 캔버스 여백을 둔다 | - |
| T-0590 | dispose는 캔버스를 없애고 듣기를 멈춘다 | - |
| T-1482 | 확대 배율과 devicePixelRatio에서 선을 화면 픽셀의 정수배로 맞추고, 100%로 돌아오면 되돌림 | - |
| T-0591 | 블록을 클릭하면 그 블록을 선택하고 캔버스에 포커스를 준다 | - |
| T-0592 | 빈 캔버스를 클릭하면 선택을 풀고 포커스 테두리를 1초 동안 비춘다 | [[ux-decisions\|UX CF2]] |
| T-0593 | 포커스 테두리가 보이는 동안 다시 비추면 1초를 처음부터 다시 센다 | [[ux-decisions\|UX CF2]] |
| T-0594 | 선택이 있으면 캔버스에 포커스를 줘도 테두리를 비추지 않는다 | [[ux-decisions\|UX CF2]] |
| T-0595 | 어느 버튼이든 기다리던 첫 키를 버리고, 주 버튼만 선택한다 | [[ux-decisions\|UX K4]] |
| T-0596 | `Shift`+클릭은 클릭한 블록까지 선택을 넓힌다 | [[01-requirements#^r-edit\|R-EDIT-05]] |
| T-1425 | 펴 보인 호출 블록 안에서 Shift+클릭하면 그 자리의 범위를 넓히고, 다른 자리면 클릭한 블록만 선택한다 | - |
| T-0597 | 선택한 범위 안을 클릭하면 놓을 때까지 범위를 지키고, 그다음 클릭한 블록을 선택한다 | - |
| T-0598 | 블록을 클릭하면 열린 인라인 편집기를 먼저 확정한다 | - |
| T-0599 | 호버 테두리는 포인터를 따르고, 포인터가 캔버스를 떠나면 없어진다 | - |
| T-0600 | 블록을 더블 클릭하면 그 텍스트를 모두 선택한 채로 연다 | [[01-requirements#^r-edit\|R-EDIT-01]] |
| T-0601 | 빈 캔버스를 더블 클릭하면 아무것도 열지 않는다 | - |
| T-0602 | 분기 라벨을 더블 클릭하면 라벨을, 빈 default 칸에서는 그 칸을 연다 | [[01-requirements#^r-edit\|R-EDIT-12]] |
| T-0603 | 다이어그램의 헤더를 더블 클릭하면 그 이름을 연다 | - |
| T-0604 | 보기 전용에서 더블 클릭은 아무것도 열지 않고, 상태 표시줄이 이유를 알린다 | - |
| T-0605 | 빈 캔버스를 오른쪽 클릭하면 선택을 풀고 그 위치에 메뉴를 청한다 | [[ux-decisions\|UX CM1]] |
| T-0606 | 선택 안을 오른쪽 클릭하면 선택을 지킨다 | - |
| T-0607 | 텍스트를 입력하는 중의 오른쪽 클릭은 먼저 편집을 완료한다 | - |
| T-0608 | 드래그하는 동안의 오른쪽 클릭은 메뉴를 열지 않는다 | - |
| T-0609 | `ContextMenu` 키와 `Shift`+`F10`은 선택 아래에 메뉴를 열고, 선택한 것이 없으면 메뉴가 없다 | - |
| T-0610 | 팝업의 기준점: 선택의 위쪽과 캔버스의 모서리 | - |
| T-0611 | 쓰인 키는 브라우저 동작을 막고, 자식 요소에서 온 키는 무시한다 | - |
| T-0612 | 선택을 남기지 않는 키는 포커스 테두리를 비춘다 | [[ux-decisions\|UX CF2]] |
| T-0613 | 캔버스를 떠나면 기다리던 첫 키를 버린다 | - |
| T-0614 | DR-0009: `Esc`는 `Enter`처럼 적은 대로 편집을 완료하고, 포커스를 캔버스로 되돌린다 | - |
| T-2546 | Esc로 편집을 마친 뒤 캔버스의 다음 Esc는 알리기만 한다 | [[ux-decisions\|UX ES1]] |
| T-3091 | 편집기에서 입력하면 세션이 그리는 레이아웃이 바뀌고, 문서는 바뀌지 않는다 | [[ux-decisions\|UX LT2]] |
| T-0615 | `Shift`+`Enter`는 줄바꿈이고, IME 조합을 끝내는 `Enter`는 편집 완료가 아니다 | - |
| T-0616 | 편집기에서 친 키는 캔버스로 전달되지 않는다 | - |
| T-0617 | 텍스트를 입력하는 중의 `F1`은 편집을 완료하고 커맨드 팔레트를 연다 | - |
| T-0618 | Tab stays in the editor: it goes to the comment of the block | - |
| T-0619 | 편집기 안의 누름은 편집기 안에 머문다 | - |
| T-0620 | 텍스트를 입력하는 동안 편집기는 적어도 그 입력란만큼 높다 | - |
| T-0621 | IME 조합 중의 `Tab`은 입력란을 바꾸지 않는다 | - |
| T-0622 | 편집기를 떠나면 편집이 완료된다 | - |
| T-0623 | If의 조건은 가운데에 놓이고, 새 블록에서 커서는 끝으로 간다 | - |
| T-3303 | If의 조건은 글자 둘레에서만 입력하고, 상자보다 넓은 글은 양쪽으로 넓어진다 | [[ux-decisions\|UX IE2]] |
| T-3308 | 테두리를 입력 칸에 맞춰 그리고, 배율이 바뀌면 다시 그리고, 칸과 함께 숨긴다 | [[ux-decisions\|UX IE3]] |
| T-3310 | 입력 칸은 좁은 블록만큼 좁고, 그려진 분기 라벨을 덮는다 | [[ux-decisions\|UX IE3]] |
| T-3311 | 좁은 빈 칸은 안내 글자의 자리를 지키고, 글을 쓰면 칸의 폭이 된다 | [[ux-decisions\|UX IE3]] |
| T-3305 | 정한 폭 때문에 조건의 줄이 바뀌면 입력 칸에서도 줄이 바뀐다 | [[ux-decisions\|UX IE2]], [[ux-decisions\|UX LT3]] |
| T-0624 | focus()는 열린 인라인 편집기로, 없으면 캔버스로 간다 | - |
| T-1302 | 인라인 에디터가 열리면 선택 하이라이트가 사라지고, 편집을 완료하면 같은 선택에 다시 보인다 | - |
| T-1303 | 편집을 취소하면 선택 하이라이트가 다시 보인다 | - |
| T-1304 | If의 조건을 편집하는 동안 If 전체의 선택 하이라이트를 그리지 않는다 | - |
| T-1305 | 호출 블록에서 Tab으로 다른 칸으로 옮겨도 선택 하이라이트를 그리지 않는다 | - |
| T-1306 | 거절된 헤더 이름을 편집하는 동안 그리지 않고, Esc 뒤에 다시 보인다 | - |
| T-1307 | 선택한 분기 라벨을 편집하는 동안 그 라벨의 선택 하이라이트를 그리지 않는다 | - |
| T-1308 | 분기 라벨을 편집해도 에디터와 겹치지 않는, 분기 안의 선택한 블록에는 선택 하이라이트를 그대로 그린다 | - |
| T-1309 | 메뉴와 키 힌트가 열리는 위치는 편집 중에도 바뀌지 않는다 | - |
| T-0625 | `Ctrl`+휠은 포인터를 중심으로 10%씩 줌한다 | - |
| T-0626 | 선택이 있으면 휠 50px이 `↓`나 `↑` 한 번이고, 그보다 적으면 더 기다린다 | - |
| T-0627 | 줄이나 쪽 단위로 센 휠은 바로 움직인다 | - |
| T-0628 | 선택이 없거나, `Shift`를 누르거나, 옆으로 굴리거나, 텍스트를 입력하는 중이면 휠은 평소대로 스크롤한다 | - |
| T-1652 | 빈 캔버스 위에서는 휠이 스크롤하고, 선택한 것이 있어도 마찬가지다 | [[ux-decisions\|UX WH1]] |
| T-1653 | 맨 위에서 위로, 맨 아래에서 아래로 가면 캔버스를 스크롤한다 | [[ux-decisions\|UX WH1]] |
| T-0629 | 선택한 것이 없으면 줌해도 캔버스의 가운데가 제자리에 있다 | - |
| T-0630 | 줌해도 선택의 가운데가 제자리에 있다 | - |
| T-0631 | 같은 단계나 한계 너머로의 줌은 더 아무 일도 하지 않는다 | - |
| T-0632 | 화면 밖의 블록을 선택하면 가장 가까운 쪽으로 스크롤해 보인다 | - |
| T-0633 | 블록을 4px 넘게 드래그했다가 놓으면 실행 취소 한 단계로 이동한다 | [[01-requirements#^r-edit\|R-EDIT-09]] |
| T-0634 | 4px 이하로 움직이면 여전히 클릭이다 | - |
| T-0635 | 선택한 범위 안에서 드래그하면 범위 전체를 드래그한다 | - |
| T-0636 | 누르는 동안 선택이 바뀌면 누른 블록이 선택되고 그것만 드래그된다 | - |
| T-0637 | 드래그 중의 `Esc`는 드래그를 취소하고, 아무것도 이동하지 않는다 | - |
| T-1582 | 선택 테두리는 드래그하는 동안 사라지고, 드래그를 취소하거나 드롭하면 돌아온다 | - |
| T-0638 | 드래그 중의 다른 키는 아무 일도 하지 않는다 | - |
| T-0639 | 취소된 포인터는 드롭하지 않고 드래그를 끝낸다 | - |
| T-0640 | 캔버스 밖이나 드래그하는 블록 자신 위에는 드롭 위치가 없다 | - |
| T-0641 | 보기 전용에서 누름은 드래그가 되지 않는다 | - |
| T-1599 | M87 F2: 접기 영역이나 접힌 칸의 이름 띠를 눌러 드래그하면 접기 영역 전체를 드래그한다 | - |
| T-1655 | 병렬 분기에 해당하는 윗 띠 부분 위에서는 그 부분과 분기 칸에 호버 윤곽선이 생긴다 | [[ux-decisions\|UX PH1]] |
| T-1654 | 접힌 줄을 드래그하면 그 분기의 블록을 모두 이동하며, 실행 취소 한 단계다 | [[ux-decisions\|UX DF4]] |
| T-0642 | 캔버스 가장자리 가까이에서 드래그하면 그쪽으로 스크롤된다 | - |
| T-0643 | 블록 사이에 드롭하면 새 블록을 거기에 삽입하고 그 텍스트를 연다 | [[01-requirements#^r-edit\|R-EDIT-09]] |
| T-0644 | 블록 위에 제어 블록을 드롭하면 그 블록을 감싸고, 라벨이 그렇다고 알린다 | [[01-requirements#^r-edit\|R-EDIT-06]] |
| T-0645 | 창에서 `Esc`를 누르면 툴바의 드래그를 취소하고 그 위치에서 멈춘다 | - |
| T-0646 | 취소된 포인터는 드롭하지 않고 툴바의 드래그를 끝낸다 | - |
| T-0647 | 보기 전용에서는 툴바의 드래그가 시작되지 않고, 상태 표시줄이 이유를 알린다 | - |

^t-packages-editor-src-dom-canvas-view-test-ts

### [단위] `packages/editor/src/dom/comment-editing.test.ts`

Comments on the canvas (R-BLK-17, R-LAY-12, study M128). Vitest + happy-dom · 테스트 10개. 파일 전체가 확인하는 것: [[01-requirements#^r-blk|R-BLK-17]], [[01-requirements#^r-lay|R-LAY-12]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-4056 | a double click on the comment edits it, below it the text | [[01-requirements#^r-blk\|R-BLK-17]] |
| T-4057 | the field of a comment lies over its lines, and the field of the text below them | [[01-requirements#^r-blk\|R-BLK-17]] |
| T-4058 | the name and the comment of a header have a field each, one below the other | [[01-requirements#^r-blk\|R-BLK-17]] |
| T-4059 | the comment of a diagram without a header selects the whole body, and a double click edits it | [[01-requirements#^r-blk\|R-BLK-17]] |
| T-4060 | with comments off a balloon marks the block; under the pointer it shows the comment | [[01-requirements#^r-lay\|R-LAY-12]] |
| T-4079 | the canvas has one drag label; the comment tip is not another | [[01-requirements#^r-lay\|R-LAY-12]] |
| T-4068 | the balloon of an opened call shows its comment, and one inside it is not edited there | [[01-requirements#^r-lay\|R-LAY-12]] |
| T-4069 | a Do-While and its first block have a balloon each, side by side | [[01-requirements#^r-lay\|R-LAY-12]] |
| T-4072 | the balloon of a diagram is in its header, right of the name, or above the body | [[01-requirements#^r-lay\|R-LAY-12]] |
| T-4061 | the field of an empty comment says what it is | [[01-requirements#^r-blk\|R-BLK-17]] |

^t-packages-editor-src-dom-comment-editing-test-ts

### [단위] `packages/editor/src/dom/crisp-lines.test.ts`

어느 배율에서도 화면의 곧은 선은 고른 굵기 (시각 디자인 9.1, 9.2). Vitest + happy-dom · 테스트 3개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1480 | 어느 배율에서도 모든 굵기를 화면 픽셀의 정수배(적어도 1)로 | - |
| T-1481 | crispEdges 도형과 채우지 않은 곧은 패스는 맞추고, 대각선은 그대로 두며, 필요 없는 곳은 굵기를 지움 | - |
| T-1483 | 가로 · 세로 선만의 패스와 대각선 · 곡선의 패스를 가름 | - |

^t-packages-editor-src-dom-crisp-lines-test-ts

### [단위] `packages/editor/src/dom/document-layer.test.ts`

문서 레이어 (03-editor 1.2, QA-07). Vitest + happy-dom · 테스트 6개. 파일 전체가 확인하는 것: [[03-quality-attribute-scenarios#1. 목록|QA-07]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1516 | 시작 태그에서만 숫자를 빼므로, 옮겨진 요소도 키가 같다 | - |
| T-1517 | 넣은 줄의 앞뒤 줄을 짝짓고, 밀려난 뒷부분은 키로 짝짓는다 | - |
| T-1518 | 처음에는 레이어 전체를 그리고, 짝지을 수 없는 내용이면 다시 전체를 그린다 | - |
| T-1519 | 편집마다 마크업 전체를 파싱한 것과 같은 DOM으로 끝난다 | - |
| T-1520 | 그대로이거나 옮겨지기만 한 요소는 유지하고, 더하거나 바꾼 요소를 돌려준다 | - |
| T-1521 | 옮겨진 줄에는 픽셀에 새로 맞춘 선 굵기를 주고, 속성이 다른 요소는 교체한다 | - |

^t-packages-editor-src-dom-document-layer-test-ts

### [단위] `packages/editor/src/dom/drag-keys.test.ts`

드래그 앞뒤의 키와 포커스(상태 표의 "드래그"). Vitest + happy-dom · 테스트 4개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3621 | 블록이나 새 블록 아이콘을 드래그하는 동안 다른 키는 드래그를 취소하지도, 실행되지도 않는다 | [[01-requirements#^r-edit\|R-EDIT-05]] |
| T-3622 | 다이어그램이나 폭을 드래그하는 동안 다른 키는 드래그를 취소하지도, 실행되지도 않는다 | [[ux-decisions\|UX DG1]], [[ux-decisions\|UX LT3]] |
| T-3623 | 10-screen-layout O1: 드롭한 뒤와 Esc로 취소한 뒤 포커스와 커서가 드래그 전과 같다 | - |
| T-3624 | 읽기 전용 문서에서는 폭의 손잡이를 누르거나 폭을 되돌릴 수 없다 | [[ux-decisions\|UX LT3]], [[ux-decisions\|UX SH7]] |

^t-packages-editor-src-dom-drag-keys-test-ts

### [단위] `packages/editor/src/dom/field-frame.test.ts`

입력 칸의 테두리와 바탕 (fieldFrame). Vitest · 테스트 2개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3306 | 테두리는 네 변 모두 블록의 선에서 같은 수의 화면 픽셀만큼 안쪽에 있다 | [[ux-decisions\|UX IE3]] |
| T-3307 | 글자 둘레의 칸은 상자의 가장자리가 테두리이고, 거절된 칸의 테두리는 더 굵다 | - |

^t-packages-editor-src-dom-field-frame-test-ts

### [단위] `packages/editor/src/dom/field-place.test.ts`

fieldPlace: 블록 텍스트 한 줄보다 낮은 줄. Vitest · 테스트 3개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3964 | 분기 라벨의 입력 칸은 자기 열 안에서 아래 블록 위에 끝난다 | [[defects#BUG-52\|BUG-52]] |
| T-3965 | 입력 칸의 글자는 그려진 라벨 위에, 라벨이 그려진 쪽에 맞춰 놓인다 | [[defects#BUG-52\|BUG-52]] |
| T-3966 | 제목 헤더의 입력 칸은 종류 글자의 아래에서 시작한다 | [[defects#BUG-53\|BUG-53]] |

^t-packages-editor-src-dom-field-place-test-ts

### [단위] `packages/editor/src/dom/insert-preview.test.ts`

컨텍스트 메뉴의 아이콘이 다이어그램에 위치를 표시하는 곳 (UX CM2). Vitest · 테스트 6개. 파일 전체가 확인하는 것: [[ux-decisions|UX CM2]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3177 | 아래에 삽입하면 선택한 것 아래에, 위에 삽입하면 위에 줄을 표시한다 | [[ux-decisions\|UX CM2]] |
| T-3178 | 감쌀 것에 테두리를 표시한다 | [[ux-decisions\|UX CM2]] |
| T-3179 | 제어 블록은 빈 블록을 채우고, 처리 블록은 그 곁에 들어간다 | [[ux-decisions\|UX CM2]], [[ux-decisions\|UX KP2]] |
| T-3180 | 헤더에서는 본문의 첫 블록 위에 줄을 표시한다 | [[ux-decisions\|UX CM2]] |
| T-3209 | 헤더에서는 본문의 첫 접기 영역 앞에 줄을 표시한다 | [[ux-decisions\|UX CM2]], [[ux-decisions\|UX HD1]] |
| T-3181 | 빈 default 칸은 테두리로 표시하고, 선택이 없으면 아무것도 표시하지 않는다 | [[ux-decisions\|UX CM2]] |

^t-packages-editor-src-dom-insert-preview-test-ts

### [단위] `packages/editor/src/dom/move-drag.test.ts`

다이어그램 위 끝 왼쪽의 옮기기 손잡이 (UX DG1), DOM 이벤트로. Vitest + happy-dom · 테스트 5개. 파일 전체가 확인하는 것: [[ux-decisions|UX DG1]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3169 | 손잡이 위에서는 커서가 grab이고, 끌면 다이어그램이 옮겨지며 놓으면 실행 취소 한 단계다 | [[ux-decisions\|UX DG1]] |
| T-3170 | 움직이지 않고 놓으면 아무것도 커밋하지 않고, Esc는 다이어그램을 되돌린다 | [[ux-decisions\|UX DG1]] |
| T-3171 | 보기만 하는 문서에는 누를 손잡이가 없다 | [[ux-decisions\|UX DG1]] |
| T-3172 | 다른 다이어그램의 같은 가장자리에서 6px 안의 가장자리는 안내선과 함께 붙고, Alt로 끈다 | [[ux-decisions\|UX DG1]] |
| T-3173 | 오버레이가 점 여섯과 안내선을 그린다 | [[ux-decisions\|UX DG1]] |

^t-packages-editor-src-dom-move-drag-test-ts

### [단위] `packages/editor/src/dom/name-mark.test.ts`

이름이 같은 헤더의 표시(BUG-20, 시안 M127). Vitest · 테스트 3개. 파일 전체가 확인하는 것: [[defects#BUG-20|BUG-20]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3987 | 이름이 같은 헤더마다 세모와 글이 붙는다(두 가지 헤더 모양 모두) | [[defects#BUG-20\|BUG-20]] |
| T-3988 | 글이 들어갈 자리가 없으면 세모만 두고, 이름이 헤더를 채워도 세모는 헤더 안에 있다 | [[defects#BUG-20\|BUG-20]] |
| T-3989 | 이름을 입력하고 있는 헤더에는 표시가 없다 | [[defects#BUG-20\|BUG-20]] |

^t-packages-editor-src-dom-name-mark-test-ts

### [단위] `packages/editor/src/dom/overlay.test.ts`

선택 테두리 렌더링(overlayContent) · overlayContent: 펼침 삼각형의 위치(UX FD11) · overlayContent: 편집 레이어가 렌더링하는 것 · selectionBox · fieldBox: 인라인 편집기가 열리는 위치 · 모든 테마에서의 편집 색(시각 디자인 3.4, UX TM4). Vitest · 테스트 26개. 파일 전체가 확인하는 것: [[ux-decisions|UX FD11]], [[ux-decisions|UX TM4]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0229 | 선택 테두리가 블록의 선을 네 변 모두 똑같이 덮는다 | [[defects#BUG-07\|BUG-07]] |
| T-1320 | 접힌 칸의 펼침 삼각형은 이름과 나란하다 | [[defects#BUG-17\|BUG-17]] |
| T-1321 | 이름이 여러 줄이어도 펼침 삼각형은 첫 줄에 둔다 | [[defects#BUG-17\|BUG-17]] |
| T-1322 | 이름 띠의 펼침 삼각형은 띠의 가운데에 그대로 둔다 | [[defects#BUG-17\|BUG-17]] |
| T-0648 | 선택 · 호버 · 드롭 위치 · 드래그가 없으면 아무것도 렌더링하지 않는다 | - |
| T-0649 | 마우스를 올린 블록에는 가장자리 안쪽 1px에 1px 테두리가 생긴다 | - |
| T-0650 | 선택한 블록에는, 그리고 드롭 위치가 보이는 동안에는 호버를 렌더링하지 않는다 | - |
| T-0651 | 드래그하는 블록은 제자리에서 종이 색으로 흐려진다 | - |
| T-0652 | 블록 사이의 드롭 위치는 흰 halo 위의 4px 선이고, 화살촉이 양 끝에서 7px 나온다 | - |
| T-2524 | 분기 사이의 드롭은 같은 선을 세워 그리고, 화살촉은 양 끝에서 7px씩 더 나간다 | - |
| T-0653 | 블록 위의 드롭 위치는 흰 8px halo 위의 4px 테두리이고, 둘 다 블록 안쪽 4px에 중심을 둔다 | - |
| T-1580 | 드래그하는 동안에는 드롭 위치가 있든 없든 선택 테두리가 없다 | - |
| T-1581 | 어두운 종이 위의 드롭 위치는 주황 #f08a4b이고 halo는 종이 색이다 | - |
| T-1310 | 열린 인라인 에디터 위에는 선택 하이라이트를 그리지 않고, 그 블록에 호버도 그리지 않는다 | - |
| T-1311 | 인라인 에디터가 덮지 않는 블록의 선택 하이라이트는 그대로 그린다 | - |
| T-0654 | 블록의 범위는 그 블록들을 모두 둘러싼 상자 하나로 테두리를 두른다 | - |
| T-0655 | 분기 라벨과 빈 default 칸은 클릭 영역대로 테두리를 두른다 | - |
| T-0656 | "제목처럼" 헤더는 그 바깥 4px에 테두리를 두르고(아래는 빼고), 모양이 있는 헤더는 그 상자에 두른다 | - |
| T-0657 | 헤더 없는 다이어그램, 접기, 선택 없음에는 테두리가 없다 | - |
| T-0658 | 처리 블록은 그 상자 전체를, If는 조건의 글자 둘레만 덮는다 | - |
| T-0659 | 분기 라벨의 입력 칸은 라벨의 줄 안에 있고, 빈 default 칸은 클릭 영역을 그대로 쓴다 | - |
| T-0660 | "제목처럼" 헤더의 이름 줄은 라벨 아래에, 모양이 있는 헤더의 이름 줄은 모자 아래에 놓인다 | - |
| T-0661 | 호출 블록의 입력란은 이중 막대의 안쪽을 덮는다 | - |
| T-0973 | 편집 레이어의 색을 종이의 종류(밝음 · 어두움)로 고른다 | - |
| T-0974 | ${theme.id}: 선택 · 호버 · 드롭 위치 · 오류 표시가 렌더링되는 배경 위에서 3:1을 넘는다 | - |
| T-0975 | 선택과 호버를 받은 색으로 렌더링한다 | - |

^t-packages-editor-src-dom-overlay-test-ts

### [단위] `packages/editor/src/dom/range-with-region.test.ts`

선택한 범위에 든 접기 영역 누르기(UX T2). Vitest + happy-dom · 테스트 1개. 파일 전체가 확인하는 것: [[ux-decisions|UX T2]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3583 | 범위 전체를 끌고, 컨텍스트 메뉴에서도 범위가 그대로이며, 클릭하면 그 영역을 선택한다 | [[defects#BUG-29\|BUG-29]], [[ux-decisions\|UX T2]] |

^t-packages-editor-src-dom-range-with-region-test-ts

### [단위] `packages/editor/src/dom/styles.test.ts`

문서에 넣는 편집 영역의 CSS (03-editor 1). Vitest + happy-dom · 테스트 1개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3501 | 문서에 CSS를 <style> 요소 없이 한 번만 넣고, 쓰지 않는 것을 숨긴다 | - |

^t-packages-editor-src-dom-styles-test-ts

### [단위] `packages/editor/src/dom/system-clipboard.test.ts`

시스템 클립보드(03-editor 3.3). Vitest · 테스트 10개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0662 | 텍스트와 모델 JSON을 클립보드 항목 하나로 쓴다 | - |
| T-0663 | 사용자 정의 형식이 없는 브라우저는 텍스트만 받고, 이 탭에서 읽으면 모델을 그대로 찾는다 | - |
| T-0664 | 우리가 복사한 뒤 다른 곳에서 복사한 텍스트는 우리 모델 없이 텍스트로 읽힌다 | - |
| T-0665 | ClipboardItem이 없으면 일반 텍스트를 쓰고 읽는다 | - |
| T-0666 | 보안 컨텍스트 밖에서는(navigator.clipboard 없음) 사본을 메모리에 둔다 | - |
| T-0667 | 텍스트 없이 모델만 있는 항목은 텍스트가 없는 모델로 읽힌다 | - |
| T-0668 | 텍스트가 없는 복사는 빈 텍스트 항목을 쓴다 | - |
| T-0669 | 거절된 쓰기는 메모리에 사본을 지키고 이유를 기록한다 | - |
| T-0670 | 거절된 읽기는 메모리의 사본으로, 없으면 아무것도 아닌 것으로 대신하고 이유를 기록한다 | - |
| T-0671 | 쓰기 바로 뒤의 읽기는 쓴 것이 클립보드에 반영되기를 기다린다(`yyp`) | - |

^t-packages-editor-src-dom-system-clipboard-test-ts

### [단위] `packages/editor/src/dom/view-mode-drag.test.ts`

보기 모드에서 블록 끌기(UX SH7). Vitest + happy-dom · 테스트 1개. 파일 전체가 확인하는 것: [[ux-decisions|UX SH7]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3569 | 끌면 한 번 거절하고, 클릭이나 빈 캔버스에서는 알리지 않는다 | [[defects#BUG-30\|BUG-30]], [[ux-decisions\|UX SH7]] |

^t-packages-editor-src-dom-view-mode-drag-test-ts

### [단위] `packages/editor/src/dom/width-drag.test.ts`

다이어그램 오른쪽 가장자리의 폭 핸들(UX LT3), DOM 이벤트로. Vitest + happy-dom · 테스트 4개. 파일 전체가 확인하는 것: [[ux-decisions|UX LT3]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3125 | 오른쪽 가장자리 위에서는 커서가 크기 조절로 바뀌고, 끌면 다이어그램이 좁아지며, 놓으면 실행 취소 한 단계다 | [[ux-decisions\|UX LT3]] |
| T-3126 | 드래그는 최소 폭에서 멈추고, `Esc`를 누르면 폭이 되돌아간다 | [[ux-decisions\|UX LT3]] |
| T-3127 | 핸들을 더블 클릭하면 자동 폭으로 돌아간다 | [[ux-decisions\|UX LT3]] |
| T-3128 | 오버레이는 마우스를 올리면 그립을 흐린 색으로, 활성이면 가장자리와 함께 선택 색으로 그린다 | [[ux-decisions\|UX LT3]] |

^t-packages-editor-src-dom-width-drag-test-ts

### [단위] `packages/editor/src/input/drop-branch-edges.test.ts`

분기 라벨의 왼쪽 · 오른쪽 가장자리는 "그 옆에 새 분기"를 뜻한다(조작 규칙 7, M101 Q1). Vitest · 테스트 15개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2510 | 가장자리는 라벨의 4분의 1이고, 최소 8px 최대 16px다 | - |
| T-2511 | 가운데는 그대로다. 오른쪽에 새 분기를 만들거나 제어 블록이 감싼다 | - |
| T-2512 | 모든 아이콘에서 왼쪽 가장자리는 분기 앞, 오른쪽 가장자리는 분기 뒤다 | - |
| T-2513 | 가장자리에 아이콘을 드롭하는 것은 라벨 앞 또는 뒤의 키 조작과 같다 | [[01-requirements#^r-edit\|R-EDIT-11]] |
| T-3562 | 변에 놓은 뒤에 키로 했을 때와 같은 필드가 열린다 | [[01-requirements#^r-edit\|R-EDIT-11]] |
| T-2514 | 제어 블록은 새 분기에 들어가고 아무것도 감싸지 않는다 | - |
| T-2515 | 끈 블록은 그 쪽의 새 분기로 옮겨 가고, 실행 취소는 한 단계다 | - |
| T-2516 | 가장자리로 끈 범위는 통째로 들어간다 | - |
| T-2517 | default의 오른쪽 가장자리는 새 분기를 그 왼쪽에 두고, 그렇다고 알린다 | - |
| T-2518 | If에서는 어느 쪽 가장자리든 Case로 바꾸고, 그렇다고 알린다 | - |
| T-2519 | 병렬 블록은 분기의 양쪽 어느 쪽에나 새 분기를 얻는다 | - |
| T-2520 | 블록은 자기 분기나 자기가 품은 블록의 분기 옆에 드롭할 수 없다 | - |
| T-2521 | 빈 default 칸은 하나의 자리이고 가장자리가 없다 | - |
| T-2522 | 선은 새 분기를 만드는 가장자리에서 라벨과 열 위로 세워 그린다 | - |
| T-2523 | 블록의 위 띠는 x와 상관없이 여전히 블록 앞을 뜻한다 | - |

^t-packages-editor-src-input-drop-branch-edges-test-ts

### [단위] `packages/editor/src/input/drop-control-ends.test.ts`

여러 시퀀스의 끝이 한 아랫선에서 만나는 곳에 드롭(조작 규칙 7, UX DE2, M98). Vitest · 테스트 7개. 파일 전체가 확인하는 것: [[ux-decisions|UX DE2]], [[defects#BUG-23|BUG-23]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2473 | 분기의 마지막 블록 아래에서 가장 낮은 띠는 If 뒤이고, 그다음 띠는 블록 뒤다 | [[defects#BUG-23\|BUG-23]] |
| T-2474 | 빈 블록 아래에서 가장 낮은 띠는 If 뒤이고, 나머지는 여전히 빈 블록을 대신한다 | [[defects#BUG-23\|BUG-23]] |
| T-2484 | 두 끝이 만나는 빈 블록에서는 아래 띠만 가장 안쪽 블록 뒤이고, 가운데는 그 빈 블록을 대신한다 | [[defects#BUG-25\|BUG-25]] |
| T-2475 | 세 끝이 만나는 곳에서는 아래부터 띠마다 끝이 하나씩 더 안쪽이다 | [[defects#BUG-23\|BUG-23]] |
| T-2476 | 최상위 블록은 뺀다. 최상위 If로 끝나는 While 아래에서 가장 낮은 띠는 While 뒤다 | [[defects#BUG-23\|BUG-23]] |
| T-2477 | 아래 끝에 끝나는 제어 블록이 없는 블록은 아래 띠 하나를 그대로 둔다 | [[defects#BUG-23\|BUG-23]] |
| T-2478 | 반복 본문의 끝을 이루는 If 뒤에 드롭한 블록은 한 번에 그 자리로 옮겨진다 | [[defects#BUG-23\|BUG-23]] |

^t-packages-editor-src-input-drop-control-ends-test-ts

### [단위] `packages/editor/src/input/drop-empty-end.test.ts`

마지막 블록이 빈 블록일 때 다이어그램 본문의 끝, 그리고 다이어그램 아래 띠의 높이(BUG-24, M99). Vitest · 테스트 7개. 파일 전체가 확인하는 것: [[defects#BUG-24|BUG-24]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2479 | 빈 블록으로 끝나는 다이어그램 아래에서 드롭은 선과 함께 그 뒤에 놓이고, 빈 블록은 남는다 | - |
| T-2480 | 빈 블록 자체와 빈 블록뿐인 본문 아래에서도 드롭은 여전히 그 자리를 대신한다 | - |
| T-2481 | 선택이 없을 때 새 제어 블록과 붙여넣은 블록은 빈 마지막 블록 뒤에 들어간다(UX PS1) | - |
| T-2490 | 헤더 아래에서는 빈 첫 블록이 남고 드롭은 그 앞에 놓인다. 단 그것뿐이면 예외다 | - |
| T-2491 | 키와 툴바가 같다. 헤더를 선택하고 삽입하거나 붙여넣으면 빈 첫 블록 앞에 들어간다 | - |
| T-2482 | 열의 가장 아래 다이어그램 밑에서 띠는 종이 여백 전체다 | - |
| T-2483 | 두 다이어그램 사이에서 띠는 틈의 위쪽 절반이고, 아래쪽 절반은 아무것도 받지 않는다 | - |

^t-packages-editor-src-input-drop-empty-end-test-ts

### [단위] `packages/editor/src/input/drop-empty-space.test.ts`

빈 곳에 놓기(M105). Vitest · 테스트 13개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2600 | 모든 다이어그램에서 종이 여백보다 먼 곳이면 그림 바깥이라도 끄는 블록을 뺀다 | - |
| T-2601 | 다이어그램의 종이 여백 안에서 구역이 없는 곳은 지금처럼 놓을 수 없다 | - |
| T-2602 | 포인터 곁에 새 Method의 점선 상자를 한도 안의 크기로 보인다 | - |
| T-2603 | 툴바의 새 블록을 빈 곳에 놓으면 그 블록의 새 Method가 생긴다(M105 Q5) | - |
| T-2604 | 빈 공간에서 커서 곁 글이 놓은 결과(빼기, 새 Method)를 말하고, 드롭이 없으면 아무것도 말하지 않는다 | - |
| T-2605 | 오버레이는 점선 상자와 그 헤더 아래 점선을 그린다 | - |
| T-2606 | 블록은 있던 Method 바로 뒤의 새 Method로 가고, 호출 블록이 남으며, `m`처럼 이름 필드가 열린다 | - |
| T-2607 | 이름을 입력하면 호출 블록이 선택되고, 실행 취소 한 번에 블록이 제자리로 돌아온다 | - |
| T-2608 | Event나 헤더 없는 다이어그램에서 빼면 새 Method는 마지막 Method의 뒤이고, 고르는 목록은 뜨지 않는다 | - |
| T-2609 | 끌어 온 접기 영역은 `m`처럼 그 이름을 Method 이름으로 해서 빠진다 | - |
| T-2610 | 제어 블록은 Method의 맨 뒤의 새 Method에 들어가고, 그 이름 필드가 열린다 | - |
| T-2611 | 처리 블록이면 새 Method의 빈 블록이 그대로 그것이고, 이름 필드를 닫으면 그 블록이 선택되며 더 알리지 않는다 | - |
| T-2612 | Event만 있는 문서에서는 새 Method가 첫 Method다 | - |

^t-packages-editor-src-input-drop-empty-space-test-ts

### [단위] `packages/editor/src/input/drop-ends.test.ts`

다이어그램 본문의 맨 앞 · 맨 끝에 드롭(조작 규칙 7, M75 P2). Vitest · 테스트 11개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1502 | 마지막 블록이 %s인 다이어그램 아래에 놓으면 그 블록 안이 아니라 뒤에 들어간다 | - |
| T-1503 | 헤더의 아래 띠에 놓으면 첫 블록 %s 앞에 들어간다 | - |
| T-1504 | 띠는 정한 곳에서 끝난다: 다이어그램 옆 · 띠 아래 · 안쪽에서는 아무것도 바뀌지 않는다 | - |
| T-1505 | 이미 그 끝에 있는 블록을 끌면 그 자리에 놓이지 않고, 다른 블록은 옮겨진다 | - |
| T-1506 | 헤더 없는 다이어그램에는 맨 끝 띠만 있고, 빈 본문은 빈 블록으로 드롭을 받는다 | - |
| T-1507 | 접기 영역이 접혔든 펴졌든, 본문 끝에 넣은 새 블록은 그 영역 밖에 놓인다 | - |
| T-1508 | 맨 끝 띠는 다른 다이어그램에 닿지 않는다 | - |
| T-1509 | 펴 보인 호출 블록 아래에 놓으면 펴 보인 내용 안이 아니라 호출 블록 뒤에 들어간다 | - |
| T-1600 | 그 띠는 호출 블록 앞으로 드롭을 받고 감싸지 않으며, 선은 테두리 바로 밖에 그린다 | - |
| T-1601 | 상자 안의 아래 띠는 호출 블록 뒤로 드롭을 받고, 안에 펴 보인 블록은 아무것도 받지 않는다 | - |
| T-1602 | 드래그한 호출 블록은 자기 띠나 아래에 드롭하지 않는다 | - |

^t-packages-editor-src-input-drop-ends-test-ts

### [단위] `packages/editor/src/input/drop-fold-leave.test.ts`

접기 영역의 가장자리 블록을 밖으로 끌기(조작 규칙 7, M101 C2). Vitest · 테스트 6개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2497 | 이름 띠에 드롭한 첫 블록과 아래 띠에 드롭한 마지막 블록은 영역을 나가고 순서를 지킨다 | - |
| T-2498 | 가장자리의 범위도 함께 나가고, 실행 취소 한 단계 뒤에는 끌던 것이 선택된다 | - |
| T-2499 | 둘러싼 영역의 가장자리에서 밖으로 끈 영역은 통째로 나간다 | - |
| T-2500 | 영역이 함께 끝나는 곳에서는 가장 안쪽 영역을 먼저 나가고, 바깥 영역은 자기 아래 띠로 나간다 | - |
| T-2501 | 아무것도 바꾸지 않는 것은 계속 거부한다. 영역 전체나 그 블록 전부를 그 옆으로 끄는 경우다 | - |
| T-2502 | 가장자리를 넘어 영역 안으로 걸친 블록도 같은 순서로 함께 나간다 | - |

^t-packages-editor-src-input-drop-fold-leave-test-ts

### [단위] `packages/editor/src/input/drop-fold-stack.test.ts`

열린 접기 영역이 제어 블록의 아래에서 끝나는 곳에 드롭(조작 규칙 7, UX DE2, M101 C1). Vitest · 테스트 5개. 파일 전체가 확인하는 것: [[ux-decisions|UX DE2]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2492 | 마지막 블록 아래에서 아래부터 차례로 영역 뒤, 영역의 안쪽 끝, 블록 뒤다 | - |
| T-2493 | 마지막 블록과 영역의 마지막 블록 사이의 제어 블록은 각각 띠를 하나씩 받고, 안쪽부터다 | - |
| T-2494 | 영역과 함께 끝나는 제어 블록이 아닌 것은 가장자리를 전과 같이 유지한다 | - |
| T-2495 | 이름 띠를 끄면 영역이 없다. 블록 자신의 끝만 남는다 | - |
| T-2496 | 같은 블록에서 끝나는 영역들은 가장 안쪽 영역의 가장자리가 겹에 들어간다 | - |

^t-packages-editor-src-input-drop-fold-stack-test-ts

### [단위] `packages/editor/src/input/drop-folded-rows.test.ts`

접힌 줄에 드롭(조작 규칙 7, M101 Q2). Vitest · 테스트 12개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2525 | 위쪽 절반은 접힌 블록의 시작, 아래쪽 절반은 끝이다 | - |
| T-2526 | 줄의 위 또는 아래 가장자리에 선으로 그리고, 감싸지 않는다 | - |
| T-2527 | 새 블록이 들어가고 본문이 펴지며, 선택되고 입력 칸이 열린다. 실행 취소는 한 단계다 | - |
| T-2528 | 모든 아이콘에서 그 줄을 선택하고 키로 삽입하는 것과 같다 | - |
| T-2529 | 접힌 줄에서 키로 삽입하면 펴지고, 실행 취소 한 단계로 되돌아간다 | - |
| T-2530 | 접힌 줄에서 키로 붙여넣어도 펴진다 | - |
| T-2531 | 끈 블록은 그 끝에 옮겨 넣고 본문을 편다 | - |
| T-2532 | 접힌 분기도 같은 방식으로 펴고, 다른 분기는 그대로 둔다 | - |
| T-2533 | 접힌 줄은 자기 자신에게도, 끌고 있는 것 안으로도 드롭되지 않는다 | - |
| T-2534 | 펼친 호출 블록의 접힌 줄은 여전히 드롭을 받지 않는다(C5) | - |
| T-2535 | 빈 블록 하나뿐인 본문은 키 조작과 같다. 처리 블록이면 그 옆에 놓이고, 다른 블록이면 그 자리를 대신한다 | - |
| T-2536 | 접힌 영역의 칸은 여전히 영역 옆이고, 아무것도 펴지 않는다 | - |

^t-packages-editor-src-input-drop-folded-rows-test-ts

### [단위] `packages/editor/src/input/drop-folds.test.ts`

접기 영역 옆에 드롭(조작 규칙 7, M86). Vitest · 테스트 13개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1585 | 펼친 접기 영역의 이름 띠에서는 드롭이 그 앞, 그 밖에 가고, 삼각형은 아무것도 받지 않는다 | - |
| T-1586 | 펼친 접기 영역 안의 아래 띠에서는 마지막 블록 위로, 그 밖의 뒤에 드롭한다 | - |
| T-1587 | 중첩된 접기 영역의 아래 띠가 겹치는 곳에서는 가장 안쪽이 이기고, 바깥 것은 여전히 블록을 안으로 받는다 | - |
| T-1588 | 접힌 칸은 위쪽 반에서 그 앞에, 아래쪽 반에서 그 뒤에, 그 밖으로 드롭을 받는다 | - |
| T-1589 | 접기 영역 안의 블록 사이와 안쪽 맨 앞에서는 드롭이 전처럼 안에 머문다 | - |
| T-1590 | 펼친 접기 영역 안의 마지막 블록 뒤에서는 선을 그 테두리 안쪽에 그린다 | - |
| T-1591 | 이름 띠를 숨긴 접기 영역은 드롭 대상이 아니다 | - |
| T-1592 | 접기 영역 안의 블록은 가장자리에서 영역을 떠나고, 드래그한 블록이 담은 접기 영역은 그 띠에 드롭을 받지 않는다 | - |
| T-1593 | 아래 띠 바로 위의 띠는 안쪽 끝을 뜻한다: 마지막 블록 뒤, 안쪽, 감싸지 않음 | - |
| T-1595 | 중첩된 접기 영역에서는 그 점을 담은 가장 안쪽 것이 안쪽 끝을 가지며, 드롭한 것은 그 접기 영역과 둘러싼 접기 영역들에 든다 | - |
| T-1596 | 안쪽 끝에 있거나 그것을 담은 드래그한 블록은 그곳에 드롭하지 않는다 | - |
| T-1597 | 드래그한 접기 영역은 블록의 규칙대로 드롭하고 그 블록들과 함께 이동하며, 실행 취소 한 단계다 | - |
| T-1598 | 드래그한 접기 영역은 자기 위 · 자기 안 · 그 안의 접기 영역 위에 드롭하지 않는다 | - |

^t-packages-editor-src-input-drop-folds-test-ts

### [단위] `packages/editor/src/input/drop-labels.test.ts`

분기 라벨 위의 드롭은 그 분기에 대한 드롭이다(조작 규칙 7, UX BL5). Vitest · 테스트 8개. 파일 전체가 확인하는 것: [[ux-decisions|UX BL5]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1855 | 제어 블록 아이콘은 그 분기의 블록만 감싼다 | [[01-requirements#^r-edit\|R-EDIT-09]] |
| T-1856 | 처리 · 탈출 블록 아이콘은 옆의 새 분기에 들어가며, 실행 취소 한 단계다 | - |
| T-1857 | 드래그한 블록은 옆의 새 분기로 이동한다 | [[01-requirements#^r-edit\|R-EDIT-09]] |
| T-1858 | If는 새 분기가 든 Case가 되고, 상태 표시줄이 그렇게 알린다 | - |
| T-1859 | default 옆에서는 새 분기가 그 왼쪽에 생기고, 그렇게 알린다 | - |
| T-1860 | 병렬 처리 블록에는 새 분기가 생기고, 위쪽 띠는 여전히 그 블록 앞을 뜻한다 | - |
| T-1861 | If의 머리는 여전히 전체를 감싸며, 자기 분기 옆에는 둘 수 없다 | - |
| T-2106 | Case나 그것을 담은 블록은 자기 자신의 빈 default 칸에 놓이지 않는다 | - |

^t-packages-editor-src-input-drop-labels-test-ts

### [단위] `packages/editor/src/input/hit-shown.test.ts`

접힌 것, 접기 영역, 펴 보인 호출 블록에서 클릭이 가리키는 것과 오버레이가 두르는 것 (03-editor 3.1, 조작 규칙 4). Vitest · 테스트 4개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1110 | hit: 펼침 삼각형이 띠보다 먼저이고, 띠는 접기 영역을, 접힌 줄은 그 분기를 선택한다 | - |
| T-1111 | hit: 펴 보인 블록은 보이는 대로 선택하고, 띠는 호출 블록을 선택한다 | - |
| T-1362 | 펴 보인 호출 블록 안의 분기 라벨을 클릭하면 그 라벨이 선택된다 | [[01-requirements#^r-edit\|R-EDIT-15]] |
| T-1112 | overlay: 펼침 삼각형은 편집 레이어에만 그리고, 저장되는 렌더링 결과에는 없다 | - |

^t-packages-editor-src-input-hit-shown-test-ts

### [단위] `packages/editor/src/input/hit-test.test.ts`

클릭이 맞는 위치(03-editor 3.1) · 드롭 위치(03-editor 3.2) · 다이어그램 헤더. Vitest · 테스트 13개. 파일 전체가 확인하는 것: [[01-requirements#^r-blk|R-BLK-10]], [[01-requirements#^r-blk|R-BLK-11]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0230 | 처리 블록을 클릭하면 그 블록에 맞는다 | [[01-requirements#^r-edit\|R-EDIT-01]] |
| T-0231 | 분기 라벨의 줄이 그것을 둘러싼 조건 칸보다 먼저 맞는다 | [[01-requirements#^r-edit\|R-EDIT-12]] |
| T-0232 | 03-editor 3.1: 클릭 영역이 없는 반복의 띠는 그 반복에 맞는다 | - |
| T-0233 | Case의 빈 default 칸에 클릭이 맞는다 | [[ux-decisions\|UX CD1]] |
| T-0234 | 03-editor 3.1: 다이어그램 밖에서는 아무것에도 맞지 않는다 | - |
| T-0235 | 블록 사이에 8px 띠가 있고, 나머지는 블록 위다 | [[01-requirements#^r-edit\|R-EDIT-09]] |
| T-0236 | 블록 위에 드롭한 새 제어 블록은 그 블록을 감싸고, 처리 블록은 뒤에 간다 | [[01-requirements#^r-edit\|R-EDIT-09]] |
| T-0237 | 선택한 블록 가운데 하나에서 하면 선택 전체를 감싼다 | [[01-requirements#^r-edit\|R-EDIT-09]] |
| T-0238 | 드래그하는 블록은 블록 사이로, 제어 블록 안으로도 간다 | [[01-requirements#^r-edit\|R-EDIT-09]] |
| T-0239 | 빈 블록은 드롭한 것을 통째로 받고, 드래그하는 블록 안에는 아무것도 드롭되지 않는다 | [[01-requirements#^r-edit\|R-EDIT-09]] |
| T-0241 | 헤더를 클릭하면 헤더에 맞고 헤더가 선택된다 | [[01-requirements#^r-blk\|R-BLK-10]] |
| T-0242 | 시각 디자인 7.1: 선택한 헤더는 통째로 테두리를 두르고, 그 위에는 아무것도 드롭되지 않는다 | - |
| T-0243 | 03-editor 3.4: 헤더 이름의 입력란은 헤더 안에 있다 | - |

^t-packages-editor-src-input-hit-test-test-ts

### [단위] `packages/editor/src/input/keys.test.ts`

키 읽기(03-editor 4) · 키 힌트의 둘째 키. Vitest · 테스트 13개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0244 | 03-editor 4: 문자를 위치로 읽어서, 한글 입력 중에도 같은 키가 된다 | - |
| T-0245 | 08-keymap: 기호, 이름 있는 키, 조합 키만 누른 것 | - |
| T-0246 | 조합의 첫 키는 기다리고, 둘째 키가 명령을 실행한다(UX K1) | [[01-requirements#^r-edit\|R-EDIT-04]] |
| T-0247 | 조합을 잇지 않는 키나 `Esc`는 그 조합을 취소한다 | [[ux-decisions\|UX K1]] |
| T-0248 | 08-keymap: 분기 라벨을 선택한 동안 `o` · `O` · `x`는 분기에 듣는다 | - |
| T-0249 | 08-keymap: `a p` · `A p`는 `o` · `O`처럼 처리 블록을 삽입한다 | - |
| T-0250 | 08-keymap: 범위(`v`)에서 `d`는 바로 잘라내고, `s`는 종류를 기다린다 | - |
| T-0251 | 03-editor 4: 키 표는 명령마다 보일 키를 준다 | - |
| T-2310 | 키 표에서 키와 맥락이 같은 바인딩은 둘 이상 없다 | [[03-quality-attribute-scenarios#1. 목록\|QA-12]] |
| T-2907 | 둘째 키에는 키 힌트의 줄을 옮기고 실행하는 `h` · `j` · `k` · `l` · 화살표 · `Enter`가 없다 | [[ux-decisions\|UX K1]] |
| T-2908 | Case는 `a s` · `A s` · `s s`이고, 그 뒤의 `k`는 없는 키다 | [[ux-decisions\|UX K1]] |
| T-3525 | 블록 종류의 줄은 툴바 순서이고 Try가 맨 끝이다. 다른 줄은 키 순서다 | [[ux-decisions\|UX MI1]] |
| T-2909 | 키 힌트의 줄은 그 모드와 선택에서 실행되는 둘째 키를 모은 것이다 | [[ux-decisions\|UX K1]] |

^t-packages-editor-src-input-keys-test-ts

### [단위] `packages/editor/src/navigation/extend-selection.test.ts`

접힌 것을 지나거나 접기 영역에서 시작해 범위 넓히기(R-EDIT-05, UX T2, UM2). Vitest · 테스트 15개. 파일 전체가 확인하는 것: [[01-requirements#^r-edit|R-EDIT-05]], [[ux-decisions|UX T2]], [[ux-decisions|UX UM2]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3550 | Shift+↓와 Shift+↑가 접힌 영역을 통째로 담고, 삭제도 그렇다 | [[defects#BUG-29\|BUG-29]] |
| T-3551 | 가장 바깥의 접힌 영역이 기준이고, 펼친 영역은 블록 하나씩 지나간다 | [[defects#BUG-29\|BUG-29]] |
| T-3552 | 접힌 반복 본문은 한 행이라, 그 안에서 범위가 늘거나 줄지 않는다 | - |
| T-3553 | Shift+화살표가 영역 전체와 그 옆 블록을 선택한다 | [[01-requirements#^r-edit\|R-EDIT-05]] |
| T-3554 | 접힌 영역까지 다시 줄이면 그 영역을 선택한다 | [[01-requirements#^r-edit\|R-EDIT-05]] |
| T-3555 | 접기 영역에서 v로 시작하고 j k로 넓힌다 | [[01-requirements#^r-edit\|R-EDIT-05]] |
| T-3556 | 나란한 두 영역이 한 범위로 이어지고, 바깥 접기 영역으로 묶인다 | [[01-requirements#^r-edit\|R-EDIT-05]] |
| T-3557 | 펴 보인 호출 블록 안에서도 그 자리의 접기 영역이 똑같이 넓혀진다 | [[01-requirements#^r-edit\|R-EDIT-05]] |
| T-3576 | 접힌 영역에서 범위 선택을 마치면 그 안의 보이지 않는 블록이 아니라 그 영역을 선택한다 | [[defects#BUG-29\|BUG-29]] |
| T-3577 | 펼친 접기 영역에서 시작한 범위는 언제나 그 전체를 담는다 | [[01-requirements#^r-edit\|R-EDIT-05]] |
| T-3578 | 한쪽이 다른 쪽 안에 있으면 Shift+클릭이 둘 다 담는다 | [[01-requirements#^r-edit\|R-EDIT-05]] |
| T-0264 | 더 깊은 곳을 `Shift`+클릭하면 가장 가까운 공통의 줄까지 넓힌다(ADR-0008) | [[01-requirements#^r-edit\|R-EDIT-05]] |
| T-0265 | 다른 다이어그램을 `Shift`+클릭하면 그 블록만 선택한다 | [[01-requirements#^r-edit\|R-EDIT-05]] |
| T-0266 | `Shift`+`↓`는 한 부모 아래에 머문다 | [[01-requirements#^r-edit\|R-EDIT-05]] |
| T-0679 | 블록 범위가 아닌 선택에서 `Shift`+클릭하면 그 블록만 선택한다 | [[01-requirements#^r-edit\|R-EDIT-05]] |

^t-packages-editor-src-navigation-extend-selection-test-ts

### [단위] `packages/editor/src/navigation/navigate.test.ts`

키보드 이동(03-editor 2.2). Vitest · 테스트 17개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0252 | `↓`는 렌더링된 순서로 가되 옆 분기로는 들어가지 않는다 | [[01-requirements#^r-edit\|R-EDIT-03]] |
| T-0253 | 아래에 아무것도 없을 때 `↓`는 이 블록을 담은 블록을 선택하고, 맨 위에서는 그대로다 | [[ux-decisions\|UX ND1]] |
| T-0254 | 분기의 첫 블록에서 `↑`는 그 라벨을, 그다음 If를 선택한다(UX Q10) | [[01-requirements#^r-edit\|R-EDIT-03]] |
| T-0255 | If 아래에서 `↑`는 그 If의 가장 왼쪽 분기의 맨 아래로 간다 | [[01-requirements#^r-edit\|R-EDIT-03]] |
| T-0256 | `←` · `→`는 분기를 건너다가 If를 떠난다(UX Q11) | [[01-requirements#^r-edit\|R-EDIT-03]] |
| T-0257 | 분기 라벨에서 `←` · `→`는 다음 라벨로, `↓`는 분기 안으로 간다 | [[01-requirements#^r-edit\|R-EDIT-03]] |
| T-0258 | `Ctrl`+`↑` · `↓`는 제어 블록을 블록 하나로 다룬다 | [[01-requirements#^r-edit\|R-EDIT-03]] |
| T-0259 | `Ctrl`+`←` · `→`는 옆 분기로, 분기 밖에서는 위와 아래로 간다 | [[01-requirements#^r-edit\|R-EDIT-03]] |
| T-0260 | `gg` · `G`는 다이어그램의 첫 블록과 마지막 블록을 선택한다 | [[01-requirements#^r-edit\|R-EDIT-03]] |
| T-0261 | `[[` · `]]`는 옆 다이어그램으로 간다(있으면) | [[01-requirements#^r-edit\|R-EDIT-03]] |
| T-0262 | 조작 규칙 2: 선택한 것이 없으면 이동 키는 마지막에 선택한 블록에서 시작한다 | - |
| T-0263 | Case의 빈 default 칸에는 마지막 분기에서 간다 | [[ux-decisions\|UX CD1]] |
| T-0672 | 조작 규칙 2: 헤더에서 방향키가 아닌 키 | - |
| T-0673 | 03-editor 2.2: 분기 라벨에서 단위 키는 그 If 블록에서, 분기 키는 그 분기에서 출발한다 | - |
| T-0674 | 03-editor 2.2: 다이어그램의 맨 위에서 `{`는 그대로이고, 블록 안에서는 담은 블록으로 간다 | - |
| T-0675 | 빈 default 칸에서 Case 뒤에 아무것도 없으면 `→`는 그대로이고, `Ctrl`+`←`는 마지막 분기로 간다 | [[ux-decisions\|UX CD1]] |
| T-0799 | 분기 라벨에서 `Ctrl`+`→`는 If · Case 블록에서 출발하지 않고 그 If · Case의 다음 분기로 간다 | [[defects#BUG-12\|BUG-12]] |

^t-packages-editor-src-navigation-navigate-test-ts

### [단위] `packages/editor/src/session/after.test.ts`

명령 뒤에 오는 것(조작 규칙 C3 · C4, ADR-0056). Vitest · 테스트 5개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2408 | 따로 정하지 않으면 명령이 건드린 것을 선택하고, `created`는 그 필드를 열며, 텍스트가 없는 종류는 그 본문의 빈 블록을 선택한다 | [[03-quality-attribute-scenarios#1. 목록\|QA-22]] |
| T-2409 | `keep`은 선택을 그대로 두고, 선택이 변경과 함께 사라지면 건드린 것을 선택한다 | [[03-quality-attribute-scenarios#1. 목록\|QA-22]] |
| T-2410 | 필드가 열린 동안 다른 실행 취소 단계가 생기면 텍스트는 별도 단계가 되고, 없으면 필드를 연 단계에 합쳐진다 | [[03-quality-attribute-scenarios#1. 목록\|QA-22]] |
| T-2411 | 호출을 쓴 이름으로 바꾼 뒤 입력한 이름은 그 변경과 한 단계이고, 실행 취소 한 번으로 Method가 돌아온다 | [[03-quality-attribute-scenarios#1. 목록\|QA-22]], [[ux-decisions\|UX UN4]] |
| T-2412 | 빈 default 칸의 필드를 닫아도 다른 곳으로 옮긴 선택은 유지된다 | [[03-quality-attribute-scenarios#1. 목록\|QA-22]] |

^t-packages-editor-src-session-after-test-ts

### [단위] `packages/editor/src/session/comments.test.ts`

Comments in the editor (R-BLK-17, R-LAY-12, study M128). Vitest · 테스트 16개. 파일 전체가 확인하는 것: [[01-requirements#^r-blk|R-BLK-17]], [[01-requirements#^r-lay|R-LAY-12]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-4045 | gc and Shift+F2 open the comment of the block; typing sets it in one undo step | [[01-requirements#^r-blk\|R-BLK-17]] |
| T-4046 | an empty comment goes away, and one left empty changes nothing | [[01-requirements#^r-blk\|R-BLK-17]] |
| T-4047 | a comment being added has its line at once, and gives it back when left empty | [[01-requirements#^r-blk\|R-BLK-17]] |
| T-4048 | M128 Q2: Tab goes from the text to the comment and back, and both are one undo step | - |
| T-4049 | M128 Q2: Tab goes through the fields of a call block, then to its comment | - |
| T-4050 | a header gives its diagram the comment; without a header the whole body does | [[01-requirements#^r-blk\|R-BLK-17]] |
| T-4051 | branches, fold regions and a part of the blocks refuse with their own words | [[01-requirements#^r-blk\|R-BLK-17]] |
| T-4052 | the command takes comments out of the drawing and back, each an undo step | [[01-requirements#^r-lay\|R-LAY-12]] |
| T-4053 | M128: editing a comment while they are off shows them again and says so, in one undo step | - |
| T-4067 | M128 Q2: Tab from a text to its comment while they are off is one undo step too | - |
| T-4054 | comments go on and off while view only, and are not edited | [[01-requirements#^r-lay\|R-LAY-12]] |
| T-4073 | they become the comment of the block when the field closes, in one undo step | [[01-requirements#^r-blk\|R-BLK-17]] |
| T-4074 | the mark of the language works like //, and a mark alone or in a line does not | [[01-requirements#^r-blk\|R-BLK-17]] |
| T-4075 | comment lines that were in the text already stay there when other lines change | [[01-requirements#^r-blk\|R-BLK-17]] |
| T-4076 | while typing nothing moves; with comments off they are shown again in the same step | [[01-requirements#^r-blk\|R-BLK-17]] |
| T-4055 | copied text has the comment above its block, behind the mark of the language | [[01-requirements#^r-blk\|R-BLK-17]] |

^t-packages-editor-src-session-comments-test-ts

### [단위] `packages/editor/src/session/diagram-keys.test.ts`

포인터 없이 바꾸는 다이어그램의 폭과 위치(UX UM2, 시안 M121). Vitest · 테스트 5개. 파일 전체가 확인하는 것: [[ux-decisions|UX UM2]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3571 | <와 >가 다이어그램 안의 무엇을 선택했든 폭을 8px씩 바꾼다 | [[01-requirements#^r-nfr\|R-NFR-05]] |
| T-3572 | <는 가장 좁은 폭에서 멈추고 알린다 | [[01-requirements#^r-nfr\|R-NFR-05]] |
| T-3573 | 수동 배치로는 모든 다이어그램을 그려진 자리에 두고, 되돌리기 한 번으로 돌아온다 | [[01-requirements#^r-nfr\|R-NFR-05]] |
| T-3574 | 수동 배치에서 본문 전체를 선택하고 Alt+화살표를 누르면 헤더 없는 다이어그램이 옮겨진다 | [[01-requirements#^r-nfr\|R-NFR-05]] |
| T-3575 | 헤더 있는 다이어그램의 본문 전체는 전과 같이 블록으로 다룬다 | [[01-requirements#^r-nfr\|R-NFR-05]] |

^t-packages-editor-src-session-diagram-keys-test-ts

### [단위] `packages/editor/src/session/diagram-position.test.ts`

다이어그램 옮기기 (UX DG1, ADR-0066). Vitest · 테스트 6개. 파일 전체가 확인하는 것: [[ux-decisions|UX DG1]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3163 | 끄는 동안은 자리를 미리 그리기만 하고 문서는 바꾸지 않는다 | [[ux-decisions\|UX DG1]] |
| T-3164 | 놓으면 모든 자리를 실행 취소 한 단계로 정하고, 실행 취소하면 자동 배치로 돌아간다 | [[ux-decisions\|UX DG1]] |
| T-3165 | 취소하거나 시작한 곳에서 놓으면 실행 취소 단계 없이 문서를 다시 그린다 | [[ux-decisions\|UX DG1]] |
| T-3166 | 다른 다이어그램 위에 놓으면 그것을 밀어내고, 잡은 다이어그램은 제자리에 있다 | [[ux-decisions\|UX DG1]] |
| T-3167 | 자동 배치로는 자리를 한 단계로 없애고, 이미 자동이면 거절한다 | [[ux-decisions\|UX DG1]] |
| T-3168 | 수동 배치에서 헤더의 Alt+방향키는 다이어그램을 8px 옮기고, 아니면 순서를 바꾼다 | [[ux-decisions\|UX DG1]] |

^t-packages-editor-src-session-diagram-position-test-ts

### [단위] `packages/editor/src/session/diagram-width.test.ts`

가장자리를 끌어 다이어그램의 폭 정하기(UX LT3). Vitest · 테스트 6개. 파일 전체가 확인하는 것: [[ux-decisions|UX LT3]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3119 | 드래그하는 동안 폭을 미리 보이고, 문서는 바꾸지 않는다 | [[ux-decisions\|UX LT3]] |
| T-3120 | 놓으면 실행 취소 한 단계로 폭이 정해지고, 실행 취소하면 자동 폭으로 돌아간다 | [[ux-decisions\|UX LT3]] |
| T-3121 | 드래그를 취소하거나 같은 폭에서 놓으면 단계 없이 문서대로 다시 그린다 | [[ux-decisions\|UX LT3]] |
| T-3122 | 폭을 정한 다이어그램에서 입력하면 넓어지는 대신 그 안에서 줄바꿈한다(UX LT2) | [[ux-decisions\|UX LT3]] |
| T-3123 | "자동 폭으로"는 정한 폭을 없애고, 정한 폭이 없으면 거절한다 | [[ux-decisions\|UX LT3]] |
| T-3124 | 최소 폭에서 드래그가 멈추고, 보기 전용 문서는 미리 보이지 않는다 | [[ux-decisions\|UX LT3]] |

^t-packages-editor-src-session-diagram-width-test-ts

### [단위] `packages/editor/src/session/esc-parent.test.ts`

Esc는 누를 때마다 한 단계 바깥, 선택한 것을 담은 블록을 선택한다(UX ES1). Vitest · 테스트 8개. 파일 전체가 확인하는 것: [[ux-decisions|UX ES1]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2540 | Esc를 누를 때마다 한 단계 바깥으로, 그다음 본문 전부로 가고, 그 뒤 Esc 두 번에 선택이 풀린다 | [[ux-decisions\|UX ES1]] |
| T-2541 | 분기 라벨, 빈 default 칸, 영역은 그것을 담은 것으로 간다 | [[ux-decisions\|UX ES1]] |
| T-2542 | 텍스트 편집을 마친 Esc 바로 다음의 Esc는 알리기만 한다 | [[ux-decisions\|UX ES1]] |
| T-2543 | 사이에 다른 키를 누르면 Esc를 처음부터 센다 | [[ux-decisions\|UX ES1]] |
| T-2544 | 명령은 담은 블록을 선택하고, 없으면 없다고 알린다 | [[ux-decisions\|UX ES1]] |
| T-2547 | 맨 바깥에서는 본문 전부, 그다음 헤더로 가고, 헤더에서는 Esc 두 번에 선택이 풀린다 | [[ux-decisions\|UX ES1]] |
| T-2548 | 본문이 블록 하나이면 바로 헤더로 간다 | [[ux-decisions\|UX ES1]] |
| T-2545 | 이름 띠가 보이는 펴진 접기 영역 안에서 Esc는 그 영역을 선택한다 | [[ux-decisions\|UX ES1]] |

^t-packages-editor-src-session-esc-parent-test-ts

### [단위] `packages/editor/src/session/key-hint-move.test.ts`

키 힌트의 줄 고르기(08-keymap, UX K1). Vitest · 테스트 9개. 파일 전체가 확인하는 것: [[ux-decisions|UX K1]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2900 | `j` / `↓`는 맨 위 줄부터, `k` / `↑`는 맨 아래 줄부터 고르고, 둘 다 끝에서 순환한다 | [[ux-decisions\|UX K1]] |
| T-2901 | 0.4초 전에 누른 이동 키는 키 힌트를 바로 띄운다. 키 힌트를 끈 설정에서도 같다 | [[ux-decisions\|UX K1]] |
| T-2902 | `Enter`는 고른 줄을 그 둘째 키처럼 실행한다. Case는 `a s`이고, 처음에는 고른 줄이 없다 | [[ux-decisions\|UX K1]] |
| T-2903 | `Enter`는 선택을 따른다: 헤더에서 `d`는 잘라내기가 아니라 헤더의 줄을 보인다 | [[ux-decisions\|UX K1]] |
| T-2904 | 고른 줄 없는 `Enter`는 전처럼 그만두기다. `Esc`와 맞지 않는 키도 그만두기다 | [[ux-decisions\|UX K1]] |
| T-3523 | `h` `l` `←` `→`는 키 힌트와 고른 줄을 그대로 두고, `j`처럼 힌트를 바로 띄운다 | [[ux-decisions\|UX MI2]] |
| T-3524 | `A` 뒤에 `Shift`를 떼지 않아도 줄을 똑같이 옮긴다 | [[ux-decisions\|UX MI2]] |
| T-2905 | 영역 선택에서도 `s`는 기다린다: `j` / `k`는 줄을 옮기고 `Enter`는 범위를 감싸며, `s` 없는 `j`는 여전히 범위를 넓힌다 | [[ux-decisions\|UX K1]] |
| T-2906 | 포인터를 올리면 줄을 고르고 클릭하면 실행한다. 기다리는 키가 없으면 둘 다 무시한다 | [[ux-decisions\|UX K1]] |

^t-packages-editor-src-session-key-hint-move-test-ts

### [단위] `packages/editor/src/session/key-pending.test.ts`

두 키 조합 대기와 Esc의 경계(UX K1, ES1), 실제 편집기의 키로. Vitest + happy-dom · 테스트 4개. 파일 전체가 확인하는 것: [[ux-decisions|UX K1]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3617 | 키 힌트가 나오기 전에 끝난 대기는 나중에 힌트를 보이지 않고, 새 대기는 시간을 처음부터 센다 | [[ux-decisions\|UX K1]] |
| T-3618 | Esc 두 번 사이에 다른 키를 누르면 처음부터 다시 센다 | [[ux-decisions\|UX ES1]] |
| T-3619 | V는 v처럼 영역 선택을 시작하고 끝낸다 | [[01-requirements#^r-edit\|R-EDIT-04]] |
| T-3620 | 텍스트 편집을 끝낸 Esc 바로 다음의 Esc는 한 번 알리기만 한다 | [[ux-decisions\|UX ES1]] |

^t-packages-editor-src-session-key-pending-test-ts

### [단위] `packages/editor/src/session/last-selected.test.ts`

선택을 해제한 뒤 이동 키가 시작하는 곳(상호작용 규칙, UX UM2). Vitest · 테스트 3개. 파일 전체가 확인하는 것: [[ux-decisions|UX UM2]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3558 | 분기 라벨, 접기 영역, 펴 보인 호출 안의 블록이 다시 선택된다 | [[01-requirements#^r-edit\|R-EDIT-03]] |
| T-3559 | 선택한 것이 없으면 마지막에 해제한 라벨이나 영역의 다이어그램에 블록이 들어간다 | - |
| T-3579 | 더는 그려지지 않는 접기 영역은 그 블록들로, 접혀 있으면 그것이 든 접힌 칸으로 돌아간다 | [[01-requirements#^r-edit\|R-EDIT-03]] |

^t-packages-editor-src-session-last-selected-test-ts

### [단위] `packages/editor/src/session/preview-editing.test.ts`

인라인 편집기가 열린 동안 다이어그램이 입력한 텍스트에 맞춰 넓어진다(UX LT2). Vitest · 테스트 5개. 파일 전체가 확인하는 것: [[ux-decisions|UX LT2]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3092 | 긴 텍스트를 입력하면 블록과 다이어그램이 넓어지고, 문서는 바꾸지 않는다 | [[ux-decisions\|UX LT2]] |
| T-3093 | 텍스트를 확정하면 실행 취소 한 단계가 되고, 미리 보던 레이아웃이 그대로 쓰인다 | [[ux-decisions\|UX LT2]] |
| T-3094 | 연 때와 같은 텍스트로 닫으면 문서대로 다시 그린다 | [[ux-decisions\|UX LT2]] |
| T-3095 | 이름이 중복되는 헤더는 마지막 렌더링을 유지하고, 닫으면 문서대로 다시 그린다 | [[ux-decisions\|UX LT2]] |
| T-3096 | 빈 default 칸은 미리 보이지 않는다 | [[ux-decisions\|UX LT2]] |

^t-packages-editor-src-session-preview-editing-test-ts

### [단위] `packages/editor/src/session/same-names.test.ts`

이름이 같은 헤더(BUG-20, ADR-0068). Vitest · 테스트 5개. 파일 전체가 확인하는 것: [[defects#BUG-20|BUG-20]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3982 | 이름이 중복된 파일을 열면 경고하고 그 헤더 모두에 표시하며, 파일은 바꾸지 않는다 | [[defects#BUG-20\|BUG-20]], [[01-requirements#^r-blk\|R-BLK-11]] |
| T-3983 | 이름을 바꾸면 경고와 표시가 사라지고, 실행 취소하면 다시 나온다 | [[defects#BUG-20\|BUG-20]] |
| T-3984 | 오버로딩이 없는 언어로 바꾸면 이름이 중복되고, 바꾸는 것은 거절하지 않는다 | [[defects#BUG-20\|BUG-20]], [[01-requirements#^r-lay\|R-LAY-06]] |
| T-3985 | 편집할 수 없는 문서에는 경고도 표시도 없고, 편집할 수 있게 되면 나온다 | [[defects#BUG-20\|BUG-20]] |
| T-3986 | 닫은 경고는 다른 이름이 새로 중복되지 않는 한 다시 나오지 않고, 열려 있는 경고는 남은 이름만 센다 | [[defects#BUG-20\|BUG-20]], [[ux-decisions\|UX NT2]] |

^t-packages-editor-src-session-same-names-test-ts

### [단위] `packages/editor/src/session/undo-selection.test.ts`

선택한 것을 다시 접는 실행 취소 · 다시 하기 뒤에 선택되는 것(BUG-54). Vitest · 테스트 5개. 파일 전체가 확인하는 것: [[defects#BUG-54|BUG-54]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3967 | 다시 접힌 접기 영역 안의 블록 선택은 접힌 칸 선택으로 바뀐다 | [[defects#BUG-54\|BUG-54]] |
| T-3968 | 접기를 다시 실행해도 같다 | [[defects#BUG-54\|BUG-54]] |
| T-3969 | 접힌 영역 안에서 끝나는 선택 범위는 그 영역 전체를 담는다 | [[defects#BUG-54\|BUG-54]] |
| T-3970 | 접힌 반복 본문 안의 블록이나 분기 라벨 선택은 본문의 접힌 줄 선택으로 바뀐다 | [[defects#BUG-54\|BUG-54]] |
| T-3971 | 화면에 그대로 보이는 선택은 바뀌지 않는다 | [[ux-decisions\|UX Q19]] |

^t-packages-editor-src-session-undo-selection-test-ts

### [단위] `packages/editor/src/session/warnings.test.ts`

닫거나 풀릴 때까지 남는 경고 (UX NT2), 진짜 엔진으로. Vitest + happy-dom · 테스트 10개. 파일 전체가 확인하는 것: [[ux-decisions|UX NT2]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3900 | 뒤에 온 알림은 종류와 관계없이 경고를 지우지 않는다 | [[defects#BUG-49\|BUG-49]] |
| T-3901 | 명령은 상태 표시줄의 알림을 지우고 경고는 지우지 않는다 | - |
| T-3902 | 새것이 맨 앞이고, 같은 문구는 하나만 있다 | - |
| T-3903 | 같은 것에 관한 뒤의 경고가 앞의 경고를 대신한다 | - |
| T-3904 | 하나를 닫아도 나머지는 남는다 | - |
| T-3905 | 저장에 성공하면 저장과 그림에 관한 경고만 사라지고 다른 경고는 남는다 | - |
| T-3906 | 문서를 다시 편집할 수 있게 되면 다른 탭에 관한 경고가 사라진다 | - |
| T-3907 | 다른 문서를 열면 앞 문서의 경고가 사라진다 | - |
| T-3918 | If의 맞바꿈을 실행 취소하면 그 경고가 사라지고, 뒤의 편집을 실행 취소하면 남는다 | - |
| T-3919 | 분기를 맞바꾼 If의 조건을 고치면 그 경고가 사라진다 | - |

^t-packages-editor-src-session-warnings-test-ts

### [단위] `packages/editor/src/state/interaction.test.ts`

조작 상태를 값 하나로 (조작 규칙 "상태", 03-editor 2.6). Vitest · 테스트 1개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3701 | 03-editor 2.6: 파생하는 값마다 자기 상태가 되고, 여럿이면 가장 안쪽이 지금의 상태다 | - |

^t-packages-editor-src-state-interaction-test-ts

### [단위] `packages/editor/src/state/selection.test.ts`

선택(03-editor 2). Vitest · 테스트 5개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0267 | 03-editor 2: id가 사라진 선택은 버린다 | - |
| T-0268 | 블록 범위를 명령의 대상으로 바꾼다 | - |
| T-0676 | 03-editor 2: 선택한 범위의 블록들이 다른 블록 목록으로 이동하면, 선택도 그 새 위치를 가리킨다 | - |
| T-0677 | 03-editor 2: 헤더 · 라벨 · 빈 default 칸의 선택은 그것이 있는 동안만 남는다 | - |
| T-0678 | 선택의 종류마다 다이어그램과 중심 블록 | - |

^t-packages-editor-src-state-selection-test-ts

### [단위] `packages/editor/src/ui/key-hint.test.ts`

UX K3: 키 힌트는 선택 바로 아래에 간다. Vitest · 테스트 4개. 파일 전체가 확인하는 것: [[ux-decisions|UX K3]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0269 | 선택 아래, 그 왼쪽 끝에 놓인다 | - |
| T-0270 | 아래로 삐져나가면 선택 위로 간다 | - |
| T-0271 | 위에도 공간이 없으면 아래에 있되 창 안에 머문다 | - |
| T-0272 | 오른쪽 끝에서는 창 안에 머물도록 왼쪽으로 옮긴다 | - |

^t-packages-editor-src-ui-key-hint-test-ts

### [단위] `packages/editor/src/ui/keys.test.ts`

키. Vitest · 테스트 5개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0273 | 08-keymap: 표준 키와 Vim 키를 가른다 | - |
| T-0274 | 03-editor 5.1: 메뉴는 표준 키를, 없으면 하나뿐인 키를 보인다 | - |
| T-0275 | 문자 조합을 Vim처럼 표기하고 방향키에 이름을 붙인다 | - |
| T-0276 | 키를 단축키 목록의 두 열로 나눈다 | - |
| T-0277 | 기다리던 첫 키 다음의 둘째 키를 찾는다 | [[ux-decisions\|UX K1]] |

^t-packages-editor-src-ui-keys-test-ts

## 4. 메뉴 · 화면 · 시작

메뉴와 툴바, 화면 언어와 메시지 카탈로그, 예제와 알고리즘 갤러리, 튜토리얼, 개인정보 처리방침, 버전 번호, 페이지가 뜨는 과정, 휴대폰 화면 → [[10-screen-layout]], [[06-web]]. 파일 43개, 테스트 364개.

### [E2E] `apps/web/e2e/boot.spec.ts`

페이지의 시작. Playwright · 테스트 2개. 파일 전체가 확인하는 것: [[01-requirements#^r-nfr|R-NFR-10]], [[03-quality-attribute-scenarios#1. 목록|QA-19]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0278 | `indexedDB.open`이 끝내 답하지 않아도 편집기가 뜬다 | [[defects#BUG-03\|BUG-03]], [[03-quality-attribute-scenarios#1. 목록\|QA-19]] |
| T-0279 | 시작하다 실패하면 시작 화면에 그 사실을 보인다 | [[defects#BUG-03\|BUG-03]], [[03-quality-attribute-scenarios#1. 목록\|QA-19]] |

^t-apps-web-e2e-boot-spec-ts

### [E2E] `apps/web/e2e/document-settings.spec.ts`

문서 설정(UX W5). Playwright · 테스트 4개. 파일 전체가 확인하는 것: [[ux-decisions|UX W5]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0812 | ADR-0041 · UX Q9: 그림 문구의 언어를 바꾸면 If의 분기 라벨을 다시 그리고, 실행 취소하면 되돌아간다 | - |
| T-0976 | 테마를 바꾸면 렌더링 결과와 인라인 에디터의 색이 바뀌고, 실행 취소하면 되돌아간다 | [[01-requirements#^r-lay\|R-LAY-08]], [[01-requirements#^r-nfr\|R-NFR-07]] |
| T-1370 | 결과 기호는 문서 설정에서 고르고, 저장 안 됨으로 표시하며, 실행 취소 한 단계다 | [[01-requirements#^r-blk\|R-BLK-08]] |
| T-0977 | 운영체제가 더 높은 대비를 요청하면 화면 색이 고대비 화면 색으로 바뀐다 | [[01-requirements#^r-nfr\|R-NFR-07]] |

^t-apps-web-e2e-document-settings-spec-ts

### [E2E] `apps/web/e2e/examples.spec.ts`

예제(10-screen-layout "예제"). Playwright · 테스트 11개. 파일 전체가 확인하는 것: [[01-requirements#^r-edit|R-EDIT-25]], [[ux-decisions|UX EX1]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0280 | 첫 방문에는 예제 열 개, 빈 문서, 파일 열기로 맞는다 | [[01-requirements#^r-edit\|R-EDIT-25]] |
| T-0281 | 첫 방문 모달을 `Esc`로 닫으면 새 문서를 지키고 다시 묻지 않는다 | [[ux-decisions\|UX EX2]] |
| T-0282 | 도움말 › 예제…는 같은 모달을 그 문구로 연다 | [[ux-decisions\|UX EX3]] |
| T-0283 | 툴바의 "예제"가 예제 모달을 연다 | [[ux-decisions\|UX EX3]] |
| T-3513 | 빈 문서 카드는 예제를 빈 새 문서로 바꾼다 | [[ux-decisions\|UX EX2]] |
| T-3514 | UX EX2 · BS1: 파일 열기 카드는 열기 창을 띄운다 | - |
| T-0284 | 툴바의 드롭다운은 툴바 안이 아니라 캔버스 위에 열린다 | [[defects#BUG-02\|BUG-02]] |
| T-0285 | 창보다 큰 다이어그램은 캔버스 안에서 스크롤된다 | [[defects#BUG-01\|BUG-01]] |
| T-0286 | 마우스로 연 메뉴를 `Esc`가 닫는다 | [[defects#BUG-05\|BUG-05]] |
| T-0835 | 영어 화면에서는 자판기 예제가 영어로 열린다 | [[01-requirements#^r-edit\|R-EDIT-25]] |
| T-0836 | 한국어 화면에서는 자판기 예제가 한국어로 열린다 | [[01-requirements#^r-edit\|R-EDIT-25]] |

^t-apps-web-e2e-examples-spec-ts

### [E2E] `apps/web/e2e/mobile.spec.ts`

휴대폰의 웹 앱(페이지의 시작은 boot.spec.ts에). Playwright · 테스트 6개. 파일 전체가 확인하는 것: [[01-requirements#^r-nfr|R-NFR-08]], [[01-requirements#^r-nfr|R-NFR-09]], [[03-quality-attribute-scenarios#1. 목록|QA-18]], [[03-quality-attribute-scenarios#1. 목록|QA-20]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0287 | 느린 휴대폰에서도 편집기가 3초 안에, 블록 글꼴이 5초 안에 보인다 | [[03-quality-attribute-scenarios#1. 목록\|QA-18]] |
| T-0288 | 휴대폰의 첫 방문에서는 탭 한 번으로 예제를 연다 | [[03-quality-attribute-scenarios#1. 목록\|QA-20]] |
| T-0289 | 휴대폰에서는 툴바로 블록을 삽입하고 탭으로 선택한다 | [[03-quality-attribute-scenarios#1. 목록\|QA-20]] |
| T-0290 | 휴대폰의 툴바에 "예제"가 보이고, 탭하면 모달이 열린다 | [[defects#BUG-04\|BUG-04]], [[03-quality-attribute-scenarios#1. 목록\|QA-20]] |
| T-0291 | 휴대폰에서는 실행 취소 · 다시 실행 · 감싸기 · 도움말이 툴바에 있고, 아래 줄은 없다 | [[03-quality-attribute-scenarios#1. 목록\|QA-20]] |
| T-0523 | 휴대폰에서 툴바 줄의 맨 앞 · 맨 끝에 구분선이 남지 않는다 | - |

^t-apps-web-e2e-mobile-spec-ts

### [통합] `packages/editor/src/ui/editor-app.test.tsx`

메뉴 바 · 툴바의 블록 아이콘 · 툴바의 호출 블록 아이콘 · 툴바의 감싸기 드롭다운 · 명령 팔레트 · 상태 표시줄 · 키 힌트 · 모달 · 캔버스 자리 · 컨텍스트 메뉴 · 셸의 대화상자와 알림 · 피커(조작 규칙 "호출 블록") · 대화상자 모달 · 확대 · 축소 버튼(M76 Z1) · 화면 언어(R-NFR-04) · 팝업 목록의 키를 자판의 위치로. Vitest + happy-dom · 테스트 73개. 파일 전체가 확인하는 것: [[01-requirements#^r-nfr|R-NFR-04]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0293 | 03-editor 5.1: 메뉴를 그 항목과 표준 키로 열고, 클릭을 실행한다 | - |
| T-0294 | 03-editor 3: 맞지 않는 명령은 흐리게 보이되, 엔진이 이유를 알리도록 실행은 한다 | - |
| T-1492 | 흐린 메뉴 항목은 까닭을 브라우저의 title이 아니라 편집기 툴팁으로 알리고, 쓸 수 있는 항목에는 툴팁이 없다(M74 D3) | - |
| T-0295 | 저장하지 않은 동안 파일 이름에 ●를 보인다 | [[ux-decisions\|UX W3]] |
| T-0296 | 메뉴의 이름을 화면 언어로 보인다 | [[01-requirements#^r-nfr\|R-NFR-04]] |
| T-1491 | 도움말 › 알고리즘 갤러리는 사용법 바로 아래에 있고, 화면 언어의 갤러리를 연다 | [[ux-decisions\|UX GL2]] |
| T-2469 | 도움말 › 개인정보 처리방침은 새로운 기능과 AriadneNSD에 대하여 사이에 있고, 셸이 주는 페이지를 열며, 셸이 주지 않으면 없다 | - |
| T-1172 | 도움말 › AI에게 그려 달라고 하기는 알고리즘 갤러리 바로 다음에 있고, 화면 언어의 사용법에서 AI 꼭지를 연다 | [[ux-decisions\|UX LG7]] |
| T-0297 | 클릭은 뒤에 삽입하고, `Shift`+클릭은 앞에, `Ctrl`+클릭은 감싼다. 처리 블록은 감쌀 수 없다 | [[01-requirements#^r-edit\|R-EDIT-01]] |
| T-0298 | 4px를 넘게 움직인 누름은 클릭 대신 드래그로 엔진에 전달한다 | [[01-requirements#^r-edit\|R-EDIT-09]] |
| T-0299 | 02-interaction-rules: 툴팁은 블록의 이름과 같은 일을 하는 키를 보인다 | - |
| T-2628 | 아이콘은 삽입 명령의 data-command를 갖고 감싸기는 없다: 클릭, Shift+클릭, Ctrl+클릭 | - |
| T-2629 | 툴팁은 처리 블록과 같은 꼴이다: 아래에 삽입, Shift+클릭은 위에, 드래그, 감싸기는 없음 | - |
| T-2630 | 4px를 넘게 움직인 누름은 호출 블록의 드래그를 시작한다 | - |
| T-1385 | 감싸기 아이콘은 블록 아이콘처럼 그린 22 × 16 그림이고 안쪽 네모는 실선이다 | [[ux-decisions\|UX TB2]] |
| T-1386 | 감쌀 것이 없으면 버튼이 흐리고 툴팁이 이유이며, 누르면 목록 대신 감싸기 명령을 실행한다 | [[ux-decisions\|UX TB3]] |
| T-1387 | 감쌀 것이 있으면 버튼이 감싸기 명령의 목록을 연다 | [[ux-decisions\|UX TB3]] |
| T-3709 | 03-editor 2.6: 적용할 명령이 없어져 사라진 목록은 열린 것으로 두지 않는다 | - |
| T-3208 | 목록의 명령마다 그 블록의 그림이 이름 앞에 있다 | [[ux-decisions\|UX TB5]] |
| T-0300 | 이름의 일부로 명령을 찾고, 최근에 쓴 것을 먼저 보인다 | [[01-requirements#^r-edit\|R-EDIT-24]] |
| T-0301 | 명령으로 열고, Vim 키를 보이며, 고른 줄을 `Enter`로 실행한다 | [[01-requirements#^r-edit\|R-EDIT-24]] |
| T-3527 | 블록 종류의 줄에는 이름 앞에 아이콘이 있고, 다른 줄은 그 자리를 비워 둔다 | [[ux-decisions\|UX MI1]] |
| T-0302 | `↑` · `↓`로 움직이고, `Esc`로 실행하지 않고 닫는다 | [[01-requirements#^r-edit\|R-EDIT-24]] |
| T-0303 | 06-web 7: 선택한 것과 가장 최근 알림을 보인다 | - |
| T-0304 | 09-visual-design 7.1: 편집 모드와 줌을 보인다 | - |
| T-0306 | 엔진이 힌트를 보일 때라고 하면 둘째 키를 보이고, 그 뒤에 숨긴다 | [[01-requirements#^r-edit\|R-EDIT-04]] |
| T-2910 | 고른 줄은 `aria-selected`이고 다른 줄은 아니다 | [[ux-decisions\|UX K1]] |
| T-3526 | 블록 종류의 줄에는 키와 이름 사이에 아이콘이 있고, 다른 줄에는 없다 | [[ux-decisions\|UX MI1]] |
| T-2911 | 포인터를 올린 줄이 골라지고 클릭하면 실행하며, 누르는 동안 키는 다이어그램에 남는다 | [[ux-decisions\|UX K1]] |
| T-0307 | `?`는 Vim 키와 표준 키의 두 열로 된 키 표를 열고, `Esc`가 닫는다 | [[01-requirements#^r-edit\|R-EDIT-21]] |
| T-1300 | AriadneNSD에 대하여의 문서 · 저장소 링크는 화면 언어로 표시되고 새 탭으로 열린다 | [[ux-decisions\|UX W4]] |
| T-2945 | ADR-0064: About은 모든 언어에서 셸 · core · 편집기의 버전을 보인다 | - |
| T-2946 | ADR-0063: 셸이 끄지 않으면 도움말에 새 소식이 있다(Obsidian에는 릴리스 노트가 있다) | - |
| T-2947 | ADR-0063: 편집기는 셸이 준 버전을 그대로 가진다 | - |
| T-1493 | 정보 창은 좁은 모달이고, 맨 위 가운데에 그림 로고 · 문자 로고 · 버전을 나머지보다 먼저 보인다(M74 A1) | - |
| T-1301 | AriadneNSD에 대하여의 링크는 키보드 포커스를 받고, 링크에서 Esc를 누르면 모달이 닫힌다 | [[ux-decisions\|UX W4]] |
| T-0308 | 환경 설정은 사용자 설정을 보이고, 바꾼 것을 설정 저장소에 쓴다 | [[ux-decisions\|UX W5]] |
| T-0309 | 문서 설정은 엔진을 거쳐 쓴다 | [[ux-decisions\|UX W5]] |
| T-0813 | ADR-0041: 그림 문구의 언어는 흐린 한 줄 설명을 보이고, 언어마다 그 언어의 이름으로 고른다 | - |
| T-4082 | the words of If branches are offered in a German document only | - |
| T-0310 | ADR-0010: 엔진 요소를 툴바와 상태 표시줄 사이에 둔다 | - |
| T-0311 | 03-editor 5: 선택에 맞는 명령을 보인다 | - |
| T-0312 | `Esc`로 닫힌다 | - |
| T-0313 | 06-web 2: 대화 상자는 모달로 묻고, 확인 버튼이 답한다 | - |
| T-1127 | 알리는 모달은 제목을 따로 갖고, 메시지의 줄바꿈을 지킨다 | [[ux-decisions\|UX LG6]] |
| T-0314 | 텍스트를 묻는 모달은 입력한 텍스트로 답한다. 취소 버튼은 답이고, Esc와 닫기 버튼은 답 없이 닫기만 한다 | [[ux-decisions\|UX US2]] |
| T-0825 | US1: 답이 셋인 물음은 셋째 버튼을 취소 앞에 보인다 | - |
| T-0315 | 06-web 7: 경고는 닫을 때까지 상태 표시줄에 남는다 | - |
| T-0316 | Method들과 "새 Method"를 보이고, `j` · `k`는 지금 것에서 움직이며 `Enter`가 고른다 | [[01-requirements#^r-blk\|R-BLK-07]] |
| T-0317 | 08-keymap: 숫자는 바로 고르고, `Esc`는 닫는다 | - |
| T-1394 | 붙여넣은 문서에 대한 물음에는 취소와 "새 문서로 열기" 사이에 "텍스트로 붙여넣기"가 있다 | [[ux-decisions\|UX JP2]] |
| T-1395 | 여러 줄 입력 칸은 Enter로 줄을 바꾸고 Ctrl+Enter로 답한다 | [[ux-decisions\|UX JP3]] |
| T-3735 | 체크박스는 받은 값으로 시작하고, 확인 버튼은 하나를 체크해야 쓸 수 있다 | [[ux-decisions\|UX BC1]] |
| T-1447 | 06-web 2: 다른 탭이 파일을 편집하면 "보기만 하는 중" 라벨이 까닭을 보이고, 툴팁이 벗어나는 법을 알린다 | [[defects#BUG-18\|BUG-18]], [[ux-decisions\|UX RO1]] |
| T-1510 | [축소] [NN%] [확대]가 이 차례로 있고, 한 번 누를 때마다 배율을 바꾼다 | - |
| T-1511 | 배율을 누르면 100%로 돌아가고, 100%에서도 흐리지 않게 읽힌다 | - |
| T-1512 | 한계에 닿은 확대 · 축소 버튼은 까닭과 함께 흐려지고, 눌러도 명령을 실행한다 | [[ux-decisions\|UX DD1]] |
| T-1513 | 확대 · 축소 묶음 위의 휠은 마우스 한 칸에 한 단계씩 줌하고, 페이지는 스크롤하지 않는다 | - |
| T-1514 | 트랙패드의 작은 움직임은 모여서 한 단계가 되고, 가로로만 굴린 휠은 아무것도 하지 않는다 | - |
| T-1515 | 한계에서 굴린 휠도 명령을 실행하므로, 상태 표시줄이 까닭을 알린다 | [[ux-decisions\|UX DD1]] |
| T-1525 | 아직 고르지 않았으면 환경 설정은 브라우저 언어를 보이고, 영어를 고를 수 있다 | [[01-requirements#^r-nfr\|R-NFR-04]] |
| T-2912 | 메뉴 바의 메뉴는 자판의 위치로 읽은 `j` / `k`로 옮기고 끝에서 순환한다. `Ctrl`+`j`는 옮기지 않고, 닫힌 메뉴 제목 줄은 `j`를 읽지 않는다 | [[ux-decisions\|UX K2]] |
| T-2913 | 메뉴 바의 메뉴에서 자판의 위치로 읽은 `l`은 하위 메뉴를 열고 `h`는 닫는다(`→` · `←`와 같음) | [[ux-decisions\|UX K2]] |
| T-2914 | 툴바의 감싸기 목록은 `j` / `k`로 옮기고 끝에서 순환한다 | [[ux-decisions\|UX K2]] |
| T-3745 | 서브메뉴는 다른 그룹의 명령 앞에 선을 긋는다 | [[ux-decisions\|UX BC1]] |
| T-2915 | ☰ 메뉴는 `j` / `k`로 옮기고 `l`로 메뉴를 열고 `h`로 닫는다 | [[ux-decisions\|UX K2]] |
| T-3528 | 마우스로 연 메뉴도 `j` / `k`와 화살표를 바로 받는다: 아래는 첫 항목, 위는 마지막 항목 | [[ux-decisions\|UX MI2]] |
| T-3534 | 마우스로 메뉴를 열거나 항목을 가리켜도 페이지가 스크롤되지 않는다 | [[ux-decisions\|UX MI2]] |
| T-3535 | 이동 키를 쓴 뒤에도 포인터는 흐린 항목을 밝히지 않고, 키는 밝힌다 | [[ux-decisions\|UX MI2]] |
| T-3536 | 포커스가 메뉴를 떠났어도 `Esc`는 키 포커스를 다이어그램에 돌려준다 | [[ux-decisions\|UX MI2]] |
| T-3529 | 포인터가 연 하위 메뉴: `l`은 들어가고, 그 항목에서 `h`는 하위 메뉴만 닫고, 다른 줄로 옮기면 닫힌다 | [[ux-decisions\|UX MI2]] |
| T-3530 | Method를 고르는 목록에서 옆 이동 키는 아무것도 옮기지 않고, `Shift`+`j`는 `j`처럼 옮긴다 | [[ux-decisions\|UX MI2]] |
| T-2916 | Method를 고르는 목록은 `j` / `k`와 숫자를 자판의 위치로 읽고, `Ctrl`과 함께면 읽지 않는다 | [[ux-decisions\|UX K2]] |

^t-packages-editor-src-ui-editor-app-test-tsx

### [통합] `packages/editor/src/ui/focus-returns.test.tsx`

팝업이나 모달을 닫으면 키는 다시 다이어그램이 받는다(10-screen-layout O1, O5). Vitest + happy-dom · 테스트 5개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3612 | 10-screen-layout O5: 확인 요청을 Esc · ✕ · 취소 · 확인으로 닫으면 키가 다이어그램으로 돌아온다 | - |
| T-3613 | 10-screen-layout O1: 선택 메뉴를 Esc · 숫자 · 클릭 · 바깥 누르기로 닫으면 키가 다이어그램으로 돌아온다 | - |
| T-3614 | 10-screen-layout O5: 모달을 Esc · ✕ · 바깥 누르기로 닫으면 키가 다이어그램으로 돌아온다 | - |
| T-3615 | 10-screen-layout O1: 메뉴 바의 메뉴와 툴바의 목록을 Esc나 줄 선택으로 닫으면 키가 다이어그램으로 돌아온다 | - |
| T-3616 | 10-screen-layout O1: 컨텍스트 메뉴와 커맨드 팔레트를 Esc나 줄 선택으로 닫으면 키가 다이어그램으로 돌아온다 | - |

^t-packages-editor-src-ui-focus-returns-test-tsx

### [통합] `packages/editor/src/ui/insert-modifiers.test.tsx`

10-screen-layout "진입점"의 규칙 E3. Vitest + happy-dom · 테스트 4개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3670 | 수식 키를 누른 채 클릭하면 툴바와 띠에서 같은 명령을 실행한다 | [[ux-decisions\|UX W2]], [[ux-decisions\|UX CM2]] |
| T-3671 | 수식 키를 누르는 동안 띠가 보이는 표시는 클릭이 실행할 명령의 것이다 | [[ux-decisions\|UX CM2]] |
| T-3672 | 감싸지 못하는 블록은 Ctrl · Cmd에서 아래에 삽입된다. 툴바 · 띠 · 삽입될 위치의 표시가 같다 | [[ux-decisions\|UX W2]] |
| T-3698 | 수식 키의 삽입 방식을 정하는 함수가 하나, 그 방식에서 블록 종류의 명령을 정하는 함수가 하나다 | [[ux-decisions\|UX W2]] |

^t-packages-editor-src-ui-insert-modifiers-test-tsx

### [통합] `packages/editor/src/ui/menus-close.test.tsx`

팝업은 바깥을 누르면 닫히고 안쪽을 누르면 닫히지 않는다(10-screen-layout O1, 규칙 S1). Vitest + happy-dom · 테스트 4개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3608 | 10-screen-layout O1: 바깥을 누르면 메뉴 바의 메뉴와 툴바의 목록이 닫히고, 안쪽을 누르면 닫히지 않는다 | - |
| T-3609 | 10-screen-layout O1: 바깥을 누르면 선택 메뉴가 아무것도 고르지 않고 닫히고, 제목을 누르면 닫히지 않는다 | - |
| T-3610 | 10-screen-layout O1: 바깥을 누르면 컨텍스트 메뉴가 닫히고, 안쪽을 누르면 닫히지 않는다 | - |
| T-3611 | 10-screen-layout O1 · O6: 커맨드 팔레트는 바깥을 누르면 닫히고 안쪽을 누르면 닫히지 않으며, 확인 요청은 바깥을 눌러도 남는다 | - |

^t-packages-editor-src-ui-menus-close-test-tsx

### [통합] `packages/editor/src/ui/popout-window.test.tsx`

Obsidian처럼 탭이 새 창에 있는 편집기의 팝업. Vitest + happy-dom · 테스트 5개. 파일 전체가 확인하는 것: [[defects#BUG-41|BUG-41]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3780 | 컨텍스트 메뉴는 화살표 키를 받고, 바깥을 누르면 닫힌다 | [[defects#BUG-41\|BUG-41]] |
| T-3781 | 포커스가 컨텍스트 메뉴를 떠난 뒤에도 Esc가 메뉴를 닫는다 | [[defects#BUG-41\|BUG-41]] |
| T-3782 | 메뉴 바의 메뉴는 화살표 키를 받고, 바깥을 누르거나 Esc를 누르면 닫힌다 | [[defects#BUG-41\|BUG-41]] |
| T-3783 | 툴바의 목록은 화살표 키를 받고, 바깥을 누르면 닫힌다 | [[defects#BUG-41\|BUG-41]] |
| T-3784 | 피커는 화살표 키를 받고, 바깥을 누르면 아무것도 고르지 않고 닫힌다 | [[defects#BUG-41\|BUG-41]] |

^t-packages-editor-src-ui-popout-window-test-tsx

### [통합] `packages/editor/src/ui/states-escape.test.tsx`

상태 표의 `Esc` 열(조작 규칙 "상태", S1 · S3). Vitest + happy-dom · 테스트 12개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3600 | 선택 상태에서 Esc는 한 단계 바깥을 선택하고, 가장 바깥에서는 알리기만 하고, 한 번 더 누르면 선택을 해제한다 | [[ux-decisions\|UX ES1]] |
| T-3601 | 영역 선택에서 Esc는 영역 선택만 끝내고 마지막에 이동한 블록을 선택한 채로 둔다 | [[01-requirements#^r-edit\|R-EDIT-04]] |
| T-3602 | 텍스트 편집에서 Esc는 편집만 끝내고, 입력한 것을 남기고, 키를 다이어그램으로 되돌린다 | [[ux-decisions\|UX Q3]] |
| T-3603 | 둘째 키를 기다리는 동안 Esc는 조합만 버리고 선택은 그대로다 | [[ux-decisions\|UX K1]] |
| T-3604 | 10-screen-layout O1: Esc 한 번은 팝업만 닫는다. 선택은 그대로이고 키가 다이어그램으로 돌아온다 | - |
| T-3605 | 10-screen-layout O5: Esc 한 번은 모달만 취소한다. 선택은 그대로이고 키가 다이어그램으로 돌아온다 | - |
| T-3606 | 블록이나 새 블록 아이콘을 드래그하는 동안 Esc는 드래그만 취소한다 | [[01-requirements#^r-edit\|R-EDIT-05]] |
| T-3607 | 다이어그램이나 폭을 드래그하는 동안 Esc는 드래그만 취소한다 | [[ux-decisions\|UX DG1]], [[ux-decisions\|UX LT3]] |
| T-3702 | 03-editor 2.6: 다른 상태 위에 연 팝업이 지금의 상태이고, 닫으면 앞의 상태로 돌아온다 | - |
| T-3703 | 03-editor 2.6: 모달 위의 확인 모달은 답할 때까지 지금의 상태다 | - |
| T-3705 | 03-editor 2.6: `Esc`는 컨텍스트 메뉴 위의 확인 모달을 메뉴보다 먼저 닫는다 | - |
| T-3711 | 03-editor 2.6: 포커스가 다이어그램에 있어도 `Esc`는 열린 것을 닫고, 다른 키는 아무것도 하지 않는다 | - |

^t-packages-editor-src-ui-states-escape-test-tsx

### [단위] `apps/gallery/build.test.ts`

알고리즘 갤러리의 빌드 (M70). Vitest · 테스트 16개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1488 | gallery.json의 항목을 모두 그 이름으로 두 언어의 페이지에 나열한다 | - |
| T-1489 | 페이지의 상대 링크와 그림은 모두 빌드된 파일을 가리킨다 | - |
| T-1632 | 페이지 스크립트가 갤러리 스크립트보다 먼저 다이어그램의 선을 맞춘다 (crisp-lines.js) | - |
| T-1490 | 페이지는 서로, 그리고 앱과 그 언어의 사용법으로 링크한다 | - |
| T-1563 | 독일어 페이지는 다른 두 페이지와 독일어 사용법으로 링크하고, 그 페이지들도 독일어 페이지로 링크한다 | [[01-requirements#^r-nfr\|R-NFR-04]] |
| T-2470 | 각 페이지의 바닥글은 자기 언어의 개인정보 처리방침을 링크한다 (06-web 5.3) | - |
| T-3039 | 목록 페이지마다 머리와 바닥글이 그 언어의 튜토리얼로 링크한다 | - |
| T-3000 | 항목마다 목록 페이지 옆에 언어별로 자기 페이지이 있다 | - |
| T-3001 | 알고리즘 페이지은 자기 제목, h1, 설명, canonical 주소, hreflang 대체 주소와 소셜 태그를 가진다 | - |
| T-3002 | 깊은 페이지의 상대 경로는 파일, 로고, 앱, 사용 설명서, 개인정보 처리방침과 다른 페이지에 닿는다 | - |
| T-3003 | "이렇게 동작합니다" 부분은 그 글이 있는 항목의 페이지 HTML에 들어 있고, 거기서만 보인다 | - |
| T-3004 | 목록 페이지은 소개 h1을 두고 버블 정렬을 보이며, 알고리즘 페이지은 제목을 목록으로 돌아가는 작은 줄로 둔다 | - |
| T-3060 | 목록 페이지와 알고리즘 페이지의 큰 그림은 HTML에 src가 있고, <noscript> 사본은 없다 | - |
| T-3061 | 목록 페이지에는 모든 알고리즘 페이지의 ItemList를 담은 CollectionPage JSON-LD가 있다 | - |
| T-3062 | 알고리즘 페이지에는 그 .ns.svg 파일의 ImageObject와 목록 페이지로 가는 경로 줄을 담은 JSON-LD가 있다 | - |
| T-3063 | JSON-LD는 자기 script 태그를 닫을 수 없다: 글 속의 "<"는 `\\u003c`로 바뀐다 | - |

^t-apps-gallery-build-test-ts

### [단위] `apps/gallery/crisp-lines.test.ts`

갤러리에 옮긴 편집기의 선명한 선 (M88, pages/crisp-lines.js). Vitest + happy-dom · 테스트 4개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1630 | 편집기처럼 화면 배율에서 모든 선의 굵기를 장치 픽셀의 정수로 맞춘다 | - |
| T-1631 | 가장자리가 선명한 도형과 채우지 않은 곧은 경로는 맞추고, 대각선은 두며, 100%에서는 굵기를 지운다 | - |
| T-3713 | 그림을 화면 픽셀 둘 사이에 딱 걸리는 자리에서 비켜 놓고, 그림 그룹이 없는 파일은 그대로 둔다 | - |
| T-1633 | 실제 셀렉터로 도형을 고른다: 가장자리가 선명한 요소와 채우지 않은 경로는 고르고, 채운 경로와 선 굵기가 없는 도형은 고르지 않는다 | - |

^t-apps-gallery-crisp-lines-test-ts

### [단위] `apps/gallery/gallery-page.test.ts`

빌드한 페이지에서 도는 갤러리 페이지의 스크립트 (M70, M88, pages/gallery.js). Vitest + happy-dom · 테스트 11개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1634 | 주소의 항목을 페이지 안에 표시 배율에 맞춰 보이고, 파일은 한 번만 읽는다 | - |
| T-1635 | 더는 선택되지 않은 항목의 늦은 응답은 선택된 그림을 바꾸지 않는다 | - |
| T-1636 | 읽지 못한 파일은 `<img>`로 보이고, 다음에 다시 요청한다 | - |
| T-1637 | 화면 배율이 바뀌면 보이는 그림을 다시 맞추고 새 배율을 지켜본다 | - |
| T-3010 | 항목을 가리키는 해시가 붙은 옛 링크는 같은 언어의 그 항목 페이지으로 보낸다 | - |
| T-3011 | 항목을 가리키지 않는 해시는 무시하고, 페이지은 자기 항목을 보인다 | - |
| T-3012 | 항목을 클릭하면 그 항목을 보이고 그 페이지의 주소를 이동 기록에 더한다. 뒤로 가기는 목록 페이지을 다시 보인다 | - |
| T-3013 | `↑` `↓` `Home` `End`는 항목을 바꾸고, 이동 기록을 더하지 않고 주소만 바꾼다 | - |
| T-3014 | 언어 링크는 다른 언어의 같은 항목을 가리키고, 이동할 때마다 따라간다 | - |
| T-3015 | "이렇게 동작합니다" 부분은 항목이 바뀔 때 보이고 채워지고 숨겨지며, 좁은 화면의 선택 상자도 클릭과 같게 한다 | - |
| T-3016 | 뒤로 · 앞으로 가기 뒤에 페이지은 주소의 항목을 보이고, 언어 링크는 목록으로 돌아간다 | - |

^t-apps-gallery-gallery-page-test-ts

### [단위] `apps/tutorial/build.test.ts`

튜토리얼의 빌드와 함께 빌드되는 Structorizer 대안 페이지. Vitest · 테스트 13개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3034 | 페이지마다 언어 · 제목 · 설명 · canonical · hreflang 묶음 · 공유 카드 태그가 있다 | - |
| T-3035 | 상대 링크와 그림은 모두 빌드된 파일이나 사이트의 페이지로 간다 | - |
| T-3036 | 공유 링크는 모두 다이어그램을 담아 편집기를 열고, 기호 그림 파일은 모든 언어로 있다 | - |
| T-3037 | 자리표시자가 링크 달린 그림이 되고, 목차에 h2 제목이 나온다 | - |
| T-3714 | 다이어그램을 보이는 페이지에는 모두 선 굵기를 고르게 하는 스크립트가 있고, 다른 페이지에는 없다 | - |
| T-3038 | 모르는 자리표시자, 모르는 id, id 없는 h2, 남은 "{{"가 있으면 빌드가 실패한다 | - |
| T-3080 | 튜토리얼 페이지마다 LearningResource이기도 한 JSON-LD Article이 하나 있고, 페이지의 h1 · 설명 · 언어 · 주소 · 라이선스를 담으며, 바닥글에 그 라이선스와 출처가 있다 | - |
| T-3081 | FAQPage는 페이지 목록의 질문을 모두 담고, 답은 저마다 일반 텍스트다 | - |
| T-3082 | 질문 속의 "<"는 JSON-LD에서 `\\u003c`로 바뀌고, 질문 목록이 없는 페이지에는 FAQPage가 없다 | - |
| T-3083 | 영어 · 독일어 페이지에 언어 · 제목 · 설명 · canonical · hreflang en · de · x-default와 소셜 태그가 있다 | - |
| T-3084 | 대안 페이지의 모든 상대 링크가 이어지고, 튜토리얼의 영어 · 독일어 질문이 그 페이지로 링크한다 | - |
| T-3085 | 대안 페이지마다 AriadneNSD 앱에 관한 JSON-LD WebPage가 하나 있다 | - |
| T-3086 | 대안 페이지가 없는 언어의 페이지에서 `{{alternative}}`는 빌드를 실패시킨다 | - |

^t-apps-tutorial-build-test-ts

### [단위] `apps/web/scripts/arrange-gallery.test.ts`

. Vitest · 테스트 2개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3715 | 갤러리의 그림은 모두 칸에 들어가, 창 너비 1280px에서 가로 스크롤이 생기지 않는다 | [[01-requirements#^r-web\|R-WEB-12]] |
| T-3716 | 칸에 들어가는 그림은 그대로 두고, 넓은 그림은 순서를 지키며 들어가는 만큼 다이어그램을 나란히 놓는다 | [[01-requirements#^r-web\|R-WEB-12]] |

^t-apps-web-scripts-arrange-gallery-test-ts

### [단위] `apps/web/scripts/dev-gallery.test.ts`

개발 서버의 갤러리(06-web 5.1). Vitest · 테스트 3개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3140 | 갤러리가 빌드되어 있지 않으면 빌드하는 법을 알린다 | - |
| T-3141 | 폴더는 그 index.html로, 파일은 그 형식으로 답한다 | - |
| T-3142 | 경로는 dist/ 밖으로 나가지 않는다 | - |

^t-apps-web-scripts-dev-gallery-test-ts

### [단위] `apps/web/scripts/example-thumbnails.test.ts`

src/examples/thumbnails의 썸네일이 예제와 렌더러에 맞는다. Vitest · 테스트 1개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0529 | 예제 모달의 썸네일이 낡지 않았다 | - |

^t-apps-web-scripts-example-thumbnails-test-ts

### [단위] `apps/web/scripts/notice-levels.test.ts`

편집기와 웹 셸의 모든 알림의 level을 소스에서 읽어 확인(ADR-0067 2B, bureau/test-diagnosis.md). Vitest · 테스트 3개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3660 | 편집기의 알림마다 표의 level과 같다 | - |
| T-3661 | 웹 셸의 알림마다 표의 level과 같다 | - |
| T-3662 | 표는 새 호출, 한 키의 두 level, 조건 분기, 바뀐 기본값을 드러낸다 | - |

^t-apps-web-scripts-notice-levels-test-ts

### [단위] `apps/web/scripts/site-languages.test.ts`

앱의 첫 페이지을 세 주소로(06-web 5.4). Vitest · 테스트 8개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3024 | 영어 페이지은 제목, 설명, canonical 주소와 모든 hreflang 링크를 가진다 | - |
| T-3025 | 언어 페이지은 lang, 제목, 설명, canonical 주소를 바꾸고 base를 정한다 | - |
| T-3026 | 개발 서버와 빌드한 사이트는 /de/ · /ko/에 해당 언어의 페이지으로 답한다 | - |
| T-3041 | 세 첫 화면의 제목 · 설명은 정한 것이고, 저마다 AI 안내 문장이 붙는다 | [[ux-decisions\|UX SR2]] |
| T-3042 | 영어 로딩 화면은 front-intro.ts의 첫 화면 소개 글이고, 링크와 불러오는 줄이 있다 | [[ux-decisions\|UX SR2]] |
| T-3043 | `/de/` · `/ko/`는 소개 글 · 링크 · 불러오는 줄을 그 언어로 보이고, 시작 스크립트와 AI를 위한 부분은 그대로 둔다 | [[ux-decisions\|UX SR2]] |
| T-3044 | 소개 글의 링크는 언어 페이지의 base 아래에서 그 페이지 언어의 튜토리얼 · 갤러리 · 사용법으로 간다 | [[ux-decisions\|UX SR2]] |
| T-3045 | 첫 화면마다 앱과 사이트의 올바른 JSON-LD가 그 언어와 자기 주소로 있다 | [[ux-decisions\|UX SR2]] |

^t-apps-web-scripts-site-languages-test-ts

### [단위] `apps/web/scripts/site-privacy.test.ts`

사이트 전체의 개인정보 처리방침 (06-web 5.3). Vitest · 테스트 5개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2466 | 사용법은 자기 언어의 그 페이지를 링크한다 | - |
| T-2467 | 문서 사이트는 바닥글에 그 페이지를 링크하고, 실제로 불러온다 | - |
| T-2468 | 문서 사이트는 글꼴 · 스타일 · 스크립트를 다른 서버에서 가져오지 않는다 | - |
| T-2471 | 앱 · 사용법 · 갤러리는 방문 수 신호기 말고는 다른 서버에서 아무것도 불러오지 않는다 | - |
| T-2472 | 브라우저가 GPC나 Do Not Track을 보내면 사이트의 어느 곳도 방문 수 신호기를 불러오지 않는다 | - |

^t-apps-web-scripts-site-privacy-test-ts

### [단위] `apps/web/scripts/site-sitemap.test.ts`

사이트의 sitemap.xml과 robots.txt(site/make-sitemap.mjs). Vitest · 테스트 5개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3027 | 앱 · 매뉴얼 · 개인정보 · 갤러리 · 튜토리얼 페이지가 Quartz의 페이지에 더해지고, 첫 페이지는 두 번 들어가지 않는다 | - |
| T-3028 | 더한 페이지마다 자기 언어들의 대체 주소를 달고, x-default는 영어 페이지이다 | - |
| T-3029 | 갤러리 페이지은 세 언어 모두에 있을 때만 목록에 오른다 | - |
| T-3030 | robots.txt는 모두 허용하고 sitemap을 알리며, 다시 실행해도 달라지지 않는다 | - |
| T-3087 | Structorizer 대안은 영어 · 독일어로 실리고, 서로를 alternate로 가리키며 한국어 페이지는 없다 | - |

^t-apps-web-scripts-site-sitemap-test-ts

### [단위] `apps/web/src/privacy-pages.test.ts`

개인정보 처리방침 (06-web 5.3). Vitest · 테스트 8개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2461 | 세 페이지는 같은 절을 같은 순서로 가지며, 사는 곳에 따른 법에 관한 절이 하나 있다 | - |
| T-2462 | 각 페이지는 자기 언어를 밝히고, 다른 두 페이지와 편집기로 가는 링크를 두며, 영어 본문이 기준임을 알린다 | - |
| T-3174 | 모든 페이지에 EU · 독일 · 영국 · 스위스 · 대한민국 부분이 있고, 절마다 항목 수가 같다 | - |
| T-3040 | 머리에는 갤러리 · 튜토리얼 · 사용법처럼 큰 판의 그림 로고와 문자 로고가 있다 | - |
| T-2463 | 책임자는 운영자의 이름과 report@ariadnensd.com이고, 다른 주소는 GitHub와 Cloudflare의 것뿐이다 | - |
| T-2464 | 페이지는 다른 서버에 아무것도 요청하지 않고 방문 수 신호기도 싣지 않는다 | - |
| T-2465 | 세 페이지는 같은 날짜를 단다 | - |
| T-2460 | 도움말 › 개인정보 처리방침은 화면 언어의 페이지를 연다 | [[01-requirements#^r-nfr\|R-NFR-04]] |

^t-apps-web-src-privacy-pages-test-ts

### [단위] `apps/web/src/shell/messages.test.ts`

화면 언어 · 셸 알림의 한국어 조사 (BUG-26). Vitest · 테스트 3개. 파일 전체가 확인하는 것: [[defects#BUG-26|BUG-26]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0320 | 자리표시자를 채우고 정의되지 않은 것은 그대로 둔다 | - |
| T-0530 | 셸 카탈로그는 모든 언어에 모든 키가 있고 자리표시가 같음 | [[03-quality-attribute-scenarios#1. 목록\|QA-13]], [[01-requirements#^r-nfr\|R-NFR-04]] |
| T-2640 | 닫는 따옴표 뒤의 파일 이름에도 맞는 조사가 붙는다: “a.ns.svg”를, “합병정렬”을 | [[defects#BUG-26\|BUG-26]] |

^t-apps-web-src-shell-messages-test-ts

### [단위] `packages/core/src/i18n/fill-placeholders.test.ts`

자리 표시 뒤의 한국어 조사 (BUG-26). Vitest · 테스트 7개. 파일 전체가 확인하는 것: [[defects#BUG-26|BUG-26]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2631 | 을(를)은 한글 이름의 받침을 따른다: 재귀를, 합병정렬을 | [[defects#BUG-26\|BUG-26]] |
| T-2632 | 다른 쌍 이(가) · 은(는) · 와(과)도 같은 방식으로 고른다 | [[defects#BUG-26\|BUG-26]] |
| T-2633 | 으로(로)는 받침이 없거나 ㄹ 받침 뒤에서 로가 된다 | [[defects#BUG-26\|BUG-26]] |
| T-2634 | 숫자로 끝나는 이름은 그 숫자의 우리말 읽기를 따른다 | [[defects#BUG-26\|BUG-26]] |
| T-2635 | 영문자로 끝나는 이름은 그 글자 이름의 우리말 읽기를 따른다(L M N R은 받침 있음) | [[defects#BUG-26\|BUG-26]] |
| T-2636 | 자리 표시 뒤의 닫는 따옴표와 기호는 남기고 건너뛰며, 이름 안의 기호도 건너뛴다 | [[defects#BUG-26\|BUG-26]] |
| T-2637 | 값이 없는 자리, 조사가 없는 글, 다른 언어는 그대로 둔다 | [[defects#BUG-26\|BUG-26]] |

^t-packages-core-src-i18n-fill-placeholders-test-ts

### [단위] `packages/core/src/i18n/messages.test.ts`

메시지 카탈로그(코딩 가이드 8). Vitest · 테스트 8개. 파일 전체가 확인하는 것: [[03-quality-attribute-scenarios#1. 목록|QA-13]], [[01-requirements#^r-nfr|R-NFR-04]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0531 | 그림 카탈로그는 모든 언어에 모든 키가 있음 | [[03-quality-attribute-scenarios#1. 목록\|QA-13]], [[01-requirements#^r-nfr\|R-NFR-04]] |
| T-0532 | 검사가 빠진 텍스트와 다른 자리표시를 찾음 | [[03-quality-attribute-scenarios#1. 목록\|QA-13]] |
| T-0318 | 목록에 있는 브라우저 언어는 그 언어가 되고, 그 밖은 모두 영어다 | [[01-requirements#^r-nfr\|R-NFR-04]] |
| T-0806 | 고른 언어가 먼저이고, 없으면 브라우저 언어, 그것도 아니면 영어다 | [[01-requirements#^r-nfr\|R-NFR-04]] |
| T-1561 | 독일어 브라우저 언어는 어느 지역이든 독일어가 된다 | [[01-requirements#^r-nfr\|R-NFR-04]] |
| T-1613 | 영어는 바로 있고, 다른 언어는 받을 때까지 영어로 보인다 | [[01-requirements#^r-nfr\|R-NFR-04]] |
| T-1614 | 검사용 진입점은 모든 언어를 받아 둔다 | [[03-quality-attribute-scenarios#1. 목록\|QA-13]] |
| T-1615 | 받기에 실패하면 영어로 두고 다음 불러올 때 다시 받는다 | [[01-requirements#^r-nfr\|R-NFR-04]] |

^t-packages-core-src-i18n-messages-test-ts

### [단위] `packages/editor/src/examples/examples.test.ts`

예제 · $id. Vitest · 테스트 12개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0321 | 예제 열 개를 차례로 나열하고, 각각 모든 언어로 이름을 붙인다 | [[01-requirements#^r-edit\|R-EDIT-25]] |
| T-0322 | 두 헤더 모양 모두에서 모든 불변식을 지킨다 | [[01-requirements#^r-edit\|R-EDIT-25]] |
| T-0323 | 주어진 헤더 모양과 새 문서의 설정 · 보기를 쓴다 | [[01-requirements#^r-edit\|R-EDIT-25]] |
| T-0324 | 언제나 같은 문서를 만든다 | [[01-requirements#^r-edit\|R-EDIT-25]] |
| T-0325 | 프로토타입의 다이어그램 · 헤더 · 블록이 있다 | [[01-requirements#^r-edit\|R-EDIT-25]] |
| T-0326 | 짧은 표기의 텍스트를 모두 원문 그대로 지킨다 | [[01-requirements#^r-edit\|R-EDIT-25]] |
| T-0837 | 영어 화면에서는 영어로 열리고, 어느 텍스트에도 한글이 없다 | [[01-requirements#^r-edit\|R-EDIT-25]] |
| T-0838 | 한국어 화면에서는 한국어판이 열리고, 블록은 영어판과 같은 위치에 있다 | [[01-requirements#^r-edit\|R-EDIT-25]] |
| T-1560 | 독일어 화면은 독일어 페이지를 열고, 한글이 없으며 블록은 영어 페이지와 같은 자리에 있다 | [[01-requirements#^r-nfr\|R-NFR-04]] |
| T-0327 | 모든 호출 블록을 문서의 Method에 잇는다 | [[01-requirements#^r-edit\|R-EDIT-25]] |
| T-0328 | 모델 JSON으로 저장하고, 같은 문서로 연다 | [[01-requirements#^r-fmt\|R-FMT-02]] |
| T-0329 | SVG 파일로 저장하고, 같은 문서로 연다 | [[03-quality-attribute-scenarios#1. 목록\|QA-04]] |

^t-packages-editor-src-examples-examples-test-ts

### [단위] `packages/editor/src/gallery/gallery.test.ts`

갤러리 · $id · 갤러리와 예제의 주석(UX GL5) · 갤러리의 수업용 칸(M113). Vitest · 테스트 10개. 파일 전체가 확인하는 것: [[ux-decisions|UX GL5]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1484 | 알고리즘마다 한 번씩, 한 묶음에, 두 언어의 이름으로, 알고리즘 예제와 함께 나열한다 | - |
| T-1485 | 모든 언어에서 두 헤더 모양 모두로 만들어지고 모든 불변식을 지킨다 | - |
| T-1486 | 모든 언어에서 렌더링된다 | - |
| T-1487 | 영어판에는 한글이 없고, 한국어판은 같은 자리에 같은 블록이 있다 | - |
| T-3129 | 주석은 코드 위의 따로 한 줄에 있고, 주석이 있는 다이어그램은 그 언어로 구문 강조된다 | - |
| T-2983 | 칸은 수업용, 고전, 어려운 것, 재미 순서이고, 수업용 칸에는 예제 12개가 차례로 있다 | - |
| T-2984 | 수업용 예제는 모두 모든 언어에서 2~4문장으로 "이렇게 동작합니다"를 설명하고, 다른 항목에는 없다 | - |
| T-2985 | $id는 세 언어 모두에서 같은 블록이 같은 자리에 있다 | - |
| T-2986 | $id는 코드가 아니라 수업용 글로 쓰여 있다 | - |
| T-2987 | 예제는 팩토리얼을 뺀 모두 알고리즘 이름의 Method이고, 팩토리얼은 Method들을 호출한다 | - |

^t-packages-editor-src-gallery-gallery-test-ts

### [단위] `packages/editor/src/i18n/messages.test.ts`

편집기의 메시지 카탈로그(코딩 가이드 8). Vitest · 테스트 9개. 파일 전체가 확인하는 것: [[03-quality-attribute-scenarios#1. 목록|QA-13]], [[defects#BUG-26|BUG-26]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0533 | 엔진 카탈로그는 모든 언어에 모든 키가 있고 자리표시가 같음 | [[03-quality-attribute-scenarios#1. 목록\|QA-13]], [[01-requirements#^r-nfr\|R-NFR-04]] |
| T-0534 | UI 카탈로그는 모든 언어에 모든 키가 있고 자리표시가 같음 | [[03-quality-attribute-scenarios#1. 목록\|QA-13]], [[01-requirements#^r-nfr\|R-NFR-04]] |
| T-0535 | 키 하나는 한 카탈로그에만 있다(UI는 제 카탈로그로 먼저 옮김) | [[03-quality-attribute-scenarios#1. 목록\|QA-13]] |
| T-3700 | 03-editor 2.7: 문구 키의 접두어가 알림의 종류이고, 종류가 수준을 정한다 | - |
| T-2301 | 만들 수 있는 블록 종류마다 명령 제목, 드래그 라벨, 툴바 이름이 있다 | [[03-quality-attribute-scenarios#1. 목록\|QA-12]] |
| T-2320 | 독일어의 풀기 · 접기 알림은 툴바처럼 If와 Case를 Verzweigung과 Fallauswahl로 부른다 | [[03-quality-attribute-scenarios#1. 목록\|QA-12]] |
| T-2321 | 독일어에서는 블록 종류마다 풀기 · 접기 알림이 툴바의 이름을 그대로 쓴다 | [[03-quality-attribute-scenarios#1. 목록\|QA-12]] |
| T-2638 | 재귀 펴 보기 알림은 Method 이름에 맞는 조사를 붙인다: 재귀를, 합병정렬을 | [[defects#BUG-26\|BUG-26]] |
| T-2639 | 채운 뒤의 한국어 알림에는 을(를) · 이(가) · 은(는)이 그대로 남지 않는다 | [[defects#BUG-26\|BUG-26]] |

^t-packages-editor-src-i18n-messages-test-ts

### [단위] `packages/editor/src/tutorial/symbols.test.ts`

튜토리얼 기호 · $id. Vitest · 테스트 3개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3031 | 파일 이름으로 쓰는 id가 겹치지 않는다 | - |
| T-3032 | 모든 언어에서 두 헤더 모양 모두로 만들어지고 그려진다 | - |
| T-3033 | 모든 언어에서 같은 자리에 같은 블록이 있다 | - |

^t-packages-editor-src-tutorial-symbols-test-ts

### [단위] `packages/editor/src/ui/block-order.test.ts`

메뉴의 블록 종류. Vitest · 테스트 2개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3532 | 삽입 · 감싸기 하위 메뉴는 호출 블록까지 화면의 한 가지 순서로 종류를 늘어놓는다 | [[ux-decisions\|UX MI1]] |
| T-3533 | 블록 종류가 이름에 든 명령에만 종류가 있다 | [[ux-decisions\|UX MI1]] |

^t-packages-editor-src-ui-block-order-test-ts

### [단위] `packages/editor/src/ui/command-view.test.ts`

commandViewSource. Vitest · 테스트 3개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1522 | 레지스트리가 바뀔 때마다 명령을 한 번만 계산해 모든 읽는 쪽이 함께 쓴다 | [[03-quality-attribute-scenarios#1. 목록\|QA-07]] |
| T-1523 | 바뀌지 않은 뷰는 그대로 쓰고, 아무것도 바뀌지 않았으면 목록 전체를 그대로 쓴다 | [[03-quality-attribute-scenarios#1. 목록\|QA-07]] |
| T-1524 | 인자 없는 메시지 키는 바뀔 때마다가 아니라 한 번만 포맷한다 | [[03-quality-attribute-scenarios#1. 목록\|QA-07]] |

^t-packages-editor-src-ui-command-view-test-ts

### [단위] `packages/editor/src/ui/context-menu-model.test.ts`

선택한 요소의 종류마다 컨텍스트 메뉴에 있는 것 (10-screen-layout "컨텍스트 메뉴", UX CM2), 편집기의 실제 명령으로. Vitest · 테스트 14개. 파일 전체가 확인하는 것: [[ux-decisions|UX CM2]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3182 | 반복 블록 안의 블록: 지금 적용되는 명령만 보이고, 이름이 적용될 대상을 말한다 | [[ux-decisions\|UX CM2]] |
| T-3183 | 제어 블록을 선택하면 상위 블록이 아니라 그 블록의 이름을 말한다 | [[ux-decisions\|UX CM2]] |
| T-3184 | 호출 블록의 첫 항목은 그 Method로 가기이고, 펴 보인 호출 블록은 닫는다 | [[ux-decisions\|UX CM2]] |
| T-3185 | 분기 라벨에는 띠 대신 새 분기를 만드는 단추가 있다 | [[ux-decisions\|UX CM2]] |
| T-3186 | 헤더의 항목은 다이어그램을 말하고, 이미 그 종류인 헤더로 바꾸기는 보이지 않는다 | [[ux-decisions\|UX CM2]] |
| T-3187 | 빈 default 칸과 펴 보인 블록에는 그것에 적용되는 몇 항목만 있다 | [[ux-decisions\|UX CM2]] |
| T-3188 | 접기 영역에서는 그 이름을 편집하고, 그 영역 자체를 접는다 | [[ux-decisions\|UX CM2]] |
| T-3189 | 위에 삽입하는 상태면 붙여넣기도 위에 한다 | [[ux-decisions\|UX CM2]] |
| T-3210 | catch는 위아래로, 다른 분기는 좌우로 이동하고, 마지막 분기에는 이동이 없다 | [[ux-decisions\|UX CM2]], [[01-requirements#^r-blk\|R-BLK-16]] |
| T-3190 | 빈 캔버스에서는 새 다이어그램과 붙여넣기가 먼저 온다 | [[ux-decisions\|UX CM1]], [[ux-decisions\|UX CM2]] |
| T-3191 | 아이콘은 아래에 · 위에 삽입하거나 감싸고, 감쌀 수 없는 종류에는 감싸기 명령이 없다 | [[ux-decisions\|UX CM2]], [[ux-decisions\|UX W2]] |
| T-3192 | Try까지 모든 블록 종류에 아이콘이 있다 | [[ux-decisions\|UX CM2]] |
| T-3193 | 헤더에는 전환 단추가 없다: 블록은 본문의 맨 앞에 들어간다 | [[ux-decisions\|UX CM2]] |
| T-3194 | UX CM2 · 03-editor 6.4: 읽기 전용 문서에는 띠가 없고, 할 수 있는 것만 보인다 | - |

^t-packages-editor-src-ui-context-menu-model-test-ts

### [단위] `packages/editor/src/ui/context-menu.test.tsx`

화면의 컨텍스트 메뉴 (10-screen-layout "컨텍스트 메뉴", UX CM2). Vitest + happy-dom · 테스트 24개. 파일 전체가 확인하는 것: [[ux-decisions|UX CM2]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3195 | 클릭은 아래에 삽입, `Shift`+클릭은 위에 삽입, `Ctrl`+클릭은 감싸기 | [[ux-decisions\|UX CM2]], [[ux-decisions\|UX W2]] |
| T-3196 | UX CM2 Q2: 전환 단추가 클릭이 할 일을 정하고, 감쌀 수 없는 아이콘은 비활성이며 아무 일도 하지 않는다 | - |
| T-3197 | 누르고 있는 키가 전환 단추에 보이고, 떼면 고른 것으로 돌아간다 | [[ux-decisions\|UX CM2]] |
| T-3198 | 메뉴를 열면 첫 아이콘에 포커스가 있고, 화살표와 글자 키가 된다 | [[ux-decisions\|UX CM2]] |
| T-3211 | Shift를 누른 채 글자를 누르면 띠에 보이는 대로 위에 삽입한다 | [[ux-decisions\|UX CM2]], [[ux-decisions\|UX K2]] |
| T-3199 | 포인터가 있는 아이콘의 블록이 들어갈 위치를 메뉴가 닫힐 때까지 다이어그램에 표시한다 | [[ux-decisions\|UX CM2]] |
| T-3200 | UX CM2 Q5: 툴바처럼 4px 넘게 움직이면 끌기가 시작되고 메뉴가 닫힌다 | - |
| T-3201 | UX CM2 Q5: 4px까지 미끄러진 것은 클릭이다 | - |
| T-3202 | UX CM2 Q3: 적용되지 않는 명령은 보이지 않는다 | - |
| T-3203 | 이동은 화살표 단추이고, 더 갈 수 없는 것은 비활성이며, 눌러도 메뉴가 닫히지 않는다 | [[ux-decisions\|UX CM2]] |
| T-3212 | 명령을 실행하면 키 입력이 다이어그램으로 가지만, 이동 뒤의 포커스는 그 단추에 남는다 | [[ux-decisions\|UX CM2]] |
| T-3213 | 메뉴 안에 포커스가 없어도 Esc가 메뉴를 닫는다 | [[ux-decisions\|UX CM2]] |
| T-3214 | 손가락으로는 탭이 끝나야 하위 메뉴가 열려서, 그 탭이 안의 명령을 실행하지 않는다 | [[ux-decisions\|UX CM2]] |
| T-3531 | 분기의 내용을 감싸는 하위 메뉴에 블록 아이콘이 있다 | [[ux-decisions\|UX MI1]] |
| T-3215 | 포인터를 올려 하위 메뉴가 열린 줄을 클릭해도 열린 채로 있다 | [[ux-decisions\|UX CM2]] |
| T-3216 | 단추 · 이동 줄 · 다른 줄에 포인터나 포커스가 가면 하위 메뉴가 닫힌다 | [[ux-decisions\|UX CM2]] |
| T-3217 | 헤더에서는 아이콘마다 어디에 삽입하는지가 설명으로 붙는다 | [[ux-decisions\|UX CM2]] |
| T-3207 | 목록이 위로 열리면 맨 위의 단추는 포인터 곁으로 내려오고, 줄의 순서는 그대로다 | [[ux-decisions\|UX CM2]] |
| T-3706 | 03-editor 2.6: 보여 줄 항목이 없는 메뉴는 열린 것으로 두지 않는다 | - |
| T-3204 | 띠는 포인터 위에, 목록은 포인터 아래에 있다 | [[ux-decisions\|UX CM2]] |
| T-3205 | 창의 아래쪽에서는 목록이 위로, 띠가 포인터 아래로 가고 둘이 겹치지 않는다 | [[ux-decisions\|UX CM2]] |
| T-3206 | 창의 위쪽과 오른쪽 끝에서도 띠와 목록이 창 안에 있다 | [[ux-decisions\|UX CM2]] |
| T-3961 | 목록이 포인터 위에 들어가지 않으면 블록 아이콘의 띠 아래에 놓이고, 띠를 덮지 않는다 | [[defects#BUG-51\|BUG-51]] |
| T-3962 | 창의 남은 자리보다 높은 목록은 그 자리에 맞춰 줄고 스크롤된다 | [[defects#BUG-51\|BUG-51]] |

^t-packages-editor-src-ui-context-menu-test-tsx

### [단위] `packages/editor/src/ui/dropdown.test.tsx`

작은 창에서 메뉴가 놓이는 자리. Vitest + happy-dom · 테스트 2개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3960 | 창의 오른쪽으로 나갈 툴바 메뉴는 왼쪽으로 옮겨 창 안에 놓인다 | [[defects#BUG-50\|BUG-50]] |
| T-3963 | 스크롤되는 목록의 하위 메뉴는 창 안에 놓이고 자기 줄을 따라간다 | [[defects#BUG-51\|BUG-51]] |

^t-packages-editor-src-ui-dropdown-test-tsx

### [단위] `packages/editor/src/ui/examples-modal.test.tsx`

첫 화면 소개 글이 든 예제 모달의 환영(UX SR2, 배치 W1). Vitest + happy-dom · 테스트 8개. 파일 전체가 확인하는 것: [[ux-decisions|UX SR2]], [[ux-decisions|UX EX2]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3046 | 소개 글이 든 환영 창에는 h1, 두 문장, 새 탭 링크가 있고, 그 뒤 예제 위에 h2와 안내 문장이 온다 | [[ux-decisions\|UX SR2]] |
| T-3047 | 소개 글이 없으면(Obsidian) 환영 창은 예전 그대로이고, 메뉴 모드는 소개 글을 보이지 않는다 | [[ux-decisions\|UX SR2]] |
| T-3048 | 첫 방문은 화면 언어의 소개 글을 받고, 닫으면 환영은 한 번뿐이며 도움말 › 예제…는 예제만 보인다 | [[ux-decisions\|UX SR2]] |
| T-3586 | 미리 만든 그림이 없으면 모달이 모든 예제를 그리고, 있으면 그리지 않는다 | [[01-requirements#^r-edit\|R-EDIT-25]] |
| T-3510 | 웹(%s)에서는 지금 문서에 대한 안내 전체, 예제 열 개, 그 뒤에 빈 문서와 파일 열기가 있다 | [[ux-decisions\|UX EX3]] |
| T-3511 | "%s" 카드는 모달을 닫고 %s를 실행한다 | [[ux-decisions\|UX EX2]] |
| T-3515 | 예제가 새 파일로 열릴 수 있는 셸(Obsidian)에서는 안내가 언제 그런지 말하고 예제 열 개만 있다 | [[01-requirements#^r-edit\|R-EDIT-25]] |
| T-3512 | 예제 카드는 모달을 닫고 셸에 그 예제를 한 번 열게 한다 | [[01-requirements#^r-edit\|R-EDIT-25]] |

^t-packages-editor-src-ui-examples-modal-test-tsx

### [단위] `packages/editor/src/ui/fetched-modals.test.tsx`

열 때 코드를 받는 모달(ADR-0061). Vitest + happy-dom · 테스트 9개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3990 | 한 번만 받아 두고, 받지 못했으면 다음에 다시 받는다 | [[03-quality-attribute-scenarios#1. 목록\|QA-09]] |
| T-4070 | draws again when the code came between drawing and the effect | [[03-quality-attribute-scenarios#1. 목록\|QA-09]] |
| T-3991 | 코드가 오면 모달이 열리고, 열기 전에는 아무것도 받지 않는다 | [[03-quality-attribute-scenarios#1. 목록\|QA-09]] |
| T-3992 | 코드를 받지 못하면 모달을 닫고 알린다 | [[03-quality-attribute-scenarios#1. 목록\|QA-09]] |
| T-3993 | 받는 동안 다이어그램에서 `Esc`를 누르면 그만두고, 모달이 나중에 열리지 않는다 | [[03-quality-attribute-scenarios#1. 목록\|QA-09]] |
| T-3994 | 문서를 편집할 수 있게 되면 바로 받고, 보기만 할 때는 받지 않는다 | [[03-quality-attribute-scenarios#1. 목록\|QA-09]], [[01-requirements#^r-web\|R-WEB-09]] |
| T-3995 | 코드를 받지 못하면 "닫음"으로 답하고 알린다 | [[03-quality-attribute-scenarios#1. 목록\|QA-09]], [[01-requirements#^r-web\|R-WEB-09]] |
| T-4063 | is fetched as soon as the document can be edited, not for a viewer; asked for before that, it opens when it comes | [[03-quality-attribute-scenarios#1. 목록\|QA-09]] |
| T-4064 | gives the keys back and says so when it cannot be fetched | [[03-quality-attribute-scenarios#1. 목록\|QA-09]] |

^t-packages-editor-src-ui-fetched-modals-test-tsx

### [단위] `packages/editor/src/ui/menu-model.test.ts`

메뉴 항목(menuEntries). Vitest · 테스트 1개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0330 | 03-editor 5.1: 메뉴를 묶음과 순서로 정렬하고 하위 메뉴를 제자리에 모은다 | - |

^t-packages-editor-src-ui-menu-model-test-ts

### [단위] `packages/editor/src/ui/notice-level.test.tsx`

실제 편집기에서 알림의 level과, 상태 표시줄이 그것을 다루는 방법(06-web 7). Vitest + happy-dom · 테스트 3개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3663 | 06-web 7: 다른 이름으로 저장의 결과는 info로 알린다 | - |
| T-3664 | 06-web 7: 저장 실패는 모두 경고로 알린다 | - |
| T-3665 | 06-web 7: 상태 표시줄은 편집기의 경고를 남겨 두고 info는 6초 뒤 지운다 | - |

^t-packages-editor-src-ui-notice-level-test-tsx

### [단위] `packages/editor/src/ui/openable-extensions.test.ts`

어떤 파일이 열리는지 적은 문구(R-EXP-05, UX UM2). Vitest · 테스트 1개. 파일 전체가 확인하는 것: [[01-requirements#^r-exp|R-EXP-05]], [[ux-decisions|UX UM2]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3570 | 열기 창과 "파일 열기" 카드가 모든 언어에서 .ns.svg, .ns, .nsd를 적는다 | - |

^t-packages-editor-src-ui-openable-extensions-test-ts

### [단위] `packages/editor/src/ui/places-modal.test.tsx`

열기 · 저장 창(R-WEB-09, UX BS1 · BS3 · BS4)과 "브라우저" 딱지(UX BS2). Vitest + happy-dom · 테스트 18개. 파일 전체가 확인하는 것: [[01-requirements#^r-web|R-WEB-09]], [[ux-decisions|UX BS1]], [[ux-decisions|UX BS2]], [[ux-decisions|UX BS3]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0923 | 열기는 어디서 열지 묻고, 이 컴퓨터 쪽은 운영체제의 파일 창으로 전달한다 | [[01-requirements#^r-web\|R-WEB-09]], [[ux-decisions\|UX BS1]] |
| T-0924 | 화살표 키로 두 쪽을 오가고, Esc는 답 없이 닫는다 | [[ux-decisions\|UX BS1]] |
| T-3704 | 03-editor 2.6: 열기 · 저장 창이 열려 있는 동안 엔진에 알리고, 그 아래의 모달은 보일 때만 알린다 | - |
| T-3707 | 03-editor 2.6: 열기 · 저장 창이 닫히면 포커스는 다이어그램이 아니라 그 아래의 모달로 간다 | - |
| T-3708 | 03-editor 2.6: 열기 · 저장 창 위의 확인 모달이 닫히면 포커스가 그 창으로 돌아온다 | - |
| T-3712 | 03-editor 2.6: 다이어그램에서 누른 `Esc`는 열기 · 저장 창을 닫고, 그 아래의 모달은 다음 `Esc`가 닫는다 | - |
| T-0925 | 브라우저 쪽은 이름 · 고친 때 · 크기를 보이고, 첫 줄이 선택되어 있다 | [[ux-decisions\|UX BS3]] |
| T-0926 | j k와 화살표로 선택하고 끝에서 반대쪽 끝으로 순환하며, Enter와 더블클릭으로 연다 | [[ux-decisions\|UX BS3]], [[ux-decisions\|UX K2]] |
| T-2917 | 문서 목록은 `j` / `k`를 자판의 위치로 읽고(한글 입력 상태에서도), `Ctrl` · `Alt`와 함께면 읽지 않는다 | [[ux-decisions\|UX K2]] |
| T-0927 | 버튼으로 이름 바꾸기 · 내보내기 · 삭제 · 모두 내보내기 · 가져오기를 한다 | [[ux-decisions\|UX BS3]], [[ux-decisions\|UX BS4]] |
| T-0928 | 브라우저에 문서가 없으면 그렇다고 알리고, 열기와 내보내기를 막는다 | [[ux-decisions\|UX BS3]] |
| T-0929 | 저장은 이름을 묻고 경고를 보이며, 줄을 선택하면 그 이름이 채워진다 | [[01-requirements#^r-web\|R-WEB-09]], [[ux-decisions\|UX BS4]] |
| T-0930 | 이 컴퓨터 쪽의 저장은 저장할 곳을 고르거나, 다른 브라우저에서는 내려받는다 | [[ux-decisions\|UX BS1]] |
| T-0931 | 배경을 누르면 모달이 닫힌다 | [[ux-decisions\|UX BS3]] |
| T-0932 | "고친 때"는 오늘이면 시각, 어제면 "어제", 올해면 월 · 일, 그 전이면 날짜 전체다 | - |
| T-0933 | 크기는 KB 정수(적어도 1)이고, 1 MB부터는 MB다 | - |
| T-0934 | 브라우저 문서는 이름 옆에 "브라우저" 딱지를 단다 | [[ux-decisions\|UX BS2]] |
| T-0935 | 답이 넷인 질문은 넷째 버튼을 취소와 확인 사이에 둔다 | [[ux-decisions\|UX US1]] |

^t-packages-editor-src-ui-places-modal-test-tsx

### [단위] `packages/editor/src/ui/toasts.test.tsx`

다이어그램 오른쪽 위의 토스트 (UX NT2). Vitest + happy-dom · 테스트 10개. 파일 전체가 확인하는 것: [[ux-decisions|UX NT2]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3908 | 결과는 토스트와 상태 표시줄에 보이고, 토스트는 6초 뒤 사라진다 | - |
| T-3909 | 거절도 6초 뒤 사라지고 상태 표시줄에는 남는다 | - |
| T-3910 | 경고는 뒤에 온 결과 위에, 토스트를 닫을 때까지 남는다 | - |
| T-3911 | 포인터를 토스트에 올려 두면 사라지지 않는다 | - |
| T-3912 | 경고는 셋까지 보이고 나머지는 세며, 하나를 닫으면 다음 것이 나온다 | - |
| T-3913 | 모달이 열려 있으면 토스트 하나만 보이고, 닫아도 모달은 남는다 | - |
| T-3914 | 다이어그램 영역이 좁으면 토스트 하나만 보인다 | - |
| T-3915 | 토스트는 포커스를 가져가지 않고, 키보드로 닫으면 키 입력이 다이어그램으로 돌아간다 | - |
| T-3916 | 경고는 alert로 읽히고 상태 표시줄에서 한 번 더 읽히지 않는다 | - |
| T-3917 | 보기 모드에도 토스트가 보이지만, 따로 안내가 있는 편집 거절은 보이지 않는다 | - |

^t-packages-editor-src-ui-toasts-test-tsx

### [단위] `packages/editor/src/ui/view-bar.test.tsx`

보기 모드 (R-WEB-06). Vitest + happy-dom · 테스트 9개. 파일 전체가 확인하는 것: [[01-requirements#^r-web|R-WEB-06]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0887 | 메뉴 바 · 툴바 · 상태 표시줄 대신 막대 하나와 다이어그램을 보인다 | - |
| T-0888 | "편집하기"는 셸을 호출하고 키를 다이어그램으로 되돌린다 | - |
| T-0889 | 가장 최근의 알림을 바에 보인다 | - |
| T-0890 | 컨텍스트 메뉴를 열지 않는다 | - |
| T-0891 | 보기 모드가 아니면 편집 화면이 있다 | - |
| T-2980 | 다이어그램을 편집할 수 있다고 바와 다이어그램 위의 카드에서 알린다 | - |
| T-2981 | "그냥 보기", `Esc`, 카드 밖을 누르면 카드가 닫히고, 바의 "편집하기"가 깜빡인다 | - |
| T-3402 | 카드를 닫는 누름에도 바의 "편집하기" 버튼과 그 포커스는 그대로다 | - |
| T-2982 | 보기 모드에서 거절된 편집은 바의 거절 문구 대신 선택 옆에 "편집하기"를 보인다 | - |

^t-packages-editor-src-ui-view-bar-test-tsx

### [단위] `packages/editor/src/version.test.ts`

버전(ADR-0064). Vitest · 테스트 3개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0331 | core 버전은 유의적 버전이다 | - |
| T-0332 | coreVersion은 core의 버전, editorVersion은 편집기의 버전으로 각각 따로 있다 | - |
| T-1161 | “이 버전에서 바뀐 것”이 모든 언어에서 지금 웹 버전으로 시작한다 | - |

^t-packages-editor-src-version-test-ts

## 5. 파일

파일 형식(모델이 든 SVG)의 쓰기 · 읽기 · 왕복, 손상된 파일, 편집기와 셸의 약속, 웹의 저장 · 열기 · 내려받기, 로컬 백업, 탭 잠금, 최근 파일, PNG · SVG · PDF 내보내기와 인쇄, 공유 링크와 보기 모드, 다른 AI를 위한 안내서와 모델의 JSON Schema → [[01-file-format]], [[06-web]]. 파일 61개, 테스트 619개.

### [E2E] `apps/web/e2e/export.spec.ts`

브라우저에서의 내보내기와 인쇄. Playwright · 테스트 6개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0987 | 다이어그램을 모델 없는 SVG로 내보낸다 | - |
| T-0988 | 페이지로 나눈 PDF를 내보낸다 | - |
| T-0989 | 메뉴와 Ctrl+P로 인쇄 보기를 거쳐 인쇄한다 | - |
| T-0990 | 다른 도구로 고친 그림이 모델과 다르다고 알린다 | - |
| T-0991 | 문서 설정을 켜면 텍스트를 외곽선으로 저장한다 | - |
| T-2715 | Structorizer 파일을 저장하지 않은 새 문서로 열고, 다시 .nsd로 내보낸다 | [[01-requirements#^r-exp\|R-EXP-05]] |

^t-apps-web-e2e-export-spec-ts

### [E2E] `apps/web/e2e/files.spec.ts`

인수 테스트가 다루지 않는 웹 셸의 브라우저 흐름(06-web 1, 2). Playwright · 테스트 4개. 파일 전체가 확인하는 것: [[01-requirements#^r-web|R-WEB-09]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0334 | 모델이 없는 SVG는 열지 않고, 이유를 보인다 | [[01-requirements#^r-web\|R-WEB-02]] |
| T-0338 | 06-web 2: 같은 파일을 연 둘째 탭은 보기만 한다 | - |
| T-0971 | 브라우저에 저장하고, 새로 고친 뒤 열고, 편집을 저장하고, 모두 내보내고, 삭제한다 | [[01-requirements#^r-web\|R-WEB-09]], [[ux-decisions\|UX BS1]], [[ux-decisions\|UX BS2]], [[ux-decisions\|UX BS3]], [[ux-decisions\|UX BS4]] |
| T-3746 | 이 브라우저에 남은 것을 지우면, 페이지를 떠났다 와도 되살아나지 않는다 | [[ux-decisions\|UX BC1]] |

^t-apps-web-e2e-files-spec-ts

### [E2E] `apps/web/e2e/share.spec.ts`

브라우저에서의 공유 링크와 보기 모드 (R-WEB-05, R-WEB-06). Playwright · 테스트 6개. 파일 전체가 확인하는 것: [[01-requirements#^r-web|R-WEB-05]], [[01-requirements#^r-web|R-WEB-06]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0892 | 보기 모드로 열리는 공유 링크를 복사하고, "편집하기"로 편집할 수 있게 된다 | - |
| T-3400 | 카드가 떠 있어도 바의 "편집하기"는 첫 클릭에 편집으로 넘어간다 | [[01-requirements#^r-web\|R-WEB-06]], [[ux-decisions\|UX SH6]] |
| T-3401 | 카드를 닫은 뒤 편집이 거절되면 바의 "편집하기"가 다시 깜빡인다 | [[ux-decisions\|UX SH6]] |
| T-0893 | 손상된 공유 링크는 이유를 말하고 평소처럼 편집 화면을 연다 | - |
| T-1128 | 다른 AI가 손으로 쓴 링크(`u`)는 보기 모드로 열리고, 깨진 링크는 이유를 보이고 복사한다 | [[01-requirements#^r-web\|R-WEB-10]], [[ux-decisions\|UX LG2]], [[ux-decisions\|UX LG6]] |
| T-1173 | 앱이 뜬 뒤에도 AI 도구를 위한 글이 `#root` 밖에 보이지 않게 남고, 도움말은 사용법의 AI 꼭지를 연다 | [[01-requirements#^r-web\|R-WEB-10]], [[ux-decisions\|UX LG7]] |

^t-apps-web-e2e-share-spec-ts

### [통합] `apps/web/src/files/web-document-store.test.ts`

웹 문서 저장소 · 웹 문서 저장소: Chromium · 웹 문서 저장소: 다른 브라우저 · 웹 문서 저장소: 브라우저 문서(R-WEB-09). Vitest · 테스트 30개. 파일 전체가 확인하는 것: [[01-requirements#^r-web|R-WEB-09]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0339 | 원래 파일에 쓰고, 저장할 때 권한을 묻는다 | [[01-requirements#^r-web\|R-WEB-02]] |
| T-0340 | 06-web 2: 자동 저장은 권한을 묻지 않고, 권한이 없으면 쓰기를 거절당한다 | - |
| T-0341 | 06-web 2: 권한을 받으면 자동 저장이 쓸 수 있다 | - |
| T-0342 | 06-web 1: File System Access가 없으면 저장은 같은 이름으로 내려받는다 | - |
| T-0343 | 06-web 1: "다른 이름으로 내려받기"는 이름을 묻고 문서의 확장자를 지킨다 | - |
| T-0680 | 06-web 1: 새 문서의 첫 저장은 저장 대화 상자를 보이고 새 키를 받는다 | - |
| T-0681 | 06-web 2: 자동 저장은 새 문서에 저장 대화 상자를 보이지 않는다 | - |
| T-0682 | 저장 대화 상자를 닫으면 저장을 취소한다 | - |
| T-0683 | 실패한 저장 대화 상자는 실패한 저장이다 | - |
| T-0684 | 06-web 1: 같은 파일에 "다른 이름으로 저장"하면 문서 키를 지킨다 | - |
| T-0685 | 06-web 1: "다른 이름으로 저장"은 문서의 확장자가 붙은 이름을 제안한다 | - |
| T-0686 | 06-web 2: 거절한 권한은 거절된 저장이다 | - |
| T-0687 | 06-web 2: 브라우저가 허용하지 않는 쓰기는 거절이고, 다른 쓰기 오류는 실패다 | - |
| T-3642 | 06-web 2: 쓰기가 거절되면 다음 저장에서 권한을 다시 요청한다 | - |
| T-3643 | 06-web 2: 권한이 허용되면 그 뒤의 저장은 요청하지 않고 쓴다 | - |
| T-3644 | 06-web 2: 자동 저장은 권한을 허용한 저장이 있을 때까지 기다리고, 권한을 잃으면 다시 기다린다 | - |
| T-3645 | 06-web 1: 다른 파일로 "다른 이름으로 저장"한 뒤에는 Ctrl+S가 그 파일에 쓰고 키를 유지한다 | - |
| T-0688 | 자기를 연 파일을 읽는다 | - |
| T-0689 | 06-web 1: 내려받을 때마다 먼저 셸에 알린다 | - |
| T-0690 | 06-web 1: 취소한 "다른 이름으로 내려받기"는 아무것도 바꾸지 않는다 | - |
| T-0691 | 실패한 내려받기는 실패한 저장이다 | - |
| T-0692 | 새 문서에는 읽을 파일이 없다 | - |
| T-3699 | 문서의 종류는 문서가 있는 곳에서 정해진다 (11-documents-and-files) | [[01-requirements#^r-web\|R-WEB-02]] |
| T-0936 | 브라우저 문서는 그 문서 키로 브라우저에 저장되고 자동 저장된다 | [[ux-decisions\|UX BS2]] |
| T-0937 | 다른 이름으로 저장은 어디에 저장할지 묻고, 이 브라우저를 고르면 받은 키로 문서를 옮긴다 | [[ux-decisions\|UX BS1]] |
| T-0938 | 이 컴퓨터로 다른 이름으로 저장하면 내려받고, 창을 닫으면 취소한다 | [[ux-decisions\|UX BS1]] |
| T-1371 | 06-web 1: 이 컴퓨터로 하는 첫 저장은 이름을 물은 뒤 내려받는다 | - |
| T-1372 | 06-web 1: 첫 저장의 이름 묻기를 취소하면 저장하지 않는다 | - |
| T-0939 | 브라우저에 쓰지 못하면 문서는 원래 위치에 남는다 | [[01-requirements#^r-web\|R-WEB-09]] |
| T-0940 | 브라우저 문서가 없는 저장소는 브라우저에 쓰지 못한다 | - |

^t-apps-web-src-files-web-document-store-test-ts

### [통합] `apps/web/src/shell/document-kinds.test.ts`

문서의 종류(11-documents-and-files "문서의 종류와 생애"), 실제 편집기로. Vitest + happy-dom · 테스트 12개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3630 | 새 문서(%s): 저장은 위치를 묻고, 편집하면 ●를 보이고, 떠날 때 묻고, 자동 저장하지 않는다 | [[01-requirements#^r-all\|R-ALL-03]], [[ux-decisions\|UX US1]] |
| T-3631 | 파일 문서: 저장은 그 파일에 쓰고, 떠날 때 묻지 않고, 자동 저장한다 | [[01-requirements#^r-web\|R-WEB-02]] |
| T-3632 | 파일에 쓸 수 없는 브라우저의 파일 문서: 저장은 내려받고, 떠날 때 묻지 않고, 자동 저장하지 않는다 | [[01-requirements#^r-web\|R-WEB-02]] |
| T-3633 | 브라우저 문서(파일에 쓸 수 있음: %s): 저장과 자동 저장이 이 브라우저에 쓰고, 떠날 때 묻지 않는다 | [[01-requirements#^r-web\|R-WEB-09]], [[ux-decisions\|UX BS2]] |
| T-3634 | 보기 모드의 공유 링크는 보기 모드라는 이유로 읽기 전용이다. 편집 · 로컬 백업 · 자동 저장이 없고, 떠날 때 묻지 않는다 | [[01-requirements#^r-web\|R-WEB-06]] |
| T-3635 | 다른 탭이 편집 중인 파일은 그 탭이 놓을 때까지 읽기 전용이고 이유를 알린다 | [[01-requirements#^r-web\|R-WEB-02]], [[ux-decisions\|UX RO1]] |
| T-3636 | 공유 링크를 편집해 이 %s에 저장하면 다음 편집부터 자동 저장한다 | [[ux-decisions\|UX SH4]] |
| T-3637 | 자동 저장은 읽기 전용 문서를 쓰지 않는다. 복원한 편집이 있어도 같다 | [[01-requirements#^r-web\|R-WEB-02]] |
| T-3638 | UX W3-b: 자동 저장을 끄면 아무것도 쓰지 않는다. 기다리는 동안 꺼도 같다 | - |
| T-3639 | 06-web 2: 쓰기 권한이 없으면 자동 저장은 쓰지도 요청하지도 않고, 권한이 있는 저장 뒤에 다시 시작한다 | - |
| T-3640 | 다른 파일로 다른 이름으로 저장하면 옛 로컬 백업을 삭제하고 탭 잠금을 옮긴다 | [[01-requirements#^r-web\|R-WEB-03]], [[defects#BUG-18\|BUG-18]] |
| T-3641 | 06-web 2: 그사이 저장된 것을 자동 저장이 다시 쓰지 않는다 | - |

^t-apps-web-src-shell-document-kinds-test-ts

### [통합] `apps/web/src/shell/leaving-while-saving.test.ts`

실제 편집기를 붙인 웹 셸. Vitest + happy-dom · 테스트 45개. 파일 전체가 확인하는 것: [[defects#BUG-27|BUG-27]], [[defects#BUG-45|BUG-45]], [[defects#BUG-46|BUG-46]], [[defects#BUG-47|BUG-47]], [[defects#BUG-48|BUG-48]], [[defects#BUG-28|BUG-28]], [[defects#BUG-49|BUG-49]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3541 | 아직 끝나지 않은 자동 저장은 그사이 연 파일이 아니라 시작할 때의 파일에 쓴다 | [[defects#BUG-27\|BUG-27]] |
| T-3542 | 저장이 시작된 뒤의 편집은 다른 문서로 가도 로컬 백업에 남는다 | [[defects#BUG-27\|BUG-27]] |
| T-3543 | 다음 문서가 나올 때까지 셸과 편집기는 모두 화면에 있는 문서를 가리킨다 | [[defects#BUG-27\|BUG-27]] |
| T-3544 | 다른 문서로 간 뒤에 끝난 저장은 지금 연 문서의 로컬 백업을 건드리지 않는다 | [[defects#BUG-27\|BUG-27]] |
| T-3545 | 계속 열려 있는 문서를 저장하는 동안의 편집은 다시 로컬 백업에 들어간다 | [[defects#BUG-27\|BUG-27]] |
| T-3546 | 다른 문서로 간 뒤에 끝난 다른 이름으로 저장은 제 문서의 나중 편집을 지키고, 지금 연 문서는 탭 잠금을 지킨다 | [[defects#BUG-27\|BUG-27]] |
| T-3547 | 파일이 화면에 나오기 직전에 새 문서에서 누른 저장은 그 파일에 쓰이지 않는다 | [[defects#BUG-27\|BUG-27]] |
| T-3590 | 다른 문서를 열기 전에 "저장"을 골라도 탭 잠금은 새로 연 문서의 것이다 | [[defects#BUG-27\|BUG-27]] |
| T-3591 | 아직 끝나지 않은 저장이 그사이 삭제한 브라우저 문서를 되살리지 않는다 | [[defects#BUG-27\|BUG-27]] |
| T-3592 | 읽을 수 없는 로컬 백업은 아무것도 바꾸지 않는다. 지금 연 문서는 제 저장 위치를 지킨다 | [[defects#BUG-27\|BUG-27]] |
| T-3593 | 같은 파일을 다시 연 뒤에 끝난 다른 이름으로 저장은 그 파일의 로컬 백업을 그대로 둔다 | [[defects#BUG-27\|BUG-27]] |
| T-3594 | 편집한 직후 열려 있는 파일을 다시 열면 그 편집을 복원할지 묻는다 | [[defects#BUG-27\|BUG-27]] |
| T-3653 | 자동 저장이 권한을 확인하는 사이에 연 다른 문서에는 쓰지 않는다 | [[defects#BUG-27\|BUG-27]] |
| T-3654 | 문서를 떠난 뒤에 거절된 자동 저장은 지금 연 문서에 대해 아무것도 알리지 않는다 | [[defects#BUG-27\|BUG-27]] |
| T-3655 | 브라우저 문서를 덮어쓰는 다른 이름으로 저장은 그 문서의 로컬 백업을 삭제한다 | [[01-requirements#^r-web\|R-WEB-09]] |
| T-3656 | 문서를 떠난 뒤 끝난 다른 이름으로 저장은 덮어쓴 문서의 옛 로컬 백업을 삭제하고, 지금 쓰는 것은 남긴다 | [[defects#BUG-27\|BUG-27]] |
| T-3657 | 복원한 편집이 있는 읽기 전용 새 문서를 떠날 때 묻지도 알리지도 않는다 | [[ux-decisions\|UX RO1]] |
| T-3596 | 브라우저 문서의 이름을 바꿔도 이름을 적는 사이에 저장된 내용을 지킨다 | [[defects#BUG-38\|BUG-38]] |
| T-3597 | "복원할까요?"를 Esc로 닫거나 그 자리에 다른 질문이 뜨면 로컬 백업을 지키고 아무것도 열지 않는다 | [[defects#BUG-39\|BUG-39]], [[ux-decisions\|UX US2]] |
| T-3598 | 시작할 때의 "복원할까요?"에 답하지 않으면 로컬 백업을 지킨다 | [[defects#BUG-39\|BUG-39]] |
| T-3840 | 저장이 끝나기 전에 다시 열면 저장한 내용이 나오고 아무것도 묻지 않는다 | [[defects#BUG-45\|BUG-45]] |
| T-3841 | "복원할까요?"가 떠 있는 동안 자동 저장하지 않아, "버리기"를 누르면 파일이 그대로다 | [[defects#BUG-45\|BUG-45]] |
| T-3842 | "복원할까요?"를 답하지 않고 닫으면 자동 저장을 이어 간다 | [[defects#BUG-45\|BUG-45]], [[ux-decisions\|UX US2]] |
| T-3843 | 문서가 다시 나오기 직전에 시작한 저장도 기다린다 | [[defects#BUG-45\|BUG-45]] |
| T-3844 | 저장하는 사이에 떠난 문서를 저장이 끝나기 전에 다시 열면 저장한 내용이 나온다 | [[defects#BUG-45\|BUG-45]] |
| T-3845 | 자동 저장이 쓰는 사이에 다시 연 브라우저 문서는 저장한 내용을 보인다 | [[defects#BUG-45\|BUG-45]] |
| T-3853 | 저장을 기다리던 문서는 그 뒤에 연 문서를 밀어내지 않는다 | [[defects#BUG-45\|BUG-45]] |
| T-3855 | 새 문서를 지금 여는 바로 그 파일에 저장하면 저장한 내용으로 열린다 | [[defects#BUG-45\|BUG-45]] |
| T-3856 | 권한을 묻던 자동 저장이 "복원할까요?" 뒤에서 파일을 쓰지 않음 | [[defects#BUG-45\|BUG-45]] |
| T-3857 | 두 번 열어도 두 번째 질문이 떠 있는 동안 자동 저장을 멈춤 | [[defects#BUG-45\|BUG-45]] |
| T-3858 | 저장을 기다리는 사이에 삭제된 브라우저 문서는 열리지 않음 | [[defects#BUG-45\|BUG-45]] |
| T-3859 | 열려 있는 문서가 다시 열리기 직전에 한 편집을 잃지 않음 | [[defects#BUG-45\|BUG-45]] |
| T-3846 | 그대로 다른 문서로 가면 되돌린 상태가 로컬 백업에 남고, 다시 열 때 복원을 묻는다 | [[defects#BUG-46\|BUG-46]] |
| T-3847 | 그 문서에 머물면 자동 저장이 되돌린 상태를 쓴다 | [[defects#BUG-46\|BUG-46]] |
| T-3848 | 이름을 바꾸고 새로 고쳐 복원한 편집은 새 이름으로 저장된다 | [[defects#BUG-47\|BUG-47]] |
| T-3849 | 저장은 다른 탭이 바꾼 이름을 그대로 두고 그 이름을 보인다 | [[defects#BUG-47\|BUG-47]] |
| T-3850 | 첫 저장이 저장 공간 권한을 묻는 동안 바꾼 이름이 남는다 | [[defects#BUG-47\|BUG-47]] |
| T-3851 | 지금 연 문서 위에 아무것도 알리지 않고, 떠날 때의 알림이 남는다 | [[defects#BUG-48\|BUG-48]] |
| T-3852 | 실패한 다른 이름으로 저장은 어느 문서인지 이름으로 알린다 | [[defects#BUG-48\|BUG-48]] |
| T-3860 | 새 문서의 첫 저장이 실패하면 그 문서의 이름을 넣어 알림(떠날 때 알린 것이 없으므로) | [[defects#BUG-48\|BUG-48]] |
| T-3548 | "편집하기"는 문서를 저장 안 됨으로 만들고 곧바로 로컬 백업에 넣으며, 다른 문서로 가려면 먼저 묻는다 | [[defects#BUG-28\|BUG-28]], [[ux-decisions\|UX UM2]] |
| T-3549 | 보기 모드에서 파일로 저장했으면 "편집하기" 뒤에도 저장 안 됨이 아니다 | [[defects#BUG-28\|BUG-28]], [[ux-decisions\|UX UM2]] |
| T-3595 | 보기 모드의 다른 이름으로 저장이 끝나기 전에 "편집하기"를 눌러도, 끝나면 저장됨이 된다 | [[defects#BUG-28\|BUG-28]] |
| T-3920 | 저장하지 않은 편집을 두고 다른 도구로 그림을 고친 파일을 열면 둘 다 알린다 | [[defects#BUG-49\|BUG-49]] |
| T-3921 | 다른 탭에서 열려 있고 다른 도구로 그림을 고친 파일은 둘 다 알린다 | [[defects#BUG-49\|BUG-49]] |

^t-apps-web-src-shell-leaving-while-saving-test-ts

### [통합] `apps/web/src/shell/web-shell.test.ts`

웹 셸 · 웹 셸: 한 번도 저장하지 않은 새 문서를 떠날 때(UX US1) · 웹 셸: 열기 · 웹 셸: 파일 드롭 · 웹 셸: 최근 파일 · 웹 셸: 다시 연 파일의 키(R-EXP-04, R-WEB-03) · 웹 셸: 저장 · 웹 셸: 내보내기, 언어, 탭 · 웹 셸: 공유 링크와 보기 모드(R-WEB-05, R-WEB-06) · 웹 셸: 브라우저 문서(R-WEB-09) · 웹 셸: "브라우저에 저장"과 그 알림, 한 번만(UX US1) · 웹 셸: 텍스트로 붙여넣은 문서(R-WEB-11) · 웹 셸: Structorizer 파일(R-EXP-05). Vitest · 테스트 106개. 파일 전체가 확인하는 것: [[ux-decisions|UX US1]], [[01-requirements#^r-exp|R-EXP-04]], [[01-requirements#^r-web|R-WEB-03]], [[01-requirements#^r-web|R-WEB-05]], [[01-requirements#^r-web|R-WEB-06]], [[01-requirements#^r-web|R-WEB-09]], [[01-requirements#^r-web|R-WEB-11]], [[01-requirements#^r-exp|R-EXP-05]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0344 | 03-editor 6.1: 명령 목록에 새로 만들기 · 열기 · 최근 파일 · 내보내기를 더한다 | - |
| T-0345 | 탭 제목에 이름과 ●를 보인다 | [[ux-decisions\|UX W3]] |
| T-3050 | 시작할 때의 새 문서는 처음 바뀔 때까지 페이지의 제목을 지키고, 그 뒤로는 돌아가지 않는다 | [[ux-decisions\|UX SR2]] |
| T-0346 | 모델이 없는 SVG는 문서를 바꾸지 않고, 이유를 알린다 | [[01-requirements#^r-web\|R-WEB-02]] |
| T-0347 | 저장한 파일을 열고 브라우저 사본으로 목록에 올린다 | [[01-requirements#^r-web\|R-WEB-02]], [[01-requirements#^r-exp\|R-EXP-04]] |
| T-0348 | 편집하고 0.5초 뒤에 로컬 백업을 쓰고, 저장하면 삭제한다 | [[01-requirements#^r-web\|R-WEB-03]] |
| T-0349 | 시작할 때 가장 새 로컬 백업의 복원을 묻고, 저장하지 않은 문서로 연다 | [[01-requirements#^r-web\|R-WEB-03]] |
| T-0350 | 복원을 거절하면 그 로컬 백업을 삭제한다 | [[01-requirements#^r-web\|R-WEB-03]] |
| T-0351 | 03-editor 6.1: 저장하지 않은 편집을 두고 다른 문서로 가면 로컬 백업에 남기고 그렇다고 알린다 | - |
| T-0827 | 새 문서 · 예제 · 파일이 지금 문서를 바꾸기 전에 묻고, 취소하면 그대로 둔다 | - |
| T-0828 | 최근 파일이 지금 문서를 바꾸기 전에도 묻고, 열 수 없는 파일은 묻지 않는다 | - |
| T-0829 | "버리고 열기"는 다른 문서를 열고, 로컬 백업을 지우며 알리지 않는다 | - |
| T-0830 | "저장"은 먼저 저장하고 다른 문서를 연다 | - |
| T-0831 | 저장을 취소하면 지금 문서에 그대로 남는다 | - |
| T-0832 | 고친 것이 없거나 한 번 저장한 새 문서는 묻지 않고 떠난다 | - |
| T-0833 | 고친 예제도 새 문서로 다룬다 | - |
| T-0693 | 손상된 파일을 열 수 없는 이유를 알린다 | [[01-requirements#^r-web\|R-WEB-02]] |
| T-0694 | 더 새 버전이 저장한 파일은 다시 읽으라고 알린다 | [[01-requirements#^r-web\|R-WEB-02]] |
| T-0695 | 내용을 읽을 수 없는 파일은 읽지 못했다고 알린다 | - |
| T-0696 | 브라우저 사본을 다시 열면 이름으로 그 로컬 백업을 찾아 복원을 묻는다 | [[01-requirements#^r-web\|R-WEB-03]] |
| T-0697 | 파일 핸들이 있는 로컬 백업을 복원하면 계속 그 파일에 쓴다 | [[01-requirements#^r-web\|R-WEB-03]] |
| T-0698 | 복원한 브라우저 사본의 로컬 백업은 그 사본을 지킨다 | [[01-requirements#^r-web\|R-WEB-03]] |
| T-0699 | 예제를 그 이름의 새 문서로 연다 | - |
| T-0700 | File System Access가 없으면 파일 입력으로 고른 파일을 연다 | [[01-requirements#^r-web\|R-WEB-02]] |
| T-0701 | 파일 입력을 닫으면 아무것도 열지 않는다 | - |
| T-0702 | File System Access가 있으면 고른 파일을 열고 그 파일에 다시 저장한다 | [[01-requirements#^r-web\|R-WEB-02]] |
| T-0703 | 열기 대화 상자를 닫으면 아무것도 열지 않는다 | - |
| T-0704 | 고른 파일을 읽을 수 없으면 읽지 못했다고 알린다 | - |
| T-0705 | 06-web 1: 드롭한 파일 하나를 연다 | - |
| T-0706 | 06-web 1: 여러 파일을 드롭하면 한 번에 한 파일씩 연다고 알린다 | - |
| T-0707 | 파일이 없는 드롭은 무시하고, 파일 항목만 센다 | - |
| T-0708 | 06-web 1: Chromium에서는 드롭한 파일을 원래 파일에 다시 저장한다 | - |
| T-0709 | 06-web 1: 드롭한 것이 폴더면 함께 온 파일로 대신한다 | - |
| T-0710 | 최근 파일에서 브라우저 사본을 연다 | [[01-requirements#^r-exp\|R-EXP-04]] |
| T-0711 | 이동되거나 삭제된 최근 파일은 없음으로 표시한다 | [[01-requirements#^r-exp\|R-EXP-04]] |
| T-0712 | 읽기 권한이 없는 최근 파일은 열지 않는다 | [[01-requirements#^r-exp\|R-EXP-04]] |
| T-0713 | 최근 파일을 그 핸들로 연다 | [[01-requirements#^r-exp\|R-EXP-04]] |
| T-3646 | 최근 파일에 있는 파일을 다시 열면 키를 유지하고 로컬 백업을 찾는다 | [[01-requirements#^r-exp\|R-EXP-04]] |
| T-3647 | 내려받은 사본을 다시 열면 이름이 같은 최근 항목의 키를 쓴다 | [[01-requirements#^r-exp\|R-EXP-04]] |
| T-3648 | 이름이 같은 다른 파일은 자기 키를 새로 받는다 | [[01-requirements#^r-exp\|R-EXP-04]] |
| T-0714 | 06-web 1: 이 브라우저는 파일에 쓰지 않고 내려받는다고 한 번 알린다 | - |
| T-0715 | 06-web 1: "다른 이름으로 내려받기"는 편집기 안에서 이름을 묻는다 | - |
| T-0716 | 06-web 2: 편집하고 2초 뒤에 파일에 자동 저장한다 | - |
| T-0717 | UX W3-b: 설정이 꺼져 있으면 자동 저장하지 않는다 | - |
| T-0718 | 06-web 2: 쓰기가 허용되지 않으면 자동 저장은 멈추고 그렇다고 알린다 | - |
| T-0719 | 06-web 2: 실패한 자동 저장은 기록만 하고 보이지 않는다 | - |
| T-0720 | 06-web 2: 아직 쓰기 권한이 없으면 자동 저장은 쓰지 않는다 | - |
| T-0721 | suspend는 기다리던 로컬 백업을 바로 쓴다 | [[01-requirements#^r-web\|R-WEB-03]] |
| T-0722 | 렌더링할 수 없는 PNG 내보내기는 실패했다고 알린다 | [[01-requirements#^r-exp\|R-EXP-01]] |
| T-0992 | PNG · SVG · PDF를 내보내기 하위 메뉴에, 인쇄를 그 아래에 둔다 | - |
| T-0993 | 인쇄 보기로 인쇄하고, 페이지를 만들지 못하면 그렇다고 알린다 | - |
| T-0994 | 글꼴이 없는 PDF 내보내기는 실패했다고 알린다 | - |
| T-0723 | 화면 언어를 바꾸면 셸 명령의 이름이 바뀐다 | [[01-requirements#^r-nfr\|R-NFR-04]] |
| T-0724 | 언어를 바꾼 뒤의 알림은 새 언어로 나온다 | [[01-requirements#^r-nfr\|R-NFR-04]] |
| T-0725 | 화면 언어를 바꾼 뒤 만든 새 문서의 이름은 새 언어다 | [[01-requirements#^r-nfr\|R-NFR-04]], [[defects#BUG-55\|BUG-55]] |
| T-0726 | dispose는 셸 명령을 없앤다 | - |
| T-0727 | 06-web 2: 다른 탭에서 연 파일은 그 탭이 놓을 때까지 보기 전용이다 | [[defects#BUG-18\|BUG-18]] |
| T-0895 | 파일 메뉴에 "공유 링크 복사"를 더하고, 그 문서를 여는 링크를 복사한다 | - |
| T-0896 | 시작할 때 링크를 새 문서로 보기 모드에서 열고, 복원을 묻지 않는다 | [[defects#BUG-18\|BUG-18]] |
| T-0897 | "편집하기"는 같은 문서를 편집할 수 있게 한다. 편집은 로컬 백업에 남고, 떠날 때 먼저 묻는다 | - |
| T-0898 | 시작할 때의 손상된 링크는 이유를 말하고 평소처럼 시작한다 | - |
| T-0899 | 모델이 파일의 검사를 통과하지 못하는 링크는 열지 않는다 | - |
| T-3730 | 그리기에 너무 큰 링크나 붙여넣은 모델은 열지 않고, 그렇다고 알린다 | [[03-quality-attribute-scenarios#1. 목록\|QA-21]], [[01-requirements#^r-web\|R-WEB-11]] |
| T-3731 | 링크의 문서를 그릴 수 없어도 앱은 시작된다 | [[03-quality-attribute-scenarios#1. 목록\|QA-21]] |
| T-0900 | 나중에 연 링크는 편집한 새 문서를 바꾸기 전에 묻고, 그 뒤 보기 모드로 보인다 | - |
| T-0901 | 다른 문서를 열면 보기 모드가 끝난다. 쓸 만한 이름이 없는 링크는 제목 없음이다 | - |
| T-1129 | 열리지 않는 링크는 파서의 이유를 보이고, 링크를 만든 AI에게 줄 수 있게 복사한다 | [[01-requirements#^r-web\|R-WEB-10]], [[ux-decisions\|UX LG6]] |
| T-1130 | 이유 모달을 닫으면 아무것도 복사하지 않고, 클립보드가 거절하면 손으로 복사하게 이유를 보인다 | [[01-requirements#^r-web\|R-WEB-10]], [[ux-decisions\|UX LG6]] |
| T-0941 | 첫 저장은 어디에 저장할지 묻고, 처음에는 이 컴퓨터 쪽이며, 이름은 첫 다이어그램의 헤더 이름이다 | [[01-requirements#^r-web\|R-WEB-09]], [[ux-decisions\|UX BS1]] |
| T-0942 | Ctrl+S와 자동 저장은 브라우저 문서에 쓴다. 파일에 쓸 수 없는 브라우저에서도 | [[ux-decisions\|UX BS2]] |
| T-0943 | 이미 있는 이름이면 바꿀지 묻고, 아니면 이름을 다시 묻는다 | [[01-requirements#^r-web\|R-WEB-09]] |
| T-0944 | 이미 있는 이름을 바꾸기로 하면 그 문서에 덮어쓴다 | [[01-requirements#^r-web\|R-WEB-09]] |
| T-0945 | 저장 공간이 모자라면 그렇다고 알리고 문서는 저장 안 됨으로 남는다 | [[01-requirements#^r-web\|R-WEB-09]] |
| T-0946 | 06-web 1.3: 브라우저에 처음 저장할 때 한 번, 저장 공간을 지우지 않게 브라우저에 요청한다 | - |
| T-0947 | 열기…는 브라우저 문서를 열고, 고른 쪽을 기억한다 | [[01-requirements#^r-web\|R-WEB-09]], [[ux-decisions\|UX BS1]] |
| T-3658 | 이 브라우저를 고른 뒤에도, "열기…"는 "이 컴퓨터의 파일"을 고른 것을 기억한다 | [[ux-decisions\|UX BS1]] |
| T-0948 | 문서의 이름을 바꾼다. 지금 연 문서와 그 최근 파일 항목도 | [[ux-decisions\|UX BS3]] |
| T-0949 | 묻고 나서 삭제한다. 지금 연 문서는 저장하지 않은 새 문서로 남는다 | [[ux-decisions\|UX BS3]] |
| T-0950 | 삭제를 확인하지 않으면 문서가 남는다 | [[ux-decisions\|UX BS3]] |
| T-3740 | "최근 파일 목록 지우기"는 목록만 비우고 파일 · 문서 · 백업은 그대로 둔다 | [[ux-decisions\|UX BC1]] |
| T-3741 | "이 브라우저에 남은 것 지우기"는 모든 종류를 보이되 문서는 체크하지 않은 채이고, 취소하면 아무것도 지우지 않는다 | [[ux-decisions\|UX BC1]] |
| T-3742 | 체크한 것을 지운다. 열려 있던 브라우저 문서는 새 문서로 남고 백업을 남기지 않는다 | [[ux-decisions\|UX BC1]] |
| T-3743 | 문서만 지우면 그 문서의 최근 파일 항목은 없어지고, 다른 최근 파일과 백업은 남는다 | [[ux-decisions\|UX BC1]] |
| T-3744 | 지우지 못한 것을 알리고, 문서는 그 뒤에도 저장할 수 있다 | [[ux-decisions\|UX BC1]] |
| T-0951 | 문서 하나를 그 이름의 파일로 내보낸다 | [[ux-decisions\|UX BS3]] |
| T-0952 | 모두 zip 하나로 내보내고, 다시 가져오면 중복되는 이름에 번호를 붙인다 | [[ux-decisions\|UX BS4]] |
| T-0953 | 내보내거나 가져올 것이 없으면 아무것도 하지 않고, 읽지 못한 파일은 알린다 | [[ux-decisions\|UX BS4]] |
| T-0954 | "브라우저에 저장"은 열기 · 저장 창 없이 새 문서를 브라우저에 저장하고 다른 문서를 연다 | [[ux-decisions\|UX US1]] |
| T-0955 | "브라우저에 저장"이 실패하면 새 문서에 머문다 | [[ux-decisions\|UX US1]] |
| T-0956 | 브라우저 문서의 로컬 백업은 그 브라우저 문서로 복원된다 | [[01-requirements#^r-web\|R-WEB-03]] |
| T-0957 | 다른 탭에서 연 브라우저 문서는 이 탭에서 보기만 한다 | [[01-requirements#^r-web\|R-WEB-09]] |
| T-3649 | 어디에 저장할지 묻기 전에 실패한 "브라우저에 저장"은 다음 저장을 브라우저로 보내지 않는다 | [[ux-decisions\|UX US1]] |
| T-3650 | "브라우저에 저장"을 쓴 뒤에도, 다음 새 문서는 어디에 저장할지 묻는다 | [[ux-decisions\|UX US1]], [[ux-decisions\|UX BS1]] |
| T-3651 | "이 브라우저에 저장했습니다"는 한 번만 보이고, 다음 문서에서 다시 보이지 않는다 | [[ux-decisions\|UX US1]] |
| T-3652 | "복원할까요?"에 답하지 않고 닫으면 "이 브라우저에 저장했습니다"를 그때만 알린다 | [[ux-decisions\|UX US1]], [[ux-decisions\|UX US2]] |
| T-1396 | 붙여넣은 텍스트 가운데 무엇이 문서인지 편집기에 알린다 | [[01-requirements#^r-web\|R-WEB-11]], [[ux-decisions\|UX JP1]] |
| T-1397 | 모델 JSON은 제목 없는 새 문서로(편집할 수 있고 저장 안 됨이 아님), 봉투는 그 이름으로 연다 | [[01-requirements#^r-web\|R-WEB-11]], [[ux-decisions\|UX JP2]] |
| T-1398 | 붙여넣은 공유 링크는 편집할 수 있는 새 문서로 열리고, 편집한 새 문서가 있으면 먼저 묻는다 | [[01-requirements#^r-web\|R-WEB-11]], [[ux-decisions\|UX JP2]] |
| T-1399 | 파일의 검증을 통과하지 못한 붙여넣은 모델은 AI에게 줄 오류 내용을 복사할 수 있게 보인다 | [[01-requirements#^r-web\|R-WEB-11]], [[ux-decisions\|UX JP2]], [[ux-decisions\|UX LG6]] |
| T-1400 | 파일 › 붙여넣은 JSON으로 열기…는 여러 줄 입력 칸으로 받아 붙여넣은 것을 연다 | [[01-requirements#^r-web\|R-WEB-11]], [[ux-decisions\|UX JP3]] |
| T-1401 | 문서가 아닌 텍스트는 이유를 알리고, 읽히지 않는 JSON이면 괄호 수를 덧붙인다 | [[01-requirements#^r-web\|R-WEB-11]], [[ux-decisions\|UX JP3]] |
| T-2710 | .nsd 파일을 열면 저장하지 않은 새 문서로 가져오고, 빠진 것을 알린다 | [[01-requirements#^r-exp\|R-EXP-05]] |
| T-2711 | 드롭한 .nsd 파일도 같은 방식으로, 화면 언어로 가져온다 | [[01-requirements#^r-exp\|R-EXP-05]] |
| T-2712 | Structorizer 파일이 아닌 .nsd 파일은 열린 문서를 그대로 둔다 | [[01-requirements#^r-exp\|R-EXP-05]] |
| T-2713 | 편집한 새 문서는 .nsd 파일이 그 자리를 차지하기 전에 먼저 묻는다 | [[01-requirements#^r-exp\|R-EXP-05]] |
| T-2714 | 내보내기 명령은 내보내기 하위 메뉴에 있고, 내보내는 것으로 이름 붙는다 | [[01-requirements#^r-exp\|R-EXP-05]] |

^t-apps-web-src-shell-web-shell-test-ts

### [통합] `packages/core/node/golden.test.ts`

골든 파일(02-test-architecture 3). 골든 파일 · 테스트 4개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0352 | ${name}을 골든 파일로 저장한다 | [[01-requirements#^r-fmt\|R-FMT-03]] |
| T-0353 | 골든 파일마다 사례가 있다 | - |
| T-0354 | 골든 파일은 모두 열고 저장하면 같은 바이트다 | [[03-quality-attribute-scenarios#1. 목록\|QA-04]] |
| T-0355 | 서로 다른 한글 음절 300자가 든 블록 100개를 저장하면 300 KB 이하다 | [[03-quality-attribute-scenarios#1. 목록\|QA-09]] |

^t-packages-core-node-golden-test-ts

### [통합] `packages/editor/src/create-editor-status.test.ts`

`onStatus`가 셸에 알리는 것(03-editor 6.2). Vitest + happy-dom · 테스트 3개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3666 | 03-editor 6.2: 문서를 열거나 다른 위치에 저장하면 새 이름 · 종류 · 읽기 전용을 한 번 알린다 | - |
| T-3667 | 03-editor 6.4: 읽기 전용이나 그 이유가 바뀌면 한 번 알리고, 같은 값이면 알리지 않는다 | - |
| T-3668 | 03-editor 6.2: 저장 안 됨이 바뀌면 한 번 알리고, 바뀌지 않았거나 구독을 해제한 뒤에는 알리지 않는다 | - |

^t-packages-editor-src-create-editor-status-test-ts

### [통합] `packages/editor/src/create-editor.test.ts`

셸과의 약속(03-editor 6) · 셸이 편집기를 거쳐 묻기(03-editor 6에 더한 것) · 텍스트로 붙여넣은 문서(R-WEB-11) · 헤더 모양 · 고르는 창(조작 규칙 "호출 블록") · 헤더와 호출 블록의 인라인 편집(03-editor 3.4) · 셸과의 약속 가운데 드문 부분(03-editor 6) · 문서의 그림 문구의 언어(ADR-0041) · 저장하는 동안 다른 문서를 열 때(BUG-27) · 화면에만 있는 문서(BUG-28). Vitest + happy-dom · 테스트 59개. 파일 전체가 확인하는 것: [[03-quality-attribute-scenarios#1. 목록|QA-10]], [[01-requirements#^r-web|R-WEB-11]], [[01-requirements#^r-lay|R-LAY-10]], [[ux-decisions|UX HS1]], [[defects#BUG-27|BUG-27]], [[defects#BUG-28|BUG-28]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1175 | 06-web 9: 단계 타이머를 전달하면 명령 하나가 명령부터 DOM 반영까지 제 부분들의 시간을 측정한다 | [[03-quality-attribute-scenarios#1. 목록\|QA-07]] |
| T-0356 | 새 문서에는 빈 블록 하나가 선택되어 있고, 바뀐 것이 없는 상태다 | [[01-requirements#^r-all\|R-ALL-03]] |
| T-0357 | 03-editor 6.2: 바뀌면 문서가 바뀐 상태가 되고 셸에 알린다 | - |
| T-0358 | 저장하면 모델이 든 파일을 쓰고, 다시 열면 같은 내용이다 | [[01-requirements#^r-fmt\|R-FMT-01]] |
| T-0359 | 03-editor 6: WriteResult 실패는 문서를 바뀐 상태로 두고 이유를 알린다 | - |
| T-0360 | 06-web 1: 원래 파일에 쓸 수 없는 곳에서는 저장의 이름이 내려받기다 | - |
| T-0361 | 01-file-format 5: 열 수 없는 파일은 거절하고 문서는 그대로 둔다 | - |
| T-0362 | coding guide 5: 망가진 첫 파일은 보기 전용으로 열어 원래 파일을 덮어쓰지 않는다 | - |
| T-0363 | 03-editor 6.3: 스냅숏은 바뀐 상태의 문서로 다시 열린다 | - |
| T-0364 | 03-editor 6.4: 보기 전용은 편집을 거절하고 그렇다고 알린다 | - |
| T-0365 | 03-editor 6: 문서 설정은 내용이라 바꾸면 실행 취소할 수 있다 | - |
| T-0864 | 블록 텍스트의 언어를 고르면 다이어그램을 칠하고, 실행 취소할 수 있다 | [[01-requirements#^r-lay\|R-LAY-06]], [[01-requirements#^r-lay\|R-LAY-07]] |
| T-0865 | 블록 텍스트의 언어는 모든 언어를 화면 이름과 함께 보인다 | [[01-requirements#^r-lay\|R-LAY-06]] |
| T-0366 | 03-editor 1, 3.4: 다이어그램의 키가 인라인 편집기를 열고 `Enter`로 편집 완료한다 | - |
| T-0367 | 03-editor 3.4: 새 블록의 인라인 에디터는 한 프레임 뒤가 아니라 바로 키를 받는다 | - |
| T-0368 | 03-editor 3.4: 텍스트를 입력하는 중의 `Ctrl`+`S`는 편집을 완료하고 저장한다 | - |
| T-0369 | 03-editor 5: 블록을 오른쪽 클릭하면 그 블록을 선택하고 컨텍스트 메뉴를 청한다 | - |
| T-0370 | 06-web 7: 셸의 알림이 상태 표시줄에 보인다 | - |
| T-3710 | 03-editor 2.7: 종류를 정하지 않은 셸의 알림은 저절로 사라진다 | - |
| T-0371 | 06-web 2: confirm은 대화 상자를 보이고 답으로 끝난다 | - |
| T-1131 | `confirm`은 모달에 제목을 따로 줄 수 있다 | [[ux-decisions\|UX LG6]] |
| T-0372 | 06-web 1: prompt는 입력한 텍스트로, 취소하면 null로 끝난다 | - |
| T-0373 | 둘째 모달이 뜨면 첫째는 답 없이 끝난다 | - |
| T-0834 | US1: choose는 누른 버튼을 반환한다: 확인, 셋째, 취소 | - |
| T-1402 | 문서를 붙여넣으면 제목이 AriadneNSD인 모달로 묻고, "새 문서로 열기"만 문서를 연다 | [[ux-decisions\|UX JP2]] |
| T-1403 | 선택한 것이 없어도 같은 물음이 나오고, "텍스트로 붙여넣기"가 그에 답한다 | [[ux-decisions\|UX JP2]], [[ux-decisions\|UX PS1]] |
| T-1404 | prompt는 제목, 확인 버튼, 여러 줄 입력 칸을 받을 수 있다 | [[ux-decisions\|UX JP3]] |
| T-3734 | select는 체크한 id들을 돌려주고, 취소하면 null을 돌려준다 | [[ux-decisions\|UX BC1]] |
| T-0374 | 마지막에 고른 모양을 기억하고 새 문서가 그 모양으로 시작한다 | [[ux-decisions\|UX HS1]] |
| T-0375 | 파일을 열면 그 파일의 모양을 지키고, 기억해 둔 모양은 바꾸지 않는다 | [[ux-decisions\|UX HS1]] |
| T-0376 | 호출 블록을 삽입할 때 화면 상태로 묻고, 답하면 삽입한다 | [[01-requirements#^r-blk\|R-BLK-07]] |
| T-0377 | 조작 규칙 "Event 헤더": 중복되는 이름이면 입력란이 다시 열리고, 거기서 `Esc`는 되돌린다 | - |
| T-0378 | 08-keymap: `Tab`은 호출 블록의 인자와 결과 사이를 이동한다 | - |
| T-0728 | 01-file-format 5: 로컬 백업 %s는 %s로 거절한다 | - |
| T-0729 | 03-editor 6.4: 보기 전용에서 저장은 쓰지 않고 거절당한다 | - |
| T-0730 | 03-editor 6: 쓰기에 실패하면 문서를 바뀐 상태로 두고 그렇다고 알린다 | - |
| T-0731 | 03-editor 6: 다른 이름으로 저장은 쓰고, 문서를 저장한 상태로 표시하고, 파일 이름을 붙인다 | - |
| T-0732 | 03-editor 6.4: 보기 전용에서 다른 이름으로 저장은 사본을 쓰고 문서를 바뀐 상태로 둔다 | - |
| T-0733 | 03-editor 6.2: 반환받은 함수를 호출하면 리스너가 멈춘다 | - |
| T-0734 | 문서 설정은 모두 읽을 수 있고, 정의되지 않은 설정과 지원하지 않는 값은 아무 일도 하지 않는다 | [[ux-decisions\|UX W5]] |
| T-0978 | 테마를 고르면 종이와 인라인 에디터를 그 색으로 다시 그리고, 실행 취소할 수 있다 | [[01-requirements#^r-lay\|R-LAY-08]], [[ux-decisions\|UX TM3]] |
| T-0979 | 문서 설정에 모든 테마가 밝은 테마부터 나온다 | [[01-requirements#^r-lay\|R-LAY-08]] |
| T-0735 | 03-editor 6.4: 보기 전용인 동안 문서 설정은 바뀌지 않는다 | - |
| T-0814 | ADR-0041: 화면 언어를 바꿔도 고정 문구는 문서의 언어 그대로다 | - |
| T-0737 | 진짜 타이머에서 키 힌트는 0.4초 뒤에 보이고, 꺼 두면 보이지 않는다 | [[ux-decisions\|UX K1]] |
| T-0738 | 03-editor 1.1: 줌 명령은 뷰를 거친다 | - |
| T-0739 | 이미 바뀐 대화 상자에 대한 답은 무시한다 | - |
| T-0740 | 조작 규칙 "호출 블록": 문서를 열면 목록이 닫히고, 늦거나 범위 밖의 답은 아무것도 삽입하지 않는다 | - |
| T-0815 | 새 문서는 만든 사람의 화면 언어로 시작하고, 고정 문구를 그 언어로 렌더링한다 | - |
| T-0816 | 같은 모델은 어느 화면 언어에서 저장해도 같은 바이트다 | [[01-requirements#^r-fmt\|R-FMT-03]], [[03-quality-attribute-scenarios#1. 목록\|QA-03]] |
| T-0817 | 그림 문구의 언어가 없는 파일은 화면 언어로 열고, 다음에 저장할 때 그 값을 기록한다 | - |
| T-0818 | UX W5 · Q9: 그림 문구의 언어를 바꾸면 다이어그램을 다시 렌더링하고, 실행 취소하면 되돌아간다 | - |
| T-0819 | 편집한 분기 라벨은 적은 그대로이고, 비어 있는 라벨은 문서의 언어로 된 고정 문구다 | - |
| T-0820 | 이 설정은 문서 설정의 목록에 블록 텍스트의 언어 바로 뒤에 있다 | - |
| T-1562 | 독일어 화면은 독일어 문서로 시작하고, DIN 66261처럼 ja · nein과 sonst를 렌더링한다 | [[01-requirements#^r-nfr\|R-NFR-04]] |
| T-4081 | a German document writes wahr · falsch on its Ifs once asked, as one undo step | [[01-requirements#^r-nfr\|R-NFR-04]] |
| T-3537 | 저장은 시작할 때의 문서의 위치에 쓰고, 새 문서는 그대로 남는다 | [[defects#BUG-27\|BUG-27]] |
| T-3539 | 그사이 같은 위치의 문서가 다른 내용을 보여 주면 옛 내용을 그 위에 쓰지 않는다 | [[defects#BUG-27\|BUG-27]] |
| T-3540 | markUnsaved는 편집하지 않은 문서를 저장할 때까지 저장 안 됨으로 만든다. 실행 취소로 되돌아가지 않는다 | [[defects#BUG-28\|BUG-28]] |

^t-packages-editor-src-create-editor-test-ts

### [단위] `apps/web/src/app-pages.test.ts`

도움말 메뉴의 사용법과 갤러리는 화면 언어로 열린다(06-web 5, DR-0020). Vitest · 테스트 1개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1564 | 사용법과 갤러리는 영어 · 한국어 · 독일어로 열린다 | [[01-requirements#^r-nfr\|R-NFR-04]] |

^t-apps-web-src-app-pages-test-ts

### [단위] `apps/web/src/examples/open-example.test.ts`

필요할 때 내용을 받는 예제 열기(R-EDIT-25, ADR-0061). Vitest · 테스트 2개. 파일 전체가 확인하는 것: [[01-requirements#^r-edit|R-EDIT-25]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3584 | 목록의 모든 예제가 고른 순간의 설정으로 그 문서를 연다 | [[01-requirements#^r-edit\|R-EDIT-25]] |
| T-3585 | 다이어그램을 받지 못하면 알리고 아무것도 열지 않으며, 다시 고르면 연다 | [[01-requirements#^r-edit\|R-EDIT-25]] |

^t-apps-web-src-examples-open-example-test-ts

### [단위] `apps/web/src/files/doc-examples.test.ts`

문서 속 예제를 테스트로 돌림(doctest). Vitest · 테스트 9개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1132 | `/llms.txt`와 첫 화면의 공유 링크는 모두 열리고 스키마를 통과한다 | [[01-requirements#^r-web\|R-WEB-10]], [[ux-decisions\|UX LG1]] |
| T-1134 | `/llms.txt`의 JSON 예제는 모두 열리거나, 검사하지 않는 이유를 밝힌다 | [[01-requirements#^r-web\|R-WEB-10]], [[ux-decisions\|UX LG3]] |
| T-1144 | 파일 형식 명세의 JSON 예제와 공유 링크는 모두 열리거나, 검사하지 않는 이유를 밝힌다 | [[01-requirements#^r-fmt\|R-FMT-02]] |
| T-1145 | 깨졌거나 모델이 아닌 JSON 예제는, 건너뛴다는 표시가 없으면 실패한다 | - |
| T-1133 | 예제 링크마다 옆에 보인 모델 그대로로 만든 것이다 | [[01-requirements#^r-web\|R-WEB-10]], [[ux-decisions\|UX LG1]] |
| T-1146 | 안내서의 값 목록은 core의 목록으로 채워지고, 블록 표에는 모든 종류가 있다 | [[01-requirements#^r-web\|R-WEB-10]] |
| T-1135 | 안내서가 링크 대신 제공하는 파일이 열린다 | [[01-requirements#^r-web\|R-WEB-10]] |
| T-1136 | 첫 화면은 안내서를 가리키고, 짧은 안내를 앱의 루트 안에 숨겨 둔다 | [[01-requirements#^r-web\|R-WEB-10]], [[ux-decisions\|UX LG1]] |
| T-1137 | 앱이 보이는 메뉴와 버튼의 이름을 그대로 기록한다 | [[01-requirements#^r-web\|R-WEB-10]] |

^t-apps-web-src-files-doc-examples-test-ts

### [단위] `apps/web/src/files/export-command.test.ts`

PNG 내보내기 명령. Vitest · 테스트 12개. 파일 전체가 확인하는 것: [[01-requirements#^r-exp|R-EXP-01]], [[01-requirements#^r-exp|R-EXP-05]], [[01-requirements#^r-blk|R-BLK-16]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0741 | 명령이 0 초과 8 이하의 배율을 주지 않으면 2다 | [[01-requirements#^r-exp\|R-EXP-01]] |
| T-0742 | File System Access가 없으면 문서 이름으로 PNG를 내려받는다 | [[01-requirements#^r-exp\|R-EXP-01]] |
| T-0743 | Chromium에서는 사용자가 고른 곳에 PNG를 쓴다 | [[01-requirements#^r-exp\|R-EXP-01]] |
| T-0744 | 저장 대화 상자를 닫으면 아무것도 내보내지 않고 아무 말도 하지 않는다 | - |
| T-0745 | 실패한 내보내기는 기록하고 사용자에게 알린다 | [[01-requirements#^r-exp\|R-EXP-01]] |
| T-2706 | 문서에 다이어그램이 하나면 문서 이름에 .nsd를 붙인 것이다 | [[01-requirements#^r-exp\|R-EXP-05]] |
| T-2707 | 다이어그램이 여럿이면 다이어그램 이름이다: Method 이름, 한 줄의 Event, 헤더가 없으면 문서 이름 | [[01-requirements#^r-exp\|R-EXP-05]] |
| T-2708 | File System Access가 없으면 선택한 다이어그램을 UTF-8 XML로 내려받는다 | [[01-requirements#^r-exp\|R-EXP-05]] |
| T-2709 | Chromium에서는 먼저 .nsd 형식으로 어디에 저장할지 묻고 텍스트를 쓴다 | [[01-requirements#^r-exp\|R-EXP-05]] |
| T-2716 | 저장 대화상자를 닫으면 아무것도 쓰지 않고, 쓸 수 없는 다이어그램은 로그에 남기고 알린다 | [[01-requirements#^r-exp\|R-EXP-05]] |
| T-2873 | 겹친 Try가 없으면 평소의 알림이고, Try가 하나이거나 여럿이면 문장을 하나 더한다 | [[01-requirements#^r-exp\|R-EXP-05]] |
| T-2874 | 그 문장은 한국어와 독일어로도, 맞는 복수형으로 나온다 | [[01-requirements#^r-exp\|R-EXP-05]] |

^t-apps-web-src-files-export-command-test-ts

### [단위] `apps/web/src/files/export-formats.test.ts`

모델 없는 SVG와 PDF로 내보내기. Vitest · 테스트 7개. 파일 전체가 확인하는 것: [[01-requirements#^r-exp|R-EXP-02]], [[01-requirements#^r-exp|R-EXP-03]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0995 | 내보낸 파일의 이름은 문서 이름에 그 형식의 확장자다 | - |
| T-0996 | 문서 이름으로 순수 SVG를 내려받는다 | - |
| T-0997 | Chromium에서는 SVG로 거른 저장 창으로 어디에 둘지 묻는다 | - |
| T-0998 | 실패한 SVG 내보내기는 기록하고 사용자에게 알린다 | - |
| T-0999 | 문서 이름으로 다이어그램의 PDF를 내려받는다 | - |
| T-1000 | Letter를 쓰는 지역의 언어면 Letter, 그 밖은 A4를 쓴다 | - |
| T-1001 | 글꼴을 불러오지 못한 PDF 내보내기는 실패했다고 알린다 | - |

^t-apps-web-src-files-export-formats-test-ts

### [단위] `apps/web/src/files/export-png.test.ts`

PNG 내보내기의 크기 · PNG 렌더링. Vitest · 테스트 8개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0379 | 저장한 SVG의 크기를 읽는다 | [[01-requirements#^r-exp\|R-EXP-01]] |
| T-0380 | 크기가 없는 SVG는 null을 준다 | - |
| T-0381 | 기본으로 두 배 크기, 정수 픽셀로 렌더링한다 | [[01-requirements#^r-exp\|R-EXP-01]] |
| T-0382 | 캔버스가 담을 수 있는 것보다 큰 다이어그램은 배율을 낮춘다 | - |
| T-0746 | 저장한 SVG를 배율대로 그려 PNG를 준다 | [[01-requirements#^r-exp\|R-EXP-01]] |
| T-0747 | 기본으로 두 배 크기로 렌더링한다 | [[01-requirements#^r-exp\|R-EXP-01]] |
| T-0748 | 크기가 없는 SVG는 아무것도 만들기 전에 실패한다 | - |
| T-0749 | 캔버스 · 이미지 · PNG가 없으면 실패하고, 이미지 주소를 놓아 준다 | - |

^t-apps-web-src-files-export-png-test-ts

### [단위] `apps/web/src/files/file-fallback.test.ts`

파일 대체 경로(06-web 1). Vitest · 테스트 6개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0750 | 06-web 1: 텍스트를 이름과 미디어 타입으로 내려받는다 | - |
| T-0751 | blob을 그대로 내려받는다 | [[01-requirements#^r-exp\|R-EXP-01]] |
| T-0752 | .ns.svg, .ns, Structorizer .nsd 파일을 보여 주고 고른 것을 준다 | [[01-requirements#^r-web\|R-WEB-02]] |
| T-0753 | 선택 창을 닫으면 null을 준다 | - |
| T-0754 | 파일 없이 온 변경은 null을 준다 | - |
| T-0972 | 파일에서 가져오기…는 여러 파일을 고르게 하고 모두 반환하며, 닫으면 아무것도 반환하지 않는다 | [[ux-decisions\|UX BS4]] |

^t-apps-web-src-files-file-fallback-test-ts

### [단위] `apps/web/src/files/file-name.test.ts`

파일 이름. Vitest · 테스트 8개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0383 | .ns.svg와 .ns 파일을 대소문자와 상관없이 연다 | [[01-requirements#^r-web\|R-WEB-02]] |
| T-0384 | 문서의 확장자를 떼어 밑 이름을 얻는다 | - |
| T-0385 | .ns.svg와 .ns는 그대로 두고, 다른 이름에는 .ns.svg를 붙인다 | [[01-requirements#^r-web\|R-WEB-02]] |
| T-0386 | 파일 시스템이 거절하는 문자를 바꾸고, 빈 이름이면 기본 이름을 쓴다 | - |
| T-0387 | PNG의 이름을 문서 이름으로 짓는다 | [[01-requirements#^r-exp\|R-EXP-01]] |
| T-0388 | 저장하지 않은 동안 탭 제목의 이름 앞에 ●를 붙인다 | [[ux-decisions\|UX W3]] |
| T-2701 | Structorizer 파일은 대소문자와 상관없이 .nsd 확장자로 알아본다 | [[01-requirements#^r-exp\|R-EXP-05]] |
| T-2702 | 가져온 문서의 이름을 파일에서 따와 새 .ns.svg로 한다 | [[01-requirements#^r-exp\|R-EXP-05]] |

^t-apps-web-src-files-file-name-test-ts

### [단위] `apps/web/src/files/file-system-access.test.ts`

File System Access(06-web 1). Vitest · 테스트 13개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0755 | 06-web 1: 브라우저에 두 파일 선택 창이 모두 있을 때만 있다 | - |
| T-0756 | 열기 대화상자는 .ns.svg, .ns, Structorizer .nsd 파일 하나를 보이고 그 핸들을 준다 | [[01-requirements#^r-web\|R-WEB-02]] |
| T-0757 | 대화 상자를 닫는 것은 실패가 아니고, 다른 오류는 실패다 | - |
| T-0758 | 파일을 주지 않은 열기 대화 상자는 null을 준다 | - |
| T-0759 | 저장 대화 상자는 이름을 제안하고 형식으로 거른다 | [[01-requirements#^r-exp\|R-EXP-01]] |
| T-0760 | 06-web 2: 받은 권한은 다시 묻지 않는다 | - |
| T-0761 | 06-web 2: 물어도 될 때는 사용자에게 묻는다 | - |
| T-0762 | 06-web 2: 사용자 동작이 없으면 묻지 않는다 | - |
| T-0763 | 거절한 요청이나 물을 방법이 없는 것은 권한이 없는 것이다 | - |
| T-0764 | 권한 메서드가 없는 브라우저는 접근을 허용한다 | - |
| T-0765 | 파일에 쓰고 닫으며, 쓰기에 실패해도 닫는다 | [[01-requirements#^r-web\|R-WEB-02]] |
| T-0766 | 06-web 1: 브라우저가 주는 곳에서는 드롭한 파일의 핸들을 읽는다 | - |
| T-0767 | 파일과 폴더를 가린다 | - |

^t-apps-web-src-files-file-system-access-test-ts

### [단위] `apps/web/src/files/nsd-import.test.ts`

Structorizer 파일을 가져온 뒤의 안내(R-EXP-05). Vitest · 테스트 3개. 파일 전체가 확인하는 것: [[01-requirements#^r-exp|R-EXP-05]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2703 | 빠진 것이 없으면 파일을 가져왔다고만 말한다 | [[01-requirements#^r-exp\|R-EXP-05]] |
| T-2704 | 빠진 것을 한국어로, 마지막 항목의 조사를 맞춰 나열한다 | [[01-requirements#^r-exp\|R-EXP-05]] |
| T-2705 | 빠진 것을 영어와 독일어로, 맞는 복수형으로 나열한다 | [[01-requirements#^r-exp\|R-EXP-05]] |

^t-apps-web-src-files-nsd-import-test-ts

### [단위] `apps/web/src/files/pasted-document.test.ts`

붙여넣은 텍스트에서 AriadneNSD 문서 알아보기(R-WEB-11, UX JP1). Vitest · 테스트 6개. 파일 전체가 확인하는 것: [[01-requirements#^r-web|R-WEB-11]], [[ux-decisions|UX JP1]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1405 | 모델 JSON은 앞뒤에 공백이나 코드 펜스가 있어도 문서다 | [[01-requirements#^r-web\|R-WEB-11]], [[ux-decisions\|UX JP1]] |
| T-1406 | 공유 링크의 봉투는 그 이름을 가진 문서다 | [[01-requirements#^r-web\|R-WEB-11]], [[ux-decisions\|UX JP1]] |
| T-1407 | 사이트나 지금 페이지의 공유 링크는 문서다 | [[01-requirements#^r-web\|R-WEB-11]], [[ux-decisions\|UX JP1]] |
| T-1408 | 채팅 앱이 Google 검색으로 감싼 링크는 꺼내서 본다 | [[01-requirements#^r-web\|R-WEB-11]], [[ux-decisions\|UX JP1]] |
| T-1409 | 그 밖의 텍스트는 문서가 아니다: 문장, 다른 JSON, JSON 조각, 문장 속의 링크 | [[01-requirements#^r-web\|R-WEB-11]], [[ux-decisions\|UX JP1]] |
| T-1410 | 텍스트가 문서가 아닌 이유를 알리고, 읽히지 않는 JSON이면 괄호 수를 덧붙인다 | [[01-requirements#^r-web\|R-WEB-11]], [[ux-decisions\|UX JP3]] |

^t-apps-web-src-files-pasted-document-test-ts

### [단위] `apps/web/src/files/share-command.test.ts`

"공유 링크 복사" 명령 (R-WEB-05). Vitest · 테스트 9개. 파일 전체가 확인하는 것: [[01-requirements#^r-web|R-WEB-05]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0902 | fragment에 문서를 담은 이 페이지의 링크를 복사하고 알린다 | - |
| T-0903 | 긴 링크는 파일을 추천하는 경고와 함께 복사한다 | - |
| T-0904 | 브라우저에 너무 긴 링크는 복사하지 않고 파일로 공유하라고 말한다 | - |
| T-3732 | 블록이 너무 많아 앱이 열지 않을 링크는 복사하지 않는다 | [[03-quality-attribute-scenarios#1. 목록\|QA-21]] |
| T-0905 | 클립보드가 거절하면 손으로 복사하도록 링크를 모달에 보인다 | - |
| T-0906 | 링크를 만들 수 없으면 실패했다고 말하고 이유를 로그에 남긴다 | - |
| T-0907 | 클립보드 항목(ClipboardItem)으로 써서, 복사가 클릭 안에서 시작한다 | - |
| T-0908 | 클립보드 항목이 없으면 일반 텍스트로 쓴다 | - |
| T-0909 | 클립보드가 없으면 거절한다 | - |

^t-apps-web-src-files-share-command-test-ts

### [단위] `apps/web/src/files/share-link.test.ts`

공유 링크의 형식 (R-WEB-05, ADR-0043). Vitest · 테스트 18개. 파일 전체가 확인하는 것: [[01-requirements#^r-web|R-WEB-05]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0910 | deflate-raw로 꾸린 링크에서 적은 이름과 모델을 그대로 읽어 낸다 | - |
| T-2554 | ADR-0057: 형식 버전 1로 만든 링크(For 블록이 든)도 열리며, While이 된다 | - |
| T-4062 | a link made by any earlier version of the format still opens, with comments shown | [[01-requirements#^r-web\|R-WEB-05]], [[01-requirements#^r-fmt\|R-FMT-02]] |
| T-0911 | CompressionStream이 없으면 JSON을 압축하지 않고 기록하고, 그것도 다시 읽는다 | - |
| T-0912 | 압축한 링크가 압축하지 않은 것보다 짧고, 라틴 문자가 아닌 문자도 지킨다 | - |
| T-0913 | 다른 버전의 공유 링크와 공유 링크가 아닌 fragment를 가린다 | - |
| T-0914 | 한도보다 긴 링크는 풀기 전에 거절한다 | - |
| T-0915 | 푼 크기가 한도를 넘는 순간 풀기를 멈춘다(zip bomb) | - |
| T-0916 | 풀면 한도보다 커지는 링크는 거절한다 | - |
| T-0917 | 잘리거나 바뀐 링크는 손상되었다고 말한다 | - |
| T-0918 | JSON이 이름과 모델의 봉투가 아닌 링크는 손상되었다고 말한다 | - |
| T-0919 | DecompressionStream이 없는 브라우저는 압축한 링크를 열 수 없다고 말한다 | - |
| T-0920 | 꾸린 바이트가 풀리지 않는 링크는 손상되었다고 말한다 | - |
| T-1138 | 다른 AI가 손으로 쓰는 퍼센트 인코딩 링크(`u`)를 읽는다 | [[01-requirements#^r-web\|R-WEB-10]], [[ux-decisions\|UX LG2]] |
| T-1139 | `u` 링크가 열리지 않는 이유를 말한다: 잘못된 퍼센트 인코딩, 깨진 JSON, 빠진 괄호 | [[01-requirements#^r-web\|R-WEB-10]], [[ux-decisions\|UX LG6]] |
| T-1140 | `u` 링크도 풀기 전에 같은 길이 한도로 막는다 | [[01-requirements#^r-web\|R-WEB-10]], [[03-quality-attribute-scenarios#1. 목록\|QA-21]] |
| T-0921 | fragment를 query를 뺀 페이지 주소 뒤에 붙인다 | - |
| T-0922 | base64url은 어떤 바이트든 왕복하고, 다른 문자는 거절한다 | - |

^t-apps-web-src-files-share-link-test-ts

### [단위] `apps/web/src/files/zip.test.ts`

"모두 파일로 내보내기"와 "파일에서 가져오기…"의 zip(R-WEB-09, UX BS4). Vitest · 테스트 4개. 파일 전체가 확인하는 것: [[01-requirements#^r-web|R-WEB-09]], [[ux-decisions|UX BS4]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0958 | 텍스트를 묶고 같은 텍스트로 푼다 | [[ux-decisions\|UX BS4]] |
| T-0959 | 받는 파일만 폴더 이름 없이 푼다 | [[ux-decisions\|UX BS4]] |
| T-3729 | 파일에 적힌 크기가 얼마든 한도보다 많이 압축을 풀지 않는다 | [[03-quality-attribute-scenarios#1. 목록\|QA-21]] |
| T-0960 | zip과 다른 바이트를 가린다 | - |

^t-apps-web-src-files-zip-test-ts

### [단위] `apps/web/src/fonts/save-font.test.ts`

저장에 필요한 글꼴(서브셋 도구와 TTF). Vitest · 테스트 2개. 파일 전체가 확인하는 것: [[01-requirements#^r-fmt|R-FMT-07]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0802 | 요청하기 전에는 아무것도 받지 않고, 그 뒤 서브셋 도구(hb-subset)와 TTF를 한 번만 받는다 | - |
| T-0803 | TTF를 받지 못하면 실패하고, 다음에 부를 때 다시 받는다 | - |

^t-apps-web-src-fonts-save-font-test-ts

### [단위] `apps/web/src/front-intro.test.ts`

첫 화면 소개 글(UX SR2). Vitest · 테스트 1개. 파일 전체가 확인하는 것: [[ux-decisions|UX SR2]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3049 | 모든 화면 언어에 환영 창의 소개 글이 있고, 그 링크는 도움말 메뉴가 여는 페이지로 간다 | [[ux-decisions\|UX SR2]] |

^t-apps-web-src-front-intro-test-ts

### [단위] `apps/web/src/print/print-view.test.ts`

인쇄 보기. Vitest + happy-dom · 테스트 7개. 파일 전체가 확인하는 것: [[01-requirements#^r-exp|R-EXP-03]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1002 | 페이지마다 그 부분의 렌더링 결과를 인쇄 크기로 담은 section이 하나 있다 | - |
| T-1003 | 종이를 정하고, 인쇄할 때만 둘레의 화면을 숨긴다 | - |
| T-1004 | 페이지가 여럿일 때만 쪽 번호를 단다 | - |
| T-1005 | 페이지를 넣고 인쇄 창을 연 뒤, 끝나면 뺀다 | - |
| T-1006 | 브라우저의 인쇄를 써도 같은 페이지를 준비한다 | - |
| T-1007 | 렌더링 결과가 없으면 인쇄하지 않고 실패를 알린다 | - |
| T-1008 | dispose하면 듣기를 멈춘다 | - |

^t-apps-web-src-print-print-view-test-ts

### [단위] `apps/web/src/shell/address-locale.test.ts`

주소의 언어. Vitest · 테스트 4개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3020 | /de/ · /ko/ 주소는 서버가 답하는 모든 표기에서 자기 언어를 요청한다 | - |
| T-3021 | 첫 페이지, 다른 폴더와 다른 언어의 페이지에는 아무것도 적지 않는다 | - |
| T-3022 | 화면 언어는 저장한 설정, 그다음 주소, 그다음 브라우저 순으로 정한다 | - |
| T-3023 | 사이트 루트는 언어 폴더를 뺀 경로다 | - |

^t-apps-web-src-shell-address-locale-test-ts

### [단위] `apps/web/src/shell/appearance.test.ts`

페이지가 호스트로서 브라우저에서 받는 것. Vitest · 테스트 2개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0804 | 브라우저가 지금 고른 밝기와 시스템 UI 글꼴로 시작한다 | - |
| T-0805 | 브라우저의 밝기가 바뀌면 알리고, 그만 보라고 하면 멈춘다 | - |

^t-apps-web-src-shell-appearance-test-ts

### [단위] `apps/web/src/shell/listeners.test.ts`

페이지가 부분들을 잇는 리스너(화면 밝기의 변화, 파일을 드래그하는 중인지). Vitest · 테스트 3개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0807 | 모든 리스너를 더한 순서대로 인자와 함께 호출한다 | - |
| T-0808 | 지운 리스너는 더 호출하지 않고, 나머지는 그대로 호출한다 | - |
| T-0809 | 리스너가 없으면 아무것도 하지 않는다 | - |

^t-apps-web-src-shell-listeners-test-ts

### [단위] `apps/web/src/shell/page-events.test.ts`

페이지 이벤트(06-web 1, 7). Vitest · 테스트 9개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0768 | 파일을 담은 드래그는 파일 드래그이고, 다이어그램에서 드래그하는 블록은 아니다 | - |
| T-0769 | 06-web 1: 파일이 페이지 위에 있는 동안, 중첩된 요소를 지나도 드롭 안내를 보인다 | - |
| T-0770 | 06-web 1: 파일을 복사로 드롭할 수 있게 한다 | - |
| T-0771 | 06-web 1: 드롭한 파일을 열고 안내를 숨긴다 | - |
| T-0772 | 파일이 없는 드래그는 다이어그램에 위임한다 | - |
| T-0773 | 멈추라고 하면 듣기를 멈춘다 | - |
| T-0774 | 06-web 7: 문서를 저장하지 않았으면 로컬 백업을 쓰고 "사이트에서 나가시겠습니까?"를 묻는다 | - |
| T-0775 | 06-web 7: 문서가 저장된 상태면 묻지 않는다 | - |
| T-0776 | 06-web 7: 숨겨지는 페이지는 로컬 백업을 쓰고, 페이지가 보존되지 않으면 셸을 닫는다 | - |

^t-apps-web-src-shell-page-events-test-ts

### [단위] `apps/web/src/shell/places.test.ts`

열기 · 저장 창의 셸 쪽(R-WEB-09, UX BS1). Vitest · 테스트 2개. 파일 전체가 확인하는 것: [[01-requirements#^r-web|R-WEB-09]], [[ux-decisions|UX BS1]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0961 | 요청은 모달의 답을 기다리고, 모달에 요청을 알린다 | [[ux-decisions\|UX BS1]] |
| T-0962 | 새 요청은 앞의 요청을 닫는다 | - |

^t-apps-web-src-shell-places-test-ts

### [단위] `apps/web/src/shell/tab-lock.test.ts`

탭 잠금. Vitest · 테스트 5개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0389 | 06-web 2: 첫 탭이 편집하고, 같은 파일을 연 뒤의 탭은 보기만 한다 | - |
| T-0390 | 06-web 2: 다른 파일끼리는 서로 막지 않는다 | - |
| T-0391 | 03-editor 6.4: 다른 탭이 닫히면 보기만 하던 탭이 다시 편집할 수 있다 | - |
| T-0392 | 다른 이름으로 저장한 뒤 점유를 새 파일로 옮긴다 | - |
| T-0393 | BroadcastChannel이 없으면 모든 점유가 성공한다 | - |

^t-apps-web-src-shell-tab-lock-test-ts

### [단위] `apps/web/src/shell/timers.test.ts`

로컬 백업 타이머 · 자동 저장 타이머. Vitest · 테스트 8개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0394 | 0.5초 안의 편집은 한 번에 쓴다 | [[01-requirements#^r-web\|R-WEB-03]] |
| T-0395 | 기다리던 쓰기를 바로 하고, 기다리는 것이 없으면 아무것도 하지 않는다 | [[01-requirements#^r-web\|R-WEB-03]] |
| T-0396 | 기다리던 쓰기를 취소한다 | - |
| T-0397 | 마지막으로 바꾸고 2초 뒤에 저장한다 | [[01-requirements#^r-exp\|R-EXP-04]] |
| T-0398 | 저장하는 동안 바뀐 것은 저장이 끝난 뒤 다시 2초를 기다린다 | [[01-requirements#^r-exp\|R-EXP-04]] |
| T-0399 | 06-web 2: 쓰기 권한을 잃으면 다시 시작할 때까지 멈춘다 | - |
| T-3861 | 멈춰 둔 동안에는 저장하지 않고, 기다리던 변경은 멈춤이 모두 풀린 뒤 저장함 | [[defects#BUG-45\|BUG-45]] |
| T-0400 | dispose 뒤에는 저장하지 않는다 | - |

^t-apps-web-src-shell-timers-test-ts

### [단위] `apps/web/src/storage/browser-db.test.ts`

브라우저 데이터베이스(06-web 1.1, 2). Vitest · 테스트 18개. 파일 전체가 확인하는 것: [[01-requirements#^r-web|R-WEB-09]], [[ux-decisions|UX BC1]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0777 | 페이지를 다시 읽어도 로컬 백업을 지킨다 | [[01-requirements#^r-web\|R-WEB-03]] |
| T-0778 | 최근 파일을 새것부터, 파일마다 한 항목씩 보인다 | [[01-requirements#^r-exp\|R-EXP-04]] |
| T-0779 | 최근 파일에서 밀려난 파일은 로컬 백업도 잃는다 | [[01-requirements#^r-exp\|R-EXP-04]] |
| T-0780 | 실패한 읽기는 알리고, 빈 것으로 읽힌다 | - |
| T-0781 | 실패한 쓰기는 알리고, 예외를 던지지 않는다 | - |
| T-0963 | 06-web 1.3: 버전 2는 브라우저 문서를 더하고 버전 1의 로컬 백업과 최근 파일을 지킨다 | - |
| T-0964 | 페이지를 다시 열어도 문서가 남고, 최신순이며, 삭제할 수 있다 | [[ux-decisions\|UX BS3]] |
| T-0965 | 저장 공간이 모자란 것을 다른 실패와 구분한다 | [[01-requirements#^r-web\|R-WEB-09]] |
| T-3599 | 이름 바꾸기는 이름만 바꾸고, 문서가 없거나 저장 공간이 모자라면 그렇다고 알린다 | [[defects#BUG-38\|BUG-38]] |
| T-3854 | 내용을 바꾸는 저장은 문서의 지금 이름을 그대로 두고, 저장 공간이 모자라면 알린다 | [[defects#BUG-47\|BUG-47]] |
| T-0966 | 메모리는 이 페이지 동안 문서를 지킨다 | [[01-requirements#^r-web\|R-WEB-09]] |
| T-3736 | 한 종류만 지우고 나머지는 그대로 둔다(IndexedDB와 메모리 모두) | [[ux-decisions\|UX BC1]] |
| T-3737 | 지우기가 실패하면 알린다 | [[ux-decisions\|UX BC1]] |
| T-0782 | 06-web 2: IndexedDB가 없으면 메모리를 쓴다 | - |
| T-0783 | 06-web 2: 다른 탭이 데이터베이스를 막으면 메모리를 쓴다 | - |
| T-0784 | 06-web 2: 열기에 실패하면 메모리를 쓴다 | - |
| T-0785 | 06-web 2: 여는 데 3초 안에 답이 없으면 메모리로 이어 간다 | - |
| T-0786 | 최근 파일을 지키고, 밀려난 파일의 로컬 백업은 버린다 | [[01-requirements#^r-exp\|R-EXP-04]] |

^t-apps-web-src-storage-browser-db-test-ts

### [단위] `apps/web/src/storage/browser-documents.test.ts`

브라우저 문서(R-WEB-09). Vitest · 테스트 4개. 파일 전체가 확인하는 것: [[01-requirements#^r-web|R-WEB-09]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0967 | 마지막에 저장한 것을 맨 앞에 보인다 | [[ux-decisions\|UX BS3]] |
| T-0968 | 대소문자와 앞뒤 공백만 다른 이름은 같은 이름이다 | [[01-requirements#^r-web\|R-WEB-09]] |
| T-0969 | 이미 있는 이름에는 비어 있는 다음 번호를 붙인다 | [[01-requirements#^r-web\|R-WEB-09]] |
| T-0970 | 크기를 UTF-8 바이트로 센다 | - |

^t-apps-web-src-storage-browser-documents-test-ts

### [단위] `apps/web/src/storage/recent-files.test.ts`

최근 파일. Vitest · 테스트 5개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0401 | 마지막에 연 파일을 맨 앞에 둔다 | [[01-requirements#^r-exp\|R-EXP-04]] |
| T-0402 | 파일마다 한 항목을 두고 그것을 맨 위로 올린다 | [[01-requirements#^r-exp\|R-EXP-04]] |
| T-0403 | 파일 열 개를 기억하고, 밀려난 것을 알린다 | [[01-requirements#^r-exp\|R-EXP-04]] |
| T-0404 | 키로 파일을 잊는다 | - |
| T-0405 | 저장한 항목을 새것부터 늘어놓는다 | - |

^t-apps-web-src-storage-recent-files-test-ts

### [단위] `apps/web/src/storage/settings-store.test.ts`

설정 저장소(03-editor 6, 06-web 7). Vitest · 테스트 12개. 파일 전체가 확인하는 것: [[ux-decisions|UX BC1]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0787 | 06-web 7: 시작할 때 저장된 설정을, 자기 것만 읽는다 | - |
| T-0788 | 망가진 저장 설정은 무시하고 알린다 | - |
| T-0789 | 06-web 7: 설정을 JSON으로 저장하고, undefined로 정하면 삭제한다 | - |
| T-0790 | 저장소에 쓸 수 없으면 설정을 이 페이지 동안만 지키고 알린다 | - |
| T-0791 | 저장소 없이 메모리에서 동작한다 | - |
| T-0792 | 리스너가 듣기를 멈출 때까지 변경을 알린다 | - |
| T-0793 | 06-web 7: 다른 탭에서 바꾼 설정을 읽고 알린다 | - |
| T-0794 | dispose 뒤에는 다른 탭을 따르지 않는다 | - |
| T-3738 | 앱의 설정만 모두 지우고, 리스너에 알린다 | [[ux-decisions\|UX BC1]] |
| T-3739 | 브라우저가 거부하면 알린다 | [[ux-decisions\|UX BC1]] |
| T-0795 | localStorage를 반환한다 | - |
| T-0796 | localStorage를 읽다가 예외가 나면(사이트 데이터 차단) null을 반환한다 | - |

^t-apps-web-src-storage-settings-store-test-ts

### [단위] `apps/web/src/web-version.test.ts`

웹의 버전 (ADR-0063). Vitest · 테스트 2개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2948 | apps/web/package.json의 버전이다 | - |
| T-2949 | 앱 페이지와 perf 페이지는 그것을 셸의 버전으로 편집기에 준다 | - |

^t-apps-web-src-web-version-test-ts

### [단위] `packages/core/node/export-golden.test.ts`

내보내기의 골든 파일. 골든 파일 · 테스트 2개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1009 | 순수 SVG를 골든 파일로 저장한다 | - |
| T-1010 | PDF를 골든 파일로 저장한다 | - |

^t-packages-core-node-export-golden-test-ts

### [단위] `packages/core/node/model-schema.test.ts`

다른 AI와 에이전트를 위해 `/model.schema.json`에 두는 모델 JSON의 JSON Schema(R-WEB-10, UX LG3). Vitest · 테스트 5개. 파일 전체가 확인하는 것: [[01-requirements#^r-web|R-WEB-10]], [[ux-decisions|UX LG3]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1141 | 골든 파일의 모델은 모두 파서를 통과하듯 스키마도 통과한다 | [[01-requirements#^r-web\|R-WEB-10]], [[ux-decisions\|UX LG3]] |
| T-1142 | 스키마의 값 목록은 core의 목록과 같고 순서도 같다 | [[01-requirements#^r-web\|R-WEB-10]], [[ux-decisions\|UX LG3]] |
| T-1143 | 파서가 거절하는 모양은 스키마도 거절한다 | [[01-requirements#^r-web\|R-WEB-10]], [[ux-decisions\|UX LG3]] |
| T-4044 | takes a comment on a block of every kind and on a diagram, and refuses an empty one or one elsewhere, as the parser does | [[01-requirements#^r-web\|R-WEB-10]], [[01-requirements#^r-blk\|R-BLK-17]] |
| T-1171 | 스키마가 보지 못하는 규칙(02-model-schema 3장)을 어긴 모델은 스키마를 통과하고 파서는 거절한다. 거꾸로 뒤의 판의 테마 이름은 파서가 받고 스키마는 거절한다 | [[01-requirements#^r-web\|R-WEB-10]], [[ux-decisions\|UX LG3]] |

^t-packages-core-node-model-schema-test-ts

### [단위] `packages/core/src/export/paginate.test.ts`

인쇄와 PDF의 페이지. Vitest · 테스트 7개. 파일 전체가 확인하는 것: [[01-requirements#^r-exp|R-EXP-03]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1011 | Letter를 쓰는 지역에서는 Letter, 그 밖은 A4다 | - |
| T-1012 | 작은 다이어그램은 인쇄 크기 그대로 세로 페이지 하나에 놓는다 | - |
| T-1013 | 긴 다이어그램을 블록 사이에서 페이지로 나누고, 페이지마다 그 안에 든다 | - |
| T-1014 | 페이지보다 높은 블록은 가로질러 자른다 | - |
| T-1015 | 넓은 다이어그램은 페이지가 적게 나오면 가로로 돌린다 | - |
| T-1016 | 어느 페이지보다 넓은 다이어그램은 열로 나누고, 아래로 먼저 그다음 옆으로 읽는다 | - |
| T-1017 | 종이만 보일 페이지는 뺀다 | - |

^t-packages-core-src-export-paginate-test-ts

### [단위] `packages/core/src/export/pdf.test.ts`

PDF 내보내기. Vitest · 테스트 8개. 파일 전체가 확인하는 것: [[01-requirements#^r-exp|R-EXP-03]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1018 | 교차 참조 표가 객체를 바로 가리키는 PDF 1.4 파일을 쓴다 | - |
| T-1019 | 인쇄 페이지마다 A4 페이지 하나이고, 제목은 문서 이름이다 | - |
| T-1020 | 글리프는 칠하는 방식마다 폼으로 한 번만 둔다 | - |
| T-1021 | 같은 그림이면 같은 바이트를 준다 | - |
| T-1312 | 기울임 런의 외곽선을 기울이고 보통 텍스트는 바로 세워 둔다 | [[defects#BUG-15\|BUG-15]] |
| T-1313 | 한 요소의 기울임 런과 보통 런을 각자의 폼으로 그린다 | [[defects#BUG-15\|BUG-15]] |
| T-1314 | 합성 굵게도 글리프와 함께 기울인다 | [[defects#BUG-15\|BUG-15]] |
| T-1315 | 기울인 글리프를 바로 선 글리프와 같은 자리에 놓고, 다시 만들어도 같은 바이트다 | [[defects#BUG-15\|BUG-15]] |

^t-packages-core-src-export-pdf-test-ts

### [단위] `packages/core/src/format/base64.test.ts`

base64 인코딩. Vitest · 테스트 2개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0406 | RFC 4648의 테스트 벡터를 인코딩한다 | - |
| T-0407 | 큰 값에는 +와 /를 쓴다 | - |

^t-packages-core-src-format-base64-test-ts

### [단위] `packages/core/src/format/comma-text.test.ts`

Structorizer의 쉼표 텍스트. 속성 기반 (fast-check) · 테스트 7개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2643 | 따옴표로 감싼 줄, 두 번 쓴 따옴표, 따옴표 없는 텍스트를 읽는다 | [[01-requirements#^r-exp\|R-EXP-05]] |
| T-2644 | 빈 텍스트와 ""는 줄이 하나도 없다 | [[01-requirements#^r-exp\|R-EXP-05]] |
| T-2645 | 혼자가 아닌 빈 줄은 남긴다 | [[01-requirements#^r-exp\|R-EXP-05]] |
| T-2646 | 따옴표로 감싼 줄 사이의 문자는 무시한다 | [[01-requirements#^r-exp\|R-EXP-05]] |
| T-2647 | 따옴표로 감싼 줄을 쉼표로 이어 쓰고, 줄이 없으면 아무것도 쓰지 않는다 | [[01-requirements#^r-exp\|R-EXP-05]] |
| T-2648 | 속성을 Structorizer와 같은 방식으로 이스케이프한다 | [[01-requirements#^r-exp\|R-EXP-05]] |
| T-2649 | 쓰고 다시 읽은 줄은 같은 줄이다 | [[01-requirements#^r-exp\|R-EXP-05]] |

^t-packages-core-src-format-comma-text-test-ts

### [단위] `packages/core/src/format/comment.test.ts`

Comments of blocks and diagrams in the model file. Vitest · 테스트 5개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-4020 | a file of every older version opens with comments shown and none written | [[01-requirements#^r-fmt\|R-FMT-02]], [[01-requirements#^r-lay\|R-LAY-12]] |
| T-4021 | opening and saving a version 5 file changes the version and adds view.comments, nothing else | [[01-requirements#^r-fmt\|R-FMT-02]] |
| T-4022 | the migration from version 5 to 6 leaves a broken view for the reader to refuse | [[01-requirements#^r-fmt\|R-FMT-06]] |
| T-4023 | a comment of every block kind and of a diagram is read, and written after the kind and the header | [[01-requirements#^r-blk\|R-BLK-17]] |
| T-4024 | an empty comment, a comment of another type or in another place, and a view without comments are refused as damaged | [[01-requirements#^r-fmt\|R-FMT-06]] |

^t-packages-core-src-format-comment-test-ts

### [단위] `packages/core/src/format/diagram-position.test.ts`

모델 파일의 다이어그램 자리. Vitest · 테스트 4개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3150 | 01-file-format 3.3: 자리는 모델로 읽히고 head와 width 사이에 쓰인다 | - |
| T-3151 | 01-file-format 3.3: 자리가 없으면 키를 쓰지 않는다 | - |
| T-3152 | 01-file-format 3.3: x · y가 0 이상의 정수가 아닌 자리는 깨진 파일이다 | - |
| T-3153 | 01-file-format 5: 버전 4에서 5로의 마이그레이션은 버전만 바꾸고, 버전 4 파일이 열린다 | - |

^t-packages-core-src-format-diagram-position-test-ts

### [단위] `packages/core/src/format/diagram-width.test.ts`

모델 파일에 적는 다이어그램의 정한 폭. Vitest · 테스트 4개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3102 | 01-file-format 3.3: 정한 폭은 모델로 읽고, head와 body 사이에 쓴다 | - |
| T-3103 | 01-file-format 3.3: 폭이 없으면 키를 쓰지 않고, 모델에도 폭이 없다 | - |
| T-3104 | 01-file-format 3.3: 양의 정수가 아닌 폭은 손상된 파일로 거절한다 | - |
| T-3105 | 01-file-format 5: 버전 3에서 4로의 마이그레이션은 버전만 바꾸고, 버전 3 파일도 열린다 | - |

^t-packages-core-src-format-diagram-width-test-ts

### [단위] `packages/core/src/format/migrations.test.ts`

형식 마이그레이션(ADR-0057). Vitest · 테스트 3개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2549 | ADR-0057: 버전 1에서 2로 바꾸면 얼마나 중첩됐든 모든 For가 While이 되고, 텍스트와 id는 그대로다 | - |
| T-2550 | ADR-0057: forToWhile은 For 블록의 종류만 바꾸고 입력은 건드리지 않는다 | - |
| T-2551 | ADR-0057: "for" 블록이 든 버전 2 파일은 거절한다 | - |

^t-packages-core-src-format-migrations-test-ts

### [단위] `packages/core/src/format/model-json.test.ts`

모델 JSON 쓰기. Vitest · 테스트 6개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0408 | 01-file-format 3.3: 작은 예를 2칸 들여쓰기와 표 순서의 키로 쓴다 | - |
| T-0409 | 같은 문서는 객체를 만든 순서와 상관없이 같은 텍스트를 준다 | [[01-requirements#^r-fmt\|R-FMT-03]] |
| T-0410 | 01-file-format 3.3: head · folds · labels · otherwise · siteFolds는 있을 때만 쓴다 | - |
| T-0411 | 01-model 2: 있는 접을 수 있는 id만, 문서 순서로, 겹치지 않게 쓴다 | - |
| T-0412 | 01-file-format 3.1: 열린 경로는 문서 순서이고, 있는 것만이다 | - |
| T-0413 | 01-file-format 3.3: 파일에서 지켜 둔 지원하지 않는 textKind를 다시 쓴다 | - |

^t-packages-core-src-format-model-json-test-ts

### [단위] `packages/core/src/format/nsd-comment.test.ts`

Comments in Structorizer `.nsd` files (R-EXP-05, R-BLK-17, ADR-0069). Vitest · 테스트 5개. 파일 전체가 확인하는 것: [[01-requirements#^r-exp|R-EXP-05]], [[01-requirements#^r-blk|R-BLK-17]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-4025 | reads a comment as the text is read: one line, several lines, commas and quotes | [[01-requirements#^r-exp\|R-EXP-05]], [[01-requirements#^r-blk\|R-BLK-17]] |
| T-4026 | a comment of every kind of block comes back from the file it is written to | [[01-requirements#^r-exp\|R-EXP-05]], [[01-requirements#^r-blk\|R-BLK-17]] |
| T-4027 | the comment of the root is the comment of the diagram, both ways | [[01-requirements#^r-exp\|R-EXP-05]], [[01-requirements#^r-blk\|R-BLK-17]] |
| T-4028 | a Try with several catches is nested, and its comment is on the outermost | [[01-requirements#^r-exp\|R-EXP-05]], [[01-requirements#^r-blk\|R-BLK-16]] |
| T-4029 | an element that becomes another kind of block, or has no text, keeps its comment | [[01-requirements#^r-exp\|R-EXP-05]], [[01-requirements#^r-blk\|R-BLK-17]] |

^t-packages-core-src-format-nsd-comment-test-ts

### [단위] `packages/core/src/format/nsd-read.test.ts`

Structorizer .nsd 파일 읽기. Vitest · 테스트 15개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2653 | root는 Method 헤더를 가진 다이어그램 하나가 된다 | [[01-requirements#^r-exp\|R-EXP-05]] |
| T-2654 | instruction, jump와 여러 줄의 텍스트를 읽는다 | [[01-requirements#^r-exp\|R-EXP-05]] |
| T-2655 | alternative는 If가 되고, qTrue는 예, qFalse는 아니오다 | [[01-requirements#^r-exp\|R-EXP-05]] |
| T-2656 | 반복: while, for, repeat, forever | [[01-requirements#^r-exp\|R-EXP-05]] |
| T-2657 | 병렬 블록은 qPara마다 분기 하나를 가진다 | [[01-requirements#^r-exp\|R-EXP-05]] |
| T-2658 | default가 있는 case: 라벨, 분기, otherwise 분기 | [[01-requirements#^r-exp\|R-EXP-05]] |
| T-2659 | 마지막 줄이 %인 case는 default가 없고, 그 자리 표시는 버린다 | [[01-requirements#^r-exp\|R-EXP-05]] |
| T-2660 | selector만 있는 case도 분기를 가진다 | [[01-requirements#^r-exp\|R-EXP-05]] |
| T-2661 | name(args)와 선택적인 결과를 가진 호출은 호출 블록이 된다 | [[01-requirements#^r-exp\|R-EXP-05]] |
| T-2662 | 빈 subqueue는 빈 처리 블록 하나다 | [[01-requirements#^r-exp\|R-EXP-05]] |
| T-2663 | 모델이 담을 수 없는 것을 센다 | [[01-requirements#^r-exp\|R-EXP-05]] |
| T-2664 | 빠진 속성, 모르는 속성, 옛 네임스페이스를 받아들인다 | [[01-requirements#^r-exp\|R-EXP-05]] |
| T-2665 | 텍스트, 라벨, 헤더, 호출의 부분에서 <-를 ←로 바꾼다 | [[01-requirements#^r-exp\|R-EXP-05]] |
| T-2666 | id는 결정적이고 설정은 매개변수에서 온다 | [[01-requirements#^r-exp\|R-EXP-05]] |
| T-2667 | root가 <root>가 아니면 .nsd가 아니고, 깨진 XML은 손상된 파일이다 | [[01-requirements#^r-exp\|R-EXP-05]] |

^t-packages-core-src-format-nsd-read-test-ts

### [단위] `packages/core/src/format/nsd-try.test.ts`

Structorizer `.nsd` 파일 속의 Try 블록(R-EXP-05, R-BLK-16). Vitest · 테스트 7개. 파일 전체가 확인하는 것: [[01-requirements#^r-exp|R-EXP-05]], [[01-requirements#^r-blk|R-BLK-16]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2775 | finally가 있는 try는 catch 하나로 읽는다 | [[01-requirements#^r-exp\|R-EXP-05]], [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2776 | 빈 finally는 없음이고, 빈 텍스트는 빈 라벨이다 | [[01-requirements#^r-exp\|R-EXP-05]], [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2777 | catch 텍스트는 줄을 공백으로 잇고 <-를 ←로 바꾼다 | [[01-requirements#^r-exp\|R-EXP-05]] |
| T-2778 | catch가 하나인 try는 subqueue 셋을 가진 try 하나로 쓴다 | [[01-requirements#^r-exp\|R-EXP-05]], [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2779 | catch가 셋인 try는 겹친 try 셋으로 쓰고 그 수를 센다 | [[01-requirements#^r-exp\|R-EXP-05]], [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2780 | 쓴 것을 다시 읽으면 같은 블록을 가진 겹친 try들이 된다 | [[01-requirements#^r-exp\|R-EXP-05]], [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2781 | writeNsd는 본문 안까지 모든 블록의 겹친 try를 센다 | [[01-requirements#^r-exp\|R-EXP-05]] |

^t-packages-core-src-format-nsd-try-test-ts

### [단위] `packages/core/src/format/nsd-write.test.ts`

Structorizer .nsd 파일 쓰기 · .nsd 파일을 쓰고 다시 읽기. Vitest · 테스트 7개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2668 | 작은 문서를 Structorizer가 놓는 방식대로 쓴다 | [[01-requirements#^r-exp\|R-EXP-05]] |
| T-2669 | root의 종류는 헤더를 따르고, 헤더가 없으면 문서 이름을 쓴다 | [[01-requirements#^r-exp\|R-EXP-05]] |
| T-2670 | 반복, exit, 병렬, Case를 Structorizer의 요소로 쓴다 | [[01-requirements#^r-exp\|R-EXP-05]] |
| T-2671 | 호출은 result <- name(args)로, 로컬 호출은 그 헤더 이름으로 쓴다 | [[01-requirements#^r-exp\|R-EXP-05]] |
| T-2672 | 요청한 다이어그램만 쓰고, 없는 것이면 예외를 던진다 | [[01-requirements#^r-exp\|R-EXP-05]] |
| T-2673 | 결정적이고, 빈 텍스트는 줄이 없는 것으로 쓴다 | [[01-requirements#^r-exp\|R-EXP-05]] |
| T-2674 | 지원하는 블록 종류마다 같은 구조로 돌아온다 | [[01-requirements#^r-exp\|R-EXP-05]] |

^t-packages-core-src-format-nsd-write-test-ts

### [단위] `packages/core/src/format/parse-model.test.ts`

model JSON parsing · the drawing language in the settings (ADR-0041) · the words on the branches of an If (settings.ifLabels) · text as outlines setting (R-FMT-10). Vitest · 테스트 20개. 파일 전체가 확인하는 것: [[01-requirements#^r-fmt|R-FMT-10]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0414 | 모든 노드 종류를 다시 읽으면 같은 문서다 | [[01-requirements#^r-fmt\|R-FMT-02]] |
| T-0415 | 01-file-format 3.3: 빈 목록과 접기를 적은 파일도 읽는다 | - |
| T-1442 | 다른 문서나 잃은 Method를 호출하던 예전 호출 블록은 이름 호출로 읽는다 | - |
| T-0416 | 01-file-format 3.3: 지원하지 않는 textKind는 일반 텍스트로 보이고, 저장하려고 값을 지킨다 | - |
| T-0866 | 01-file-format 3.3: 이 버전이 지원하는 모든 언어를 모델로 읽고 그대로 다시 기록한다 | - |
| T-0417 | 01-file-format 7: 버전 0의 파일은 프로토타입 파일이고 편집할 수 없다 | - |
| T-0418 | 01-file-format 5: 더 새 버전은 편집할 수 없고 업데이트하라고 알린다 | - |
| T-0419 | 망가진 입력은 이유와 함께 거절하고, 예외를 던지지 않는다 | [[03-quality-attribute-scenarios#1. 목록\|QA-02]] |
| T-1546 | 무한 반복 · 탈출 · 병렬 처리 블록을 읽고, 잘못된 모양은 거절한다 | [[01-requirements#^r-blk\|R-BLK-15]], [[01-requirements#^r-blk\|R-BLK-12]], [[01-requirements#^r-blk\|R-BLK-13]] |
| T-0420 | 01-model 2: 읽을 때 대상이 없는 뷰의 id도 지킨다(약한 참조) | - |
| T-0421 | 01-model 3: 불변식을 깨는 문서는 고치지 않고 거절한다 | - |
| T-0821 | 그림 문구의 언어가 기록된 파일은 연 사람의 화면 언어와 상관없이 그 값으로 읽고, 그대로 다시 기록한다 | [[01-requirements#^r-fmt\|R-FMT-02]] |
| T-0822 | 그림 문구의 언어가 없는 파일은 연 사람의 화면 언어로 읽고, 다음에 저장할 때 그 값을 기록한다 | - |
| T-0823 | 01-file-format 3.3: 지원하지 않는 그림 문구의 언어는 연 사람의 화면 언어로 그리고, 받은 값을 그대로 다시 기록한다 | - |
| T-0824 | 그림 문구의 언어가 문자열이 아니면 깨진 파일이다 | - |
| T-4065 | reads "wahr-falsch" and writes it back after the drawing language; without it the key is left out | - |
| T-4066 | any other value is a damaged file | - |
| T-1022 | true는 켬, false나 키 없음은 끔으로 읽는다 | - |
| T-1023 | true · false가 아닌 값은 받지 않는다 | - |
| T-1024 | 켰을 때만 그림 문구의 언어 다음에 키를 기록한다 | - |

^t-packages-core-src-format-parse-model-test-ts

### [단위] `packages/core/src/format/round-trip.test.ts`

왕복. 속성 기반 (fast-check) · 테스트 3개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0422 | 모델 JSON을 다시 읽으면 같은 내용이고, 다시 쓰면 같은 텍스트다 | [[01-requirements#^r-fmt\|R-FMT-02]] |
| T-0423 | 저장한 SVG 파일을 열면 같은 문서이고, 다시 저장하면 같은 바이트다 | [[03-quality-attribute-scenarios#1. 목록\|QA-04]] |
| T-0424 | 어떤 텍스트를 열어도 예외를 던지지 않는다 | [[03-quality-attribute-scenarios#1. 목록\|QA-02]] |

^t-packages-core-src-format-round-trip-test-ts

### [단위] `packages/core/src/format/sha256.test.ts`

그림 지문을 위한 SHA-256과 UTF-8. Vitest · 테스트 3개. 파일 전체가 확인하는 것: [[01-requirements#^r-fmt|R-FMT-09]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1025 | FIPS 180-4 예제의 표준 다이제스트를 준다 | - |
| T-1026 | 한 블록보다 길거나 ASCII 밖의 문자가 든 텍스트도 다이제스트한다 | - |
| T-1027 | 문자마다 1 ~ 4바이트로 인코딩하고, 쌍 없는 서로게이트는 U+FFFD로 한다 | - |

^t-packages-core-src-format-sha256-test-ts

### [단위] `packages/core/src/format/svg-file.test.ts`

SVG 파일 · 순수 SVG(R-EXP-02) · 그림 지문 검사(R-FMT-09). Vitest · 테스트 21개. 파일 전체가 확인하는 것: [[01-requirements#^r-exp|R-EXP-02]], [[01-requirements#^r-fmt|R-FMT-09]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0425 | 01-file-format 2: 문서에 기록된 구조로 짠다 | - |
| T-0426 | 같은 부분은 같은 바이트를 준다 | [[01-requirements#^r-fmt\|R-FMT-03]] |
| T-0427 | CDATA를 `]]>` 둘레에서 나누고, 다시 읽으면 텍스트가 온전하다 | [[01-requirements#^r-fmt\|R-FMT-04]] |
| T-0428 | XML이 허용하지 않는 문자는 JSON 이스케이프로 쓴다 | - |
| T-0429 | 열고 다시 저장하면 모델 부분이 같다 | [[03-quality-attribute-scenarios#1. 목록\|QA-04]] |
| T-0430 | 01-file-format 1: .ns 파일도 같은 방법으로 연다(내용이 같다) | - |
| T-0431 | 01-file-format 3.2: 모델 요소 안의 CDATA 구역과 이스케이프한 텍스트를 합친다 | - |
| T-0432 | 모델 요소처럼 보이는 마크업이 든 블록 텍스트를 모델로 잡지 않는다 | - |
| T-0433 | 다른 접두사를 쓰거나 루트에 선언한 모델 네임스페이스도 받는다 | - |
| T-0434 | 모델 요소가 없는 보통 SVG는 편집할 수 없다 | [[01-requirements#^r-fmt\|R-FMT-06]] |
| T-0435 | ADR-0035: 프로토타입 파일을 가려내고, 편집할 수 없다 | - |
| T-0436 | 망가진 파일은 손상으로 거절하고, 예외를 던지지 않는다 | [[03-quality-attribute-scenarios#1. 목록\|QA-02]] |
| T-0437 | 01-file-format 5: 더 새 버전의 파일은 업데이트하라고 알린다 | - |
| T-0438 | 모델 요소와 그 버전을 찾는다 | - |
| T-1028 | 저장 파일에서 metadata만 뺀 것이라 모델이 없고 열리지 않는다 | - |
| T-1029 | 저장 파일의 그림 지문이 가리키는 텍스트다 | - |
| T-1030 | 저장한 그대로의 파일은 같다고 본다. 줄 끝이 CRLF이거나 BOM이 있어도 | - |
| T-1031 | 다른 도구로 고친 그림을 찾는다 | - |
| T-1032 | 모델을 고친 것은 그림을 고친 것으로 치지 않는다 | - |
| T-1033 | 그림 지문이나 모델이 없는 파일은 알 수 없다고 한다 | - |
| T-1034 | metadata 요소가 다른 마크업과 한 줄에 있으면 그 요소만 뺀다 | - |

^t-packages-core-src-format-svg-file-test-ts

### [단위] `packages/core/src/format/try-block.test.ts`

모델 파일의 Try 블록. Vitest · 테스트 4개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2770 | catch들과 finally를 가진 Try는 파싱하고 직렬화하면 같은 JSON이 된다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2771 | finally가 없는 Try는 finally를 쓰지 않고, 다시 읽으면 없음이다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2772 | 잘못된 모양의 Try는 거절된다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2773 | 버전 2에서 3으로의 마이그레이션은 버전만 바꾼다 | [[01-requirements#^r-blk\|R-BLK-16]] |

^t-packages-core-src-format-try-block-test-ts

### [단위] `packages/core/src/format/xml-read.test.ts`

작은 XML 리더. Vitest · 테스트 3개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2650 | 선언, 주석, 겹친 요소와 스스로 닫는 요소를 읽는다 | [[01-requirements#^r-exp\|R-EXP-05]] |
| T-2651 | 속성 안의 이름 있는 엔티티 다섯과 숫자 엔티티를 디코딩한다 | [[01-requirements#^r-exp\|R-EXP-05]] |
| T-2652 | 잘못된 입력은 손상된 것이고, 예외를 던지지 않는다 | [[01-requirements#^r-exp\|R-EXP-05]] |

^t-packages-core-src-format-xml-read-test-ts

### [단위] `packages/editor/src/create-editor-export.test.ts`

editor가 셸의 내보내기에 주는 것과 열 때 알리는 것. Vitest + happy-dom · 테스트 13개. 파일 전체가 확인하는 것: [[01-requirements#^r-exp|R-EXP-02]], [[01-requirements#^r-fmt|R-FMT-10]], [[01-requirements#^r-fmt|R-FMT-09]], [[01-requirements#^r-exp|R-EXP-05]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1035 | 모델을 뺀 저장 파일이다: 그림과 글꼴이 같다 | - |
| T-1036 | 인쇄와 PDF를 위해 화면에 렌더링한 것을 셸에 전달한다 | - |
| T-1037 | 문서 설정이고 기본은 끔이며, 실행 취소로 되돌아간다 | - |
| T-1038 | 텍스트를 path로 저장하고 모델에는 텍스트를 남긴다 | - |
| T-1039 | 다시 끄면 텍스트로 저장하고 설정 키를 기록하지 않는다 | - |
| T-1040 | true · false가 아닌 값은 받지 않는다 | - |
| T-1373 | 파일에 저장되는 문서 설정이다 | [[01-requirements#^r-blk\|R-BLK-08]] |
| T-1607 | M87 F5 · UX UN2: 바꾸는 것은 실행 취소 한 단계이고 이름 띠를 숨기는 것도 마찬가지이며, 실행 취소 · 다시 실행으로 각각 되돌아온다 | - |
| T-1374 | 같은 기호, 허용되지 않는 값, 보기 전용 문서에서는 아무것도 바뀌지 않는다 | [[01-requirements#^r-blk\|R-BLK-08]] |
| T-1041 | 파일을 열 때 그 이름과 함께 알린다 | - |
| T-1042 | 그런 파일이 열린 문서를 바꿀 때도 알린다 | - |
| T-1043 | 앱이 저장한 그대로의 파일에는 알리지 않는다 | - |
| T-2700 | 선택을 담은 다이어그램이고, 선택이 없으면 첫 다이어그램이다 | [[01-requirements#^r-exp\|R-EXP-05]] |

^t-packages-editor-src-create-editor-export-test-ts

## 6. Obsidian 플러그인

`.ns.svg`를 NS 다이어그램 탭으로 열기, 노트의 그림 갱신, 새 다이어그램 삽입, 볼트 입출력과 자동 저장, 설정 탭과 명령 팔레트, main.js에 실은 글꼴, 릴리스 파일 → [[04-obsidian-plugin]]. 파일 11개, 테스트 72개.

### [통합] `apps/obsidian/src/ns-view.test.ts`

가짜 Obsidian(src/testing/fake-obsidian.ts)과 진짜 편집기 · 글꼴로 본 NS 다이어그램 탭. Vitest + happy-dom · 테스트 34개. 파일 전체가 확인하는 것: [[01-requirements#^r-edit|R-EDIT-25]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2581 | 빈 파일은 편집기 화면의 새 다이어그램으로 열리고 아무것도 쓰지 않는다 | - |
| T-3502 | 새 창으로 옮긴 탭은 그 창에 편집기의 CSS를 한 번만 넣는다 | - |
| T-3787 | 다이어그램은 Obsidian이 탭에 포커스를 넘길 때만 포커스를 받는다 | [[defects#BUG-43\|BUG-43]] |
| T-2582 | 편집은 2초 뒤 .ns.svg로 저장되고, 닫으면 그 파일을 알린다 | - |
| T-2583 | 자동 저장을 꺼도 탭을 닫으면 저장한다 | - |
| T-2584 | 제가 쓴 것은 바깥 변경이 아니고, 다른 변경은 깨끗한 탭을 다시 읽는다 | - |
| T-2585 | 저장하지 않은 편집이 있을 때의 바깥 변경은 읽지 않고 사용자에게 알린다 | - |
| T-3930 | 다른 탭에 가려진 탭의 경고는 Obsidian의 Notice로도 알린다 | - |
| T-3931 | 탭이 닫히는 동안 실패한 저장은 Obsidian의 Notice로 알린다 | - |
| T-3932 | 자동 저장이 먼저 실패한 채 닫히는 탭은 저장 실패를 한 번만 알린다 | - |
| T-3538 | 탭이 다른 파일을 보여 줄 때 아직 끝나지 않은 저장은 제 파일에 쓴다 | [[defects#BUG-27\|BUG-27]] |
| T-3972 | 바깥의 변경을 읽는 사이에 끝난 저장이 옛 그림을 되돌리지 않는다 | [[defects#BUG-56\|BUG-56]] |
| T-3973 | 다른 도구가 바꿨다가 되돌린 파일은 그때마다 지금 내용대로 보인다 | [[defects#BUG-56\|BUG-56]] |
| T-3974 | 느린 자동 저장 중의 저장은 그 뒤에 써서, 파일에 마지막 편집이 남는다 | [[defects#BUG-57\|BUG-57]] |
| T-2950 | ADR-0063: 편집기는 플러그인 자신의 버전(manifest.json의 것)을 받고, 도움말에 새 소식이 없다 | - |
| T-3517 | 아무것도 그리지 않은 다이어그램에서는 예제가 그 파일을 채우고, 자동 저장을 꺼도 바로 저장된다 | - |
| T-3518 | 그린 것이 있는 파일에서는 묻고, “새 파일로 열기”는 예제를 같은 폴더의 새 파일로 열며, 지금 파일은 화면도 내용도 그대로다 | [[defects#BUG-40\|BUG-40]] |
| T-3519 | 저장하지 않은 편집도 그린 것이다: 묻고, 새 파일로 열면 편집은 저장된다 | - |
| T-3754 | “이 그림 바꾸기”는 노트가 보이는 바로 그 파일에 예제를 열고 바로 쓴다 | [[defects#BUG-40\|BUG-40]] |
| T-3755 | 취소하거나 묻는 동안 탭을 닫으면 그림은 그대로이고 파일도 만들지 않는다 | [[defects#BUG-40\|BUG-40]] |
| T-3756 | 고치지 않은 예제는 묻지 않고 같은 파일에서 다음 예제로 바뀌고, 고친 예제는 묻는다 | [[defects#BUG-40\|BUG-40]] |
| T-3757 | 보기 전용인 그림은 바꾸지 않는다: 예제는 묻지 않고 새 파일로 열린다 | - |
| T-3520 | 예제로 만든 새 파일은 그 예제로 열리고, 편집하지 않아도 탭이 닫혔다고 알리기 전에 저장된다 | - |
| T-3521 | 예제를 저장하지 못하면 사용자에게 알리고, 탭을 닫을 때 다시 저장한다 | - |
| T-3522 | 도움말 › 예제…는 탭에서 모달을 열고, 예제 열 개만 있고 환영은 없다 | - |
| T-3690 | 04-obsidian-plugin 4: 다른 이름으로 저장은 %s 옆에 새 파일을 만들고 탭이 그 파일을 연다. 옛 파일에는 쓰지 않는다 | - |
| T-3696 | 04-obsidian-plugin 4: %s(으)로 끝난 다른 이름으로 저장은 아무것도 쓰지 않고 실패를 알리지 않는다 | - |
| T-3697 | BUG-44 · 04-obsidian-plugin 4: 이미 있는 이름(%s)으로 다른 이름으로 저장하면 까닭을 보이며 다시 묻고, 있던 파일은 그대로다 | - |
| T-3786 | 이미 있는 이름을 적은 뒤 취소하면 아무것도 쓰지 않고 실패를 알리지 않는다 | [[defects#BUG-44\|BUG-44]] |
| T-3691 | 자동 저장을 끄면 편집한 지 2초가 지나도 저장하지 않는다 | [[ux-decisions\|UX OB3]] |
| T-3692 | 같은 탭에서 연 두 번째 파일에는 그 파일의 편집만 저장되고, 닫은 탭은 창 이동을 따라가지 않는다 | - |
| T-3693 | 첫 예제를 쓰는 동안 고른 다른 예제가 그 자리를 대신하고, 파일에는 그 예제가 남는다 | [[01-requirements#^r-edit\|R-EDIT-25]] |
| T-3694 | 외부에서 파일이 비워지면 오류 없이 빈 새 다이어그램을 보인다 | - |
| T-3695 | 외부에서 다른 그림으로 바뀌면, 저장하지 않은 편집이 없는 탭에 그 그림을 보인다 | - |

^t-apps-obsidian-src-ns-view-test-ts

### [단위] `apps/obsidian/scripts/licenses.test.ts`

main.js 맨 위의 라이선스 (04-obsidian-plugin 6). Vitest · 테스트 1개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3500 | 번들한 패키지와 글꼴마다 저작권과 라이선스가 주석 하나에 들어 있다 | - |

^t-apps-obsidian-scripts-licenses-test-ts

### [단위] `apps/obsidian/scripts/release-files.test.ts`

플러그인의 릴리스 파일 (04-obsidian-plugin 6). Vitest · 테스트 2개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2579 | 맨 위의 manifest는 원본의 사본이고, versions.json에 그 버전이 있다 | - |
| T-2580 | 버전은 x.y.z만(릴리스 태그, "v" 없음), 저마다 Obsidian 버전에 대응한다 | - |

^t-apps-obsidian-scripts-release-files-test-ts

### [단위] `apps/obsidian/src/autosave.test.ts`

다이어그램 탭의 자동 저장 (04-obsidian-plugin 4). Vitest · 테스트 3개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2561 | 마지막 편집 2초 뒤에 한 번 저장한다 | - |
| T-2562 | 탭을 닫으면 기다리던 편집을 바로 저장하고 끝나길 기다린다 | - |
| T-2563 | 저장은 겹치지 않는다: 저장 중의 편집은 그 뒤에 저장한다 | - |

^t-apps-obsidian-src-autosave-test-ts

### [단위] `apps/obsidian/src/fonts.test.ts`

main.js에 실은 글꼴 (ADR-0062). Vitest · 테스트 2개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2577 | 실은 TTF · wasm · WOFF2를 풀면 fonts 패키지의 파일과 똑같다 | - |
| T-2578 | 저장은 동작하는 서브세터를 받고, 서브세터는 한 번만 만든다 | - |

^t-apps-obsidian-src-fonts-test-ts

### [단위] `apps/obsidian/src/host-lists.test.ts`

Obsidian에 넣는 편집기의 목록 (ADR-0033). Vitest · 테스트 5개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2573 | 명령은 화면 언어의 이름으로 명령 팔레트에 들어간다 | - |
| T-2574 | 설정 탭에는 사용자 설정만 있고, 예/아니요는 토글이다 | - |
| T-3747 | Obsidian 1.13부터는 같은 줄을 받아 그리고 검색한다 | - |
| T-2575 | 드롭다운은 값을 제 타입으로 저장한다 | - |
| T-2576 | 플러그인의 문구는 모든 언어에서 자리표시를 채운다 | - |

^t-apps-obsidian-src-host-lists-test-ts

### [단위] `apps/obsidian/src/internals.test.ts`

.ns.svg를 NS 다이어그램 탭으로 열기 (R-OBS-05, R-OBS-06) · 노트의 그림이 파일을 따름 (R-OBS-04). Vitest + happy-dom · 테스트 5개. 파일 전체가 확인하는 것: [[01-requirements#^r-obs|R-OBS-05]], [[01-requirements#^r-obs|R-OBS-06]], [[01-requirements#^r-obs|R-OBS-04]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2570 | .svg를 여는 뷰로 열리는 .ns.svg는 우리 뷰가 되고, 다른 상태는 그대로다 | - |
| T-2571 | 래퍼는 바꾼 상태를 넘기고, 언로드하면 원래 것을 되돌린다 | - |
| T-2586 | .svg를 여는 뷰는 그림 뷰와 svg에 등록된 뷰다 | - |
| T-3503 | drawio-obsidian의 "Edit diagram"은 .ns.svg를 우리 탭으로 열고, draw.io 파일은 전처럼 연다 | - |
| T-2572 | 모든 탭에서 바뀐 파일의 그림은 새 URL을 받고, 다른 그림은 그대로다 | - |

^t-apps-obsidian-src-internals-test-ts

### [단위] `apps/obsidian/src/paths.test.ts`

볼트의 NS 다이어그램 파일 이름 · 노트에 넣는 임베드 (R-OBS-01). Vitest · 테스트 7개. 파일 전체가 확인하는 것: [[01-requirements#^r-obs|R-OBS-01]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2555 | 대소문자와 상관없이 .ns.svg로 끝나는 이름만 NS 다이어그램이다 (R-OBS-05, R-OBS-06) | - |
| T-2556 | 새 다이어그램은 노트 이름을 따르고 1부터 번호를 붙인다 (04-obsidian-plugin 2) | - |
| T-2557 | 이름이 비어 있는 첫 번호를 쓴다 | - |
| T-3516 | 예제 파일은 예제 이름에 둘째부터 번호를 붙이고, 모든 언어에서 Obsidian이 링크할 수 있는 이름이다 | [[01-requirements#^r-edit\|R-EDIT-25]] |
| T-2558 | 다른 이름으로 저장은 .ns.svg 끝을 두거나 붙인다 | - |
| T-2559 | 링크는 한 번만 임베드가 된다 | - |
| T-2560 | 임베드는 그 줄 · 칸에, 텍스트 안으로 줄여 들어간다 | - |

^t-apps-obsidian-src-paths-test-ts

### [단위] `apps/obsidian/src/stores.test.ts`

플러그인 데이터의 설정 (ADR-0031) · 볼트 파일의 문서 저장소 (04-obsidian-plugin 4) · 넣기를 기다리는 새 다이어그램 (R-OBS-01, 04-obsidian-plugin 2). Vitest · 테스트 6개. 파일 전체가 확인하는 것: [[01-requirements#^r-obs|R-OBS-01]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2564 | 데이터 파일에서 설정 객체만 읽는다 | - |
| T-2565 | 바뀐 값은 저장되고 알려진다. 같은 값은 아니다 | - |
| T-2566 | 제자리에 쓰고 제가 쓴 텍스트를 기억한다 | - |
| T-2567 | 쓰기 실패는 값으로 돌려주고, 취소한 다른 이름으로 저장은 오류가 아니다 | - |
| T-2568 | 그린 다이어그램은 한 번 넣고, 빈 것은 지운다 | - |
| T-2569 | 파일 탐색기에서 만든 새 다이어그램은 어디에도 넣지 않는다 (R-OBS-08) | - |

^t-apps-obsidian-src-stores-test-ts

### [단위] `apps/obsidian/src/styles.test.ts`

Obsidian의 기본 버튼 모양과 플러그인의 CSS (04-obsidian-plugin 5). Vitest + happy-dom · 테스트 1개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3785 | 편집기의 버튼 뒤에 Obsidian의 회색 배경이 없고, 버튼 자신의 배경은 그대로다 | [[defects#BUG-42\|BUG-42]] |

^t-apps-obsidian-src-styles-test-ts

### [단위] `apps/obsidian/src/top-layer.test.ts`

브라우저의 top layer에 뜨는 편집기의 메뉴와 대화 상자 (04-obsidian-plugin 7). Vitest + happy-dom · 테스트 6개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3748 | 편집기가 창을 기준으로 놓는 요소는 모두 목록에 있다 | - |
| T-3749 | 새로 나온 메뉴는 top layer에 한 번 뜨고, 다른 요소는 뜨지 않는다 | - |
| T-3750 | 탭을 옮긴 뒤 탭 안을 누르면 다시 top layer에 뜬다 | - |
| T-3752 | Obsidian의 창은 편집기의 대화 상자보다 앞에 선다 | - |
| T-3753 | 다른 창으로 옮기면 처음 창이 아니라 그 창에 뜬 Obsidian의 창을 따른다 | - |
| T-3751 | popover가 없는 브라우저에서는 메뉴를 있던 자리에 그대로 둔다 | - |

^t-apps-obsidian-src-top-layer-test-ts

## 7. Claude skill

Claude skill(`ariadne-nsd`)의 스크립트 `nsd.mjs`가 앱과 같은 저장 파일과 공유 링크를 만들고 읽는지, 빌드한 스크립트가 지금의 소스와 같고 Node만으로 실행되는지, SKILL.md의 예제가 열리는지 → [[01-requirements#2.5 Claude skill]]. 파일 6개, 테스트 26개.

### [단위] `skills/ariadne-nsd/src/bundle.test.ts`

빌드한 스크립트 plugin/skills/ariadne-nsd/scripts/nsd.mjs가 스킬이 실행하는 것이다. Vitest · 테스트 2개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1472 | 지금 소스를 빌드한 것이다(바꾼 뒤에는 `pnpm --filter @ariadne-nsd/skill build`를 실행) | [[01-requirements#^r-skill\|R-SKILL-01]] |
| T-1473 | 빈 폴더에서 node만으로 돈다: save · link · read가 모델을 되돌려 준다 | [[01-requirements#^r-skill\|R-SKILL-01]] |

^t-skills-ariadne-nsd-src-bundle-test-ts

### [단위] `skills/ariadne-nsd/src/cli.test.ts`

스크립트의 명령줄 (R-SKILL-01). Vitest · 테스트 8개. 파일 전체가 확인하는 것: [[01-requirements#^r-skill|R-SKILL-01]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1464 | check는 크기와 다음 빈 id를 텍스트나 JSON으로 출력한다 | [[01-requirements#^r-skill\|R-SKILL-01]] |
| T-3717 | -o가 없으면 save는 문서의 이름이 무엇이든 현재 폴더에 파일 이름으로 쓴다 | [[01-requirements#^r-skill\|R-SKILL-01]] |
| T-3718 | -o가 없으면 save는 이미 있는 파일을 그대로 두고, -o가 있으면 바꾼다 | [[01-requirements#^r-skill\|R-SKILL-01]] |
| T-1465 | save는 -o · --name · 첫 Method로 이름 지은 파일을 쓰고, link와 read가 그것을 다시 읽는다 | [[01-requirements#^r-skill\|R-SKILL-01]] |
| T-1466 | link --json은 주소와 그 길이를 준다 | [[01-requirements#^r-skill\|R-SKILL-01]] |
| T-1467 | 잘못된 모델은 종료 코드 1과 파서의 오류 내용, 다음에 할 일을 내며 실패한다 | [[01-requirements#^r-skill\|R-SKILL-01]] |
| T-2951 | ADR-0063: --version은 skill의 버전과 core의 버전을 출력한다 | - |
| T-1468 | 잘못된 명령줄은 종료 코드 2와 사용법을 내며 실패하고, help는 사용법을 출력한다 | - |

^t-skills-ariadne-nsd-src-cli-test-ts

### [단위] `skills/ariadne-nsd/src/engine.test.ts`

스킬의 스크립트는 앱이 만드는 것과 같은 것을 만든다 (R-SKILL-01). Vitest · 테스트 8개. 파일 전체가 확인하는 것: [[01-requirements#^r-skill|R-SKILL-01]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1457 | 앱의 파서가 같은 문서로 열고, 그림은 앱이 그린 것과 같다 | [[01-requirements#^r-skill\|R-SKILL-01]] |
| T-1458 | 글자를 외곽선으로 그리는 문서는 외곽선으로 저장되고 열린다 | [[01-requirements#^r-skill\|R-SKILL-01]], [[01-requirements#^r-fmt\|R-FMT-10]] |
| T-1459 | 앱의 d 링크이고, 웹 셸이 같은 모델로 읽는다 | [[01-requirements#^r-skill\|R-SKILL-01]], [[01-requirements#^r-web\|R-WEB-05]] |
| T-1460 | 다른 기본 주소로 만든 링크는 그 페이지를 연다 | [[01-requirements#^r-skill\|R-SKILL-01]] |
| T-3733 | 링크 대신 그 이유를 받는다 | [[01-requirements#^r-skill\|R-SKILL-01]], [[03-quality-attribute-scenarios#1. 목록\|QA-21]] |
| T-1461 | 모델 JSON, 봉투, 모든 링크 방식, 저장 파일을 같은 모델로 읽는다 | [[01-requirements#^r-skill\|R-SKILL-01]] |
| T-1462 | 무엇이 틀렸는지 파서의 말로 알린다: JSON은 괄호와 함께, 모델은 경로와 함께, 링크는 까닭과 함께 | [[01-requirements#^r-skill\|R-SKILL-01]] |
| T-1463 | 문서 이름을 첫 Method에서 짓고 다음 빈 id를 센다 | [[01-requirements#^r-skill\|R-SKILL-01]] |

^t-skills-ariadne-nsd-src-engine-test-ts

### [단위] `skills/ariadne-nsd/src/lite.test.ts`

Anthropic Directory용 가벼운 skill(lite/, 플러그인 ariadne-nsd-lite). Directory는 스크립트를 Verified 조직에게서만 받는다. Vitest · 테스트 3개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3088 | 가벼운 플러그인은 글과 자기 SKILL.md만 담고, 웹 주소는 링크의 시작뿐이며 설치 안내가 없고, 우리 마켓플레이스에 없으며, 패키지와 같은 판이다 | [[01-requirements#^r-skill\|R-SKILL-01]] |
| T-3089 | 가벼운 skill의 모델 JSON · 블록 표 · 규칙 · 예시는 전체 skill과 같은 글이다 | [[01-requirements#^r-skill\|R-SKILL-01]] |
| T-3090 | 가벼운 skill의 JSON 예시가 모두 열리고, 예시를 SKILL.md가 말하는 대로 인코딩한 것이 안내(/llms.txt)의 예시 링크와 같으며 앱에서 열린다 | [[01-requirements#^r-skill\|R-SKILL-01]], [[01-requirements#^r-web\|R-WEB-10]] |

^t-skills-ariadne-nsd-src-lite-test-ts

### [단위] `skills/ariadne-nsd/src/plugin.test.ts`

스킬은 두 길로 배포된다 (docs/04-design/07-claude-skill.md). Vitest · 테스트 2개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1474 | 마켓플레이스에 플러그인이 있고, 플러그인에 스킬의 SKILL.md가 있으며, 버전이 패키지와 같다 | [[01-requirements#^r-skill\|R-SKILL-01]] |
| T-1475 | OFL.txt · LICENSE · NOTICE는 원본과 바이트까지 같은 사본이고 zip에 들어 있다 | [[01-requirements#^r-skill\|R-SKILL-01]] |

^t-skills-ariadne-nsd-src-plugin-test-ts

### [단위] `skills/ariadne-nsd/src/skill-doc.test.ts`

스킬의 문서를 테스트로 돌린다 (doctest, /llms.txt처럼). Vitest · 테스트 3개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1469 | SKILL.md와 참고 문서의 JSON 예제는 모두 열리고 스키마를 통과하거나, 검사하지 않는 까닭을 적는다 | [[01-requirements#^r-skill\|R-SKILL-01]] |
| T-1470 | SKILL.md가 core의 값 목록을 그대로 적고, 블록 표에 모든 종류가 있다 | [[01-requirements#^r-skill\|R-SKILL-01]] |
| T-1471 | SKILL.md에 스킬에 필요한 머리말이 있고, 링크한 파일이 모두 있다 | [[01-requirements#^r-skill\|R-SKILL-01]] |

^t-skills-ariadne-nsd-src-skill-doc-test-ts

## 8. 레이아웃 · 그리기 · 글자

블록의 크기와 위치, SVG로 렌더링, 테마 색의 대비, 문자 폭 측정, 번들 글꼴과 그 서브셋, 텍스트 외곽선, 웹 화면 글꼴의 슬라이스 → [[02-layout]], [[0040-screen-font-slices|ADR-0040]]. 파일 23개, 테스트 222개.

### [E2E] `apps/web/e2e/fonts.spec.ts`

조각으로 나눈 화면 글꼴(ADR-0040). Playwright · 테스트 2개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0524 | 빈 문서는 화면 글꼴의 슬라이스 0만 받는다 | - |
| T-0525 | 한국어 텍스트는 쓰인 한글 조각만 받고, 모두 받지 않는다 | - |

^t-apps-web-e2e-fonts-spec-ts

### [단위] `packages/core/node/outline-font.test.ts`

번들 글꼴로 렌더링한 텍스트 외곽선. Vitest · 테스트 1개. 파일 전체가 확인하는 것: [[01-requirements#^r-fmt|R-FMT-10]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1044 | 레이아웃이 측정한 폭에 맞고 그 줄 안에 든다 | - |

^t-packages-core-node-outline-font-test-ts

### [단위] `packages/core/src/layout/block-set.test.ts`

무한 반복 · 탈출 · 병렬 처리 블록의 레이아웃(R-BLK-15, R-BLK-12, R-BLK-13). Vitest · 테스트 8개. 파일 전체가 확인하는 것: [[01-requirements#^r-blk|R-BLK-15]], [[01-requirements#^r-blk|R-BLK-12]], [[01-requirements#^r-blk|R-BLK-13]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1538 | 위 · 왼쪽 · 아래에 반복의 띠만큼 두꺼운 빈 띠가 있고, 본문은 오른쪽 끝까지 닿는다(UX EL1) | [[01-requirements#^r-blk\|R-BLK-15]] |
| T-1539 | 무한 반복으로 시작하는 접기 영역은 블록 종류로 이름을 붙인다(UX EL1) | [[01-requirements#^r-blk\|R-BLK-15]] |
| T-1540 | 탈출 블록은 한 줄이고, 텍스트보다 쐐기만큼 넓으며, 상자 전체로 선택한다(UX XB1) | [[01-requirements#^r-blk\|R-BLK-12]] |
| T-1541 | 텍스트가 없으면 두 띠 모두 얇고, 분기들은 그 사이에 나란히 선다(UX PB1) | [[01-requirements#^r-blk\|R-BLK-13]] |
| T-1542 | 텍스트가 있으면 위 띠는 조건 칸만큼 높고 그 안에 텍스트를 렌더링한다(UX PB1) | [[01-requirements#^r-blk\|R-BLK-13]] |
| T-1543 | 분기 위의 위 띠는 분기를 선택하고, 아래 띠와 잘린 끝은 블록을 선택한다(UX PB1) | [[01-requirements#^r-blk\|R-BLK-13]] |
| T-1544 | 빈 병렬 처리 분기는 빈 칸 표시로 렌더링한다(UX PB1, E1) | [[01-requirements#^r-blk\|R-BLK-13]] |
| T-1545 | 접힌 병렬 처리 분기는 그 열에서 한 줄이다(UX PB1) | [[01-requirements#^r-blk\|R-BLK-13]] |

^t-packages-core-src-layout-block-set-test-ts

### [단위] `packages/core/src/layout/branch-label.test.ts`

Try의 본문 블록에 드롭하면 다른 분기에 드롭할 때와 같다. Vitest · 테스트 3개. 파일 전체가 확인하는 것: [[01-requirements#^r-blk|R-BLK-16]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2895 | 렌더링한 분기 라벨과 레이아웃에서 분기 라벨을 편집하는 곳(ADR-0060, R-BLK-16) | [[03-quality-attribute-scenarios#1. 목록\|QA-12]] |
| T-2896 | branchLabelBox는 catch 띠의 labelBox, If나 Case의 라벨 줄, 라벨 없는 분기의 띠 부분, 또는 null을 돌려준다 | [[03-quality-attribute-scenarios#1. 목록\|QA-12]] |
| T-4080 | says wahr and falsch in German only where the document asks | [[01-requirements#^r-nfr\|R-NFR-04]] |

^t-packages-core-src-layout-branch-label-test-ts

### [단위] `packages/core/src/layout/comment.test.ts`

Layout and drawing of comments. Vitest · 테스트 8개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-4038 | the box of a block of every kind includes the comment, and its own shape is below it as it would be without | [[01-requirements#^r-blk\|R-BLK-17]] |
| T-4039 | with comments off the picture is the same as without comments, and the layout says whose are not drawn | [[01-requirements#^r-lay\|R-LAY-12]] |
| T-4040 | in a diagram with a set width the comments wrap inside their block | [[01-requirements#^r-lay\|R-LAY-11]] |
| T-4041 | a Do-While, a Try stretched by the branch beside it, and an opened call have the comment on top | [[01-requirements#^r-blk\|R-BLK-17]] |
| T-4077 | every drawn line starts with the comment mark of the language of block text | [[01-requirements#^r-blk\|R-BLK-17]] |
| T-4071 | a comment wider than an opened call leaves the same room on both sides | [[01-requirements#^r-blk\|R-BLK-17]] |
| T-4042 | the comment of a diagram is under its header in both styles, and above the body without a header | [[01-requirements#^r-blk\|R-BLK-17]], [[01-requirements#^r-lay\|R-LAY-10]] |
| T-4043 | a page break never comes between a comment and its block, nor through a comment | [[01-requirements#^r-exp\|R-EXP-03]], [[01-requirements#^r-blk\|R-BLK-17]] |

^t-packages-core-src-layout-comment-test-ts

### [단위] `packages/core/src/layout/diagram-position.test.ts`

수동 배치 문서의 레이아웃 (ADR-0066, UX DG1). Vitest · 테스트 8개. 파일 전체가 확인하는 것: [[ux-decisions|UX DG1]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3154 | ADR-0066: 멀리 떨어진 항목은 그대로이고, 사이 간격은 상자의 일부로 센다 | - |
| T-3155 | ADR-0066: 겹친 항목은 오른쪽 · 아래 가운데 짧은 쪽으로 가고, 같으면 아래로 간다 | - |
| T-3156 | ADR-0066: 맨 먼저 놓는 항목은 제자리에 있고 다른 것을 밀며, 결정적이다 | - |
| T-3157 | 한 항목을 피해 밀면 다른 항목에 부딪힐 수 있고, 겹치는 것이 없을 때까지 계속 민다 | - |
| T-3158 | ADR-0066: 다이어그램마다 종이 여백 안쪽의 자기 자리에 있다 | - |
| T-3159 | ADR-0066: 자리가 없는 다이어그램은 앞 다이어그램 바로 아래에 놓인다 | - |
| T-3160 | ADR-0066: 커진 다이어그램은 이웃을 밀고, 줄면 이웃이 돌아온다 | - |
| T-3161 | ADR-0066: 같은 문서는 같은 그림이다 | - |

^t-packages-core-src-layout-diagram-position-test-ts

### [단위] `packages/core/src/layout/diagram-width.test.ts`

폭을 정한 다이어그램의 레이아웃(ADR-0065, UX LT3). Vitest · 테스트 13개. 파일 전체가 확인하는 것: [[ux-decisions|UX LT3]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3106 | 텍스트는 단어 사이에서 줄바꿈하고, 이어지는 줄은 두 칸 들여 시작한다 | [[ux-decisions\|UX LT3]] |
| T-3107 | 상한보다 넓은 단어는 글자 사이에서 줄바꿈한다 | [[ux-decisions\|UX LT3]] |
| T-3108 | 사용자가 넣은 줄바꿈은 남고, 짧은 줄은 건드리지 않으며, 상한이 없으면 줄바꿈하지 않는다 | [[ux-decisions\|UX LT3]] |
| T-3109 | 줄바꿈한 조각은 원래 줄의 위치를 가리키고, 줄바꿈 자리의 공백은 버린다 | - |
| T-3110 | 자동 폭과 같은 정한 폭은 아무것도 바꾸지 않는다 | [[01-requirements#^r-fmt\|R-FMT-03]] |
| T-3111 | 다이어그램은 정한 폭 그대로이고, 텍스트는 그 안에서 줄바꿈한다 | [[ux-decisions\|UX LT3]] |
| T-3112 | 텍스트보다 넓게 정한 폭은 고정 폭으로서 남는 공간을 둔다(M116 F1) | [[ux-decisions\|UX LT3]] |
| T-3113 | If를 좁히면 더 넓은 분기부터 줄어든다(M116 D1) | [[ux-decisions\|UX LT3]] |
| T-3114 | 폭은 Case의 열 사이에서 가장 넓은 열부터 나눈다 | [[ux-decisions\|UX LT3]] |
| T-3115 | 워터필링은 가장 넓은 것을 한 수준까지 깎고, 남는 px를 하나씩 나눠 준다 | - |
| T-3116 | 최소 폭보다 좁게 정한 폭은 다이어그램을 최소 폭으로 그린다 | [[ux-decisions\|UX LT3]] |
| T-3117 | 호출 블록은 줄바꿈하되, 굵은 이름은 그 줄에 그대로 둔다 | [[ux-decisions\|UX LT3]] |
| T-3118 | 분기 라벨은 줄바꿈하지 않고 말줄임표로 자른다 | [[ux-decisions\|UX LT3]] |

^t-packages-core-src-layout-diagram-width-test-ts

### [단위] `packages/core/src/layout/drawn-size.test.ts`

문서가 그릴 수 있는 양의 한도(01-model 3). Vitest · 테스트 6개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3723 | 01-model 3: 블록, 접기 영역, 텍스트를 세고, 호출한 이름은 호출마다 센다 | - |
| T-3724 | 01-model 3: 펴 보인 호출은 그 Method를 보일 때마다 센다 | - |
| T-3725 | 01-model 3: 펴 보인 호출은 호출 위치의 접기 영역을 포함해 최대 200겹까지 중첩된다 | - |
| T-3726 | 한도를 넘게 펴 보인 호출은 접힌 채로 읽고, 내용은 지킨다 | [[03-quality-attribute-scenarios#1. 목록\|QA-21]] |
| T-3727 | 한도를 넘게 중첩된 블록은 깊이와 버전에 상관없이 손상된 파일이다 | [[03-quality-attribute-scenarios#1. 목록\|QA-21]] |
| T-3728 | 01-file-format 3.3: 최댓값을 넘은 id · 폭 · 위치는 손상된 파일이다 | - |

^t-packages-core-src-layout-drawn-size-test-ts

### [단위] `packages/core/src/layout/fold-layout.test.ts`

접힌 것, 접기 영역, 펴 보인 호출 블록의 레이아웃과 렌더링 (02-layout 1.6). Vitest · 테스트 28개. 파일 전체가 확인하는 것: [[01-requirements#^r-edit|R-EDIT-13]], [[01-requirements#^r-edit|R-EDIT-14]], [[01-requirements#^r-edit|R-EDIT-23]], [[01-requirements#^r-edit|R-EDIT-15]], [[01-requirements#^r-edit|R-EDIT-16]], [[ux-decisions|UX NF1]], [[03-quality-attribute-scenarios#1. 목록|QA-07]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1113 | fold: 접힌 분기는 "블록 n개" 한 줄이고, 그 안의 블록은 그 줄의 상자를 받는다 | - |
| T-1114 | fold: 접힌 줄은 그림 문구의 언어로 표시하고, 제어 블록 안의 블록까지 센다 | - |
| T-2440 | fold: 블록 하나가 접힌 줄은 단수 문구로 표시한다 | [[01-requirements#^r-nfr\|R-NFR-04]] |
| T-1115 | fold: 뷰 상태가 가리키는 없는 id는 무시한다 | - |
| T-1116 | fold: 접힌 접기 영역은 기본 이름이 든 한 칸이고, 그 안의 블록은 그 칸의 상자를 받는다 | - |
| T-1117 | fold: 이름 띠를 켠 펴진 접기 영역은 맨 위에 띠가 있고, 그 안의 블록 뒤에 렌더링한다 | - |
| T-1118 | fold: 테두리 안의 테두리는 양옆과 아래로 들어가고, 이어진 테두리 사이에는 틈이 있다 | - |
| T-1119 | fold: 이름 띠를 끄면 펴진 접기 영역은 없는 것과 똑같이 렌더링한다 | - |
| T-1120 | fold: 기본 이름은 첫 블록의 첫 줄이고, 텍스트가 없으면 "(빈 블록)"이다 | - |
| T-2441 | fold: 기본 이름은 다른 블록이 하나일 때 단수로 센다 | [[01-requirements#^r-nfr\|R-NFR-04]] |
| T-1121 | fold: 테두리와 접힌 칸은 접기 영역의 색으로 그리고, 기본 이름은 기울여 쓴다 | - |
| T-1174 | 펼친 접기 영역은 이름 띠 아래의 구조선을 렌더링한다 | [[defects#BUG-16\|BUG-16]] |
| T-1122 | peek: 펴 보인 호출 블록은 띠 아래에 Method의 블록을 자기 id 뒤의 화면 id로 보인다 | - |
| T-1123 | peek: 펴 보인 안쪽에서 편 호출 블록은 경로를 갖고, 펴지 않은 것은 호출 블록이다 | - |
| T-1124 | peek: 테두리와 띠는 펴진 접기 영역과 같은 모양에 펴 보기의 색으로 렌더링한다 | - |
| T-1180 | peek: 띠의 텍스트는 보라색이고 Method 이름은 굵다 | [[01-requirements#^r-edit\|R-EDIT-15]] |
| T-1181 | peek: 안쪽 블록은 다른 곳과 같은 글자색과 구문 강조로 렌더링한다 | [[01-requirements#^r-edit\|R-EDIT-15]], [[01-requirements#^r-lay\|R-LAY-07]] |
| T-1125 | peek: 펴 보인 곳의 접기 영역은 남은 블록으로 줄고, 걸쳐 겹치면 렌더링하지 않는다 | - |
| T-1375 | %s > 제어 블록 > %s, %s: 바깥 테두리의 변에 닿는 쪽만 4px 들어간다 | [[ux-decisions\|UX NF1]] |
| T-1376 | %s > While > If > %s: 제어 블록을 두 겹 거쳐도 들어간다 | [[ux-decisions\|UX NF1]] |
| T-1377 | 여러 겹이어도 테두리마다 바로 바깥 테두리와의 틈을 지킨다 | [[ux-decisions\|UX NF1]] |
| T-1378 | %s: 뒤에 블록이 있는 테두리는 아래 변에 닿지 않는다 | [[ux-decisions\|UX NF1]] |
| T-1379 | %s: 뒤에 블록이 있는 제어 블록은 아래 변에 닿지 않는다 | [[ux-decisions\|UX NF1]] |
| T-1380 | %s: Do-While의 본문은 아래 변에 닿지 않는다 | [[ux-decisions\|UX NF1]] |
| T-1381 | 들어간 만큼 바깥이 늘어나 안쪽 테두리의 폭은 줄지 않는다 | [[ux-decisions\|UX NF1]] |
| T-1382 | 이름 띠의 히트 영역이 들어간 테두리를 따른다 | [[ux-decisions\|UX NF1]] |
| T-1383 | 테두리가 아닌 블록은 테두리에 붙은 채로 있다 | [[ux-decisions\|UX NF1]] |
| T-1126 | peek: 연 호출을 거쳐 그린 블록 2,000개를 예산 안에 레이아웃하고 렌더링한다 | - |

^t-packages-core-src-layout-fold-layout-test-ts

### [단위] `packages/core/src/layout/layout.test.ts`

레이아웃: 블록 · 짧은 분기 · 클릭 영역 · 헤더(02-layout 1.5) · 여러 다이어그램(02-layout 1.7) · 속성 · 크기. 속성 기반 (fast-check) · 테스트 37개. 파일 전체가 확인하는 것: [[ux-decisions|UX SB1]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0439 | 02-layout 1.4: 처리 블록은 텍스트에 여백을 더한 폭이고, 적어도 52px다 | - |
| T-0440 | 02-layout 1.5: 다이어그램은 적어도 160px 폭이고, 블록은 폭을 다 쓴다 | - |
| T-0441 | 여러 줄 블록은 한 줄에 18px씩 커진다 | [[01-requirements#^r-lay\|R-LAY-01]] |
| T-0442 | 02-layout 1.2: 빈 블록은 한 줄 높이다 | - |
| T-0443 | 02-layout 1.3: 줄의 블록들은 틈 없이 붙는다 | - |
| T-0444 | 02-layout 1.4: While은 조건 칸이 위에, 본문이 22px 오른쪽에 있다 | - |
| T-0445 | 02-layout 1.4: Do-While은 조건 칸이 아래에 있다 | - |
| T-0447 | 02-layout 1.4: 반복의 조건 칸은 조건이 필요한 만큼 넓다 | - |
| T-0448 | 02-layout 1.4: If의 조건 칸 높이는 조건 + 여백 + 라벨 줄 16px다 | - |
| T-0449 | 02-layout 1.4: If의 폭은 적어도 조건 + 2·pad-x + 70px다 | - |
| T-0450 | If의 폭은 두 분기를 나란히 놓은 폭이다 | [[01-requirements#^r-lay\|R-LAY-02]] |
| T-0451 | 02-layout 1.4: 남는 폭은 분기마다 가장 작은 폭에 비례해 나눈다 | - |
| T-0452 | If의 분기 라벨은 사용자가 입력하지 않았으면 화면 언어를 따른다 | [[ux-decisions\|UX Q24]] |
| T-0453 | 02-layout 1.4: 긴 분기 라벨은 그 분기를 넓힌다 | - |
| T-0454 | 02-layout 1.4: Case의 조건 칸 높이는 조건 + 여백 + 라벨 줄 28px다 | - |
| T-0455 | 02-layout 1.4: Case의 폭은 적어도 조건 + 2·pad-x + 90px다 | - |
| T-0456 | default가 없는 Case는 빈 default 칸을 렌더링한다 | [[ux-decisions\|UX CD1]] |
| T-0457 | default만 있는 Case는 열이 하나다 | [[ux-decisions\|UX CD2]] |
| T-0458 | 분기의 하나뿐인 빈 블록을 표시한다 | [[ux-decisions\|UX E1]] |
| T-0459 | 남는 높이를 고르게 나누고, 마지막 블록이 나머지를 받는다 | [[ux-decisions\|UX SB1]] |
| T-0460 | 02-layout 1.3: 제어 블록은 남는 높이를 조건 칸이 아니라 본문에 준다 | - |
| T-0461 | 02-layout 1.1: 제어 블록은 조건 칸에서, 라벨은 그 라벨 줄에서 클릭된다 | - |
| T-0462 | 02-layout 1.1: Do-While은 아래쪽 조건 칸에서 클릭된다 | - |
| T-0463 | 모양이 있는 헤더는 모자(16px) + 텍스트 + 2·pad-y 높이이고, 본문 위에 있다 | - |
| T-0464 | 모양이 있는 헤더의 폭은 적어도 텍스트 + 2·pad-x + 24px다 | - |
| T-0465 | "제목처럼" 헤더는 16 + 18 + 6 = 40px 높이이고 여백이 없다 | - |
| T-2443 | 제목처럼 보이는 헤더 위의 라벨은 그림 문구의 언어로 쓴다 | [[01-requirements#^r-nfr\|R-NFR-04]] |
| T-0466 | 헤더 없는 다이어그램은 헤더 노드가 없고 블록에서 클릭된다 | - |
| T-0467 | 02-layout 1.1: 헤더는 그 위 어디서나 클릭된다 | - |
| T-0468 | Method를 Event 오른쪽에 88px 떨어뜨려 둔다 | - |
| T-0469 | 헤더 없는 다이어그램은 Event 묶음에 둔다 | - |
| T-0470 | 긴 묶음은 열로 접어 전체 비율이 16 : 10에 가장 가깝게 한다 | - |
| T-0471 | 한 묶음의 다이어그램을 들어가는 동안 위에서 아래로 44px 떨어뜨려 쌓는다 | - |
| T-0472 | 같은 문서는 같은 레이아웃을 준다 | [[01-requirements#^r-fmt\|R-FMT-03]] |
| T-0473 | 02-layout 1.1: 모든 상자는 정수 px이고 그 다이어그램 안에 있다 | - |
| T-0474 | 다이어그램 본문의 블록이 본문을 꼭 채운다(직사각형을 지킨다) | [[01-requirements#^r-lay\|R-LAY-02]] |
| T-0475 | 블록 500개 문서의 레이아웃 | - |

^t-packages-core-src-layout-layout-test-ts

### [단위] `packages/core/src/layout/text-place.test.ts`

가운데 정렬 글자와 그 인라인 에디터의 상자가 놓이는 자리 (UX IE2). Vitest · 테스트 4개. 파일 전체가 확인하는 것: [[ux-decisions|UX IE2]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-3300 | If: 상자가 그린 조건을 둘러싸고 머리 칸 안에 있다 | [[ux-decisions\|UX IE2]] |
| T-3301 | Case: 상자가 그린 글자를 둘러싸고 머리 칸 안에 있다 | [[ux-decisions\|UX IE2]] |
| T-3302 | 병렬 처리: 상자가 그린 글자를 둘러싸고 위 띠 안에 있다 | [[ux-decisions\|UX IE2]] |
| T-3304 | 글이 없으면 상자는 한 줄 높이이고 눈에 보일 만큼 넓다 | [[ux-decisions\|UX IE2]] |

^t-packages-core-src-layout-text-place-test-ts

### [단위] `packages/core/src/layout/try-block.test.ts`

Try 블록의 레이아웃과 렌더링(R-BLK-16). Vitest · 테스트 9개. 파일 전체가 확인하는 것: [[01-requirements#^r-blk|R-BLK-16]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2761 | 띠 기둥은 높이 전체를 차지하고, 띠와 본문이 차례로 번갈아 놓인다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2762 | 띠는 폭을 다 쓰고, 본문들은 띠 기둥의 오른쪽에 있다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2763 | 빈 라벨은 catch만 보이고, 라벨 상자는 키워드 뒤에 있다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2764 | try 띠와 띠 기둥은 그 블록을, catch 띠와 finally 띠는 그 분기를 선택한다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2765 | finally가 없는 Try에는 finally 띠가 없다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2766 | try 채움과 키워드를 칠하고, 띠와 띠 기둥 사이에는 선이 없다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2767 | 키워드는 어느 그림 문구의 언어에서나 영어로 남는다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2768 | 접힌 catch 본문은 한 줄이고 띠는 남는다 | [[01-requirements#^r-blk\|R-BLK-16]] |
| T-2897 | try 상자를 본문들보다 먼저 칠해서 본문들이 위에 보인다 | [[01-requirements#^r-blk\|R-BLK-16]] |

^t-packages-core-src-layout-try-block-test-ts

### [단위] `packages/core/src/render/outline-text.test.ts`

텍스트 외곽선. Vitest · 테스트 13개. 파일 전체가 확인하는 것: [[01-requirements#^r-fmt|R-FMT-10]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1045 | 글리프를 기준점에서 advance 폭대로 나란히 놓는다 | - |
| T-1046 | 런마다의 굵기와 크기의 배율을 지킨다 | - |
| T-1047 | 글꼴에 없는 문자가 있으면, 대신 렌더링할 것을 받지 않은 한 외곽선으로 하지 않는다 | - |
| T-1048 | 글리프마다 렌더링 좌표(y는 아래로)로 기록하고, 공백은 아무것도 기록하지 않는다 | - |
| T-1316 | 기울임 런은 기준선을 기준으로 기울이고 보통 런은 바로 세워 둔다 | [[defects#BUG-15\|BUG-15]] |
| T-1049 | 레이아웃이 그 텍스트에 측정한 상자 안에 든다 | - |
| T-1050 | 브라우저의 합성 굵게처럼 9px까지는 크기의 1/24, 36px부터는 1/32이다 | - |
| T-1051 | 텍스트를 path로 기록한다. 테두리를 먼저, 굵은 글자는 획을 더해 | - |
| T-1052 | 각 런의 구문 강조 색을 지켜, 색마다 path 하나로 기록한다(02-layout 3.1) | - |
| T-1317 | 굵은 기울임 런의 테두리와 합성 굵게를 글리프와 함께 기울인다 | [[defects#BUG-15\|BUG-15]] |
| T-1318 | 기울인 좌표도 다른 좌표처럼 소수 둘째 자리로 반올림한다 | [[defects#BUG-15\|BUG-15]] |
| T-1053 | 글꼴에 없는 문자가 든 요소만 텍스트로 남긴다 | - |
| T-1054 | 외곽선 없이는 텍스트를 그대로 기록한다 | - |

^t-packages-core-src-render-outline-text-test-ts

### [단위] `packages/core/src/render/render-doc.test.ts`

렌더링 · 렌더링: 헤더(시각 디자인 원칙 2) · 렌더링: 구문 강조(R-LAY-07) · 렌더링: 골든 파일(02-test-architecture 3). Vitest · 테스트 22개. 파일 전체가 확인하는 것: [[01-requirements#^r-lay|R-LAY-07]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1176 | 단계 타이머는 레이아웃 · 씬 · SVG를 차례로 보고, 결과는 바꾸지 않는다 | [[03-quality-attribute-scenarios#1. 목록\|QA-07]] |
| T-0476 | 같은 모델은 같은 SVG 텍스트를 준다 | [[01-requirements#^r-fmt\|R-FMT-03]] |
| T-0477 | 01-file-format 2: g.ans-render 하나에 번들 글꼴을 앞세워 렌더링한다 | - |
| T-0478 | 시각 디자인 3.3: 기본 테마의 색을 쓴다 | - |
| T-0479 | 조건 뒤에 조건 칸 색의 테두리 빛을 둔다 | [[ux-decisions\|UX BH1]] |
| T-0480 | 빈 분기의 ∅를 문자가 아니라 도형으로 렌더링한다 | [[01-requirements#^r-lay\|R-LAY-09]] |
| T-0481 | default가 없는 Case의 빈 default 칸을 렌더링한다 | [[ux-decisions\|UX CD1]] |
| T-0482 | 고정 문구를 주어진 언어로 쓴다 | [[01-requirements#^r-nfr\|R-NFR-04]] |
| T-0483 | XML 문자를 이스케이프하고 공백을 지킨다 | - |
| T-0484 | 장면의 모든 요소가 그 블록을 가리킨다(ADR-0030) | - |
| T-0485 | 쓰인 코드 포인트를 고정 문구까지 넣어 보인다 | [[01-requirements#^r-fmt\|R-FMT-07]] |
| T-0486 | 숫자를 소수 둘째 자리까지, -0 없이 쓴다 | - |
| T-0487 | 블록 500개의 레이아웃과 렌더링이 예산 100ms에 넉넉히 든다 | [[03-quality-attribute-scenarios#1. 목록\|QA-07]] |
| T-0488 | Event의 모자를 block.event의 닫힌 곡선으로 렌더링한다 | - |
| T-0489 | Method의 아치를 block.call로 폭 전체에 걸쳐 렌더링한다 | - |
| T-0490 | "제목처럼" 헤더를 렌더링한다: 흐린 라벨, 굵은 이름, 선, 채움 없음 | - |
| T-0867 | 키워드 · 주석 · 문자열 · 숫자를 구문 강조의 토큰 색으로 칠한다 | - |
| T-0868 | 블록 주석은 걸친 모든 줄에서 칠한다 | - |
| T-0869 | 일반 텍스트는 전처럼 한 색으로 렌더링한다 | - |
| T-0870 | 언어를 바꾸면 색만 바뀌고 레이아웃은 바뀌지 않는다(ADR-0042) | - |
| T-0871 | 헤더 · 분기 라벨 · 호출 블록은 칠하지 않는다 | - |
| T-0491 | ${name}이 골든 SVG와 같다 | [[01-requirements#^r-fmt\|R-FMT-03]] |

^t-packages-core-src-render-render-doc-test-ts

### [단위] `packages/core/src/render/theme.test.ts`

테마들의 대비(시각 디자인 3.3 · 8 · 10.1). Vitest · 테스트 7개. 파일 전체가 확인하는 것: [[03-quality-attribute-scenarios#1. 목록|QA-16]], [[01-requirements#^r-lay|R-LAY-08]], [[01-requirements#^r-nfr|R-NFR-07]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0980 | 테마는 밝은 테마 · 어두운 테마 · 고대비 · 흑백 인쇄이고, 밝은 테마가 처음이다 | [[01-requirements#^r-lay\|R-LAY-08]] |
| T-0981 | 지원하지 않는 테마 이름은 기본 테마로 렌더링한다 | - |
| T-0982 | ${theme.id}: 모든 토큰이 #rrggbb 색이고, 테마의 종류(밝음 · 어두움)가 종이의 밝기와 맞는다 | - |
| T-0983 | ${theme.id}: 블록 텍스트가 종이와 모든 블록 배경 위에서 기준 대비를 넘는다(4.5:1, 고대비는 7:1) | [[03-quality-attribute-scenarios#1. 목록\|QA-16]], [[01-requirements#^r-lay\|R-LAY-08]], [[01-requirements#^r-nfr\|R-NFR-07]] |
| T-0984 | ${theme.id}: 뜻을 가진 선이 종이와 모든 블록 배경 위에서 기준 대비를 넘는다(3:1, 고대비는 7:1) | [[03-quality-attribute-scenarios#1. 목록\|QA-16]], [[01-requirements#^r-lay\|R-LAY-08]], [[01-requirements#^r-nfr\|R-NFR-07]] |
| T-0985 | ${theme.id}: 접기 영역과 펴 보기의 띠 위 텍스트가 기준 대비를 넘는다 | [[03-quality-attribute-scenarios#1. 목록\|QA-16]], [[01-requirements#^r-lay\|R-LAY-08]], [[01-requirements#^r-nfr\|R-NFR-07]] |
| T-0986 | 흑백 인쇄는 배경이 모두 흰색, 선과 텍스트가 검정이고 구문 강조 색이 없다 | - |

^t-packages-core-src-render-theme-test-ts

### [단위] `packages/core/src/text/measure-text.test.ts`

문자 폭. Vitest · 테스트 8개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0492 | 02-layout 2.1의 13px 예와 맞는다 | [[01-requirements#^r-lay\|R-LAY-04]] |
| T-0493 | 한글은 전각, 라틴 문자는 반각으로 센다 | [[01-requirements#^r-lay\|R-LAY-04]] |
| T-0494 | 02-layout 2.1: 표에 없는 문자는 전각으로 센다 | - |
| T-0495 | ADR-0026: 줄의 폭을 정수 px로 올림한다 | - |
| T-0496 | 여러 줄을 측정한다: 가장 긴 폭, 줄 수 × 18px | [[01-requirements#^r-lay\|R-LAY-01]] |
| T-0497 | 02-layout 1.2: 빈 텍스트는 한 줄 높이다 | - |
| T-0498 | 긴 줄을 줄바꿈하지 않는다 | [[ux-decisions\|UX LT1]] |
| T-0499 | 공백을 원문 그대로 지킨다 | [[ux-decisions\|UX LT1]] |

^t-packages-core-src-text-measure-text-test-ts

### [단위] `packages/core/src/text/syntax.test.ts`

블록 텍스트의 구문 강조(R-LAY-07, ADR-0032). 속성 기반 (fast-check) · 테스트 15개. 파일 전체가 확인하는 것: [[01-requirements#^r-lay|R-LAY-07]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0872 | 일반 텍스트를 맨 앞에, 그 뒤에 코드 언어들을 보인다 | [[01-requirements#^r-lay\|R-LAY-06]] |
| T-0873 | 일반 텍스트는 토큰 하나이고 칠하지 않는다 | [[01-requirements#^r-lay\|R-LAY-07]] |
| T-0874 | 어느 언어의 어느 텍스트든 토큰을 이으면 원래 텍스트가 된다 | [[01-requirements#^r-lay\|R-LAY-07]] |
| T-0875 | 키워드, 문자열, 문자, 숫자와 두 가지 주석 | [[01-requirements#^r-lay\|R-LAY-07]] |
| T-0876 | 줄 처음의 지시문은 키워드이고, 숫자가 든 이름은 숫자가 아니다 | [[01-requirements#^r-lay\|R-LAY-07]] |
| T-0877 | C++는 따로의 키워드와 숫자 구분자를 가진다 | [[01-requirements#^r-lay\|R-LAY-07]] |
| T-0878 | 닫지 않은 문자열은 그 줄에서, 닫지 않은 주석은 텍스트의 끝에서 끝난다 | [[01-requirements#^r-lay\|R-LAY-07]] |
| T-0879 | Java의 키워드, 텍스트 블록, `$`가 든 이름 | [[01-requirements#^r-lay\|R-LAY-07]] |
| T-0880 | JavaScript의 템플릿 문자열은 여러 줄에 걸칠 수 있고, TypeScript의 낱말도 키워드다 | [[01-requirements#^r-lay\|R-LAY-07]] |
| T-0881 | `#`가 주석이고, `//`는 정수 나눗셈이라 주석이 아니다 | [[01-requirements#^r-lay\|R-LAY-07]] |
| T-0882 | 키워드, 접두사가 붙은 문자열과 따옴표 셋의 문자열 | [[01-requirements#^r-lay\|R-LAY-07]] |
| T-0883 | `#`는 토큰의 처음에서만 주석을 시작한다 | [[01-requirements#^r-lay\|R-LAY-07]] |
| T-0884 | 예약어, 두 가지 따옴표, 변수 | [[01-requirements#^r-lay\|R-LAY-07]] |
| T-0885 | 범위의 점은 숫자에 들지 않는다 | [[01-requirements#^r-lay\|R-LAY-07]] |
| T-0886 | 다른 문자로 된 낱말은 이름이고 키워드가 아니다 | [[01-requirements#^r-lay\|R-LAY-07]] |

^t-packages-core-src-text-syntax-test-ts

### [단위] `packages/fonts/node/glyph-outlines.test.ts`

텍스트 외곽선과 PDF를 위해 읽는 번들 글꼴의 글리프 외곽선. Vitest · 테스트 5개. 파일 전체가 확인하는 것: [[01-requirements#^r-fmt|R-FMT-10]], [[01-requirements#^r-exp|R-EXP-03]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1055 | 번들 글꼴의 em 크기를 읽는다 | - |
| T-1056 | 글리프마다 폭 테이블과 같은 advance를 준다 | - |
| T-1057 | em 상자 안에 닫힌 윤곽선을 렌더링한다 | - |
| T-1058 | 공백에는 외곽선이 없고, 글꼴에 없는 문자에는 글리프가 없다 | - |
| T-1060 | 글리프 표가 없는 글꼴에서는 실패한다 | - |

^t-packages-fonts-node-glyph-outlines-test-ts

### [단위] `packages/fonts/node/index.test.ts`

글꼴 파일 읽기(readFontFile). Vitest · 테스트 2개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0500 | ADR-0026: 문서마다의 서브셋이 시작하는 서브셋 TTF를 읽는다 | - |
| T-0501 | 02-layout 2.2: 편집 화면용 woff2를 읽는다 | - |

^t-packages-fonts-node-index-test-ts

### [단위] `packages/fonts/node/screen-slices.test.ts`

조각으로 나눈 화면 글꼴(ADR-0040). Vitest · 테스트 3개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0526 | 이어진 코드 포인트를 unicode-range로 기록한다 | - |
| T-0527 | 문자마다 한 슬라이스에만 들고, 슬라이스의 문자 수는 빌드가 센 것과 같다 | - |
| T-0528 | 조각마다 woff2 파일이 있다 | - |

^t-packages-fonts-node-screen-slices-test-ts

### [단위] `packages/fonts/node/subset.test.ts`

글꼴 서브셋(subsetToWoff) · 고정한 출력. Vitest · 테스트 10개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0502 | 같은 코드 포인트는 순서와 중복에 상관없이 같은 바이트를 준다 | [[01-requirements#^r-fmt\|R-FMT-03]] |
| T-0503 | ADR-0039: 메타데이터와 비공개 블록이 없는 WOFF 1.0 헤더를 쓴다 | - |
| T-0504 | ADR-0039: 표 목록은 정렬 · 정렬 맞춤되어 있고, 풀면 서브셋 TTF가 된다 | - |
| T-0505 | ADR-0026: 서브셋은 청한 문자 가운데 글꼴에 있는 것을 꼭 그만큼 담는다 | - |
| T-0506 | 02-layout 2.2: 힌팅과 레이아웃 표가 없어 커닝이나 합자가 없다 | - |
| T-0507 | ADR-0034: 글꼴 이름 "AriadneNSD Mono"를 지킨다(D2Coding은 OFL의 예약 글꼴 이름) | - |
| T-0508 | 02-layout 2.2: 한글 300자 + ASCII는 WOFF로 약 29 KB다 | - |
| T-0509 | 02-layout 2.2: ASCII만이면 WOFF로 약 7 KB다 | - |
| T-0510 | ADR-0039: 견본 서브셋의 SHA-256이 기록한 값이다 | - |
| T-0511 | ADR-0039: 서브셋 TTF의 encodeWoff가 subsetToWoff와 같다 | - |

^t-packages-fonts-node-subset-test-ts

### [단위] `packages/fonts/src/advance-table.test.ts`

블록 글꼴의 문자 폭 표. Vitest · 테스트 5개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0512 | ADR-0034: 라틴 · 그리스 · 키릴 문자는 반각이다 | - |
| T-0513 | ADR-0034: 한글과 가나는 전각이다 | - |
| T-0514 | 02-layout 2.1: 글꼴에 없는 문자는 전각으로 센다 | - |
| T-0515 | 02-layout 2.1: 범위는 정렬되어 있고 겹치지 않는다 | - |
| T-0516 | 02-layout 2.1: 13px 문자 폭이 설계의 예와 맞는다 | - |

^t-packages-fonts-src-advance-table-test-ts

### [단위] `packages/fonts/src/glyph-outlines.test.ts`

손으로 만든 작은 TrueType 글꼴로 본 글리프 읽기. Vitest · 테스트 5개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1061 | cmap 형식 4로 코드 포인트를 찾는다: delta로, 그리고 글리프 id 배열로 | - |
| T-1062 | 곡선 밖의 점만으로 된 윤곽선은 처음 두 점의 가운데에서 시작한다 | - |
| T-1063 | 짧은 좌표와 반복한 x를 직선으로 읽는다 | - |
| T-1064 | 합성 글리프를 그 오프셋과 변환대로 모은다 | - |
| T-1065 | BMP 밖까지 지원하는 cmap 형식 12 하위 표를 먼저 쓴다 | - |

^t-packages-fonts-src-glyph-outlines-test-ts

## 9. 성능

렌더링과 파일 열기의 시간 예산(벤치마크), 기준 기기에서 사람이 AT-05를 측정하는 점검 모드(`?perf`) → [[03-quality-attribute-scenarios]]. 파일 6개, 테스트 23개.

### [E2E] `apps/web/e2e/perf.spec.ts`

점검 모드(`?perf`, 06-web 9). Playwright · 테스트 2개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1147 | 점검 모드는 모든 명령을 측정하고, 로컬 백업과 설정은 그대로 둔다 | [[01-requirements#^at\|AT-05]] |
| T-1148 | 점검 모드는 T-0007이 측정하는 것을 측정하고, 여기서는 100ms 안이다 | [[01-requirements#^at\|AT-05]] |

^t-apps-web-e2e-perf-spec-ts

### [단위] `apps/web/src/perf/large-document.test.ts`

. Vitest · 테스트 1개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-4078 | the large document that the time is measured with opens, in the current file format | [[01-requirements#^at\|AT-05]] |

^t-apps-web-src-perf-large-document-test-ts

### [단위] `apps/web/src/perf/perf-ports.test.ts`

점검 모드(`?perf`)가 웹 셸 대신 편집기에 주는 것. Vitest · 테스트 3개. 파일 전체가 확인하는 것: [[01-requirements#^at|AT-05]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1149 | 사용자 설정을 읽지만 제 변경은 메모리에만 둔다 | - |
| T-1150 | 측정한 문서의 저장을 거절해, 파일 · 로컬 백업 · 브라우저 문서가 생기지 않는다 | - |
| T-1151 | 시스템 클립보드가 아니라 메모리에 복사한다 | - |

^t-apps-web-src-perf-perf-ports-test-ts

### [단위] `apps/web/src/perf/perf-report.test.ts`

점검 모드(`?perf`, AT-05)의 수치, 복사하는 결과, 계획. Vitest · 테스트 9개. 파일 전체가 확인하는 것: [[01-requirements#^at|AT-05]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1152 | 백분위수는 가장 가까운 순위(nearest rank)로 구한다 | [[03-quality-attribute-scenarios#1. 목록\|QA-07]] |
| T-1153 | 요약에는 중앙값 · p95 · 최댓값이 있고, p95 ≤ 100ms이면 합격이다 | [[03-quality-attribute-scenarios#1. 목록\|QA-07]] |
| T-1154 | 기기 정보에서 브라우저가 알려 주지 않는 것은 뺀다 | - |
| T-1155 | 복사한 결과는 마크다운 목록과 표다 | [[01-requirements#^at\|AT-05]] |
| T-1156 | 느린 명령 하나가 점검 전체를 불합격으로 만든다(두 화면 언어 모두) | [[01-requirements#^at\|AT-05]] |
| T-1157 | 점검 모드의 카탈로그는 모든 키를 모든 언어로, 같은 자리표시로 갖는다 | [[03-quality-attribute-scenarios#1. 목록\|QA-13]], [[01-requirements#^r-nfr\|R-NFR-04]] |
| T-1158 | `?perf`는 다른 매개변수가 있든 없든 점검 모드를 연다 | - |
| T-1159 | 블록 500개, 명령마다 측정한 실행 30번. `rounds=`와 `blocks=`는 테스트를 위한 것이다 | [[03-quality-attribute-scenarios#1. 목록\|QA-07]] |
| T-1160 | 큰 문서에는 요청한 수의 처리 블록이 있다 | [[03-quality-attribute-scenarios#1. 목록\|QA-07]] |

^t-apps-web-src-perf-perf-report-test-ts

### [단위] `apps/web/src/perf/perf-segments.test.ts`

점검 모드가 편집 하나를 나누는 QA-07의 구간 (06-web 9). Vitest · 테스트 3개. 파일 전체가 확인하는 것: [[03-quality-attribute-scenarios#1. 목록|QA-07]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1177 | 측정한 부분의 시간에서 그 안의 부분은 뺀다 | [[03-quality-attribute-scenarios#1. 목록\|QA-07]] |
| T-1178 | 구간을 더하면 전체 시간이고, 입력과 브라우저는 남은 시간을 가진다 | [[03-quality-attribute-scenarios#1. 목록\|QA-07]] |
| T-1179 | 구간마다 실행들에 걸친 제 p95가 있다 | [[03-quality-attribute-scenarios#1. 목록\|QA-07]] |

^t-apps-web-src-perf-perf-segments-test-ts

### [성능] `packages/core/src/render/render.bench.ts`

02-layout 4의 성능 예산. Vitest bench · 테스트 5개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-0517 | 레이아웃과 장면 + SVG 텍스트가 편집 예산 100ms에 넉넉히 든다 | [[03-quality-attribute-scenarios#1. 목록\|QA-07]] |
| T-0518 | 레이아웃 | - |
| T-0519 | 장면 + SVG 텍스트 | - |
| T-0540 | 열기 · 검사 · 레이아웃 · 렌더링이 1초 예산의 한참 안 | [[03-quality-attribute-scenarios#1. 목록\|QA-08]], [[01-requirements#^r-nfr\|R-NFR-03]] |
| T-0541 | 열기 + 레이아웃 + 장면 + SVG 텍스트 | - |

^t-packages-core-src-render-render-bench-ts

## 10. 문서와 코드의 정합성

코드와 문서에 함께 기록된 값을 하나씩 견줍니다: 명세의 형식 버전, 단축키 문서의 키, 시각 디자인의 색 토큰, 기술 스택의 라이브러리, 조작 규칙의 공통 규칙에 있는 표(칸마다 편집기의 동작과 대조). 문서 속 예제(doctest)와 스키마는 "파일" 영역에 있습니다 → [[07-coding-guide#13. 문서와 코드의 정합성]]. 파일 10개, 테스트 38개.

### [단위] `packages/core/node/docs-agree.test.ts`

코드와 문서에 함께 기록된 사실을 값마다 견줌(코딩 가이드 13장): 명세의 형식 버전, 시각 디자인의 원시 팔레트와 테마, 기술 스택의 라이브러리. Vitest · 테스트 5개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1162 | 명세 머리말의 형식 버전이 core가 쓰는 버전이고 스키마가 받는 버전이다 | [[01-requirements#^r-fmt\|R-FMT-02]] |
| T-1163 | 원시 팔레트가 토큰 하나하나 문서와 같다 | [[01-requirements#^r-lay\|R-LAY-08]] |
| T-1164 | 테마(밝은 기본 · 어두운 · 고대비)마다 모든 토큰의 색이 문서의 그 테마 표와 같다 | [[01-requirements#^r-lay\|R-LAY-08]], [[01-requirements#^r-nfr\|R-NFR-07]] |
| T-1165 | 흑백 인쇄 테마가 9.3절의 표와 같다 | [[01-requirements#^r-lay\|R-LAY-08]] |
| T-1166 | 제품에 들어가는 라이브러리는 모두 9.1에, 개발 도구는 모두 9.2에 있다 | - |

^t-packages-core-node-docs-agree-test-ts

### [단위] `packages/editor/src/docs-agree.test.ts`

편집기의 사실 가운데 코드와 문서에 함께 기록된 것을 값마다 견줌(코딩 가이드 13장): 키 표의 키와 단축키 문서, 화면 색 · 편집 레이어의 색과 시각 디자인 3.4. Vitest · 테스트 6개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1167 | 키 표의 모든 키가 단축키 문서에 있다 | [[01-requirements#^r-edit\|R-EDIT-04]] |
| T-1168 | UI의 화면 색 토큰이 3.4절의 표와 같다(밝은 · 어두운 화면, 보통 · 고대비) | [[01-requirements#^r-nfr\|R-NFR-07]] |
| T-1319 | `ui.warn` 글자가 배경과 패널 위에서 보통 화면 색(밝은 · 어두운)은 4.5:1, 고대비 화면 색(밝은 · 어두운)은 7:1을 넘는다 | [[ux-decisions\|UX WC1]] |
| T-1494 | ui.disabled는 패널 위에서 ui.muted보다 옅고, 고대비에서는 4.5:1을 지킨다(M74 D3) | - |
| T-1169 | 편집기를 둘러싼 웹 페이지도 같은 화면 색을 쓴다 | [[01-requirements#^r-nfr\|R-NFR-07]] |
| T-1170 | 편집 레이어의 색이 밝은 종이 · 어두운 종이 모두 3.4절의 표와 같다 | [[ux-decisions\|UX TM4]] |

^t-packages-editor-src-docs-agree-test-ts

### [단위] `packages/editor/src/rules/table-blocks.test.ts`

조작 규칙의 블록 종류 표("블록 종류")를 칸마다 편집기와 대조합니다. Vitest · 테스트 2개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1706 | 블록 종류 표는 테스트하는 행과 열을 갖는다 | - |
| T-1707 | 블록 종류의 칸: $name | - |

^t-packages-editor-src-rules-table-blocks-test-ts

### [단위] `packages/editor/src/rules/table-containers.test.ts`

조작 규칙의 요소와 컨테이너 표("요소와 컨테이너")를 편집기와 대조합니다. Vitest · 테스트 4개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1716 | 컨테이너 표는 테스트하는 행과 열을 갖는다 | - |
| T-1717 | 컨테이너의 칸: $name | - |
| T-1718 | 컨테이너 규칙 표는 테스트하는 규칙을 갖는다 | - |
| T-1719 | 컨테이너의 규칙: $row | - |

^t-packages-editor-src-rules-table-containers-test-ts

### [단위] `packages/editor/src/rules/table-field-rules.test.ts`

텍스트 필드 표(조작 규칙)의 "새로 만든 직후" 칸을 코드의 값 표(`fieldRules`, ADR-0056)와 견준다. Vitest · 테스트 3개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2421 | 문서의 모든 행은 값 표의 필드이거나 필드가 없고, 표의 모든 필드는 행이다 | - |
| T-2422 | 만든 직후 필드의 캐럿: $name | - |
| T-2423 | 명령이 만든 것에 여는 필드는 표가 정한 자리에서 캐럿을 시작한다 | - |

^t-packages-editor-src-rules-table-field-rules-test-ts

### [단위] `packages/editor/src/rules/table-fields.test.ts`

조작 규칙의 텍스트 필드 표("텍스트 필드")를 칸마다 편집기와 대조합니다. Vitest · 테스트 2개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1708 | 텍스트 필드 표는 테스트하는 행과 열을 갖는다 | - |
| T-1709 | 텍스트 필드의 칸: $name | - |

^t-packages-editor-src-rules-table-fields-test-ts

### [단위] `packages/editor/src/rules/table-kinds-descriptor.test.ts`

조작 규칙의 블록 종류 표("블록 종류")를 core의 블록 종류 표와 견준다(ADR-0055, ADR-0060). Vitest · 테스트 4개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-2204 | descriptor의 모든 종류가 표의 한 행에 있다 | [[03-quality-attribute-scenarios#1. 목록\|QA-12]] |
| T-2205 | 한 행의 body, text, 분기 규칙, 배치는 descriptor와 같고, 그 group이 따라온다: $name | [[03-quality-attribute-scenarios#1. 목록\|QA-12]] |
| T-2206 | 감싸기, 삽입, 풀기는 body, text, 분기에서 나온다: $name | [[03-quality-attribute-scenarios#1. 목록\|QA-12]] |
| T-2207 | 새 블록은 줄마다 빈 블록을 하나씩 담고, 감싼 블록은 첫 줄에 담는다: $kind | [[03-quality-attribute-scenarios#1. 목록\|QA-12]] |

^t-packages-editor-src-rules-table-kinds-descriptor-test-ts

### [단위] `packages/editor/src/rules/table-matrix.test.ts`

조작 규칙의 명령 × 대상 매트릭스("명령 × 대상 매트릭스")를 칸마다 편집기와 대조합니다. Vitest · 테스트 4개. 파일 전체가 확인하는 것: [[ux-decisions|UX TG6]].

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1700 | 매트릭스는 테스트하는 행과 열을 갖는다 | - |
| T-1701 | 매트릭스의 칸: $name | - |
| T-2110 | 매트릭스의 모든 행에 여기서 쓰는 명령이 있다 | [[03-quality-attribute-scenarios#1. 목록\|QA-22]] |
| T-2111 | 거절되지 않는 칸의 명령은 컨텍스트 메뉴에 있다: $name | [[03-quality-attribute-scenarios#1. 목록\|QA-22]], [[ux-decisions\|UX TG6]] |

^t-packages-editor-src-rules-table-matrix-test-ts

### [단위] `packages/editor/src/rules/table-positions.test.ts`

조작 규칙의 삽입 위치 표("삽입 위치")를 칸마다 편집기와 대조합니다. Vitest · 테스트 2개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1703 | 삽입 위치 표는 테스트하는 행과 열을 갖는다 | - |
| T-1704 | 삽입 위치의 칸: $name | - |

^t-packages-editor-src-rules-table-positions-test-ts

### [단위] `packages/editor/src/rules/table-targets.test.ts`

조작 규칙의 명령 대상 표 둘("명령마다 받는 대상")을 편집기와 대조합니다. Vitest · 테스트 6개.

| ID | 테스트 | 확인하는 것 |
| --- | --- | :---: |
| T-1710 | 명령 대상 표 1은 테스트하는 행을 갖는다 | - |
| T-1711 | 표 1의 행: $name | - |
| T-1712 | 명령 대상 표 2는 테스트하는 행과 열을 갖는다 | - |
| T-1713 | 표 2의 칸: $name | - |
| T-2119 | 표 2에서 대상을 받는 행은 모두 코드에 행이 있다 | [[03-quality-attribute-scenarios#1. 목록\|QA-22]] |
| T-2120 | 코드의 표 2 행: $name | [[03-quality-attribute-scenarios#1. 목록\|QA-22]] |

^t-packages-editor-src-rules-table-targets-test-ts

## 11. 테스트가 없는 ID

문서에 정의된 시나리오(`QA-`) · 인수 테스트(`AT-`) · 결함(`BUG-`) 가운데, 이름에 그 ID를 단 테스트가 없는 것입니다. 테스트 파일이 통째로 담당하거나(영역 절의 "파일 전체가 확인하는 것"), 인수 테스트가 담당하거나([[01-requirements#5.2 MVP의 인수 기준]]의 표), 테스트가 아닌 검사가 담당하는 것은 그 경로를 기록합니다. “없음”은 사람이 점검표로 보거나 아직 테스트가 없는 빈 곳입니다.

| ID | 다른 경로로 검증한 것 |
| --- | --- |
| [[03-quality-attribute-scenarios#1. 목록\|QA-05]] | 없음 |
| [[03-quality-attribute-scenarios#1. 목록\|QA-06]] | 인수 테스트: [[01-requirements#^at\|AT-08]] |
| [[03-quality-attribute-scenarios#1. 목록\|QA-10]] | 파일: `packages/editor/src/create-editor.test.ts`<br>검사: 의존 방향 검사 dependency-cruiser (`pnpm deps`) |
| [[03-quality-attribute-scenarios#1. 목록\|QA-11]] | 없음 |
| [[03-quality-attribute-scenarios#1. 목록\|QA-14]] | 검사: `core` · `fonts`의 `tsconfig`에 `dom`이 없음 (`pnpm typecheck`) |
| [[03-quality-attribute-scenarios#1. 목록\|QA-15]] | 인수 테스트: [[01-requirements#^at\|AT-04]] |
| [[03-quality-attribute-scenarios#1. 목록\|QA-17]] | 인수 테스트: [[01-requirements#^at\|AT-07]] |
| [[defects#BUG-06\|BUG-06]] | 없음 |
| [[defects#BUG-19\|BUG-19]] | 없음 |
| [[defects#BUG-24\|BUG-24]] | 파일: `packages/editor/src/input/drop-empty-end.test.ts` |
