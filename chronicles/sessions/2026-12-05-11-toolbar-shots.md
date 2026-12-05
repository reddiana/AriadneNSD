---
title: 툴바 캡처 다시 찍기
tags:
  - plan
updated: 2026-12-05
---

# 툴바 캡처 다시 찍기

2026-12-05 회의실(Sonnet 5.5, 브랜치 `claude/toolbar-shots-98227c`). 메인테이너 말: "툴바 나오는 캡처들이 다 오래됐습니다."

## 한 일

- 저장소의 그림을 모두 훑어 툴바가 보이는 캡처의 목록을 만들었다. 모두 `doc-shots`(`docs/02-ux-design/assets`)와 `manual-shots`(`apps/manual/img/{ko,en,de}`)로 만든다. 손으로 찍은 툴바 캡처는 `diary/assets`에만 있다. README · 사이트의 `og-image.png`에는 툴바가 없다. 사용법 동영상은 그날 이미 호출 아이콘이 든 툴바로 다시 찍혀 있었다.
- 메인테이너의 결정: 두 스크립트를 통째로 다시 돌리고, `diary/`는 그때의 기록이라 그대로 둔다.
- 메인테이너 PC의 worktree에서 `doc-shots`(110개)와 `manual-shots`(21개)를 돌렸다. 옛 그림과 픽셀 단위로 비교해, 차이가 잡음뿐인(최대 색 차이 1~37) 8장은 되돌렸다. 나머지 61장을 커밋했다(`557376f`).

## 발견

- 바뀐 까닭은 둘이었다. 첫째, 창 전체 그림(사용법의 `tour-*` · `ref-*-menu` · `ref-insert-hint` · `ref-palette`, `visual-design-screen-*`, `web-screen-layout-annotated*`)에 툴바의 호출 아이콘이 들어갔다. 둘째, `interaction-*` 약 30장에서 다이어그램 전체를 감싸던 선택 테두리가 빠졌다. 이것은 9dba2c7의 doc-shots `deselect` 수정 뒤에 그림을 다시 찍지 않아 남아 있던 것이다(예: `interaction-drag-move`의 1 · 3단계가 블록 넷 모두 선택돼 보였음).
- 같은 날 사용법의 `ref-insert-hint` · `ref-palette`를 찍었는데도 툴바 자리가 달랐다. 그 사이에 툴바가 또 바뀌었다는 뜻이니, 툴바를 바꾸는 커밋은 두 스크립트를 다시 돌리는 일과 묶는 것이 좋다.
- 캡처하면서 앱의 버그는 보지 못했다.
