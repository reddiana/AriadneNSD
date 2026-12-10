---
title: 패키지마다 자기 버전
tags:
  - plan
updated: 2026-12-10
---

# 패키지마다 자기 버전

2026-12-10 회의실(Opus 5.5), 브랜치 `claude/angry-williamson-805237`.

## 메인테이너의 요청

[[2026-12-10-04-deploy-units-figure]]에서 "배포 단위와 패키지" 그림을 버전업의 기준으로 삼기로 하고 "버전 기준을 바꿈"을 골랐다. 그 회의실에서 한 말:

> core · editor · fonts가 버전 하나(core 버전)이었던 것도 실제 core의 버전을 core버전이라고 불러주세요.

## 흐름

1. [[0063-versions-per-shell-and-core|ADR-0063]] · `src/scripts/versions.json` · `versions.mjs` · 버전이 보이는 곳(`coreVersion`, About, `nsd.mjs --version`, T-0332)을 읽고 새 기준의 초안을 냈다: 세 패키지가 `0.10.1`에서 저마다 이어 가고, 셸은 `bundles`의 패키지 번호가 오르면 오른다.
2. 물음 셋(A About에 보일 번호, B `nsd.mjs --version`, C 패키지 번호는 자기 소스로만 오름). 메인테이너: "A1 · B · C 모두 추천대로 해 주세요." → About에 셸 · core · editor, skill은 지금처럼 skill · core, editor는 core가 올라도 오르지 않음.
3. [[0064-version-per-package|ADR-0064]]를 쓰고, ADR-0063 · [[dr-0018-release-stages|DR-0018]] · [[ux-decisions#AL2. 정보 창과 문제 알리기 보고서의 버전 문구|AL2]]에 이후 변경을 달았다. Sonnet 에이전트가 코드(`versions.json` · `versions.mjs`와 테스트 T-2952 ~ T-2954, `editorVersion`, About 문구, T-0332)를, Claude가 문서(`src/README.md` "판을 낼 때", 아키텍처 4장 그림 범례 · 글머리 · 7장, 요구사항, UX, 상세 설계, 용어집, 코딩 가이드)를 고쳤다.
4. 메인테이너: "이대로 승인합니다" → ADR-0064 승인.

## 정한 것

- `core` · `editor` · `fonts`는 저마다 자기 버전을 갖고, "core 버전"은 `packages/core`의 것 → [[0064-version-per-package|ADR-0064]]
- 셸은 번들하는 패키지의 버전이 오를 때 오른다. skill은 core · fonts만 번들해 editor의 변경으로 오르지 않는다 → 같은 곳, `src/scripts/versions.json`의 `bundles`
- About의 버전 줄은 셸 · core · editor(`버전 0.10.2 · core 0.10.1 · editor 0.10.2`) → [[10-screen-layout]], AL2의 이후 변경

## 위험 · 다음 할 일

- 판 번호는 올리지 않았다. `pnpm versions`는 editor(About 문구가 바뀜, 그러면 웹도)와 core(`version.ts` · `index.ts`의 주석만 바뀜)를 올리라고 알린다. 검사는 주석인지 가리지 않아 "주석만 바뀌면 올리지 않는다"는 규칙과 부딪친다. core를 올리면 skill도 오른다. 판을 낼 때 정한다.
- 웹 · Obsidian · skill의 테스트와 E2E는 돌리지 않았다(그 코드는 바뀌지 않음, About 문구는 editor의 테스트가 봄).
