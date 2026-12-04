---
title: "상황실: README 폴더 구성 · timeline 날짜 제목 · diary 이름 (매듭)"
tags:
  - plan
updated: 2026-12-03
---

# 상황실: README 폴더 구성 · timeline 날짜 제목 · diary 이름 (매듭)

2026-12-02 밤 ~ 12-03 상황실. 회의실 둘을 열어 merge했고, 상황실이 둘이 되어 이 세션은 매듭을 짓고 보관한다(다른 상황실이 회의실 `drag-video`를 데리고 있어 그쪽이 남음).

## 한 일

- 회의실 "README 폴더 구성"(Sonnet · medium): bureau · chronicles 배치에 맞춰 README 폴더 표 · 뒤로 가기 링크를 고침 → [[2026-12-02-04-readme-folder-layout]]. merge `0b58752`.
- timeline: 마지막 날짜 제목 `### 2026-11-03 밤 ~ 11-04` 아래에 #335 ~ #442 약 108개가 날짜 구분 없이 붙어 "11-04에서 멈춘 것"으로 보였음. Sonnet 에이전트가 날짜별 `###` 제목 13개로 나눔(`db3504e`), `updated` 갱신, 세션 끝날 때 할 일 4번에 "새 날짜면 제목을 새로 단다" 규칙을 더함.
- `chronicles/`와 `journal/`의 의미가 겹친다는 지적 → 이름을 `diary/`로 정함(후보: odyssey · travelogue · fable · conte · carnet · diario …, 메인테이너가 diary 선택). 회의실 "journal → diary"(Sonnet · medium) → [[2026-12-03-01-rename-journal-to-diary]]. merge `e615753`. 남은 빌드 산출물 `journal/`(미추적)은 지움. 메모리 파일의 `journal/` 경로도 `diary/`로.
- `.gitignore`에 `.idea/`(`dbeba37`).

## 발견한 위험

- 상황실이 둘이 되어(다른 쪽: "마우스 드래그 동영상 재제작", 회의실 `drag-video`) 같은 `main` 체크아웃을 쓰면 `project-memory` · 세션 목록 · push가 겹칠 수 있음 → 이 세션을 보관하고 그쪽이 이어 감.
- 상황실은 회의실의 "merge 하세요"를 그대로 믿지 않고 그 회의실 기록에서 메인테이너의 작별 인사 · 마무리를 확인한 뒤 merge함(첫 회의실은 확인됨, 둘째는 메인테이너가 상황실에서 직접 승인).

## 다음 할 일

- push는 열린 회의실(`drag-video`)이 끝난 뒤 남은 상황실이 한 번에. push 직전 `git log origin/main..HEAD`로 확인(이 세션이 남긴 push 안 한 커밋 10여 개: README · timeline · diary · .gitignore). 문서 · 스크립트 변경뿐이라 판 번호는 올리지 않음.
- `.claude/worktrees/`의 옛 폴더(`agy-stage2-3-4` · `agy-stage3-4-tests` · `mockup-u3-u6-1d8628` · `spike-container-tree-ca300b` · `gallery-line-width-c35c3b`)는 정리 대상 → `clean_up_worktrees`로 확인.
