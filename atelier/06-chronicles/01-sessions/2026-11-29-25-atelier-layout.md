---
title: "2026-11-29 분신: 아뜰리에 문서 배치 다시"
tags:
  - session
---

# 2026-11-29 분신: 아뜰리에 문서 배치 다시

본체가 연 분신의 기록. 브랜치 `claude/atelier-layout-8f3aff`(worktree `gallery-line-width-c35c3b`). 메인테이너가 Obsidian에서 직접 옮기고, Claude는 경로 · 링크 · 설정 · 설명을 맞췄다.

## 과제

메인테이너: "아뜰리에 디렉토리 문서 배치 다시 논의하고 싶어요. 분신 열어주세요."

## 흐름과 결정

1. 메인테이너: "@atelier/records/ 가 이상합니다. "장부"라고 부르지 말아주세요. 굳이 번역한다면 "기록"이겠지요. 근데 거기에 coverage가 있는게 맞나 모르겠네요. coverage는 현재 스코어입니다" → 자리를 고르는 창을 냈으나 메인테이너: "내가 직접 디렉토리를 만들고 파일을 이동하겠습니다. 필요하면 파일명도 바꿀께요."
2. 메인테이너가 처음에 다른 분신(block-figures)의 worktree `ca300b`에서 옮기려 해서 알렸다. 이 분신의 폴더를 보관함으로 열어 옮김
3. 메인테이너가 옮긴 배치: `01-architecture-decision-record/` · `02-decision-record/` · `03-sketchbook/`(sketchbook → `README.md`) · `04-spikes/` · `05-bbs/`(backlog · defects · test-coverage(옛 coverage) · inbox · outbox · status · promotion) · `06-chronicles/`(`01-sessions/` · `98-fossils/`(prototype · requirements-rework) · `99-assets/` · requirement-changes). records/는 없앰
4. 메인테이너: "@atelier/README.md 와 @atelier/how-we-work.md 를 합쳐서 README로 만들어주세요" → 합침. 나중에 "아뜰리에 README를 아까처럼 how-we-work.md를 분리해주세요." → 다시 나눔(README는 소개 · docs와의 차이 · 구성, how-we-work는 일하는 방식)
5. 옮기며 첫 제목이 빠진 문서 다섯을 두고 규칙을 세 번 골랐다. 마지막은 "예전 규칙 그대로"(title과 첫 제목을 같게) → 다섯에 첫 제목을 되살림. 209개에서 빼던 커밋은 되돌림
6. 홍보 문서가 `draft: false`로 바뀌어 있었다 → 메인테이너: "홍보 문서 공개합시다"
7. 메인테이너: "@atelier/05-bbs/ 와 @atelier/06-chronicles/ 은 publishing하면서 앞에 숫자를 빼주세요" → 사이트에서는 `atelier/bbs` · `atelier/chronicles`. bbs 안의 차례는 끌어서 정하는 창으로: backlog, defects, test-coverage, inbox, outbox, status, promotion
8. 메인테이너: "@atelier/05-bbs/status.md 문서명을 바꾸고 싶습니다. 이 문서의 제1 목적은 달님(클로드)의 메모리 유지입니다." → 고르는 창에 메인테이너가 직접 적음: `project-memory`(제목 Project Memory)
9. 메인테이너: "journal이나 chronicles등은 왜 소문자로 시작하나요?" → 사이트 목록은 README가 없으면 폴더 이름을 씀. 메인테이너: "둘 다 해주세요. 이름은 BBS, Chronicles로" → 두 폴더에 README, 사이트에 journal의 README도 실음
10. UX 설계 문서의 그림 설명 117곳에서 "앱에서 찍었다(스크립트 경로)"를 뺌(메인테이너: "이런거 다 제거해주세요."). 시각 디자인 머리말의 출처 안내 한 줄은 남김
11. 아뜰리에 README 구성 표를 위치 순서로, 05-bbs 칸은 사이트 차례로

## 한 것

- 경로 · 링크: 옛 경로의 위키링크와 깨진 마크다운 링크(README의 DR-0018 · ADR-0036), `CLAUDE.md`, 아뜰리에 README · how-we-work, `docs/README.md`, `CONTRIBUTING.md`, "장부" → "기록"
- 스크립트 · 설정: `doc-check.py`(세션 기록 제외 경로), `session-usage.mjs`, `test-list.mjs`(defects · ux-decisions), `co-change.json`, 사이트(`prepare-content.mjs`의 폴더 이름 · journal README, `quartz.config.ts`의 세션 정렬, `quartz.layout.ts`의 bbs 차례), `pages.yml` 주석, how-we-work 그림 스크립트와 넘침 검사 스크립트의 폴더
- status → project-memory: 링크 111곳, `CLAUDE.md` · how-we-work의 이름, how-we-work 그림 셋(다시 만들고 넘침 검사 통과)
- `main`(block-figures)을 받아 충돌 6곳을 풂

## 확인한 정도

- `python .claude/hooks/doc-check.py --all` 통과, `node scripts/test-list.mjs --check` 통과
- 위키링크가 실제 파일로 이어지는지 따로 검사: 세션 기록 밖에서는 예시 링크만 남음
- `SKIP_APP=1 bash site/build.sh` 오류 없음, 로컬(8081)에서 메인테이너가 봄. 사이트의 아뜰리에 페이지에서 깨진 링크는 지난 세션 기록 안의 네 곳뿐(전부터 있던 것)

## 남은 것

- 사이트 주소가 바뀐다: `/atelier/adr/…` → `/atelier/01-architecture-decision-record/…` 등. 옛 주소는 열리지 않는다
- 지난 세션 기록 안의 깨진 링크 넷(붙여넣은 이미지, `visual-design-anatomy.svg`, ADR-0056 이름 오타, `app://obsidian.md`)은 그때의 기록이라 그대로
