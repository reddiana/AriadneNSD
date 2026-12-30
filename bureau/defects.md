---
title: 결함 목록
tags:
  - plan
updated: 2026-12-30
---

# 결함 목록

> [!abstract] 이 문서는
> MVP를 써 보다 찾은 **결함**(버그와 품질 문제)의 기록입니다. 결함마다 `BUG-` 번호를 붙이고, 그 결함이 다시 생기지 않는지 보는 **회귀 테스트**의 이름에 같은 번호를 적습니다(`T-0285 · BUG-01: …`, 앞의 `T-`는 테스트의 ID → [[dr-0022-test-ids|DR-0022]]). 테스트 목록([[99-test-list]])이 그 번호로 이 문서와 테스트를 잇습니다. 이 문서의 테스트 ID는 테스트 목록의 그 파일 표로 가는 링크입니다(사이트에서는 그 줄로 갑니다). 링크가 다른 표를 가리키면 테스트 목록 검사가 실패합니다.
> - 번호는 불변이고 다시 쓰지 않습니다. 새 결함은 다음 번호를 받습니다.
> - 고친 결함도 지우지 않습니다. 언제 무엇이 깨졌고 무엇이 막고 있는지의 기록입니다.
> - 표에는 ID · 찾은 날 · 증상 · 상태만 두고, 찾은 사람 · 원인 · 고친 곳 · 회귀 테스트는 표 아래 결함마다의 절에 적습니다.
> - 회귀 테스트가 없는 결함은 그 절에 까닭을 적습니다. 테스트 목록의 "테스트가 없는 ID"에도 나옵니다.
> - 개발하다 테스트가 먼저 잡은 것(예: 인수 테스트를 만들며 고친 여섯, [[2026-11-01-01-confirmations-terms-mvp]])은 그 테스트가 이미 지키므로 여기에 적지 않습니다.

| ID | 찾은 날 | 증상 | 상태 |
| --- | --- | --- | --- |
| [[#BUG-01\|BUG-01]] | 2026-11-01 | 브라우저 화면보다 큰 다이어그램에 스크롤바가 나오지 않음 | 고침 |
| [[#BUG-02\|BUG-02]] | 2026-11-01 | 툴바의 "예제 ▾" 등 드롭다운을 눌러도 아무것도 보이지 않음 | 고침 |
| [[#BUG-03\|BUG-03]] | 2026-11-01 | Galaxy S26의 Chrome에서 한참을 기다려도 MVP 화면이 뜨지 않음 | 고침(S26에서 확인함) |
| [[#BUG-04\|BUG-04]] | 2026-11-01 | S26의 툴바에 "예제" 버튼이 보이지 않음 | 고침 |
| [[#BUG-05\|BUG-05]] | 2026-11-02 | 메뉴 바의 메뉴를 마우스로 연 뒤 `Esc`를 눌러도 닫히지 않음 | 고침 |
| [[#BUG-06\|BUG-06]] | 2026-11-03 | 설계 문서 사이트에서 왼쪽 위 AriadneNSD를 누르면 앱이 "불러오는 중…"에서 멈춤 | 고침 |
| [[#BUG-07\|BUG-07]] | 2026-11-03 | 선택한 블록의 주황 테두리가 오른쪽 · 아래에서 안쪽으로 더 들어가 보임 | 고침 |
| [[#BUG-08\|BUG-08]] | 2026-11-03 | `a`를 눌러 키 힌트가 뜬 뒤 빈 곳을 클릭해도 힌트가 남음 | 고침 |
| [[#BUG-09\|BUG-09]] | 2026-11-03 | 블록이나 선택 영역을 드래그하면 지나간 블록들의 글자가 하이라이트됨 | 고침 |
| [[#BUG-10\|BUG-10]] | 2026-11-03 | 빈 default 칸에서 복사 · 잘라내기를 하면 "삭제할 default 분기가 없습니다"라고 알림 | 고침 |
| [[#BUG-11\|BUG-11]] | 2026-11-03 | 헤더에서 붙여넣기 · 감싸기 · 풀기를 하면 "먼저 블록을 선택하세요"라고 알림 | 고침 |
| [[#BUG-12\|BUG-12]] | 2026-11-03 | 분기 라벨 · 빈 default 칸에서 `Ctrl`+`←` `→`가 If · Case 블록에서 출발함(If의 오른쪽 라벨에서 `Ctrl`+`→`를 누르면 왼쪽 분기의 첫 블록으로 감) | 고침 |
| [[#BUG-13\|BUG-13]] | 2026-11-03 | 호출 블록을 텍스트로 복사하면 Method 이름이 빠짐(`ys ← MergeSort(xs)`가 `ys xs`로, 결과 · 인자가 없으면 빈 줄로) | 고침 |
| [[#BUG-14\|BUG-14]] | 2026-11-03 | 드래그한 블록을 제자리에 드롭하면 바뀐 것도 실행 취소 단계도 없는데 드롭 함수가 "문서가 바뀜"(`true`)을 돌려줌 | 고침 |
| [[#BUG-15\|BUG-15]] | 2026-11-04 | 텍스트 외곽선으로 저장한 그림과 PDF에서 기울임 텍스트(이름 없는 접기 영역의 기본 이름, 접힌 분기의 "⋯ 블록 n개")가 바로 선 글자로 나옴 | 고침 |
| [[#BUG-16\|BUG-16]] | 2026-11-17 | 접기 영역을 펼치면 이름 띠와 첫 블록 사이의 선이 빠짐(프로토타입에는 있음) | 고침 |
| [[#BUG-17\|BUG-17]] | 2026-11-19 | 접힌 접기 영역의 펼침 삼각형(`▸`)이 이름보다 7px 위에 붙음 | 고침 |
| [[#BUG-18\|BUG-18]] | 2026-11-21 | 같은 문서를 연 탭이 둘이면 나중 탭의 우상단에 "보기만 하는 중"만 보이고, 까닭과 편집으로 돌아갈 길을 알 수 없음 | 고침 |
| [[#BUG-19\|BUG-19]] | 2026-11-21 | 110% 같은 배율에서 1px 구조선이 1px과 2px로 섞여 두꺼운 외곽선처럼 보임 | 고침 |
| [[#BUG-20\|BUG-20]] | 2026-11-29 | 이름이 중복된 헤더가 든 파일을 열면 중복된 헤더에 표시도 알림도 없음 | 고침 |
| [[#BUG-21\|BUG-21]] | 2026-11-29 | 접힌 접기 영역 곁의 블록을 삭제 · 잘라내면 그 영역 안의 보이지 않는 블록이 선택됨 | 고침 |
| [[#BUG-22\|BUG-22]] | 2026-11-29 | 헤더 없는 다이어그램에 블록 하나와 빈 블록만 있을 때(다이어그램이 둘 이상) 그 블록을 삭제 · 잘라내면 "내부 오류"가 나고 아무것도 바뀌지 않음 | 고침 |
| [[#BUG-23\|BUG-23]] | 2026-12-03 | If · Case 블록이 본문 · 분기의 마지막 블록이면 마우스로 그 바로 뒤에 놓을 자리가 없음(아래 가장자리에 놓으면 분기 안에 들어가거나 빈 블록을 바꿈) | 고침 |
| [[#BUG-24\|BUG-24]] | 2026-12-03 | 다이어그램의 마지막 블록이 빈 처리 블록이면 다이어그램의 맨 끝으로 드래그 앤 드롭이 막힘(금지 커서) | 고침 |
| [[#BUG-25\|BUG-25]] | 2026-12-03 | 제어 블록 안 빈 블록(`∅`)의 글자를 겨누어 놓아도 분기 안이 아니라 제어 블록 뒤로 들어감 | 고침 |
| [[#BUG-26\|BUG-26]] | 2026-11-29 | 한국어 알림에서 이름 뒤 조사가 "을(를)" · "이(가)" 그대로 나옴(재귀 펴 보기: "재귀을(를) 3번째 폈습니다") | 고침 |
| [[#BUG-27\|BUG-27]] | 2026-12-26 | 저장이 끝나기 전에 다른 문서를 열면 앞 문서의 내용이 새로 연 파일에 써지고 앞 문서는 저장되지 않음 | 고침 |
| [[#BUG-28\|BUG-28]] | 2026-12-26 | 공유 링크로 연 문서에서 편집하기를 클릭하고 편집하기 전에 새로 고치면 다이어그램이 사라짐 | 고침 |
| [[#BUG-29\|BUG-29]] | 2026-12-26 | 접힌 칸 앞에서 `Shift`+`↓`로 범위를 넓히면 접힌 칸 안의 블록 하나만 범위에 들어감(그대로 삭제하면 보이지 않는 블록만 삭제됨) | 고침 |
| [[#BUG-30\|BUG-30]] | 2026-12-26 | 보기 모드에서 블록을 드래그하면 아무 알림 없이 무시됨 | 고침 |
| [[#BUG-31\|BUG-31]] | 2026-12-26 | 호출 아이콘을 빈 곳에 놓아 새 Method를 만들고 이름 입력을 마치면 호출 블록이 아니라 새 Method의 헤더가 선택된 채로 남음 | 고침 |
| [[#BUG-32\|BUG-32]] | 2026-12-26 | 펴 보인 호출 블록 안의 접기 영역에서 "호출하는 Method로 가기"를 하면 Method의 그 접기 영역으로 가지 않음 | 고침 |
| [[#BUG-33\|BUG-33]] | 2026-12-26 | 늘 맨 끝인 default · finally에서 분기 옮기기 메뉴가 비활성이 아님 | 고침 |
| [[#BUG-34\|BUG-34]] | 2026-12-26 | Method를 삭제하거나 헤더를 제거하면 호출 블록에 보이던 빈 괄호(`reset()`)가 사라짐 | 고침 |
| [[#BUG-35\|BUG-35]] | 2026-12-26 | 이름을 적지 않은 호출 블록에서 Method 만들기를 하면 헤더에 대한 문구로 거절하고 메뉴는 비활성이 아님 | 고침 |
| [[#BUG-38\|BUG-38]] | 2026-12-26 | 브라우저 문서의 이름을 적는 사이에 자동 저장된 편집이, 이름을 바꾸면 사라짐 | 고침 |
| [[#BUG-39\|BUG-39]] | 2026-12-26 | "복원할까요?"에 답하기 전에 다른 모달이 뜨면 버린 것으로 다뤄 로컬 백업을 지움 | 고침 |
| [[#BUG-40\|BUG-40]] | 2026-12-29 | Obsidian에서 노트의 그림을 편집하다 예제를 열면 새 파일로 열려, 닫은 뒤 노트에 편집한 것이 없어 잃어버린 것처럼 보임 | 고침 |
| [[#BUG-41\|BUG-41]] | 2026-12-28 | Obsidian에서 새 창으로 옮긴 NS 다이어그램 탭의 우클릭 메뉴 · 메뉴 바 · 툴바의 목록 · 피커가 바깥을 눌러도 닫히지 않고 화살표 키도 듣지 않음 | 고침 |
| [[#BUG-42\|BUG-42]] | 2026-12-26 | Obsidian의 어두운 테마에서 메뉴 이름 · 메뉴 항목 · 툴바 아이콘 뒤에 회색 버튼 배경이 보임 | 고침 |
| [[#BUG-43\|BUG-43]] | 2026-12-27 | Obsidian에서 NS 다이어그램 탭을 열거나 그 탭으로 돌아오면 키보드 포커스가 편집기에 없어, 캔버스를 클릭하기 전에는 키가 듣지 않음 | 고침 |
| [[#BUG-44\|BUG-44]] | 2026-12-27 | Obsidian에서 이미 있는 이름으로 다른 이름으로 저장하면 까닭 없이 "저장하지 못했습니다"만 알림 | 고침 |
| [[#BUG-45\|BUG-45]] | 2026-12-26 | 저장이 끝나기 전이나 "복원할까요?"가 떠 있는 사이 자동 저장이 돌면, 같은 문서를 다시 열었을 때 화면은 옛 내용인데 저장됨으로 보임 | 고침 |
| [[#BUG-46\|BUG-46]] | 2026-12-26 | 저장하는 사이에 실행 취소로 저장된 상태까지 돌아간 뒤 다른 문서를 열면, 취소한 편집이 파일에 남고 아무 표시도 없음 | 고침 |
| [[#BUG-47\|BUG-47]] | 2026-12-26 | 브라우저 문서의 바꾼 이름이 다음 저장 때 옛 이름으로 되돌아감(세 경우) | 고침 |
| [[#BUG-48\|BUG-48]] | 2026-12-26 | 떠난 문서의 저장이 실패하면 "저장하지 못했습니다" 알림이 새로 연 문서 위에 뜸 | 고침 |
| [[#BUG-49\|BUG-49]] | 2026-12-29 | 다른 도구로 그림을 고친 파일을 열 때, 앞 문서에 파일로 저장하지 않은 것이 있으면 "그림이 다른 도구로 고쳐져…" 경고가 보이지 않음 | 고침 |
| [[#BUG-50\|BUG-50]] | 2026-12-26 | 휴대폰 폭(390px)에서 툴바의 감싸기 ▾ 목록이 창 오른쪽 밖으로 나가 이름과 키가 잘리고 페이지가 옆으로 넓어짐 | 고침 |
| [[#BUG-51\|BUG-51]] | 2026-12-26 | 낮은 창(휴대폰 가로)의 아래쪽에서 컨텍스트 메뉴를 열면 목록이 블록 아이콘의 띠를 덮음 | 고침 |
| [[#BUG-52\|BUG-52]] | 2026-12-26 | 분기 라벨을 편집할 때 입력 칸이 아래 블록의 글자를 가림 | 고침 |
| [[#BUG-53\|BUG-53]] | 2026-11-29 | 제목 헤더의 이름을 편집할 때 입력 칸이 위의 종류 글자("Method")를 가림 | 고침 |
| [[#BUG-54\|BUG-54]] | 2026-11-29 | 실행 취소 · 다시 하기로 다시 접힌 것 안의 블록이 선택된 채 남아, 보이지 않는 블록에 명령이 적용됨 | 고침 |
| [[#BUG-55\|BUG-55]] | 2026-12-30 | 환경 설정에서 화면 언어를 바꾼 뒤 새 문서를 만들면 파일 이름이 앱을 연 때의 언어임 | 고침 |
| [[#BUG-56\|BUG-56]] | 2026-12-29 | Obsidian에서 바깥의 변경을 읽는 사이에 이 탭의 저장이 끝나면 화면이 옛 내용으로 돌아감. 바깥에서 바꿨다가 되돌린 파일은 다시 보이지 않음 | 고침 |
| [[#BUG-57\|BUG-57]] | 2026-12-29 | Obsidian에서 느린 저장이 끝나기 전에 `Ctrl`+`S`로 저장하면, 늦게 끝난 앞 저장이 파일을 옛 내용으로 되돌림 | 고침 |
| [[#BUG-58\|BUG-58]] | 2026-12-30 | Obsidian에서 `Ctrl`+`S`가 편집기에 닿지 않음. 자동 저장을 끄면 눌러도 저장되지 않고 알림도 없음 | 고침 |
| [[#BUG-60\|BUG-60]] | 2026-12-30 | 주석 보기를 껐을 때 창의 오른쪽 끝에 있는 말풍선에 포인터를 올리면, 주석의 글이 좁은 칸으로 눌려 여러 줄로 쪼개짐 | 고침 |

## BUG-01

- **찾은 사람:** 메인테이너
- **원인:** 화면 틀의 자리와 캔버스가 같은 클래스 `ans-canvas`를 써서 틀의 `overflow: hidden`이 캔버스에도 먹음
- **고친 곳:** [[2026-11-01-03-mvp-scroll-dropdown]]
- **회귀 테스트:** [[99-test-list#^t-apps-web-e2e-examples-spec-ts|T-0285]] 창보다 큰 다이어그램은 캔버스 안에서 스크롤된다 (E2E, `apps/web/e2e/examples.spec.ts`)

## BUG-02

- **찾은 사람:** 메인테이너
- **원인:** 툴바의 `overflow-x: auto`가 세로도 `auto`로 만들어 드롭다운이 툴바 안에 갇힘
- **고친 곳:** [[2026-11-01-03-mvp-scroll-dropdown]]
- **회귀 테스트:** [[99-test-list#^t-apps-web-e2e-examples-spec-ts|T-0284]] 툴바의 드롭다운은 툴바 안이 아니라 캔버스 위에 열린다 (E2E, `apps/web/e2e/examples.spec.ts`)

## BUG-03

- **찾은 사람:** 메인테이너
- **원인:** 화면을 그리기 전에 IndexedDB를 여는데 시간 제한이 없음(원인 후보였고, 3초 제한을 넣은 뒤 S26에서 뜸)
- **고친 곳:** [[2026-11-01-04-examples-button-android-load]]
- **회귀 테스트:** (E2E, `apps/web/e2e/boot.spec.ts`)
	- [[99-test-list#^t-apps-web-e2e-boot-spec-ts|T-0278]] `indexedDB.open`이 끝내 답하지 않아도 편집기가 뜬다
	- [[99-test-list#^t-apps-web-e2e-boot-spec-ts|T-0279]] 시작하다 실패하면 시작 화면에 그 사실을 보인다

## BUG-04

- **찾은 사람:** 메인테이너
- **원인:** 툴바의 예제를 드롭다운에서 버튼으로 바꿀 때(EX4) "넓은 화면에서만" 클래스를 그대로 둠. E2E가 노트북 크기로만 봐서 못 잡음
- **고친 곳:** [[2026-11-01-04-examples-button-android-load]]
- **회귀 테스트:** [[99-test-list#^t-apps-web-e2e-mobile-spec-ts|T-0290]] 휴대폰의 툴바에 "예제"가 보이고, 탭하면 모달이 열린다 (E2E, `apps/web/e2e/mobile.spec.ts`)

## BUG-05

- **찾은 사람:** Claude(사용법 그림을 찍다 발견)
- **원인:** 마우스로 열면 포커스가 메뉴 제목 버튼에 남는데, 그 버튼은 `↓`만 받고 `Esc`는 메뉴 안(드롭다운)에서만 받았음
- **고친 곳:** 메뉴가 열려 있는 동안 문서 어디서든 `Esc`로 닫음(`packages/editor/src/ui/menu-bar.tsx`의 `useCloseMenu`)
- **회귀 테스트:** [[99-test-list#^t-apps-web-e2e-examples-spec-ts|T-0286]] 마우스로 연 메뉴를 `Esc`가 닫는다 (E2E, `apps/web/e2e/examples.spec.ts`)

## BUG-06

- **찾은 사람:** 메인테이너
- **증상의 자세한 모습:** 설계 문서 사이트(`/about` 등)에서 왼쪽 위 AriadneNSD를 누르면 앱이 "불러오는 중…"에서 멈추고 왼쪽 목록이 되풀이됨
- **원인:** Quartz의 SPA가 같은 사이트의 링크를 모두 가로채 받은 HTML의 본문만 갈아 끼움. 첫 화면이 앱이 된 뒤([[dr-0021-domain-and-front-page|DR-0021]]) 앱의 HTML이 문서 사이트 안에 끼워지고 앱의 스크립트는 돌지 않음
- **고친 곳:** `site/patch-quartz.mjs`: `/`, `/app/`, `/manual/`로 가는 링크는 SPA가 가로채지 않고 브라우저가 새로 불러옴
- **회귀 테스트:** 없음. 사이트 빌드(Quartz)에 붙은 것이라 앱의 E2E 밖. 로컬 사이트 빌드에서 제목을 눌러 앱이 뜨는 것을 확인함

## BUG-07

- **찾은 사람:** 메인테이너
- **증상의 자세한 모습:** 주황 테두리가 왼쪽 · 위보다 오른쪽 · 아래에서 안쪽으로 더 들어가 보이고, 오른쪽 · 아래에는 블록의 파란 선이 바깥에 드러남
- **원인:** 문서 그림은 1px 선을 또렷하게 하려고 반 픽셀 밀어 그려서([[09-visual-design]] 9.1) 상자의 오른쪽 · 아래 선이 상자 바깥 1px에 놓임. 오버레이의 테두리는 상자 안에만 그림
- **고친 곳:** `packages/editor/src/dom/overlay.ts`: 선택 · 호버 테두리가 그 1px까지 덮음
- **회귀 테스트:** [[99-test-list#^t-packages-editor-src-dom-overlay-test-ts|T-0229]] 선택 테두리가 블록의 선을 네 변 모두 똑같이 덮는다 (단위, `packages/editor/src/dom/overlay.test.ts`)

## BUG-08

- **찾은 사람:** 메인테이너
- **원인:** 기다리던 첫 키를 버리는 곳이 다른 키와 `Esc`뿐이었음
- **고친 곳:** `packages/editor/src/dom/canvas-view.ts`: 캔버스를 누르거나 포커스가 캔버스를 떠나면 버림 → [[ux-decisions#K4. 클릭하면 기다리던 키를 버린다|K4]]
- **회귀 테스트:** [[99-test-list#^t-apps-web-e2e-canvas-spec-ts|T-0203]] 빈 캔버스를 클릭하면 `a`를 기다리던 키 힌트가 닫힌다 (E2E, `apps/web/e2e/canvas.spec.ts`)

## BUG-09

- **찾은 사람:** 메인테이너
- **원인:** 그림의 글자(SVG `text`)가 브라우저의 글자 선택 대상이었음
- **고친 곳:** `packages/editor/src/dom/styles.ts`: 캔버스는 `user-select: none`, 인라인 에디터만 글자 선택
- **회귀 테스트:** [[99-test-list#^t-apps-web-e2e-canvas-spec-ts|T-0205]] 블록을 끌어도 그려진 글자가 선택되지 않는다 (E2E, `apps/web/e2e/canvas.spec.ts`)

## BUG-10

- **찾은 사람:** Claude(리팩토링 전의 테스트를 더하다 발견, [[2026-11-03-05-tests-before-refactoring]])
- **원인:** 복사 · 잘라내기 · 삭제가 공통 검사 `blocksOnly` 하나를 써서 빈 default 칸에서는 셋 모두 삭제의 문구가 나옴
- **고친 곳:** `packages/editor/src/commands/editor-commands.ts`: `blocksOnly`가 빈 default 칸의 문구를 명령마다 받음(복사 "빈 칸에는 복사할 블록이 없습니다.", 잘라내기 "빈 칸에는 잘라낼 블록이 없습니다."), 메시지 카탈로그(`packages/editor/src/i18n/messages.ts`)
- **회귀 테스트:** [[99-test-list#^t-packages-editor-src-commands-editor-commands-test-ts|T-0797]] 빈 default 칸에서 복사 · 잘라내기를 하면 삭제할 default가 없다가 아니라 거기에 블록이 없다고 알린다 (단위, `packages/editor/src/commands/editor-commands.test.ts`)

## BUG-11

- **찾은 사람:** Claude(리팩토링 전의 테스트를 더하다 발견, [[2026-11-03-05-tests-before-refactoring]])
- **증상의 자세한 모습:** 같은 헤더에서 복사 · 잘라내기는 "헤더에서는 되지 않습니다"라고 알리는데, 붙여넣기 · 감싸기 · 풀기는 선택한 것이 없다고 알림
- **원인:** 붙여넣기 · 감싸기 · 풀기의 `when`이 헤더를 따로 보지 않아 "선택 없음"의 문구로 떨어짐
- **고친 곳:** `packages/editor/src/commands/editor-commands.ts`: 헤더에서 붙여넣기는 "헤더에는 붙여넣을 수 없습니다.", 감싸기는 "헤더는 감쌀 수 없습니다.", 풀기는 "헤더에서는 되지 않습니다. 블록을 선택하세요."라고 알림, 메시지 카탈로그(`packages/editor/src/i18n/messages.ts`)
- **회귀 테스트:** [[99-test-list#^t-packages-editor-src-commands-editor-commands-test-ts|T-0798]] 헤더에서 붙여넣기 · 감싸기 · 풀기를 하면 선택한 것이 없다가 아니라 헤더라서 안 된다고 알린다 (단위, `packages/editor/src/commands/editor-commands.test.ts`)

## BUG-12

- **찾은 사람:** Claude(리팩토링 전의 테스트를 더하다 발견, [[2026-11-03-05-tests-before-refactoring]])
- **원인:** `Ctrl`+`←` `→`가 선택의 초점 블록(`focusBlock`)에서 출발해, 분기 라벨과 빈 default 칸에서는 그 If · Case 블록에서 출발함. If · Case 블록은 분기 밖이라 `Ctrl`+`→`가 `↓`처럼 움직여 첫 분기로 들어감
- **고친 곳:** `packages/editor/src/navigation/navigate.ts`: 분기 라벨은 그 분기 안, 빈 default 칸은 그 Case의 가장 오른쪽 칸으로 보고 옆 분기를 찾음. 그쪽에 없으면 한 겹 바깥 If · Case로 가고, 바깥에도 없으면 움직이지 않음
- **회귀 테스트:** [[99-test-list#^t-packages-editor-src-navigation-navigate-test-ts|T-0799]] 분기 라벨에서 `Ctrl`+`→`는 If · Case 블록에서 출발하지 않고 그 If · Case의 다음 분기로 간다 (단위, `packages/editor/src/navigation/navigate.test.ts`)

## BUG-13

- **찾은 사람:** Claude(리팩토링 전의 테스트를 더하다 발견, [[2026-11-03-05-tests-before-refactoring]])
- **원인:** 클립보드의 텍스트(`clipToText`)가 호출 블록에서 결과와 인자만 이어 적고, 레이아웃이 그리는 이름 · 결과 기호 · 괄호를 적지 않음
- **고친 곳:** `packages/core/src/layout/call-text.ts`: 호출 블록의 그려지는 텍스트(`callParts` · `callText`)를 레이아웃에서 떼어 내 내보냄. `packages/editor/src/clipboard/clip-format.ts`가 그것으로 그려진 대로 적음(`ys ← MergeSort(xs)`, 결과가 없으면 `MergeSort(xs)`, 둘 다 없으면 `MergeSort()`, 결과 기호는 문서의 `=`도 따름). 복사할 때 문서의 다이어그램과 결과 기호를 넘김(`packages/editor/src/commands/editor-commands.ts`)
- **회귀 테스트:** [[99-test-list#^t-packages-editor-src-clipboard-clip-format-test-ts|T-0800]] 복사한 호출 블록은 Method 이름을 잃지 않고, 그려진 대로 적힌다 (단위, `packages/editor/src/clipboard/clip-format.test.ts`)

## BUG-14

- **찾은 사람:** Claude(리팩토링 전의 테스트를 더하다 발견, [[2026-11-03-05-tests-before-refactoring]])
- **원인:** `runDrop`이 명령이 받아들여졌는지(`session.commit`)를 그대로 돌려줌. 제자리로의 이동은 받아들여지지만 내용이 그대로라 실행 취소 단계가 생기지 않음. 함수 주석은 "문서가 바뀌었는지"라고 적혀 있었음. 화면에는 영향 없음, 셸이 이 값을 믿으면 헷갈릴 수 있음
- **고친 곳:** `packages/editor/src/commands/drop-command.ts`: 드롭 뒤 내용이 그대로면 `false`를 돌려줌. 주석에 거절되었거나 제자리에 놓였을 때 `false`라고 적음
- **회귀 테스트:** [[99-test-list#^t-packages-editor-src-commands-drop-command-test-ts|T-0801]] 분기 안의 범위를 제자리에 드롭하면 문서가 바뀌지 않았다고 알린다 (단위, `packages/editor/src/commands/drop-command.test.ts`)

## BUG-15

- **찾은 사람:** Claude(2026-11-04, 11-03 밤에 에이전트들이 만든 접기 묶음과 내보내기 묶음을 합친 뒤 → [[2026-11-03-06-agents-bugs-locale-extract#매듭 뒤 (2026-11-03 밤 ~ 11-04)]])
- **증상의 자세한 모습:** 화면과 보통의 저장 그림은 기울임(`font-style="italic"`)으로 그리지만, 텍스트 외곽선(문서 설정 → [[ux-decisions#OL1. 텍스트 외곽선은 문서 설정|OL1]])과 PDF([[ux-decisions#PD1. PDF는 앱이 바로 만든다|PD1]])는 바로 선 글자로 그림. 레이아웃과 글자 폭은 그대로라 자리는 어긋나지 않음
- **원인:** 외곽선과 PDF는 번들 글꼴(보통 굵기 하나)의 글리프를 그대로 쓰고, 기울임 글꼴이 없어 장면의 기울임 표시(`TextRun.isItalic`)를 따르지 않음 → [[0045-export-pipeline|ADR-0045]]. 두 에이전트가 나란히 만들어 서로의 것을 보지 못함
- **고친 곳:** 글리프 외곽선을 기준선 기준으로 기울여 그림 → [[ux-decisions#SL1. 외곽선과 PDF도 기울여 그린다|SL1]]. `packages/core/src/render/outline-text.ts`: 놓인 글리프가 런의 기울임을 보유하고 `slantedCommands`가 외곽선을 기울임(`glyphPathData`가 사용). `packages/core/src/export/pdf.ts`: 기울인 글리프를 별도의 폼 XObject로 씀
- **회귀 테스트:**
	- [[99-test-list#^t-packages-core-src-render-outline-text-test-ts|T-1316]] 기울임 런은 기준선을 기준으로 기울이고 보통 런은 바로 세워 둔다 (단위, `packages/core/src/render/outline-text.test.ts`)
	- [[99-test-list#^t-packages-core-src-render-outline-text-test-ts|T-1317]] 굵은 기울임 런의 테두리와 합성 굵게를 글리프와 함께 기울인다 (단위, 같은 파일)
	- [[99-test-list#^t-packages-core-src-render-outline-text-test-ts|T-1318]] 기울인 좌표도 다른 좌표처럼 소수 둘째 자리로 반올림한다 (단위, 같은 파일)
	- [[99-test-list#^t-packages-core-src-export-pdf-test-ts|T-1312]] 기울임 런의 외곽선을 기울이고 보통 텍스트는 바로 세워 둔다 (단위, `packages/core/src/export/pdf.test.ts`)
	- [[99-test-list#^t-packages-core-src-export-pdf-test-ts|T-1313]] 한 요소의 기울임 런과 보통 런을 각자의 폼으로 그린다 (단위, 같은 파일)
	- [[99-test-list#^t-packages-core-src-export-pdf-test-ts|T-1314]] 합성 굵게도 글리프와 함께 기울인다 (단위, 같은 파일)
	- [[99-test-list#^t-packages-core-src-export-pdf-test-ts|T-1315]] 기울인 글리프를 바로 선 글리프와 같은 자리에 놓고, 다시 만들어도 같은 바이트다 (단위, 같은 파일)

## BUG-16

- **찾은 사람:** 메인테이너(2026-11-17 inbox: "MVP는 접기영역을 만들고 폈을 때, 제목 아래 선이 빠졌습니다. 프로토타입과 비교해보시지요.")
- **원인:** 펼친 접기 영역의 이름 띠는 안의 블록보다 나중에 그린다(테두리가 블록의 바깥 선을 덮도록). 그런데 띠의 사각형이 테두리 선을 띠 배경색(`fold.band`)으로 그려, 첫 블록의 윗선을 지웠다. 프로토타입은 띠 아래에 구조선을 따로 그렸고, 펴 보인 호출 블록의 띠는 구조선 색으로 그린다
- **고친 곳:** `packages/core/src/render/build-scene.ts`의 `foldFrame`: 띠의 테두리를 `line.structure`로 그림. 띠의 위 · 양옆 선은 3px 테두리 아래에 깔려 보이지 않음
- **회귀 테스트:** [[99-test-list#^t-packages-core-src-layout-fold-layout-test-ts|T-1174]] 펼친 접기 영역은 이름 띠 아래의 구조선을 그린다(첫 블록이 처리 · If · 반복일 때, 겹친 접기 영역, 테마 넷) (단위, `packages/core/src/layout/fold-layout.test.ts`)

## BUG-17

- **찾은 사람:** 메인테이너(2026-11-19: "접힌 접기 영역의 작은 삼각형 위치가 위쪽에 붙어있는데, 의도한 것인가요?")
- **원인:** 펼침 삼각형의 세로 중심을 이름 띠(18px)의 가운데로 계산하는 식을 접힌 칸에도 썼다. 그래서 삼각형의 중심은 칸 위에서 9px, 이름 첫 줄의 가운데는 16px이 되어 7px 어긋났다
- **고친 곳:** `packages/editor/src/dom/overlay.ts`의 `triangle`: 접힌 칸의 `▸`는 이름 첫 줄의 가운데(`space.pad-y` + `space.line` / 2 = 16px)에 둠. 이름 띠와 펴 보기 띠의 `▾`는 그대로(9px). 편집 레이어만 바뀌므로 저장되는 그림은 같음 → [[ux-decisions#FD11. 접힌 칸의 펼침 삼각형 자리|FD11]]
- **회귀 테스트:** [[99-test-list#^t-packages-editor-src-dom-overlay-test-ts|T-1320]] 접힌 칸의 삼각형은 이름과 나란하다, [[99-test-list#^t-packages-editor-src-dom-overlay-test-ts|T-1321]] 이름이 여러 줄이어도 첫 줄에 둔다, [[99-test-list#^t-packages-editor-src-dom-overlay-test-ts|T-1322]] 이름 띠의 삼각형은 띠의 가운데에 그대로 둔다 (단위, `packages/editor/src/dom/overlay.test.ts`)

## BUG-18

- **찾은 사람:** 메인테이너(2026-11-21: "로컬서버에서 실행하고 있는데, 보기만 하는 중이라는 우상단 메시지가 나오고 편집가능으로 갈 방법이 없습니다." 탭을 하나만 남기니 편집이 됨)
- **원인:** 웹 앱은 한 문서를 한 탭에서만 편집한다(탭 잠금, `apps/web/src/shell/tab-lock.ts`). 잠긴 탭에는 "다른 탭에서 이 파일을 편집하고 있습니다. 이 탭은 보기만 합니다."를 알리지만 상태 줄의 알림이라 곧 사라지고, 그 뒤에는 까닭 없는 "보기만 하는 중"만 남는다
- **고친 곳:** 셸이 편집기에 보기만 하는 까닭을 알림. `EditorHandle.open`의 `readOnlyReason`과 `setReadOnly(readOnly, reason)`(`'otherTab'`), `DocStatus.readOnlyReason`(`packages/editor/src/contracts.ts`, `apps/web/src/editor-contract.ts`, `create-editor.ts`). 웹 셸(`web-shell.ts`)은 `switchTo`와 `start`에서 잠금을 못 얻으면 이 까닭을 넘기고, 잠금을 되찾으면 지움. 메뉴 줄 우상단 라벨(`ui/menu-bar.tsx`)은 까닭이 `otherTab`이면 "보기만 하는 중 · 다른 탭에서 편집 중"과 "그 탭을 닫으면 여기서 편집할 수 있습니다." 툴팁을 보임(`ui/messages.ts`의 `status.readOnly.otherTab`, 영어 · 한국어). 공유 링크 보기와 그 밖의 보기만 하는 경우는 그대로
- **회귀 테스트:** T-0727 까닭을 넘기고 잠금을 되찾으면 지운다, T-0896 공유 링크의 보기에는 까닭이 없다 (단위, `apps/web/src/shell/web-shell.test.ts`), T-1447 까닭이 있으면 라벨과 툴팁이 달라진다 (단위, `packages/editor/src/ui/editor-app.test.tsx`)

## BUG-19

- **찾은 사람:** 메인테이너(2026-11-21, inbox: 두꺼운 외곽선이 보인다는 신고와 스크린숏 `chronicles/sessions/assets/2026-11-21-thick-outline-*.png`, 이튿날 110%에서 재현한 `chronicles/sessions/assets/2026-11-22-thick-outline-zoom-110.png`)
- **원인:** 편집 화면은 저장 SVG를 CSS `scale`(배율)로 키우고 그 위에 `devicePixelRatio`가 곱해진다. 사각형은 `shape-rendering="crispEdges"`라 브라우저가 선의 양쪽 가장자리를 장치 픽셀로 반올림하는데, 1px 선이 110%에서는 1.1 장치 픽셀이라 놓인 자리에 따라 1px도 되고 2px도 된다(배율 1.1에서 가로선의 약 1/3이 2px)
- **고친 곳:** 화면에서만, 크리스프 사각형과 가로세로로만 이은 채우지 않은 경로(Case 갈래 선, 호출 막대)의 `stroke-width`를 `max(1, round(굵기 × 배율)) / 배율`(배율 = 줌 × `devicePixelRatio`)로 바꿔 언제나 정수 장치 픽셀이 되게 함(`packages/editor/src/dom/crisp-lines.ts`, `canvas-view.ts`). 빗금과 곡선은 안티앨리어싱 그대로. 그림을 다시 그리거나 줌 · `devicePixelRatio`가 바뀌면 다시 맞춤. 저장하는 `.ns.svg`의 바이트는 그대로 → [[09-visual-design#9.2 배율과 출력]]. 커밋 70deffa
- **회귀 테스트:** [[99-test-list#^t-packages-editor-src-dom-crisp-lines-test-ts|T-1480]], T-1481, T-1483 (단위, `packages/editor/src/dom/crisp-lines.test.ts`), T-1482 (단위, `packages/editor/src/dom/canvas-view.test.ts`)

## BUG-20

- **찾은 사람:** Claude(2026-11-29, 조작 규칙의 블록 설명 그림을 찍는 회의실이 발견)
- **증상의 자세한 모습:** [[03-block-rules#Event 헤더]]는 이름이 중복된 헤더가 든 파일(다른 도구나 손으로 수정한 파일)을 열면 "중복된 헤더에 표시를 붙여 이름이 중복된다고 알린다"고 하는데, 앱은 표시도 알림도 없이 엽니다. [[01-model]]과 [[03-editor]](오버레이 레이어의 "이름이 중복된 헤더의 표시")에도 표시가 있다고 적혀 있습니다. 메인테이너가 결함으로 기록하고 문서는 그대로 두기로 정했습니다(2026-11-29). 표시의 모양은 [[09-visual-design]]의 미결정이었습니다
- **원인:** 표시와 알림을 구현하지 않음(2026-12-30 앱에서 재현함). 사유 코드 `duplicateHeadName`은 편집을 거절할 때만 쓰이고(`packages/core/src/commands/diagram.ts`, `packages/editor/src/session/text-editing.ts`), 오버레이(`packages/editor/src/dom/overlay.ts`)에는 중복된 헤더의 표시가 없습니다
- **고친 곳:** 2026-12-30. 세션이 중복된 이름을 찾아 경고를 내고(`packages/editor/src/session/session.ts`의 `checkNames`), 오버레이가 그 헤더들에 표시를 그린다(`packages/editor/src/dom/name-mark.ts`). 모양은 시안 M127로 정함 → [[ux-decisions#DN1. 이름이 중복된 헤더의 표시|DN1]]. 중복의 기준은 문서의 언어를 따름 → [[0068-duplicate-name-by-language|ADR-0068]]
- **회귀 테스트:** T-3982 ~ T-3986(`packages/editor/src/session/same-names.test.ts`), T-3987 ~ T-3989(`packages/editor/src/dom/name-mark.test.ts`)

## BUG-21

- **찾은 사람:** Claude(2026-11-29, 조작 규칙 추상화 3단계의 스파이크 → [[2026-11-29-06-stage3-field-and-commit-spike#스파이크가 드러낸 것]])
- **증상의 자세한 모습:** 본문 `[A, B, C, D]`에서 `B` · `C`를 접기 영역으로 만들고(접힘) `A`를 삭제하면 접힌 칸이 아니라 그 안의 `B`가 선택됩니다. 화면에는 선택한 것이 보이지 않고, 삭제를 한 번 더 하면 보이지 않는 `B`가 삭제됩니다. 잘라내기, 영역 뒤의 블록 삭제, 첫 블록이 접힌 영역에 든 다이어그램 앞의 다이어그램 삭제도 같습니다
- **원인:** 삭제한 뒤의 선택(`packages/editor/src/commands/command-helpers.ts`)이 모델의 시퀀스에서 다음 · 앞 블록을 구하고 접기 영역을 보지 않았습니다. 접힌 컨테이너는 블록 하나처럼 선택한다는 규칙(T2)에 어긋납니다
- **고친 곳:** `afterDelete`가 삭제한 뒤의 문서로 컨테이너 트리를 만들어, 선택할 블록이 접힌 접기 영역 안에 있으면 가장 바깥의 접힌 영역을 선택합니다(`selectDrawn`). 삭제 · 잘라내기 · 다이어그램 삭제 · 풀기(나온 블록이 없을 때)에 함께 적용됩니다
- **회귀 테스트:** [[99-test-list#^t-packages-editor-src-commands-delete-selection-test-ts|T-2426]], [[99-test-list#^t-packages-editor-src-commands-delete-selection-test-ts|T-2427]], [[99-test-list#^t-packages-editor-src-commands-delete-selection-test-ts|T-2428]], [[99-test-list#^t-packages-editor-src-commands-delete-selection-test-ts|T-2429]], [[99-test-list#^t-packages-editor-src-commands-delete-selection-test-ts|T-2430]], [[99-test-list#^t-packages-editor-src-commands-delete-selection-test-ts|T-2431]], [[99-test-list#^t-packages-editor-src-commands-delete-selection-test-ts|T-2432]] (단위, `packages/editor/src/commands/delete-selection.test.ts`)

## BUG-22

- **찾은 사람:** Claude(2026-11-29, 조작 규칙 추상화 1-7의 차등 테스트. 3단계의 차등 테스트에서도 같은 예외가 남)
- **원인:** 남은 본문이 빈 블록 하나뿐이면 다이어그램이 제거되는데(불변식 7), 삭제한 뒤에 선택할 블록을 그 빈 블록으로 정해 두어 선택을 만들 때 예외(`No block …`)가 났습니다. 같은 까닭으로 본문이 빈 제어 블록과 빈 블록만 있는 다이어그램에서 풀기도 실패했습니다
- **고친 곳:** `afterDelete`가 명령의 결과에 그 다이어그램이 없으면 옆 다이어그램(그려진 순서로 다음, 없으면 앞)의 헤더를, 헤더가 없으면 첫 블록을 선택합니다 → [[ux-decisions#DS1. 삭제로 다이어그램이 사라지면 옆 다이어그램을 선택한다|DS1]]. 예외 없이 선택만 없어지던 두 경우(하나뿐인 블록의 삭제, 하나뿐인 빈 제어 블록의 풀기)도 같습니다. 풀기는 나온 블록이 다이어그램과 함께 없어지면 "나온 블록이 없음"으로 봅니다(`insert-wrap-commands.ts`)
- **회귀 테스트:** [[99-test-list#^t-packages-editor-src-commands-delete-selection-test-ts|T-2433]], [[99-test-list#^t-packages-editor-src-commands-delete-selection-test-ts|T-2434]], [[99-test-list#^t-packages-editor-src-commands-delete-selection-test-ts|T-2435]], [[99-test-list#^t-packages-editor-src-commands-delete-selection-test-ts|T-2436]], [[99-test-list#^t-packages-editor-src-commands-delete-selection-test-ts|T-2437]], [[99-test-list#^t-packages-editor-src-commands-delete-selection-test-ts|T-2438]] (단위, `packages/editor/src/commands/delete-selection.test.ts`)

## BUG-23

- **찾은 사람:** Claude(2026-12-03, 사용법의 마우스판 힙 정렬 동영상을 다시 찍는 회의실이 키보드판의 차례를 드래그로 옮기다 발견). 메인테이너: "If가 While 같은 제어 블록 안 본문의 마지막 블록이면 그 바로 뒤에 놓을 마우스 자리가 없는 것 뿐만 아니라 제어 블록 아니 아니더라도 그런 것 같습니다. 결함으로 등록해주세요."
- **증상의 자세한 모습:** While `True`의 본문이 `largest = i`, `l, r = …`, If `l < n and …`(참 분기 `largest = l`, 거짓 분기 `∅`)일 때, 툴바의 If 아이콘을 끌어 첫 If의 바로 뒤(While 본문의 끝)에 놓을 수 없습니다. If의 아래 가장자리를 가리키면 참 쪽은 `largest = l`의 뒤(참 분기 안)가 되고, 거짓 쪽은 빈 블록을 바꿉니다. 키보드(`Ctrl`+`↑`로 If에 올라가 `a` `i`)와 마우스의 "If를 클릭해 고르고 툴바 아이콘 클릭"으로는 됩니다. 다이어그램 본문의 끝은 다이어그램 바로 아래 띠로 놓을 수 있지만([[ux-decisions#DE1. 본문의 맨 앞 · 맨 끝에 놓기|DE1]]), 제어 블록 안 본문 · 분기의 끝에는 그런 자리가 없습니다. 메인테이너는 제어 블록 안이 아닐 때도 그런 것 같다고 했습니다. 어디까지인지(Case, 분기 안의 마지막 블록, While · For가 마지막일 때, 접기 영역 안 등)는 고칠 때 앱에서 재현해 정합니다
- **원인:** 드롭 위치는 포인터 아래의 가장 안쪽 블록과 그 위 · 아래 8px 띠로 정합니다(`packages/editor/src/input/drop.ts`의 `zoneAt` · `zoneOf`). If · Case의 아래 가장자리는 분기 안의 블록이라 "If의 뒤"를 가리킬 띠가 없습니다. 다이어그램의 끝(DE1)과 접기 영역의 가장자리([[ux-decisions#DF1. 접기 영역 곁에 놓기|DF1]])는 따로 띠를 두었지만 제어 블록 안 본문의 끝은 두지 않았습니다(코드로 확인, 앱에서 재현하지는 않음)
- **범위(고치며 코드로 확인):** If만이 아니라 아래 띠가 없는 제어 블록 모두(If · Case · While · For)가 본문 · 분기의 마지막이면 같습니다. 제어 블록 안이 아닌 다이어그램 본문의 끝은 [[ux-decisions#DE1. 본문의 맨 앞 · 맨 끝에 놓기|DE1]]로 이미 놓을 수 있었고, Do-While · 무한 반복 · 병렬 처리는 아래 띠가 있어 그 띠의 아래 8px로 놓을 수 있었습니다
- **고친 곳:** 아랫선이 겹친 끝마다 아래 8px 히트 영역을 아래에서 위로 쌓습니다(맨 아래가 가장 바깥 제어 블록의 뒤) → [[ux-decisions#DE2. 아랫선이 겹친 끝에 놓기|DE2]], 시안 M98. `packages/editor/src/input/drop.ts`의 `endStackOf`
- **회귀 테스트:** [[99-test-list#^t-packages-editor-src-input-drop-control-ends-test-ts|T-2473]] ~ [[99-test-list#^t-packages-editor-src-input-drop-control-ends-test-ts|T-2478]] (단위, `packages/editor/src/input/drop-control-ends.test.ts`)

## BUG-24

- **찾은 사람:** 메인테이너(2026-12-03): "결함등록: 다이어그램의 마지막 블록이 빈 처리블록일 경우, 다이어그램 마지막으로 드래그드롭이 막힘"
- **증상의 자세한 모습(메인테이너의 재현 영상 `C:\Videos\금지커서조건.mp4`):** 헤더 없는 다이어그램의 본문이 `123`, 빈 처리 블록(`∅`)일 때 툴바의 처리 아이콘을 끌어 다이어그램 아래쪽으로 가져갑니다. 빈 블록 위와 그 바로 아래는 빈 블록에 테두리가 그려지고(바꾸기), 조금 더 내려 다이어그램을 감싼 흰 카드의 아래 여백에 가면 금지 커서(⊘)가 나와 놓을 수 없습니다. 어느 자리에서도 "본문의 맨 끝(빈 블록 뒤)"을 뜻하는 가로줄이 보이지 않습니다
- **원인:** 둘이 겹칩니다. ① 빈 블록은 전체가 "빈 블록 위"라 그 아래 8px에도 "뒤"가 없고, 다이어그램 바로 아래 12px([[ux-decisions#DE1. 본문의 맨 앞 · 맨 끝에 놓기|DE1]])의 자리도 `placeAtEnd`(`packages/editor/src/model/tree-place.ts`)가 `besideEmpty: false`라 빈 블록을 바꿉니다. [[ux-decisions#TG4. 빈 블록만 묶은 접기 영역의 곁도 영역의 밖|TG4]]는 "빈 블록은 교체"를 그 빈 블록을 선택했거나 그 위에 드롭한 때로 한정하고, DE1은 빈 블록 자리에 놓는 것을 "본문이 비면"으로만 적어 코드와 어긋납니다. ② 본문 끝의 띠는 12px뿐이라 흰 카드의 아래 여백(그보다 넓음)은 띠 밖이고 금지입니다. 마지막 블록이 빈 블록이 아니면 그 블록의 아래 8px가 "뒤"라 막힌 느낌이 없지만, 빈 블록이면 끝에 놓을 자리가 아예 없어 막힙니다
- **고친 곳:** 본문의 맨 끝은 마지막 빈 블록을 남기고 그 뒤(본문이 빈 블록 하나뿐이면 그 자리), 선택 없는 삽입 · 붙여넣기도 같음. 다이어그램 아래의 히트 영역은 종이 여백 24px(아래에 다이어그램이 있으면 간격의 위 반) → [[ux-decisions#DE3. 마지막 블록이 빈 블록일 때의 맨 끝|DE3]], 시안 M99. `packages/editor/src/model/tree-place.ts`의 `placeAtEnd`, `packages/editor/src/input/drop.ts`의 `bodyEndBand` · `endBandOf`
- **회귀 테스트:** [[99-test-list#^t-packages-editor-src-input-drop-empty-end-test-ts|T-2479]] ~ [[99-test-list#^t-packages-editor-src-input-drop-empty-end-test-ts|T-2483]] (단위, `packages/editor/src/input/drop-empty-end.test.ts`)

## BUG-25

- **찾은 사람:** Claude(2026-12-03, 사용법의 마우스판 동영상을 다시 찍는 회의실이 녹화 스크립트에서 발견, 상황실이 넘김)
- **증상의 자세한 모습:** If가 다른 If의 분기 끝일 때(아랫선이 둘 겹침) 새 If의 참 분기 `∅` 글자(블록 한가운데 바로 아래)를 겨누어 처리 블록을 놓으면 `∅`를 바꾸지 않고 새 If 뒤에 들어갑니다. 스크립트는 `∅`의 위쪽 30%에 놓아 피했습니다
- **원인:** [[ux-decisions#DE2. 아랫선이 겹친 끝에 놓기|DE2]]를 만들며 Claude가 정한 세부. 겹은 블록의 위 8px를 남기고 들어가는 만큼 두므로 32px `∅`에 셋까지 들어가, 겹이 둘이면 `∅`의 아래 반, 셋이면 위 8px 말고 모두가 "뒤" 칸이었습니다. 다른 블록은 위 8px가 "앞", 가운데가 "감싸기"라 드물지만, `∅`는 가운데를 겨누는 게 보통입니다
- **고친 곳:** `∅`의 겹은 아래 8px 하나(가장 안쪽 제어 블록의 뒤)만 → [[ux-decisions#DE4. 빈 블록 위의 겹은 아래 8px 하나|DE4]], 시안 M100. `packages/editor/src/input/drop.ts`의 `endStackOf`
- **회귀 테스트:** [[99-test-list#^t-packages-editor-src-input-drop-control-ends-test-ts|T-2484]] (단위, `packages/editor/src/input/drop-control-ends.test.ts`)

## BUG-26

- **찾은 사람:** Claude(2026-11-29, 그림 회의실이 사용법 그림을 캡처하다 봄. 메인테이너가 상황실에 넘기라고 함). 클라우드 회의실이 2026-12-05 고침([[dr-0026-cloud-for-settled-work|DR-0026]] ④의 첫 시험)
- **증상의 자세한 모습:** 이름을 끼워 넣는 한국어 알림이 "을(를)" · "이(가)" · "은(는)"을 고르지 않고 그대로 보임. 재귀 Method를 펴 보면 "재귀을(를) 3번째 폈습니다. …", 파일 이름 알림은 "“a”이(가) 손상되어 …"
- **원인:** 알림 글에 두 형태를 함께 적어 두고(`{name}을(를)`), 글을 채우는 네 곳(`packages/core`의 `drawingMessage`, `packages/editor`의 `formatMessage` · `uiMessage`, `apps/web`의 `shellMessage` · `perfMessage`)이 `{name}`만 바꾸고 조사는 그대로 두었습니다. 조사 쌍이 든 한국어 문구는 편집기 5곳(접기 영역 3 · 재귀 펴 보기 · Method 지움), 웹 셸 12곳, 성능 측정 1곳
- **범위(같은 패턴):** 위 18곳의 `을(를)` · `이(가)` · `은(는)`. `와(과)` · `으로(로)`는 쓰이는 곳이 아직 없지만 같은 함수가 고름
- **고친 곳:** 채우는 일을 `packages/core/src/i18n/fill-placeholders.ts`의 `fillPlaceholders` 하나로 모아 네 곳이 모두 부릅니다. `{name}` 바로 뒤(닫는 따옴표 · 괄호 뒤까지)에 오는 조사 쌍을 이름의 마지막 소리로 고릅니다. 규칙: 한글은 받침 유무(으로(로)는 ㄹ 받침도 "로"), 숫자는 우리말 읽기(0 영 · 1 일 · 3 삼 · 6 육 · 7 칠 · 8 팔은 받침 있음, 1 · 8은 ㄹ 받침), 영문은 글자 이름의 우리말 읽기(L 엘 · M 엠 · N 엔 · R 알만 받침 있음, 그 밖은 받침 없음). 끝의 `_` · `!` 같은 기호는 건너뜀. 값이 없으면 글 그대로. 영문 이름의 실제 발음(예: sum 썸 → 받침 있음은 우연히 일치)은 따지지 않음
- **회귀 테스트:** T-2631 ~ T-2637(단위, `packages/core/src/i18n/fill-placeholders.test.ts`), T-2638 · T-2639(단위, `packages/editor/src/i18n/messages.test.ts`), T-2640(단위, `apps/web/src/shell/messages.test.ts`)

## BUG-27

- **찾은 사람:** Claude(2026-12-26, 테스트 정비 중 편집기 단위의 일회용 테스트로 재현). 실제 브라우저에서 사용자가 겪은 보고는 없음
- **원인:** 저장은 문서를 파일 내용으로 만든 뒤(글꼴을 받고 서브셋을 만드는 동안 기다림)에야 쓸 곳을 정했습니다. 기다리는 사이에 다른 문서를 열면 앞 문서의 내용을 새 문서의 파일에 쓰고, 새 문서를 저장됨으로 다뤘습니다. 수동 저장 · 자동 저장 · 다른 이름으로 저장 · 브라우저 문서가 모두 이 길을 지납니다
- **범위(같은 뿌리로 찾아 함께 고친 것):**
	- 웹 셸은 문서를 바꿀 때 탭 잠금의 응답(최대 150ms)을 기다리는 동안 이미 새 문서의 자리를 가리켰습니다. 그 사이 앞 문서를 편집하면 백업이 앞 내용에 새 파일의 핸들을 달고 남아, 복원해 저장하면 새 파일을 덮어쓸 수 있었습니다
	- 앞 문서의 저장이 늦게 끝나면 지금 연 문서의 백업 타이머를 취소하고, 다른 이름으로 저장이었으면 탭 잠금도 앞 문서로 옮겼습니다. 저장을 시작한 뒤 앞 문서에 더한 편집의 백업은 지웠습니다
	- 문서를 바꾸지 않아도, 저장하는 사이에 더한 편집은 다음 편집 때까지 백업이 없었습니다
	- 새 문서를 "저장"하고 다른 문서를 열 때, 새 문서의 탭 잠금이 먼저 저장한 파일로 되돌아갔습니다. 연 문서를 다른 탭에서도 편집할 수 있었습니다
	- 읽을 수 없는 백업을 복원하려 하면 셸만 새 문서로 넘어가, 화면에 남은 앞 문서의 백업이 새 문서의 키로 들어갔습니다
	- 편집하고 0.5초 안에 같은 파일을 다시 열면 그 편집을 복원할지 묻지 않았습니다
	- Obsidian: 저장이 끝나기 전에 탭이 다른 파일로 바뀌면 그 파일에 썼습니다(편집 없이 `Ctrl`+`S`를 누른 직후. 편집이 있으면 탭이 저장을 기다림)
- **E2E T-0002 · T-0022:** 가끔 빈 문서가 저장되던 원인으로 봅니다. 두 테스트는 "새로"를 클릭한 뒤 새 문서가 보이기를 기다리지 않아, 화면에 남은 앞 그림을 다시 연 그림으로 보고 `Ctrl`+`S`를 누를 수 있었습니다. 그때가 빈 새 문서가 보이는 순간이면 빈 문서가 다시 연 파일에 써집니다. 이 순서를 T-3547로 재현했습니다(브라우저에서 흔들린 실행 자체를 잡은 것은 아님). 두 테스트도 새 문서를 기다리게 고쳤습니다
- **고친 곳:** `packages/editor/src/create-editor.ts`의 `writeShown`(내용과 쓸 곳을 함께 잡음), `apps/web/src/shell/opening.ts`의 `switchTo`(셸과 편집기를 한 번에 바꿈), `apps/web/src/shell/status.ts`의 `onWritten` · `settleLeftBackup` · `autosaveOnce`, `tab-lock.ts`의 `rename`, `browser-documents.ts`의 `writeBrowser`(저장 중에 삭제한 브라우저 문서를 되살리지 않음), `apps/obsidian/src/ns-view.ts`(언제나 자기 파일에 씀) → [[03-editor#6.3 자동 저장과 로컬 백업은 셸이 담당한다]], [[06-web#2. 로컬 백업과 자동 저장]]
- **회귀 테스트:** T-3537 · T-3539(단위, `packages/editor/src/create-editor.test.ts`), T-3538(단위, `apps/obsidian/src/ns-view.test.ts`), T-3541 ~ T-3547 · T-3590 ~ T-3594(진짜 편집기와 웹 셸, `apps/web/src/shell/leaving-while-saving.test.ts`)

## BUG-28

- **찾은 사람:** Claude(2026-12-26, UX 문서와 코드의 대조, `diary/assets/2026-12-26-ux-docs-mismatch-list.md`의 C1). 어떻게 할지는 메인테이너가 정함 → [[ux-decisions#UM2. 문서와 코드를 대조하며 나온 물음 여덟|UM2]]
- **원인:** 편집하기는 주소창의 링크를 지우는데, 문서는 첫 편집 전까지 저장됨으로 남아 로컬 백업이 없었습니다. 같은 까닭으로 다른 문서를 열 때 확인도 요청하지 않았습니다
- **고친 곳:** 편집하기를 클릭하면 바로 저장 안 됨으로 하고 로컬 백업을 씁니다. `apps/web/src/shell/share-view.ts`의 `startEditing`, `EditorHandle.markUnsaved`. 보기 모드에서 이미 다른 이름으로 저장한 문서는 그대로 저장됨입니다
- **회귀 테스트:** T-3540(단위, `packages/editor/src/create-editor.test.ts`), T-3548 · T-3549 · T-3595(진짜 편집기와 웹 셸, `apps/web/src/shell/leaving-while-saving.test.ts`)

## BUG-29

- **찾은 사람:** Claude(2026-12-26, UX 문서와 코드를 대조하며 코드를 읽어 찾음. 목록 `diary/assets/2026-12-26-ux-docs-mismatch-list.md`의 C3)
- **원인:** 범위를 넓히는 함수(`packages/editor/src/state/selection.ts`의 `extendBy` · `extendTo`)가 모델의 시퀀스를 블록 하나씩 옮기고 접기 영역을 보지 않았습니다. 접힌 컨테이너는 블록 하나처럼 다룬다는 규칙(T2)에 어긋납니다
- **고친 곳:** 컨테이너 트리로 다시 써서(`packages/editor/src/navigation/extend-selection.ts`) 접힌 접기 영역을 한 칸으로 셉니다. 접기 영역을 선택한 채 넓히는 것([[ux-decisions#UM2. 문서와 코드를 대조하며 나온 물음 여덟|UM2]]의 C4)도 같은 함수입니다. 같은 까닭의 둘도 고쳤습니다(고친 코드를 검토하다 찾음): 접힌 칸에서 범위 선택(`v`)을 마치면 그 안의 보이지 않는 블록 하나가 선택되던 것(`session/key-reader.ts`), 범위에 든 접힌 칸을 끌거나 오른쪽 클릭하면 범위가 풀리던 것(`dom/canvas-input.ts`)
- **회귀 테스트:** [[99-test-list#^t-packages-editor-src-navigation-extend-selection-test-ts|T-3550]] ~ [[99-test-list#^t-packages-editor-src-navigation-extend-selection-test-ts|T-3557]](단위, `packages/editor/src/navigation/extend-selection.test.ts`), [[99-test-list#^t-packages-editor-src-navigation-extend-selection-test-ts|T-3576]](단위, 같은 파일), [[99-test-list#^t-packages-editor-src-dom-range-with-region-test-ts|T-3583]](단위, `packages/editor/src/dom/range-with-region.test.ts`)

## BUG-30

- **찾은 사람:** Claude(2026-12-26, UX 문서와 코드를 대조하며 코드를 읽어 찾음. 목록 `diary/assets/2026-12-26-ux-docs-mismatch-list.md`의 C5)
- **원인:** 드래그를 시작하는 조건(`packages/editor/src/dom/canvas-input.ts`)이 보기 모드이면 그냥 지나갔습니다
- **고친 곳:** 보기 모드에서 끌 수 있는 것(블록 · 접기 영역 · 접힌 줄)을 4px 넘게 끌면 드래그를 시작하지 않고 `reason.readOnly`를 한 번 알립니다. 편집할 수 있는 문서이면 보기 막대가 그 알림을 편집하기 안내로 바꿔 보입니다
- **회귀 테스트:** [[99-test-list#^t-packages-editor-src-dom-view-mode-drag-test-ts|T-3569]](단위, `packages/editor/src/dom/view-mode-drag.test.ts`)

## BUG-31

- **찾은 사람:** Claude(2026-12-26, UX 문서와 코드를 대조하며 코드를 읽어 찾음. 목록 `diary/assets/2026-12-26-ux-docs-mismatch-list.md`의 C9)
- **원인:** 새 Method의 이름 입력을 마친 뒤의 선택을 정하는 값(`extracted`)을 블록을 빈 곳에 놓을 때만 넘기고 호출 아이콘에서는 넘기지 않았습니다(`packages/editor/src/commands/call-commands.ts`의 `putCallInNewMethod`)
- **고친 곳:** 호출 블록의 id를 넘겨, 이름 입력을 마치면 새 Method 안의 호출 블록을 선택합니다(XM4)
- **회귀 테스트:** [[99-test-list#^t-packages-editor-src-commands-call-icon-test-ts|T-3563]](단위, `packages/editor/src/commands/call-icon.test.ts`)

## BUG-32

- **찾은 사람:** Claude(2026-12-26, UX 문서와 코드를 대조하며 코드를 읽어 찾음. 목록 `diary/assets/2026-12-26-ux-docs-mismatch-list.md`의 C10)
- **원인:** 펴 보인 곳의 접기 영역은 Method에서 복사한 그 위치의 것이라 id가 다른데, 문서 전체에서 같은 id를 찾았습니다(`goToTarget`)
- **고친 곳:** Method의 시퀀스에서 같은 블록을 묶은 접기 영역을 찾아 선택하고, 없으면(펴 보인 곳에서만 만든 영역) 그 블록들을 범위로 선택합니다. Method에서 그것이 접힌 것 안에 있으면 그 접힌 칸을 선택합니다
- **회귀 테스트:** [[99-test-list#^t-packages-editor-src-commands-call-commands-test-ts|T-3564]](단위, `packages/editor/src/commands/call-commands.test.ts`), [[99-test-list#^t-packages-editor-src-commands-call-commands-test-ts|T-3580]](단위, 같은 파일)

## BUG-33

- **찾은 사람:** Claude(2026-12-26, UX 문서와 코드를 대조하며 코드를 읽어 찾음. 목록 `diary/assets/2026-12-26-ux-docs-mismatch-list.md`의 C14)
- **원인:** 좌우 이동의 `when`이 분기 안에 있는지만 보고, 실행한 뒤에야 거절했습니다(`packages/editor/src/commands/cursor-commands.ts`)
- **고친 곳:** 옮길 분기가 default · finally이면 `when`이 그 이유를 답해 메뉴가 비활성이고 툴팁에 이유가 나옵니다. 처음 찾은 finally의 좌우 이동뿐 아니라 default도 같습니다
- **회귀 테스트:** [[99-test-list#^t-packages-editor-src-try-block-test-ts|T-3561]](단위, `packages/editor/src/try-block.test.ts`), [[99-test-list#^t-packages-editor-src-commands-editor-commands-test-ts|T-0558]](단위, `packages/editor/src/commands/editor-commands.test.ts`)

## BUG-34

- **찾은 사람:** Claude(2026-12-26, UX 문서와 코드를 대조하며 코드를 읽어 찾음. 목록 `diary/assets/2026-12-26-ux-docs-mismatch-list.md`의 C21)
- **원인:** Method를 잃은 호출 블록에 헤더의 이름만 남기고, 헤더에 빈 괄호를 적었는지는 버렸습니다(`packages/core/src/commands/diagram.ts`의 `nameCalls`). 다른 문서에 붙여 넣을 때도 같습니다
- **고친 곳:** 보이던 이름에 `()`까지 남깁니다(`packages/core/src/model/head.ts`의 `writtenName`). 나중에 인자를 적으면 빈 괄호 대신 들어가고, Method 만들기는 `()` 유무와 관계없이 같은 이름으로 봅니다. 파일 형식은 그대로입니다
- **회귀 테스트:** [[99-test-list#^t-packages-core-src-commands-diagram-test-ts|T-3566]] · [[99-test-list#^t-packages-core-src-commands-diagram-test-ts|T-3567]](단위, `packages/core/src/commands/diagram.test.ts`), [[99-test-list#^t-packages-core-src-commands-inline-test-ts|T-3568]](단위, `packages/core/src/commands/inline.test.ts`), [[99-test-list#^t-packages-core-src-commands-diagram-test-ts|T-3582]](단위, `packages/core/src/commands/diagram.test.ts`), [[99-test-list#^t-packages-editor-src-commands-call-commands-test-ts|T-3581]](단위, `packages/editor/src/commands/call-commands.test.ts`)

## BUG-35

- **찾은 사람:** Claude(2026-12-26, UX 문서와 코드를 대조하며 코드를 읽어 찾음. 목록 `diary/assets/2026-12-26-ux-docs-mismatch-list.md`의 C22)
- **원인:** 이름이 비었는지를 명령의 `when`이 보지 않고, core의 헤더 이름 거절(`emptyHeadName`)이 그대로 나왔습니다
- **고친 곳:** `when`이 `reason.noCallName`을 답합니다(메뉴 비활성, 키로 누르면 "호출할 이름이 비어 있어 Method를 만들 수 없습니다. 이름을 먼저 입력하세요."). 이름 호출에서 Method를 만드는 "호출하는 Method로 가기"도 같습니다
- **회귀 테스트:** [[99-test-list#^t-packages-editor-src-commands-call-commands-test-ts|T-3565]](단위, `packages/editor/src/commands/call-commands.test.ts`)

## BUG-38

- **찾은 사람:** Claude(2026-12-26, [[#BUG-27]]의 고침을 검토하던 에이전트가 일회용 테스트로 재현). 실제 브라우저에서 사용자가 겪은 보고는 없음
- **원인:** 이름 바꾸기는 새 이름을 묻기 전에 읽은 문서를 통째로 다시 썼습니다. 이름을 적는 사이에 자동 저장이 새 내용을 쓰면 옛 내용이 그것을 덮었고, 화면은 저장됨이라 알 수 없었습니다
- **고친 곳:** 저장소에서 이름만 한 트랜잭션에서 바꿉니다(`apps/web/src/storage/browser-db.ts`의 `renameDocument`). 지금 연 문서면 그보다 먼저 새 이름을 쓰게 해, 겹친 저장이 옛 이름을 되돌리지 않습니다(`browser-documents.ts`의 `renameBrowserDocument`, 저장이 끝날 때는 `web-document-store.ts`의 `#writeBrowser`). 묻는 사이에 삭제된 문서는 되살리지 않습니다 → [[06-web#1.3 브라우저 문서]]
- **회귀 테스트:** T-3596(진짜 편집기와 웹 셸, `apps/web/src/shell/leaving-while-saving.test.ts`), T-3599(단위, `apps/web/src/storage/browser-db.test.ts`)

## BUG-39

- **찾은 사람:** Claude(2026-12-26, [[#BUG-27]]의 고침을 검토하던 에이전트가 일회용 테스트로 재현). 실제 브라우저에서 사용자가 겪은 보고는 없음
- **원인:** 편집기의 모달은 한 번에 하나라 새 모달이 앞 모달을 취소합니다. `confirm`은 이것과 사용자가 고른 "버리기"를 모두 `false`로 돌려주어, 셸이 답을 받지 못한 물음에도 로컬 백업을 지웠습니다. 편집기가 닫힐 때도 같았습니다. `Esc`와 닫기 버튼도 "버리기"와 같았는데, 이것은 그렇게 만든 동작이라 메인테이너가 새로 정했습니다 → [[ux-decisions#US2. “복원할까요?”를 답하지 않고 닫을 때|US2]]
- **고친 곳:** `confirm`이 답을 받지 못하면 `null`을 돌려줍니다(`packages/editor/src/create-editor.ts`). 셸은 그때 아무것도 열지 않고 백업을 남겨 다음에 다시 묻습니다. 문서를 열 때(`opening.ts`의 `openText`)와 시작할 때(`web-shell.ts`의 `restoreLastBackup`) 모두입니다 → [[06-web#2. 로컬 백업과 자동 저장]]
- **회귀 테스트:** T-0373(단위, `packages/editor/src/create-editor.test.ts`), T-0314(`packages/editor/src/ui/editor-app.test.tsx`), T-3597 · T-3598(진짜 편집기와 웹 셸, `apps/web/src/shell/leaving-while-saving.test.ts`)

## BUG-40

- **찾은 사람:** 메인테이너(2026-12-29, inbox: "편집에서 예제를 불어오면 새로운 .ns.svg로 열림. 편집기를 닫았을 때 사용자는 편집한 것을 잃어버렸다고 당황 할 듯")
- **원인:** 그린 것이 있는 탭에서 예제를 고르면 말없이 같은 폴더의 새 파일로 새 탭에 열었습니다. 편집은 그 파일에 저장되지만 노트가 보이는 파일은 그대로이고, 어디에 저장됐는지 알리는 것도 없었습니다. 고치지 않은 예제도 그린 것으로 다뤄, 예제를 둘러보면 고를 때마다 파일이 하나씩 생겼습니다
- **고친 곳:** 그린 것이 있으면 "이 그림 바꾸기" · "새 파일로 열기" · "취소"를 묻습니다. 빈 파일이나 연 뒤 고치지 않은 예제는 묻지 않고 그 파일에서 바꿉니다(`apps/obsidian/src/ns-view.ts`의 `openExample`). 첫 예제를 저장하는 동안 고른 다음 예제도 빠뜨리지 않고 씁니다. 메인테이너가 2026-12-29에 정했습니다
- **회귀 테스트:** T-3518, T-3754, T-3755, T-3756 (단위, `apps/obsidian/src/ns-view.test.ts`)

## BUG-41

- **찾은 사람:** Claude(2026-12-28, Obsidian 1.16.2). 2026-12-29에 같은 판에서 다시 재현하면서 피커의 화살표 키도 듣지 않는 것을 확인했습니다. 메뉴 바와 툴바의 목록은 테스트에서 재현했습니다
- **원인:** 새 창으로 옮긴 탭의 코드는 첫 창에서 실행되므로 전역 `document` · `window`는 첫 창의 것입니다. 메뉴가 바깥 누름과 `Esc`를 첫 창에서 듣고, 화살표 키로 옮길 자리도 첫 창의 `document.activeElement`에서 찾았습니다
- **고친 곳:** 메뉴가 자기 요소의 `ownerDocument`를 봅니다. 네 곳에 복사되어 있던 바깥 누름은 `usePressOutside`(`packages/editor/src/ui/press-outside.ts`) 하나로 모았습니다
- **회귀 테스트:** T-3780, T-3781, T-3782, T-3783, T-3784 (`packages/editor/src/ui/popout-window.test.tsx`)

## BUG-42

- **찾은 사람:** Claude(2026-12-26, 스크린숏을 찍다 발견)
- **원인:** Obsidian의 `button:not(.clickable-icon)`이 편집기의 `.ans-menu-button { background: none }` 같은 규칙보다 명시도가 높아 배경색을 칠합니다. 밝은 테마에서도 칠하지만 흰 바탕에 흰색이라 보이지 않았습니다
- **고친 곳:** 플러그인의 `styles.css`가 편집기 안에서 그 배경색의 CSS 변수(`--interactive-normal` · `--interactive-hover`)를 투명으로 바꿉니다. 배경을 직접 지우면 편집기의 호버 · 선택 배경까지 이기므로 변수를 바꿨습니다
- **회귀 테스트:** T-3785 (단위, `apps/obsidian/src/styles.test.ts`)

## BUG-43

- **찾은 사람:** Claude(2026-12-27, 테스트 정비에서 결함 후보로 찾음). 2026-12-29에 Obsidian 1.16.2에서 재현했습니다
- **원인:** Obsidian은 탭을 활성화할 때 전에 있던 포커스를 지우고 뷰의 `setEphemeralState({ focus: true })`로 포커스를 넘깁니다. 플러그인의 뷰는 이 메서드를 구현하지 않았고, 파일을 열 때 직접 준 포커스는 캔버스가 화면에 붙기 전이라 효과가 없었습니다. 이미 열린 그림을 노트에서 "Edit NS diagram"으로 열 때는 탭을 보이기만 하고 활성화하지 않았습니다
- **고친 곳:** 뷰가 `setEphemeralState`에서 캔버스에 포커스를 주고, 편집기를 바로(`flushSync`) 그립니다(`apps/obsidian/src/ns-view.ts`). 이미 열린 탭은 보인 뒤 활성화합니다(`main.ts`의 `openDiagram`)
- **회귀 테스트:** T-3787 (통합, `apps/obsidian/src/ns-view.test.ts`). 이미 열린 탭의 활성화는 `main.ts`가 Obsidian의 런타임에서만 돌아 테스트가 없고, 실제 Obsidian에서 확인했습니다

## BUG-44

- **찾은 사람:** Claude(2026-12-27, 테스트 정비에서 결함 후보로 찾음). 2026-12-29에 Obsidian 1.16.2에서 재현했습니다. 있던 파일을 덮어쓰지는 않았습니다
- **원인:** 볼트의 `DocumentStore`가 까닭을 화면에 보이는 `message`가 아니라 로그에만 남는 `detail`에 넣었습니다. 대소문자만 다른 이름은 볼트의 목록에서 찾지 못해, Windows에서 파일을 만들다 실패했습니다
- **고친 곳:** 이름 창이 까닭을 보이고 적은 이름을 그대로 둔 채 다시 묻습니다. 이름이 있는지는 디스크에 묻습니다(`apps/obsidian/src/ns-view.ts`의 `saveAs`). 처음에는 까닭을 상태 표시줄에 알렸으나, 눈에 띄지 않아 메인테이너가 2026-12-29에 이름 창으로 정했습니다
- **회귀 테스트:** T-3697, T-3786 (통합, `apps/obsidian/src/ns-view.test.ts`)

## BUG-45

- **찾은 사람:** Claude(2026-12-26, [[#BUG-27]]의 고침을 검토하던 에이전트). 2026-12-29 실제 Chromium에서 재현함. 사용자가 겪은 보고는 없음
- **원인:** 문서를 다시 열 때 먼저 읽은 내용을 그대로 보였습니다. 읽은 뒤에 그 문서의 저장이 끝나면 파일은 새 내용, 화면은 옛 내용이고 둘 다 저장됨이었습니다. 이어서 편집하면 저장된 편집을 덮어씁니다. 가장 나기 쉬운 순서는 편집하고 2초 안에 같은 파일을 다시 여는 것입니다. "복원할까요?"가 떠 있는 사이 자동 저장이 그 편집을 파일에 쓰고, "버리기"를 누르면 화면에만 버려집니다
- **범위(같은 뿌리로 찾아 함께 고친 것):** 다른 문서로 갔다가 저장이 끝나기 전에 돌아올 때, 브라우저 문서와 최근 파일의 브라우저 사본, 새 문서를 두고 파일을 열며 "저장"으로 바로 그 파일에 덮어쓸 때. Obsidian 플러그인은 탭이 닫힐 때 저장을 기다리고 자기가 쓴 내용을 구별합니다. 그래도 비슷한 후보 둘이 남아 [[backlog]]에 적었습니다
- **고친 곳:** `apps/web/src/shell/running-saves.ts`(새로 둠), `opening.ts`의 `openText` · `switchTo`(저장을 기다리고 저장한 내용을 엶, 다시 여는 사이에 편집했으면 화면의 것을 지킴) · `keyOf`(지금 연 파일과도 견줌), `timers.ts`의 `hold`(묻는 동안 자동 저장을 멈춤), `editor`의 `DocumentStore.saving` → [[06-web#2. 로컬 백업과 자동 저장]]
- **회귀 테스트:** T-3840 ~ T-3845, T-3853, T-3855 ~ T-3859(진짜 편집기와 웹 셸, `apps/web/src/shell/leaving-while-saving.test.ts`), T-3861(단위, `timers.test.ts`)

## BUG-46

- **찾은 사람:** Claude(2026-12-26, [[#BUG-27]]의 고침을 검토하던 에이전트). 2026-12-29 실제 Chromium에서 재현함. 사용자가 겪은 보고는 없음
- **원인:** 저장 안 됨은 마지막에 저장한 내용과 견줘 정했습니다. 저장하는 사이에 그 상태로 돌아가면 저장됨이라 로컬 백업도 알림도 없는데, 도는 저장은 취소한 편집을 파일에 씁니다. 그 문서에 머물러도 다음 편집까지 자동 저장이 돌지 않았습니다
- **고친 곳:** 저장하는 동안에는 저장하고 있는 내용과 다르면 저장 안 됨입니다(`packages/editor/src/session/session.ts`의 `startSaving`). 다른 문서로 가면 되돌린 상태가 로컬 백업에 남아 다시 열 때 복원을 묻고, 머물면 자동 저장이 되돌린 상태를 씁니다 → [[03-editor#6.3 자동 저장과 로컬 백업은 셸이 담당한다]]
- **회귀 테스트:** T-3846 · T-3847(진짜 편집기와 웹 셸, `apps/web/src/shell/leaving-while-saving.test.ts`)

## BUG-47

- **찾은 사람:** Claude(2026-12-26, [[#BUG-27]]의 고침을 검토하던 에이전트가 코드로 찾음). 2026-12-29 실제 Chromium에서 세 경우를 모두 재현함. 사용자가 겪은 보고는 없음
- **원인:** 저장할 때마다 그 탭이 아는 이름을 함께 썼습니다. 그 이름이 옛것인 때가 셋입니다: 이름을 바꾸기 전에 남긴 로컬 백업을 복원함, 다른 탭에서 이름을 바꿈, 첫 저장이 저장 공간 권한을 묻는 동안 이름을 바꿈. 내용은 잃지 않습니다
- **고친 곳:** 이름을 고르지 않은 저장은 저장소에 있는 이름을 한 트랜잭션에서 그대로 둡니다(`apps/web/src/storage/browser-db.ts`의 `updateDocument`). 시작할 때의 복원은 그 문서의 지금 이름으로 묻고 엽니다(`web-shell.ts`의 `restoreLastBackup`) → [[06-web#1.3 브라우저 문서]]
- **회귀 테스트:** T-3848 ~ T-3850(진짜 편집기와 웹 셸, `apps/web/src/shell/leaving-while-saving.test.ts`), T-3854(단위, `apps/web/src/storage/browser-db.test.ts`)

## BUG-48

- **찾은 사람:** Claude(2026-12-26, 테스트 정비 중 코드로 찾음). 2026-12-29 실제 Chromium에서 재현함. 사용자가 겪은 보고는 없음
- **원인:** 편집기가 저장의 결과를 어느 문서의 것인지 보지 않고 알렸습니다(`create-editor.ts`의 `tellWrite`). 떠날 때의 알림("“이름”의 고친 내용은 파일에 저장되지 않았습니다. …")도 이것이 덮었습니다
- **고친 곳:** 떠난 문서의 저장 실패는 로그만 남깁니다. 떠날 때의 알림이 편집이 어디 있는지 이미 말합니다. 저장할 곳을 물은 저장(다른 이름으로 저장, 새 문서의 첫 저장)만 문서의 이름을 넣어 알립니다(`warning.saveFailedLeft`). Obsidian 플러그인의 알림은 처음부터 파일 이름을 말합니다
- **회귀 테스트:** T-3851 · T-3852 · T-3860(진짜 편집기와 웹 셸, `apps/web/src/shell/leaving-while-saving.test.ts`)

## BUG-49

- **찾은 사람:** Claude(경고를 토스트로 보이는 시안 M123을 만들며 코드를 읽다가. 화면에서 재현해 보지는 않음)
- **원인:** 알림의 자리가 하나라 새 알림이 앞 알림을 지운다. 문서를 열면 `editor`가 `warning.drawingEdited`를 알리고(`create-editor.ts`의 `open`), 바로 뒤에 웹 셸이 "“{이름}”의 고친 내용은 파일에 저장되지 않았습니다"를 알려(`opening.ts`) 경고를 덮는다. 다른 탭에서 편집 중이라는 경고와 가져오기 결과도 같은 자리에서 덮는다.
- **고친 곳:** 경고는 저마다의 토스트로 닫거나 풀릴 때까지 남는다(`ChromeState.warnings`). 웹 셸은 문서를 연 뒤 해당하는 알림을 하나만 고르지 않고 모두 알린다(`opening.ts`) → [[ux-decisions#NT2. 모든 알림을 토스트로도|NT2]]
- **회귀 테스트:** T-3900(`packages/editor/src/session/warnings.test.ts`), T-3920 · T-3921(진짜 편집기와 웹 셸, `apps/web/src/shell/leaving-while-saving.test.ts`)

## BUG-50

- **찾은 사람:** Claude(컨텍스트 메뉴를 만들며). 390px 폭의 휴대폰 모습으로 재현함(목록 311 ~ 531px)
- **원인:** 창 안으로 당기는 셈(`ui/dropdown.tsx`)을 하위 메뉴만 했다. 휴대폰에서는 목록이 넘친 만큼 `innerWidth`도 넓어져(531) 그 값만 보면 넘침을 알 수 없다
- **고친 곳:** 모든 목록을 창 안으로 당기고, 창의 폭은 페이지의 폭(`documentElement.clientWidth`)과 견주어 작은 쪽을 쓴다. 고친 뒤 166 ~ 386px
- **회귀 테스트:** T-3960(`packages/editor/src/ui/dropdown.test.tsx`)

## BUG-51

- **찾은 사람:** Claude(컨텍스트 메뉴를 만들며). 높이 240px인 창에서 재현함(띠 162 ~ 236px 위에 목록 4 ~ 231px)
- **원인:** 포인터가 창의 아래쪽 반에 있으면 위에 자리가 모자라도 목록을 위로 두고 창 위쪽 끝에 맞췄다(`placeMenu`)
- **고친 곳:** 목록이 위에 다 들어갈 때만 위로 둔다. 아니면 띠 아래에 두고, 그래도 넘치면 목록을 스크롤한다. 스크롤되는 목록의 하위 메뉴는 잘리지 않게 창을 기준으로 놓는다
- **회귀 테스트:** T-3961 · T-3962(`packages/editor/src/ui/context-menu.test.tsx`), T-3963(`packages/editor/src/ui/dropdown.test.tsx`)

## BUG-52

- **찾은 사람:** Claude(조건의 입력 칸을 만들며). 앱에서 재현함
- **원인:** 입력 칸은 블록의 글자(13px, 위아래 7px)에 맞춰 32px인데 라벨의 줄은 If 16px · Case 28px이라 아래 블록을 덮었다. If의 오른쪽 라벨은 오른쪽 끝에 그려지는데 입력할 때는 왼쪽으로 옮겨 갔다. 펼친 접기 영역과 펴 본 호출 블록의 이름 띠(18px)도 같았다
- **고친 곳:** 이 줄들은 그려진 글자의 크기와 자리에 맞춘 낮은 칸(16px)에서 입력한다(`packages/editor/src/dom/field-place.ts`)
- **회귀 테스트:** T-3964 · T-3965(`packages/editor/src/dom/field-place.test.ts`). 이름 띠의 칸은 테스트로 지키지 않음

## BUG-53

- **찾은 사람:** Claude(그림을 찍는 회의실, 2026-11-29). 앱에서 재현함
- **원인:** 제목 헤더의 입력 칸도 위아래 7px를 두어, 이름 바로 위의 종류 글자의 줄을 7px 덮었다
- **고친 곳:** 이름의 줄에 맞춘 칸(위 2px, 아래 4px)을 쓴다(`packages/editor/src/dom/field-place.ts`)
- **회귀 테스트:** T-3966(`packages/editor/src/dom/field-place.test.ts`)

## BUG-54

- **찾은 사람:** Claude(컨테이너 트리 스파이크 → [[container-tree-spike#3.1 결함]]). 테스트로 재현함
- **원인:** 실행 취소와 다시 하기는 선택한 id가 문서에 있는지만 보고, 접혀서 보이지 않는지는 보지 않았다(`session.ts`의 `history`)
- **고친 곳:** 끝이 접힌 것 안에 있는 선택은 그 자리에 그려진 접힌 칸 · 접힌 줄로 바꾼다. 곁의 블록까지 걸친 범위는 접힌 것 전체를 담게 넓힌다(`selectionOnScreen`, `packages/editor/src/navigation/shown-selection.ts`)
- **회귀 테스트:** T-3967 ~ T-3970(`packages/editor/src/session/undo-selection.test.ts`)

## BUG-55

- **찾은 사람:** Claude(리팩토링 에이전트). 테스트로 재현함
- **원인:** 웹 셸이 "제목 없음"의 이름을 만들어질 때 한 번만 만들었다(`web-shell.ts`의 `untitledName`)
- **고친 곳:** 쓸 때마다 지금 언어로 만든다. 이미 열려 있는 문서의 이름은 바꾸지 않는다
- **회귀 테스트:** T-0725(`apps/web/src/shell/web-shell.test.ts`). 전에는 옛 동작을 적은 테스트였음

## BUG-56

- **찾은 사람:** Claude(저장 결함의 검토에서 코드를 읽다가). 가짜 볼트의 테스트로 재현함
- **원인:** `fileModified`가 읽기 시작한 뒤에 이 탭의 저장이 끝나면, 읽은 옛 내용이 마지막으로 쓴 내용과 달라 바깥의 변경으로 보였다. 바깥 내용을 연 뒤에는 그것을 "마지막으로 아는 내용"으로 기억하지 않아, 원래대로 되돌린 변경을 자기 것으로 보고 무시했다. 실패한 쓰기도 쓴 것으로 기억했다
- **고친 곳:** 자기 쓰기가 없는 동안 읽은 것만 보고(`readSettled`), 연 내용을 기억하고(`shows`), 쓰기가 끝난 뒤에만 기억한다(`vault-document-store.ts`, `ns-view.ts`)
- **회귀 테스트:** T-3972 · T-3973(`apps/obsidian/src/ns-view.test.ts`), T-2567(`apps/obsidian/src/stores.test.ts`)
- **진짜 Obsidian에서 확인:** 2026-12-30, Obsidian 1.16.2와 플러그인 0.4.0. 파일 읽기를 2.5초 늦추고 그 사이에 저장함, 그리고 바깥에서 바꿨다가 되돌림. 고치기 전의 저장 코드로는 두 증상이 나타나고 0.4.0에서는 나타나지 않음

## BUG-57

- **찾은 사람:** Claude(저장 결함의 검토에서 코드를 읽다가). 가짜 볼트의 테스트로 재현함
- **원인:** `Ctrl`+`S`의 저장은 자동 저장의 줄에 서지 않아, 두 쓰기가 겹치면 늦게 끝난 쪽이 남았다
- **고친 곳:** 파일에 쓰는 것을 청한 순서대로 하나씩 한다(`vault-document-store.ts`). 탭을 닫을 때의 저장도 같은 줄에 선다
- **회귀 테스트:** T-3974(`apps/obsidian/src/ns-view.test.ts`)
- **진짜 Obsidian에서 확인:** 2026-12-30, Obsidian 1.16.2와 플러그인 0.4.0. 첫 쓰기를 2.5초 늦추고 그 사이에 편집해 툴바로 저장함(`Ctrl`+`S`는 [[#BUG-58|BUG-58]] 때문에 쓸 수 없었음). 고치기 전의 저장 코드로는 파일이 옛 내용으로 되돌아감: 자동 저장이 켜져 있으면 곧 다시 써서 맞고, 꺼져 있으면 옛 내용으로 남음. 0.4.0에서는 새 내용으로 끝남

## BUG-58

- **찾은 사람:** Claude(진짜 Obsidian에서 BUG-57을 확인하다가)
- **원인:** Obsidian의 기본 단축키 "현재 파일 저장"(`editor:save-file`)이 `Ctrl`+`S`를 편집기보다 먼저 받아 기본 동작을 막고, 이 플러그인의 뷰(`FileView`)에는 아무것도 하지 않음. 자동 저장이 켜져 있으면 2초 뒤에 저장되어 드러나지 않는다. 툴바와 파일 메뉴의 저장은 됨
- **고친 곳:** 탭이 자기 `Scope`에 `Ctrl`+`S`를 등록해 Obsidian의 명령보다 먼저 받는다(`ns-view.ts`의 `saveKey`)
- **회귀 테스트:** T-3996 · T-3997(`apps/obsidian/src/ns-view.test.ts`)
- **진짜 Obsidian에서 확인:** 2026-12-30, Obsidian 1.16.2, 자동 저장을 끔. 포커스가 다이어그램 · 입력 중인 텍스트 · 툴바 버튼에 있을 때와 아무 데도 없을 때 저장됨
- **그대로 둔 것:** Obsidian의 기본 단축키와 겹치는 `F1` · `F2` · `Ctrl`+`,` · `Ctrl`+`Shift`+`F`도 편집기에 닿지 않음(눌러 봄). 편집기에 다른 길이 있어 Obsidian에 둠 → [[08-keymap]]

## BUG-60

- **찾은 사람:** Claude(진짜 Obsidian에서 0.4.0의 주석을 확인하다가). 웹도 같은 코드
- **원인:** 주석을 늘 포인터의 오른쪽 아래에 놓았다. 말풍선은 블록의 오른쪽 위에 있어 창의 끝에 가깝기 쉽고, 그때 남은 폭에 맞추어 줄이 바뀌었다
- **고친 곳:** 포인터에서 자리가 더 넓은 쪽에 놓는다(`editor/src/dom/canvas-view.ts`의 `showComment`)
- **회귀 테스트:** T-4083(`editor/src/dom/comment-editing.test.ts`)
