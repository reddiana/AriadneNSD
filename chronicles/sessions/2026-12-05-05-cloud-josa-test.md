---
title: "회의실: 클라우드 첫 시험, 한국어 조사 결함(BUG-26)"
tags:
  - plan
updated: 2026-12-05
---

# 회의실: 클라우드 첫 시험, 한국어 조사 결함(BUG-26)

2026-12-05 클라우드 회의실(Sonnet · medium), 브랜치 `claude/bold-cerf-8jzsbt`. [[dr-0026-cloud-for-settled-work|DR-0026]] ④단계의 첫 시험: 작은 결함 하나를 클라우드 회의실에 맡겨 PC 회의실과 시간 · 사용량 · 규칙 지키기를 비교한다. 상황실이 PR을 보고 `main`에 merge한다.

## 논의 흐름

1. `CLAUDE.md`와 [[how-we-work#11. 함께 일하는 습관]]을 읽고 `bureau/backlog.md`의 결함 후보 ②를 찾았다.
2. 재현: 한국어 문구에 `{name}을(를)`처럼 조사 쌍이 적혀 있는데, 글을 채우는 함수가 `{name}`만 바꾼다. 문구의 위치는 `packages/editor/src/i18n/messages.ko.ts`(`notice.openedAgain` 등). 같은 패턴의 문구가 웹 셸 · 성능 측정에도 있어 채우는 곳 다섯(core `drawingMessage`, editor `formatMessage` · `uiMessage`, web `shellMessage` · `perfMessage`)을 확인했다.
3. 고치는 방향: 문구마다 고치지 않고 채우는 일을 한 함수로 모은다. 영문 · 숫자로 끝나는 이름의 규칙은 아래와 같이 정했다.

## 고친 것

- 새 `fillPlaceholders`(`packages/core/src/i18n/fill-placeholders.ts`)를 다섯 곳이 모두 부른다. `{name}` 바로 뒤(닫는 따옴표 · 괄호 뒤까지)의 `을(를)` · `이(가)` · `은(는)` · `와(과)` · `으로(로)`를 이름의 마지막 소리로 고른다.
- **규칙:** 한글은 받침 유무(`으로(로)`는 ㄹ 받침도 "로"). 숫자는 우리말 읽기(0 영 · 1 일 · 3 삼 · 6 육 · 7 칠 · 8 팔이 받침 있음, 1 · 8은 ㄹ). 영문은 글자 이름의 우리말 읽기(L 엘 · M 엠 · N 엔 · R 알만 받침 있음, 나머지는 받침 없음). 끝의 `_` · `!` 같은 기호는 건너뛴다. 값이 없으면 글 그대로.
- **범위:** 조사 쌍이 든 한국어 문구 18곳(편집기 5, 웹 셸 12, 성능 측정 1). 카탈로그의 문구는 고치지 않았다(글은 그대로, 채우는 쪽이 고름). 영문 이름의 실제 발음(예: "sum"의 썸)은 따지지 않는다.
- [[defects#BUG-26]]로 등록하고, backlog의 결함 후보 ②를 처리함으로 고쳤다(①은 그대로).
- 회귀 테스트 T-2631 ~ T-2640(이름에 `BUG-26`). `scripts/test-ids.json`의 다음 번호는 2641.

## 검사한 것

- 바뀐 패키지(core · editor · web)의 테스트(해당 폴더만), 타입 검사, lint, prettier, `test-list --check`, `co-change:check`, `doc-check --all`. 전체 `pnpm check` · E2E는 하지 않았다(PR의 CI가 돎).
- `pnpm test-list:strict`의 한국어 번역(12건 대기)은 마무리 때 상황실 몫이라 채우지 않았다.

## 걸린 시간 · 막힌 곳

- 시작 ~ PR까지 한 세션 안에서 끝났다(대략 한 시간 안쪽, 정확한 시계는 기록하지 못함).
- 시작 훅에서 `playwright install`이 실패했다(`pnpm recursive exec` 실패 메시지). 이번 일에는 영향이 없었다(E2E를 돌리지 않음). 클라우드 이미지에 Chromium이 이미 있어서 설치가 필요 없었을 수 있다.
- 테스트 ID는 `--assign-ids`가 "0개에 ID를 줌"으로 끝났다(내가 이름에 ID를 미리 적었기 때문). 다음 번호(`test-ids.json`)는 직접 올려야 했다.

## 클라우드에서 불편했던 점(PC 회의실과 비교용)

- **좋았던 점:** 저장소 · pnpm · 테스트 도구가 모두 준비되어 있어 바로 시작했다. 개별 패키지의 vitest는 PC와 같은 속도로 돌았다(core 0.2초, editor 1.4초, web 3초).
- **상황실 보고 불가:** 지시대로 `SendMessage`가 닿지 않을 수 있어 보고는 PR 본문과 이 기록에만 남겼다. 상황실이 "긴 작업 요청"에 답해 주는 흐름은 쓸 수 없었다(허락 없이 할 수 있는 검사만 돌림).
- **작업 디렉터리 이동:** 셸의 `cd`가 호출 사이에 유지되어 `src/` · `src/packages/core`로 옮겨 다닐 때 상대 경로(`../bureau/`)를 틀리기 쉬웠다. 절대 경로로 쓰는 편이 안전하다.
- **훅 · 도구:** `.claude/hooks`의 문서 검사 훅은 PC 기준 경로라 클라우드에서도 `python3 .claude/hooks/doc-check.py --all`을 직접 돌려야 했다(저장소 맨 위에서). 자동으로 도는지는 확인하지 못했다.
- **시간 표시:** 규칙의 "5분 이상 걸리면 예상 종료 시각"을 지키려 했으나 이번 일은 5분 단위로 끊기지 않아 알림을 따로 보내지 않았다.
- **메모리:** 새로 짚인 습관은 없었다.

## CI 실패: skill 묶음(T-1472) — 놓친 까닭

- PR #1의 CI에서 check가 실패했다. T-1472(skill 묶음이 지금 소스로 빌드되었는가)가 걸렸다. core에 `fillPlaceholders`를 더했는데 `src/skills/ariadne-nsd`의 묶음(`plugin/skills/ariadne-nsd/scripts/nsd.mjs`)을 다시 빌드하지 않았기 때문이다.
- **놓친 까닭:** "바뀐 패키지의 테스트 · 타입 검사 · lint만" 돌린다는 규칙을 core · editor · web에만 적용했다. `skills/`는 `packages/` · `apps/` 밖에 있고 core를 묶어 넣는 파생물이라 바뀐 패키지 목록에 떠오르지 않았다. 의존 방향(바뀐 패키지를 쓰는 쪽)으로 한 번 더 보지 않았다. 훅이나 `pnpm check`가 없는 클라우드에서는 이 빈틈을 CI가 처음 잡는다.
- **고침:** `pnpm --filter @ariadne-nsd/skill build`로 묶음을 다시 만들어 커밋했다(`skills/ariadne-nsd`의 vitest 19개 통과).
- **다음에:** core를 바꾸면 `skills/ariadne-nsd`를 쓰는 쪽(빌드 후 `git status`에 묶음 파일이 바뀌는지)까지 본다. 상황실이 이 점검을 "바뀐 패키지 검사"의 목록에 올리면 좋겠다.

## /context의 MCP 도구 몫

홍월님이 이 세션에서 `/context`를 돌려 주셨다(모델 Sonnet 5.5, 한도 400k 가운데 122k, 31%).

| 항목 | 토큰 | 비율 |
| --- | --- | --- |
| 시스템 프롬프트 | 15.7k | 3.9% |
| 시스템 도구 | 19.5k | 4.9% |
| **MCP 도구** | **47.8k** | **12.0%** |
| MCP 서버 지침 | 3k | 0.7% |
| **MCP 도구(지연 로드)** | **87.1k** | **21.8%** |
| 시스템 도구(지연 로드) | 19k | 4.7% |
| 메모리 파일(CLAUDE.md) | 16.5k | 4.1% |
| 스킬 | 5.9k | 1.5% |
| 메시지 | 13.6k | 3.4% |

- MCP 도구는 로드된 것과 지연 로드된 것을 합쳐 약 135k로, 맥락의 절반 가까이를 차지했다. 이 일(조사 수정)에 쓴 MCP 도구는 하나도 없다(memory 도구도 쓰지 않음).
- 큰 몫은 claude-code-remote(`create_environment` 4.1k, `update_environment` 3.8k 등), Gmail(`search_threads` 3.9k 등 약 25개), Google Calendar · Drive · Sheets · Slides · Docs, claude-artifacts, draw.io 같은 서버다. 모두 이 저장소의 일과 무관한 커넥터다.
- CLAUDE.md도 16.5k로 적지 않다. 세션을 시작할 때마다 이만큼이 깔린다.
- 비교 거리: PC 회의실의 `/context`와 맞대어 보면 커넥터 몫의 차이가 드러날 것이다. 클라우드 환경 설정에서 쓰지 않는 커넥터를 끄면 이 몫을 줄일 수 있는지 상황실이 검토할 만하다.

## 다음 할 일(상황실)

- PR을 보고 `main`에 merge, CI 결과 확인. `pnpm test-list:strict`로 한국어 번역 12건 채우기.
- 세션 목록 · `usage.md` · `project-memory.md` 반영(이 회의실은 쓰지 않음).
