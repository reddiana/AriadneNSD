---
title: project-memory를 daedalus-memory로
tags:
  - plan
updated: 2026-12-14
---

# project-memory를 daedalus-memory로

2026-12-14 회의실(Opus 5.5). 상황실의 첫 지시: `bureau/project-memory.md`를 `bureau/daedalus-memory.md`로 바꾸고 이 파일을 이름으로 가리키는 곳을 모두 맞춘다(Daedalus는 메인테이너가 Claude를 부르는 이름 "달"의 출처).

## 흐름

- `git grep`으로 가리키는 곳을 찾았다: 규칙(CLAUDE.md · `.claude/skills/` · `.claude/rules/`), [[how-we-work]]와 그 그림 SVG · 생성 스크립트, `bureau/` · `atelier/`의 문서, `site/quartz.layout.ts`, TIL, 그리고 세션 기록 · 타임라인의 위키링크 약 110개.
- 메인테이너께 세 가지를 여쭘(아래 "정한 것").
- `git mv`, 머리말에 `permalink: bureau/project-memory`(→ [[dr-0028-keep-site-url-with-permalink|DR-0028]]), 제목을 Daedalus Memory로. 바꾼 뒤 표 속 위키링크의 별칭 `|`가 칸을 늘려 문서 검사가 알렸고, 표 줄에서만 `\|`로 고쳤다. 커밋 `92d9150`(97개 파일).

## 정한 것

- 문서 제목도 "Daedalus Memory"(메인테이너).
- 지금 모습을 적는 문서(규칙 · how-we-work · 그림 · 생성 스크립트)는 낱말 "project-memory"도 "daedalus-memory"로. 날짜를 단 지난 일 문장(TIL [[claude-code-context-loading]]의 2026-12-05 줄)은 그대로(메인테이너).
- 지나온 기록(세션 기록 · `diary/timeline.md`)은 본문을 두고 링크만 새 파일로: `[[daedalus-memory|project-memory]]`처럼 보이는 글자는 그때 이름(메인테이너).

## 배운 것

- 위키링크에 별칭을 더해 일괄로 바꿀 때는 표 안의 `|`를 `\|`로 써야 표 칸이 늘지 않는다.
