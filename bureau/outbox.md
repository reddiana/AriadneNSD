---
title: Outbox
tags:
  - plan
updated: 2026-12-26
draft: false
---

# Outbox

> [!abstract] 이 문서는
> **메인테이너의 답을 기다리는 것**만 모읍니다([[inbox]]와 짝). 항목은 답할 만큼만 적고 자세한 것은 링크에 있습니다.
> - **정해 주세요:** 메인테이너가 정해야 다음으로 갈 수 있는 것
> - **확인해 주세요:** Claude가 정해 놓고 확인받지 못한 것. "[[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용"에 체크하시거나, 바꿀 것을 그 항목 아래에 적어 주세요
> - **체크박스는 메인테이너의 선택에만** 씁니다(답했는지 표시가 아님). 항목 아래에 선택지를 두고, 고르신 것을 Claude가 읽어 반영한 뒤 항목을 지웁니다. 선택지에 없는 답은 그 항목 아래에 적어 주세요.
> - **알아만 두세요:** 답이 필요 없는 보고 가운데 둘 자리가 없는 것
> - 주제별로 묶습니다(요구사항 · 범위, 모델 · 파일 형식, 조작 · 키, 시각 디자인, 아키텍처 · 기술, 문서 · 저장소 · 일하는 방식, 이름 · 로고 · 라이선스).
> - 미룬 일은 [[backlog]], 프로토타입의 구멍은 [[prototype]], 로고 · 이름의 보고는 [[logo-source#남은 확인]] · [[names-and-registries]]에. 답을 받은 항목은 반영한 곳을 링크하고, 마무리 때 세션 기록으로 옮겨 지웁니다.

## 정해 주세요

### 모델 · 파일 형식

- ADR-0065(다이어그램의 정한 폭과 자동 줄바꿈, 형식 버전 4) 승인. 0.11.0으로 이미 냈음 → [[0065-diagram-width-and-wrap|ADR-0065]]
	- [ ] 승인
	- [ ] 바꿀 것이 있음(아래에)
- ADR-0066(다이어그램을 끌어 아무 데나 놓음, 형식 버전 5) 승인. 0.12.0으로 냄 → [[2026-12-20-07-diagram-drag]]
	- [ ] 승인
	- [ ] 바꿀 것이 있음(아래에)
- skill 0.11.0(형식 5)을 Directory 가벼운 판 `ariadne-nsd-lite`에도 낼지. 0.10.0의 자동 심사 결과를 아직 기다리는 중이라, 새 판을 내면 심사를 다시 받을 수 있음 → [[2026-12-13-01-skill-directory-lite]]

### 조작 · 키

- 메뉴 바의 감싸기 ▸ · 삽입 ▸ 목록에도 블록 아이콘을 둘지. 툴바의 감싸기 ▾ 목록에는 넣었음(2026-12-26) → [[2026-12-26-01-context-menu-study]]
	- [ ] 둠
	- [ ] 두지 않음

### 아키텍처 · 기술

- 멈춘 명령을 막는 법(2026-12-12, 회의실의 sed가 6분 멈춤): ① how-we-work 11에 규칙(짧은 명령은 `timeout`, 긴 것은 백그라운드, 출력 없이 1분이면 끊고 원인 보기)과 "회의실이 지킬 것"에 한 줄, ② ①에 더해 시간 제한 없는 Bash 명령을 감싸는 PreToolUse 훅 → [[2026-12-12-09-search-seo-2-hub]]
	- [ ] ①만
	- [ ] ① + ②
- 글자 폭 스파이크 M12를 Firefox(기기가 있으면 Safari)에서 열어 보기. 저장 파일에는 영향 없고, 그 브라우저의 글자 폭이 셈한 폭에서 얼마나 벗어나는지만 봄 → 시안 M12 https://claude.ai/artifact/FNoS6pjV1zjieBgMwN8HxT · 사본 `diary/assets/2026-10-13-text-width-spike.html` ([[atelier/03-sketchbook/README|스케치북]]의 M12)
	- [ ] 열어 봄: 크게 벗어나지 않음
	- [ ] 열어 봄: 크게 벗어남(본 것을 아래에)
	- [ ] 보지 않기로 함(항목을 지움)

### 문서

- DR-0028(문서를 옮기면 `permalink`로 옛 사이트 주소를 지킴) 승인? 지금은 제안됨, 규칙은 이미 넣음(2026-12-10) → [[dr-0028-keep-site-url-with-permalink|DR-0028]], [[quartz-v5-spike]], [[2026-12-10-08-quartz-v5-and-site-urls]]

- 시안 M110(배포 단위와 패키지) https://claude.ai/artifact/BPDouL4i8xEEjqozJ8RiM4 은 비공개입니다. 공개하려면 artifact의 Share에서(Claude는 공개 범위를 바꿀 수 없음). 라이선스 줄이 없는 시안 페이지 54개에 그 줄을 더할지도 정해 주세요(2026-12-10) → [[2026-12-10-04-deploy-units-figure]]

### 홍보 · 측정 · 도구

- 영어 페이스북 그룹 세 곳(2026-11-22 올림)의 승인 · 반응을 보고 더 올릴지. 12-10: 두 곳 승인 대기, DSA+LeetCode 반응 1. 한국어 그룹 · 브랜드 페이지는 하지 않음 → [[promotion-log#올린 기록]]
- inf-schule 양식 보내기(초안 8)와 페이스북 대기 그룹 확인 → [[2026-12-12-02-promo-strategy]]
- AT-05: 기준 기기를 정하고(`https://ariadnensd.com/?perf`로 가진 기기에서 재기), 남은 여섯 명령(브라우저의 글자 재배치)을 어떻게 할지 → [[01-requirements#5.2 MVP의 인수 기준]] · [[backlog#리팩토링]]
- Windows 알림 훅을 다시 켤지(`.claude/settings.local.json`의 `hooks`를 비워 둠)
- `pnpm --filter @ariadne-nsd/web doc-shots`를 PC에서 돌려, 클라우드에서 찍은 두 그림의 글꼴을 맞출지 → [[2026-12-05-10-docs-sync-ux]]

## 확인해 주세요

### 2026-12-26, 플러그인 0.2.0 · 웹 0.13.4를 낸 뒤

- Obsidian에서 NS 다이어그램 탭을 우클릭해 "새 창으로 이동"했을 때 화면이 그대로인지 보기. 0.2.0에서 스타일을 넣는 방법이 바뀌었고, 실제 Obsidian에서 확인하지 못함
- BRAT으로 설치한 볼트에서 AriadneNSD의 버전을 `0.2.0`으로 바꾸기
- If의 조건에 한글을 조합해 입력해 보기(칸이 넓어지는 동안 글자가 끊기지 않는지)
- Obsidian 커뮤니티 목록 신청: Obsidian 계정 로그인, GitHub 연결 승인, 약관 동의는 직접 하셔야 함. 신청 글은 [[promotion-obsidian]]
- 웹 0.13.4 · skill 0.11.1의 Release 노트는 여쭙지 않고 씀(맡기고 주무심) → [[2026-12-26-04-menu-diagonals-plugin-hub]]

### 2026-12-25, Shorts의 관련 동영상

- YouTube 영상 인증의 승인 메일이 오면 알려 주세요. 관련 동영상 넷을 고리로 겁니다(힙 정렬 키보드 → 마우스 → 순서도 → Two Sum → 키보드)
- 커뮤니티 운영 설정의 "댓글을 남길 수 없는 채널입니다."라는 문구는 뜻을 모름. Shorts 넷의 댓글은 열려 있음

### 2026-12-22, 0.12.2을 내며 Claude가 정한 것

- 도움말 › 이 버전에서 바뀐 것의 0.12.2 문구(세 언어)를 여쭙지 않고 씀: 분명해진 개인정보 처리방침, 사이트의 큰 아이콘, 튜토리얼의 권리 · 라이선스 → `src/packages/editor/src/ui/messages.*.ts`, [[2026-12-21-03-muse-mails-license-privacy-hub]]
- 아이폰 · 아이패드가 있으면 사이트를 홈 화면에 추가해 새 아이콘이 또렷한지 보기

### 2026-12-20, 주무시는 동안 맡기신 것

- Gemini의 정리 메일: agentchattr 같은 자동 왕복은 쓰지 않고 지금의 `handoff` 방식을 그대로 두기로 추천 → [[2026-12-20-04-gemini-mail-and-comment-room]]

### 2026-12-19, 다이어그램의 폭(LT3)을 만들며 에이전트가 정한 것

- 한 줄짜리 텍스트(분기 · catch 라벨, 접기 영역의 이름 띠, 펴 보인 호출 블록의 띠)는 줄을 바꾸지 않고 "…"로 자름, 호출 블록도 줄을 바꿈, 폭 손잡이의 모양, 메뉴의 "자동 폭으로" → [[ux-decisions#LT3. 다이어그램의 폭을 끌어 정한다]]

### 2026-12-15, 상황실 메모리에서 옮긴 것(써 보며 확인)

- 사이트에서 새 UX 설계 문서(그림 112장) · 새 아뜰리에 배치 · 앱 0.6.7의 삭제 뒤 선택(BUG-21 · 22) 확인
- C&C 그림(`docs/03-architecture/assets/*.drawio.svg`)을 draw.io로 고치기. 그 뒤 Claude가 [[01-architecture#3. 실행 중의 모습]]의 카탈로그 표와 맞춤
- Edge(와 쓰는 다른 브라우저 · 폰)에서 `https://ariadnensd.com/?nocount`를 한 번 열기 → [[06-web#5.2 방문 수]]
- report@로 시험 메일을 보내 개인 Gmail(라벨 AriadneNSD) 도착과 예약 작업 실행 기록 확인 → [[2026-12-06-06-gmail-connector]]
- 앱이 "불러오는 중"에서 멈출 때, 주소를 바로 열었는지 사이트 · README 버튼을 거쳤는지 알려 주기 → [[defects]]

### 2026-12-12, 검색 노출 · 수업용 예제에서 Claude가 정한 것

- 성적 등급 예제: en · ko는 A~F, de는 학교 성적 말(sehr gut … ungenügend, 아주 잘함 … 낙제). 분기가 여섯이라 "수우미양가"(다섯)는 쓰지 않음 → [[2026-12-12-03-search-and-school-examples]]
- `/de/`에서 만든 공유 링크는 `https://ariadnensd.com/de/#ns1…`이 되어 받는 사람에게도 독일어로 열림(받는 사람이 언어를 골라 둔 적이 있으면 그 언어) → [[2026-12-12-03-search-and-school-examples]]
- 갤러리 목록 안에서 옮겨 다녀도 canonical은 처음 연 페이지의 것 → [[2026-12-12-03-search-and-school-examples]]

### 2026-12-06, 0.9.0에서 Claude가 정한 것

- 0.9.0의 새 소식(`whatsNew`)에서 독일어 문구를 지시 없이 고침 → `src/packages/editor/src/ui/messages.ts`, [[2026-12-06-04-control-room-release-0-9-0]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 테스트 목록에 새로 든 한국어 140개는 에이전트가 옮겼고 아무도 읽지 않음 → [[2026-12-06-01-bundle-budget]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용

### 2026-12-05, 클라우드 첫 시험에서 정한 것

- BUG-26에서 클라우드 회의실이 정한 조사 규칙: 숫자는 우리말 읽기(1 일 · 8 팔은 ㄹ 받침), 영문자는 글자 이름의 읽기(L 엘 · M 엠 · N 엔 · R 알만 받침), 끝의 기호는 건너뜀, 영문 이름의 실제 발음(sum → 썸)은 따지지 않음 → [[2026-12-05-05-cloud-josa-test]], 0.8.1

### 2026-11-29, 삭제 결함 · 조작 규칙 그림에서 Claude가 정한 것

- 헤더 없는 다이어그램에 본문이 빈 제어 블록만 있을 때 풀면 옆 다이어그램을 선택(DS1과 같은 규칙을 따로 묻지 않고 적용) → [[2026-11-29-23-delete-selection-defects]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 조작 규칙의 드래그 그림 설명에 "드래그로 복사하는 일은 없다(복사는 복사 · 붙여넣기)" 한 문장을 새로 더함 → [[2026-11-29-24-interaction-rules-figures]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용

### 2026-11-29, 3단계 구현에서 상황실이 정한 것

- 3-4 테스트에서 표와 코드가 다른 두 칸(새 분기의 라벨, 새로 넣은 이름 입력 호출의 이름 × 새로 만든 직후): 예전부터 전체 선택으로 열려 코드는 그대로 두고 [[02-interaction-rules]]의 표를 "모두 선택한 채"로 맞춤 → [[2026-11-29-15-stage3-4-tests-finish]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용

### 2026-11-29, 3단계 스파이크에서 Claude가 정한 것

- ADR-0055의 미결정 넷(검사는 타입 정보를 쓰는 lint 규칙, 역할 이름은 기술자에, 호출 블록 `c`는 키 · 툴바 표 밖, 표 아래 문단 추가) → [[block-kind-descriptor-spike]] 11장
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- [[ux-decisions#UW1. 풀고 나온 블록이 없으면 다음 블록을 선택한다|UW1]]의 셋째 경우: 물음에는 "없으면 상위 블록"이라 적었으나, 풀기에서는 그 경우 빈 블록이 새로 생겨 그 빈 블록을 선택하는 것으로 기록함 → [[2026-11-29-06-stage3-field-and-commit-spike]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용

### 2026-11-28 저녁, 메인테이너가 결정을 맡긴 뒤 Claude가 정한 것

메인테이너: "달님이 알아서 결정을 내려주세요. 오늘 내가 내린 결정이나 기조를 보면 어떻게 하셔야 할지 아실거에요." 정한 것은 [[ux-decisions]]에 "Claude가 정함(메인테이너 위임, 확인받지 않음)"으로 있다.

- 정리 회의실이 정한 것: sort(a)를 sort()로 고치면 인자가 사라짐, 빈 default 칸에서 접으면 "Case 블록의 안쪽"으로 알림, 병렬 처리 · 무한 반복의 알림 문구와 en · de 문구 → [[2026-11-28-22-cleanup-bl3-table-diffs]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 1단계 1-1 ~ 1-3 회의실이 정한 것: insertInside 대신 barredFolds 한 경로, core move는 좌우 이동만 남김 등 → [[2026-11-29-01-stage1-bundles-1-3]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용

### 2026-11-28 BL3 · BL4 · UN3 구현에서 Claude가 정한 것

- BL3의 에디터 · 알림, 접힌 분기에 접기 영역 만들기, 호출 대상 바꾸기의 동작 → [[ux-decisions]]의 BL3 · BL4 · UN3("확인받지 않음"), 로컬 앱 http://localhost:5173 (push 뒤 사이트), 정한 시안 M91(U1 · U2 · U5) https://claude.ai/artifact/FpRECNt8rHaVQRF45dve4S · 사본 `diary/assets/2026-11-28-interaction-abstraction-study.html`
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용

### 2026-11-28 세션 08(M87)에 Claude(에이전트)가 정한 것

- 조작 원칙 점검(M87 F3 ~ F8)에서 에이전트가 정한 것: 명령 이름 "Case를 If로 바꾸기" 그대로, 상태 표시줄의 물음 기능은 걷어 냄, Shift+누름은 접기 영역을 끌지 않음, 펴 보인 호출 블록은 띠 · 아래 8px 밖으로는 드롭할 수 없음, 헤더 컨텍스트 메뉴에는 삽입 · 붙여넣기가 없음 → 로컬 앱 http://localhost:5173 , 시안 M87 https://claude.ai/artifact/KGGZjKgapKTnDW6aXruM5J · 사본 `diary/assets/2026-11-28-ux-principles-audit.html`, [[dr-0024-ten-interaction-principles|DR-0024]], [[2026-11-28-08-ux-principles]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- F5(결과 기호도 실행 취소 대상)는 Claude가 추천대로 정함 → 시안 M87의 F5 https://claude.ai/artifact/KGGZjKgapKTnDW6aXruM5J, [[2026-11-28-08-ux-principles]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용

### 2026-11-28 세션 04(곁가지)에 Claude가 정한 것

- 설계 문서의 NS 차트는 흐름만: 레이아웃 그림에서 접기 영역 · 테두리(`insets`) · 펴 보기 처리와 인자 `context` · `at`을 빼고, `measureBlock`의 `return measureX(block)` 다섯 갈래를 default 한 칸으로 모음(뺀 것은 그림 아래에 한 줄). 그림 자리는 번호 목록 · 시퀀스 다이어그램 바로 아래 → [[2026-11-28-04-nsd-in-design-docs]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용

### 2026-11-28 세션 03에 Claude(에이전트)가 정한 것

- 드롭 표시(M85)의 흰 테두리는 어두운 종이에서는 종이 색(흰색은 너무 튐). 고대비 테마(검은 종이)에서는 검정 테두리가 되며 아직 눈으로 보지 않음 → 시안 M85 https://claude.ai/artifact/Psd323PXgcsTTKFWmpZFZ9 · 사본 `diary/assets/2026-11-28-drop-indicator-study.html`, `a920b40`
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 블록 셋의 남은 일에서 에이전트가 정한 것: 갤러리 · 예제 14곳의 `while True` · `break` · `continue` · 중간 `return`을 무한 반복 · 탈출로(끝의 `return`은 처리 블록 그대로, 탈출 글자에 원래 주석을 그대로), 병렬 처리로 바꿀 곳은 없음(raft의 "피어마다"는 반복), 새 갤러리 항목 생산자-소비자(고전 선반, 22 → 23개), 스킬 안내에 `throw` · 이른 `return`도 탈출 · `Promise.all` · 스레드 시작과 기다림은 병렬 처리, 사용법 새 그림(무한 반복 안의 `receive` · 탈출 `break` + 병렬 처리 "shut down") → 로컬 앱 http://localhost:5173 , `3b0ee89` `3e45ba6` `1bd6271`
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 화면 언어: `kok-IN`처럼 `ko`로 시작하지만 다른 언어는 이제 영어(BCP 47 앞부분으로 판정), 설정 명세 상수의 기본값은 `en` 그대로 두고 설정 창에만 실제 언어를 넣음 → [[2026-11-28-03-locale-blocks-impl]]
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
- 블록 셋 구현에서 에이전트가 정한 것: 병렬 처리의 빈 분기에도 `∅`, 새 병렬 처리는 위 띠 텍스트 편집을 바로 엶(무한 반복은 고르기만), 분기 구간을 더블클릭해도 블록의 텍스트 편집, 분기에서 Enter는 거절 알림, 분기 삭제 거절 문구("분기가 둘뿐이라 …"), 풀기 알림을 블록마다 따로, 텍스트로 복사할 때 무한 반복은 "(무한 반복)" 줄 · 병렬 처리는 분기마다 `∥` 줄, 표시 이름("무한 반복" · "탈출" · "병렬 처리" / Endless Loop · Exit · Parallel), 탈출을 블록 위에 끌어 놓으면 아래에 넣음, 모델 · 파일은 분기 하나도 허용(편집 명령만 둘 이상), 분기는 라벨 없는 `Branch`를 다시 씀 → 로컬 앱 http://localhost:5173, `c35a824` `c51c252`
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용

### 2026-11-28 세션 02에 Claude가 정한 것

- 무한 반복의 위 · 아래 띠 두께는 왼쪽 띠 폭(22px) → 시안 M79 https://claude.ai/artifact/G3TYprDPbqavA6oEHERrK8 · 사본 `diary/assets/2026-11-28-endless-loop-study.html`
	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용

## 알아만 두세요

- 2026-12-04, M101 드롭 다듬기에서 에이전트가 정한 세부 셋(메인테이너가 써 보시고 "고칠 것 없습니다"): 병렬 처리 위 띠의 양 끝 모서리도 드롭에서는 그 분기의 가장자리, 펴기는 접힌 본문 · 분기에 들어가는 모든 삽입 · 붙여넣기 · 드롭에 걸림, 접기 영역의 가장자리에 걸친 범위도 영역에서 나옴. 세로 드롭 줄의 고대비 테마 모습은 눈으로 보지 않음 → [[2026-12-03-06-drag-ux-review]]
