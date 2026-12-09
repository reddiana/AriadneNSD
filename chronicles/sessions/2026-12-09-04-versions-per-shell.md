---
title: 셸마다 버전, core 버전 하나
tags:
  - architecture
  - release
  - implementation
updated: 2026-12-09
---

# 셸마다 버전, core 버전 하나

2026-12-09 회의실(Opus 5.5), 브랜치 `claude/versioning-00b016`(main에서). 상황실의 지시: core와 셸(웹, Obsidian, 앞으로의 데스크톱 · Google Drive · Confluence · IDE 플러그인 · Claude skill)이 저마다 버전을 갖도록 판 매기기를 다시 정한다. 출발점은 메인테이너의 생각: "core가 변경되면 각 셸은 버전이 증가하지만 core 변경 없이 각 셸이 변경되면 그 셸만 버전이 또 증가하는 게 맞을 것 같아요". 결과는 [[0063-versions-per-shell-and-core|ADR-0063]].

## 흐름

1. **번호의 단위와 언제 오르나.** 지금 판(웹 · core · skill이 한 번호)을 읽고 단위 · 오름 규칙 · 보이는 곳 · 태그의 안을 대안과 함께 올림. Claude는 처음에 셸이 쓰는 core를 커밋 해시로 알리는 안(B)을 추천했다.
2. **core 번호를 보이게.** 메인테이너: "어느 쉘의 어느 버전이 어떤 core에서 문제가 생겼다는 것을 달님은 잘 아실 수 있으시겠지요. 저도 쉽게 알 수 있을까요?" 해시로는 사람이 쉽게 알 수 없음을 인정하고, core에도 번호를 하나 두어 About에 "버전 {셸} · core {core}"로 보이는 안(C)으로 바꿈.
3. **저장소 하나로 괜찮은가.** 메인테이너: "여러 쉘들을 하나의 repo로 관리하는게 복잡하지 않을까요?" 코드는 한 저장소에 두고, 배포 채널이 요구할 때만(BRAT 자동 갱신, Obsidian 커뮤니티 목록, Electron 자동 갱신) 배포 전용 저장소를 두는 안(R3)을 추천. 메인테이너: "그렇게 초안 써 주세요" → "이대로 승인".
4. **1부 구현(Sonnet 에이전트).** `pnpm versions`(버전 파일의 일치, 범위 안 파일이 바뀌었는데 판이 그대로인지)와 `--release <태그>`, CI · Release 워크플로, `src/README` "판을 낼 때", 아키텍처 7장, 요구사항 5.1, skill 설계 7장. 처음에 ADR은 "판을 올리지 않으면 `pnpm check`가 실패"라 적었으나 회의실 브랜치는 판을 올리지 않으므로 `pnpm check`는 알림만, 엄격한 검사는 main push의 CI로 고침(ADR의 "이후 변경").
5. **2부 구현(Sonnet 에이전트).** 상황실이 키 힌트 회의실을 main에 merge한 뒤 편집기 쪽: core의 `coreVersion`, 셸이 `createEditor`에 넘기는 `shellVersion`, About의 두 번호, Obsidian에서 "이 버전에서 바뀐 것"을 숨김(웹의 것), skill `--version`.
6. **판 올리기.** 메인테이너: "네, 0.10.0으로 올립시다", "skill 0.9.1". core · 웹 0.10.0, skill 0.9.1, Obsidian 첫 베타는 0.1.0 그대로(core 0.10.0을 담음). "이 버전에서 바뀐 것"을 en · ko · de로 다시 씀.
7. **merge.** 상황실의 전체 검사에서 T-2950이 부하 아래에서 실패. 화면이 뜨기가 아니라 `help.about` 명령의 등록을 기다리게 고침(다시 시도 · 시간 늘리기가 아님). 상황실이 다시 검사하고 push해 PR #10의 CI(E2E 포함)가 통과한 뒤 로컬 main에 merge(`e5f0d1d`).

## 결정

- 번호의 단위: core(`packages/core` · `editor` · `fonts`, 번호 하나), 웹, skill, Obsidian, 앞으로의 셸은 0.1.0부터. `apps/manual` · `apps/gallery`는 번호 없음(gallery는 웹의 범위) → [[0063-versions-per-shell-and-core|ADR-0063]]
- core가 바뀌면 그 core를 담는 셸이 모두 오르고, 셸만 바뀌면 그 셸만 오른다.
- 태그: 웹 `v0.10.0`(Latest), skill `skill-v0.9.1`, Obsidian 맨 번호 `0.1.0`, 앞으로의 셸 `desktop-v…`, core는 태그 없음.
- 저장소: 코드는 한 저장소, 배포 전용 저장소는 채널이 요구할 때만(R3).
- About: "버전 {셸} · core {core}"(UX [[ux-decisions]] AL2). 파일 형식의 버전(3)은 따로.
- changesets는 쓰지 않음(태그 모양이 Obsidian의 맨 번호 규칙과 맞지 않고 changeset 파일이 필요).

## 발견한 위험

- Release 워크플로의 새 조건(`skill-v*`, `v`가 없는 태그 → Obsidian)은 실제 Actions에서 아직 돌지 않았다. 첫 판을 낼 때 확인한다.
- T-2950처럼 편집기 UI의 명령은 화면이 뜬 뒤의 effect에서 등록된다. 명령 목록을 읽는 테스트는 그 등록을 기다려야 한다.
- `src/scripts/test-ids.json`(다음 번호 2960)은 나란한 브랜치와 merge 때 부딪칠 수 있다.

## 다음 할 일

- 상황실 · 메인테이너: push, 그리고 판 내기 웹 `v0.10.0` → `skill-v0.9.1` → Obsidian `0.1.0`(BRAT 베타).
- 마무리의 전체 검사에서 `pnpm test-list:strict`로 새 테스트(T-2920 ~ 2951)의 한국어 이름을 채움(`node --test`로 도는 versions 테스트는 목록에 없음).
