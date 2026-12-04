---
title: "상황실: 드래그 UX · 0.8.0 · 클라우드 회의실 첫 시험 (마무리)"
tags:
  - plan
updated: 2026-12-05
---

# 상황실: 드래그 UX · 0.8.0 · 클라우드 회의실 첫 시험 (마무리)

2026-12-03 ~ 12-05 상황실(Sonnet). 회의실 여럿을 열어 merge하고 0.8.0을 냈으며, 일하는 곳을 클라우드로 옮기는 결정(DR-0026)의 첫 시험까지 했다. 주제의 내용은 회의실마다의 기록에 있다.

## 한 일

- **회의실 merge:** drag-ux-review(`b8eb5a2`), esc-parent-block(`3bb4071`), outbox-cleanup, drag-extract(`e5566c4`), for-while(`ff40410`), drag-video(`f4e7376`), cloud-work(`f5f83dd`). 회의실마다 세션 목록 · project-memory를 맞춤.
- **0.8.0:** 메인테이너 "0.8.0으로". 여덟 곳의 판, `whatsNew`, 태그 `v0.8.0`, [릴리스](https://github.com/reddiana/AriadneNSD/releases/tag/v0.8.0).
- **Pages 빌드 실패:** 세션 기록 넷의 `title`에 따옴표 없는 `: `가 있어 Quartz의 YAML 파싱이 깨짐 → 따옴표로 고침(`a2f3ab0`). 문서 검사 훅에 머리말의 YAML 함정 검사를 더하고(`d1bd0e4`), 사이트에 올라가는 md 전체로 넓힘(`1cdadbb`).
- **backlog #정합성:** 12-03 ~ 12-05의 조작 변경과 툴바 호출 아이콘을 문서 · 그림에 반영하는 일은 다음 변경 때 함께(`b5c71ef`). 메인테이너: "시간과 비용이 많이 드니, 다음에 다른 변경이 있을 때 함께 처리하겠습니다."
- **메모리 정리:** cloud-work 회의실이 규칙을 how-we-work 11절로 옮긴 뒤, 메모리를 `memory-backup-2026-12-05`로 백업하고 58개 → 5개로 줄임.
- **클라우드 첫 시험(DR-0026 ④):** 클라우드 회의실(환경 `AriadneNSD`, Sonnet · medium)에 재귀 알림의 조사 결함을 맡김 → [[2026-12-05-05-cloud-josa-test]]. PR #1(BUG-26)의 CI가 skill 묶음(T-1472)에서 한 번 실패, 메인테이너가 그 세션에 전해 고친 뒤 통과. merge `24a6386`. 한국어 테스트 번역 12건은 상황실이 채움(`a85433f`).
- **일하는 방식에 더한 것:**
  - 클라우드 회의실을 열면 상황실이 새 PR을 지켜본다(셸의 반복 확인, 기다리는 동안 토큰 없음). 회의실을 열기 직전의 PR 번호를 기준으로(`e22089b` `8ff3d61`). 메인테이너: "지금 규칙으로 적어 주세요."
  - "바뀐 패키지 검사"에 skill 묶음 다시 빌드를 더함: core · fonts · editor · web을 바꾸면 `pnpm --filter @ariadne-nsd/skill build`(`34c5914`).
- **커넥터:** 클라우드 세션의 맥락에 커넥터 도구가 약 12%(처음부터 실림) + 지연 로드분으로 실림. 처음에는 그냥 두기로 했다가(메인테이너: "언젠가 lazy 로딩을 적용해주시겠지요"), 마음을 바꿔 Gmail만 남기고 Google Docs · Drive · Sheets · Slides · Calendar를 저장소 `.claude/settings.json`의 `permissions.deny`로 막음(`0b6733c`). PC에서는 그 도구가 바로 사라지는 것을 확인. `report@ariadnensd.com`은 Gmail로 받으므로 영향 없음.

## 발견한 위험

- 클라우드 회의실은 감시보다 먼저 PR을 열 수 있다. 처음 감시는 그 PR을 옛 PR로 알고 빼서 놓침 → 규칙을 고침.
- 클라우드 세션은 상황실에 보고하지 못하고, 상황실의 말도 닿지 않을 수 있다. CI 실패를 고칠 말은 메인테이너가 그 세션에 직접 전함.
- 클라우드에서 쓸 커넥터 이름은 짐작(`claude_ai_Google_…`)이라 다음 클라우드 회의실의 `/context`로 확인해야 함.

## 다음 할 일

- DR-0026 ④의 결과 비교 정리(PC 회의실과 시간 · 사용량 · 규칙 지키기).
- 다음 클라우드 회의실에서 `/context`로 막은 커넥터가 빠졌는지 확인.
- outbox: BUG-26의 영문 · 숫자 이름 조사 규칙(회의실이 정함) 확인.
- 옛 worktree `gallery-line-width-c35c3b` · `mockup-u3-u6-1d8628` 정리.
