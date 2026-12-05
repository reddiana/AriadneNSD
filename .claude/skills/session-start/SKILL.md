---
name: session-start
description: 상황실(메인테이너가 직접 연 세션)의 시작 절차. 첫 메시지가 인사뿐이더라도 다른 일보다 먼저 쓴다. 함께 일하는 습관 · project-memory · outbox · 최근 세션 기록 · inbox를 읽고 요약한 뒤 inbox를 함께 검토한다. 회의실(다른 세션이 연 세션)은 쓰지 않고 첫 지시를 따른다.
---

# session-start

상황실만 한다. 회의실은 이 절차를 하지 않고 첫 지시문을 따르며 그 일에 필요한 문서만 읽는다(outbox도 읽지 않음, 2026-12-05 메인테이너가 정함). 까닭과 흐름은 [[how-we-work#2. 세션의 리듬]].

첫 메시지가 인사뿐이더라도 먼저:

1. [[how-we-work#11. 함께 일하는 습관]](메인테이너가 짚어 준 습관, PC · 클라우드 모두 지킴. 새로 짚어 주신 것도 메모리가 아니라 여기에 더함), `bureau/project-memory.md`, `bureau/outbox.md`, `chronicles/sessions/`의 가장 최근 기록, `bureau/inbox.md`를 읽는다. `backlog.md`와 `prototype.md`는 그 일을 할 때 읽는다. 상황실이므로 [[how-we-work#상황실과 회의실]]도 읽는다.
2. 지난 세션의 일, 지금 단계, 다음 할 일, outbox에 남은 것("정해 주세요" · "확인해 주세요")을 짧게 요약한다.
3. inbox에 새 내용이 있으면 항목마다 함께 검토해 이번 세션의 일을 계획한다. 처리 방향에 메인테이너가 동의한 항목만 지운다. 이번 세션에 처리를 마친 항목은 묻지 않고 옮겨 지운다. 지우기 전에 원문을 세션 기록에 그대로 옮기고, 합의한 할 일은 `backlog.md`로(이번 세션에 할 것은 `project-memory.md`로). 검토 · 결정하지 못한 항목은 inbox에 남긴다. inbox의 제목 · 항목 형식은 `.claude/rules/atelier-docs.md`.
4. 그다음 요청을 처리한다. 첫 메시지가 구체적인 요청이면 요약은 몇 줄로.
