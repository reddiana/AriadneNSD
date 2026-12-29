---
title: 상황실 - 결함 아홉과 토스트, 웹 0.13.22 · Obsidian 0.3.5
tags:
  - hub
updated: 2026-12-30
---

# 상황실 - 결함 아홉과 토스트, 웹 0.13.22 · Obsidian 0.3.5

2026-12-29 ~ 30 새벽의 상황실(Opus 5.6), [[2026-12-28-02-obsidian-passed-hub]]의 다음. 중단된 세션을 이어서 함.

## 흐름

- **회의실 셋을 나란히:** backlog에서 할 만한 것을 추천해 저장 결함([[2026-12-29-01-saves-still-running]]), Obsidian 메뉴 · 테마 · 포커스([[2026-12-29-02-obsidian-menus-and-focus]]), 예제를 어디에 열지([[2026-12-29-03-example-asks-where]])를 엶. 결함 아홉(BUG-40 ~ 48)을 고침.
- **뜻하지 않은 push:** 메인테이너의 Obsidian Git 플러그인이 "vault backup"으로 `main`을 push해, 0.3.3이라고 적힌 manifest와 시험하던 파일이 올라감. 0.3.3은 내지 않고 **0.3.4 · 웹 0.13.21**로 한꺼번에 냄. 시험 파일은 `sandbox/`로 옮기고 git에서 뺌.
- **merge · push · 출시를 그림으로:** 메인테이너가 세 낱말이 헷갈린다고 해, 지금 상태를 Mermaid의 `gitGraph`와 표로 설명함.
- **Check for new releases:** 메인테이너가 버튼을 찾지 못해 Claude가 내장 브라우저로 누름. 앞으로도 Claude가 맡음. 0.3.4도 0.3.5도 누른 뒤 몇 분 만에 목록에 뜸(둘 다 Review Passed).
- **팀의 Slack 방:** 메인테이너가 부탁한 둘을 함. JetBrains 라이선스는 [[feedback-and-funding-channels]]에 정리하고, 지금의 문서에서 Confluence와 유료 앱을 뺌([[dr-0033-free-targets-stay-free|DR-0033]]).
- **토스트:** 알림이 눈에 띄지 않는다는 말에서 시작해 시안부터 출시까지 하루 안에 감 → [[2026-12-30-01-notices-as-toasts]]. 메인테이너가 확인을 건너뛰고 맡겨, 회의실이 대신 보고 **웹 0.13.22 · Obsidian 0.3.5**를 냄. E2E 88개를 포함한 CI 통과(PR #39).

## 결정

- 회의실 이름은 짧게(열 자 안팎, 구별되는 말을 앞에). 긴 이름은 보관할 때만 → skill `open-room`, [[how-we-work#11. 함께 일하는 습관]]
- Obsidian 판을 낸 뒤 Check for new releases는 Claude가 묻지 않고 누름 → `src/README.md` "판을 낼 때"
- 문서에서 Confluence를 빼고 [[backlog]]에만 "언젠가"로 둠. 지금의 배포 대상이 무료라는 약속은 그대로 → [[dr-0033-free-targets-stay-free|DR-0033]]
- 토스트가 들어간 판은 `y`를 올리지 않음(Claude는 0.14.0 · 0.4.0을 추천)
- 메일과 Slack 방에서는 AriadneNSD의 것만 처리함 → [[how-we-work#11. 함께 일하는 습관]]

## 배운 것

- 보관함에 자동 백업 플러그인이 있으면 `main`이 언제든 push될 수 있음. 단축키를 빼거나 플러그인의 push를 끄라고 메인테이너께 알림.
- 회의실의 턴이 끝났다는 알림은 늦게 올 수 있음. "쉬는 중"이라고 와도 `get_session`으로 지금 상태를 봄.
- 앱은 보관한 회의실의 worktree 폴더를 새 회의실에 다시 쓰기도 함(토스트 회의실이 `ux-docs-abstraction-00be62`에서 돎).

## 인박스에서 옮긴 것

BUG-40으로 고침.

> - 옵시디언 플러그인에서
> 	- 편집에서 예제를 불어오면 새로운 .ns.svg로 열림. 편집기를 닫았을 때 사용자는 편집한 것을 잃어버렸다고 당황 할 듯

## 다음

- 새 할 일은 [[daedalus-memory]]에, 여쭙지 않고 정한 것은 [[outbox]]에.
