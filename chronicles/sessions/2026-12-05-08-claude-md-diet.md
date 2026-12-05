---
title: CLAUDE.md 줄이기
tags:
  - plan
updated: 2026-12-05
---

# CLAUDE.md 줄이기

2026-12-05 회의실(Opus, effort high), worktree `claude-md-diet-a880b8`. 상황실이 제안한 방향을 메인테이너가 승인하고 이 회의실을 열었다.

## 논의 흐름

- 상황실의 첫 지시: 늘 실리는 `CLAUDE.md`(35.9KB)를 8KB 안팎으로 줄이되 규칙의 내용은 바꾸지 않고 자리만 옮긴다. 방향은 ① 상황실의 규칙은 [[how-we-work#상황실과 회의실]]로, 회의실이 지킬 것은 그 절의 짧은 묶음으로 ② 절차는 skill로 ③ 문서 규칙은 경로 조건의 rules로(되는지 먼저 확인) ④ 까닭 · 날짜 · 인용은 how-we-work로 ⑤ `@` import는 쓰지 않음.
- 확인(공식 문서 memory · skills 페이지): `.claude/rules/*.md`의 `paths:`는 맞는 파일을 Read · Write · Edit할 때 실린다(세션 시작 때가 아님, `paths`가 없으면 늘 실림). skill은 평소 이름과 설명(1,536자 안)만 실린다. `@` import는 가져온 파일이 통째로 실려 아끼는 것이 없다.
- 옮길 곳의 표(항목마다 남김 / how-we-work의 절 / skill / rules 파일과 예상 크기)를 메인테이너께 보임. 메인테이너: "모두 마음에 듭니다. outbox는 상황실만 읽나요?"
	- 지금 규칙은 outbox를 쓰는 것만 상황실의 일로 정했고, 읽는 것은 세션 시작 절차가 상황실과 회의실을 가리지 않았다. 고르는 창으로 물어 메인테이너가 "상황실만"을 고름: 시작 절차(skill `session-start`)는 상황실만 하고, 회의실은 첫 지시를 따르며 그 일에 필요한 문서만 읽는다.
- 고친 것:
	- `CLAUDE.md` 35,928 → 8,258바이트: 머리 문단, 저장소 구성 표(짧게), 늘 지킬 것(호칭 · 번역 금지 · `docs/`와 `atelier/` · 에이전트 · 시안 · 맥락 · git · 규칙을 바꾸면), 상황실과 회의실 두 줄, "무엇을 할 때 무엇을 읽나" 표, 훅 두 줄.
	- `.claude/rules/`: `docs-writing.md`(모든 문서 폴더 · README · CONTRIBUTING), `docs-and-decisions.md`(`docs/` · `atelier/`), `atelier-docs.md`(`atelier/` · `bureau/` · `chronicles/`, inbox 제목 규칙 포함), `code-checks.md`(`src/`).
	- `.claude/skills/`: `session-start`, `wrap-up`(매듭 · 마무리 0~10, 회의실의 몫), `open-room`(모델 · effort, 여는 순서, 첫 지시문).
	- [[how-we-work]]: 맨 위 안내, 시작은 상황실만, 맥락을 짧게(이번 일의 경위), T-0171, 세션 열기 · 끝낼 때 · 긴 작업 대기열의 빠진 내용, "처리와 말은 회의실에서", 새 "회의실이 지킬 것" 묶음(10항목), "매듭과 마무리"의 단계 원본을 `wrap-up`으로, 3장에 "규칙의 자리". `CLAUDE.md`에만 있던 인용(E2E 워커 수, "커뮤니케이션도 역할별로", "일을 다 하고 푸시", "검사는 분신, push는 본체")을 옮김.
	- 함께 고친 곳: `CONTRIBUTING.md`의 문서 규칙 링크, [[dr-0023-hub-and-side-sessions|DR-0023]]의 "이후 변경" 한 줄, 매듭 그림(`how-we-work-knot.svg`)과 그 생성 스크립트의 "CLAUDE.md 세션 끝날 때 할 일" → skill `wrap-up`, 함께 바뀌는 곳 C9에 `.claude/rules/**` · `.claude/skills/**`를 더하고 코딩 가이드 13장의 표를 다시 생성.
- 확인: 새로 띄운 headless 세션(Haiku)에서 skill 넷(`session-start` · `wrap-up` · `open-room` · `vault`)이 목록에 있고, 시작 때는 rules가 없다가 `bureau/backlog.md`를 읽자 `docs-writing` · `atelier-docs`가, `src/package.json`을 읽자 `code-checks`만 실림. 원본과 새 자리의 대조는 Sonnet 에이전트가 문장 단위로 함: 뜻이 바뀌거나 빠진 규칙은 없고, 저장소 구성 표의 부연 · 훅의 검사 범위 · 배포 대상 문장 · 로컬 서버의 "브라우저에 열고"가 빠져 되살림. `python .claude/hooks/doc-check.py --all`, `co-change --check` 통과.
- 상황실이 메인테이너의 말을 넘김(2026-12-05): "회의실에서 보내는 내용이 너무 많은 것은 아닐까요?", "지금처럼 회의실이 할 질문을 상황실이 전달받아 또 하는 것은 분명히 문제입니다." 회의실의 보고를 줄이는 규칙 셋을 옮긴 규칙에 더함 → [[how-we-work#상황실과 회의실]]의 "보고의 첫 세 줄" · 역할 표의 "결정 요청" · "회의실이 지킬 것" 1 · 7번, skill `wrap-up`의 회의실 몫.

## 결정

- 지시는 세 자리로 나눈다: 늘 실리는 `CLAUDE.md`(어겨도 아무도 알려 주지 않는 규칙과 "무엇을 할 때 무엇을 읽나"), 그 파일을 다룰 때 실리는 `.claude/rules/`, 그 일을 할 때 꺼내는 `.claude/skills/`. 까닭 · 경위의 원본은 [[how-we-work]].
- 세션 시작 절차는 상황실만 한다(메인테이너가 고름).
- 회의실의 보고는 첫 세 줄(상태 · 브랜치와 커밋 · 상황실에 청하는 것)만 상황실용, 질문 · 선택지 · 주제의 내용은 그 뒤에 메인테이너께. 끝날 때의 `SendMessage`는 기록 파일 경로와 project-memory의 한 줄만. 상황실은 "답 기다림" 보고에 질문을 되풀이하거나 요약하지 않고 링크 한 줄만.

## 발견한 위험

- 새 문서를 Write하는 첫 순간에는 그 폴더의 rules가 아직 실리지 않았을 수 있다. `CLAUDE.md`의 표에 "안 보이면 직접 읽는다"를 둠. 문서 검사 훅이 표 · 링크 · 머리말은 따로 잡는다.
- 상황실은 시작하며 `bureau/`를 읽으므로 문서 rules 두 파일(약 6KB)이 상황실에서는 사실상 늘 실린다. 아끼는 효과는 주로 코드를 다루는 회의실과 에이전트에서 난다.
- rules · skill의 규칙을 바꾸고 how-we-work를 그대로 두면 C9가 커밋을 막는다(의도한 것).

## 다음 할 일

- 다음 몇 세션에서 상황실 · 회의실이 skill(`session-start` · `wrap-up` · `open-room`)을 제때 쓰는지 본다. 안 쓰면 skill 설명이나 `CLAUDE.md`의 표를 고친다.
