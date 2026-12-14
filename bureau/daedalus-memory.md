---
title: Daedalus Memory
permalink: bureau/project-memory
tags:
  - plan
updated: 2026-12-15
---

# Daedalus Memory

> [!abstract] 이 문서는
> Claude만 세션 시작에 읽는 메모리로, **지금 어디에 있는지**를 한 화면으로 보여 줍니다. 남은 일 전체는 [[backlog]], 메인테이너의 답을 기다리는 것은 [[outbox]], 지나온 일은 [[chronicles/sessions/README|세션 기록]]에 있습니다.

## 지금 단계

**웹 베타 중(2026-11-21 시작), Obsidian 첫 베타 0.1.0을 냄(2026-12-10, BRAT).** 베타 동안 웹의 `P1`을 다듬고, 그다음 웹 1.0 → [[backlog#웹 1.0의 문턱]], [[dr-0018-release-stages|DR-0018]]

- 앱 https://ariadnensd.com/ (사용법 `/manual/`, 소개 `/about`). 지금의 판 번호는 적지 않고 `git tag --sort=-creatordate`로 본다(낡기 때문). 1.0 전 형식의 파일은 열 때만 불러오는 변환기로 연다(구현 전, backlog)
- 코드 `src/` → `src/README.md`, 규칙 [[07-coding-guide]], 문서 지도 [[docs/README#문서 지도|문서 색인]]
- 테스트 커버리지 → [[test-coverage]], 결함 → [[defects]]

## 정한 것이 어디까지 갔나

사이트에 아직 없는 결정만 적습니다. 사이트에 올라가면 그 줄을 지웁니다(메인테이너가 확인할 것은 [[outbox]]로). 로컬 앱 http://localhost:5173 (`pnpm dev`), 사이트 https://ariadnensd.com/

| 결정 | 정한 곳 | 지금 | 커밋 |
| --- | --- | --- | --- |

## 긴 작업 대기열

push · E2E · 전체 검사 · 커버리지 · 사이트 빌드는 상황실이 허락한 세션이 돌립니다. 상태는 기다림 → 허락 → 도는 중 → 끝, 끝난 줄은 세션 기록으로 옮기고 지웁니다.

| 세션 | 할 일 | 대상 커밋 | 상태 | 순서 · 조건 |
| --- | --- | --- | --- | --- |

## 이번과 다음 세션에 할 것

줄 끝의 날짜는 마지막으로 참임을 확인한 날입니다. 브랜치 · PR · worktree · push 상태는 적힌 대로 믿지 않고 `git branch -a` · `git worktree list` · `gh pr list`로 봅니다.

- [ ] 사용법(`src/apps/manual/pages/*.html`)에 탭 아이콘이 없음(사이트 머리 M114의 남은 것) → [[2026-12-12-07-site-header-logo]] (2026-12-15)
- [ ] 클라우드 첫 시험(BUG-26, PR #1 merge됨)의 결과 비교 정리. 커넥터 deny(Google Docs · Drive …)가 다음 클라우드 회의실의 `/context`에서 빠졌는지 확인 → [[dr-0026-cloud-for-settled-work|DR-0026]] (2026-12-05)
- [ ] 다음 클라우드 회의실 때: 앱의 PR 감시(`bind_pr` · `set_monitor`)가 CI 통과에도 상황실을 깨우는지, 클라우드가 연 PR에 걸리는지 시험해 [[how-we-work#8. 커밋과 push]]에 적음 → [[2026-12-15-02-competitor-room-placement-duplicate-hub]] (2026-12-15)
- [ ] 뒷정리: merge한 회의실의 worktree(`git worktree list`의 `.claude/worktrees/` 아래 셋)와 main에 merge된 로컬 브랜치(`git branch --merged main`, `agy/…`는 권한 검사로 막혔던 것) (2026-12-15)
- [ ] 브랜치 `claude/wizardly-newton-3ikl2s`(촬영 스크립트의 선택 테두리 수정, main에 없는 커밋 셋, PR 없음): 살펴보고 merge하거나 버림 → [[2026-12-05-10-docs-sync-ux]] (2026-12-15)
- [ ] C&C 그림을 메인테이너가 고친 뒤 [[01-architecture#3. 실행 중의 모습]]의 카탈로그 표와 맞춤 (2026-12-15)
- [ ] CI에서 T-0022가 간헐 실패하는지 지켜봄. T-0171(`core/src/commands/properties.test.ts`의 `toBeGreaterThan(50)`)이 무작위 생성의 명령 수 하한으로 한 번 실패(2026-12-10) → 하한을 고정 시드나 더 낮은 값으로 → [[backlog#MVP 개발]] (2026-12-15)
- [ ] AT-05: 메인테이너가 기준 기기를 정하면 다시 재고, 남은 여섯 명령을 어떻게 할지 → [[backlog#리팩토링]] (2026-12-15)
- [ ] 결함 후보: Claude 스킬이 locale "de"로 저장한 .ns.svg 그림의 머리 글자를 "Method"로 그림(사이트에서는 "Methode"). 재현해 보고 [[defects]]로 → [[2026-12-10-13-promo-check-and-worksheet-post]] (2026-12-10)
- [ ] 새 회의실 후보: 사용법 세 언어(`src/apps/manual/pages/ref-*.html`)에 "수업에서 쓰기" 꼭지([[promotion-teachers#교사]]의 안 그대로) (2026-12-12)
- [ ] Directory 가벼운 판 `ariadne-nsd-lite`: 0.9.6(`11bdc7f`)에 이의 신청 CASE-00418125 대기(Verified 요청 CASE-44465F27도 열림). **답이 올 때까지 `main`의 skill 단위(`src/skills/ariadne-nsd/**`)를 바꾸지 않음**(새 판이 잡히면 이의 신청이 닫힘. `git log 11bdc7f..main -- src/skills/ariadne-nsd`가 비어 있어야 함). 답이 오면 먼저 NOTICE(맨 위와 skill 사본)의 D2Coding 문장을 고침 → [[2026-12-14-03-readme-license]], [[2026-12-13-01-skill-directory-lite]] (2026-12-15)
- [ ] 홍보: Mastodon 승인 · AlternativeTo 검토 · 페이스북 그룹 승인 · Reddit 이의 신청의 답을 기다림, awesome PR #6은 1월 초 다시 봄. Show HN · X 링크 답글은 하지 않고 Reddit 새 글은 정지가 풀리기 전엔 없음 → [[promotion]] (2026-12-13)

## 열린 질문이 있는 곳

원본은 각 문서의 미결정 절입니다: [[01-requirements#6. 미결정 사항]], [[02-interaction-rules#미결정 사항]](정한 것은 [[ux-decisions]]), [[01-architecture#8. 위험과 검증이 필요한 사항]], [[04-obsidian-plugin#미결정 사항]], 제안됨 ADR → [[atelier/01-architecture-decision-record/README|ADR 목록]]
