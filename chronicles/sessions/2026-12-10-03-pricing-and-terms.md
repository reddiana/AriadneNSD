---
title: 가격 정책, 1.0 전 파일 알림 제거, NS diagram으로 부르기
tags:
  - plan
updated: 2026-12-10
---

# 가격 정책, 1.0 전 파일 알림 제거, NS diagram으로 부르기

2026-12-10 상황실(Opus 5.5).

## 메인테이너의 요청

> 1.0이후 가격 정책을 명시하지 않으면 신뢰를 얻기 힘들어 보입니다. (한 카피도 못 팔 것 같지만) confluence 플러그인만 유료로 할 것이며 나머지는 모두 무료로 할 것입니다. 이 부분을 대문 README에 써주세요. "뒤의 버전에서 열리지 않을 수 있음" 이 말은 문서 전체에서 빼주세요. lazy loading으로 적용되는 변환기를 제공할 생각입니다.

> "NS chart"는 모두 "NS diagram"으로 고쳐주세요. 한국에서는 NS차트라고 부르지만 다른 나라에서는 NS diagram이라고 부르는 것 같습니다.

> "저장할 파일" 컬럼 자체가 필요 없습니다. 삭제해주세요.

> "You draw a chart" -> "You draw a diagram"이 맞을지 확인해주세요. 문서의 다른 곳에서도 chart가 쓰였다면 맞는지 확인해주세요.

> 한국어에서도 "NS차트"는 기존에 많이 쓰이던 용어니까 변경할 수 없지만 "차트"로 되어있는 부분에 "다이어그램"이 더 어울릴지 확인해주세요.

## 정한 것

- **가격:** 유료는 Confluence 앱 하나, 나머지(웹 · Obsidian · 데스크톱 · Claude 스킬 · Google Drive · IDE)는 1.0 뒤에도 무료 → [[dr-0027-pricing-policy|DR-0027]], README "가격" 절
- **1.0 전 파일:** "뒤의 버전에서 열리지 않을 수 있음" 알림을 앱(정보 창 · 환영 모달) · 사용법 세 언어 · README · 요구사항 · 화면 배치 · skill README에서 뺌. 옛 형식은 열 때만 불러오는 변환기로 연다 → 요구사항 R-FMT-13(`P1`), [[dr-0018-release-stages|DR-0018]]의 이후 변경, backlog "웹 1.0의 문턱". 지난 기록(`chronicles/` · `diary/` · 스케치북)과 DR-0018 본문은 그대로
- README 로드맵 표의 "저장한 파일" 열을 뺌(요구사항 5.1의 같은 열은 그대로 → outbox)
- **말:** 영어는 "NS diagram"(NS chart 안 씀), 한국어는 "NS 차트" 그대로, "NS" 없는 "차트" 단독은 "다이어그램"(용어집의 다이어그램 = NS 차트 한 장). 승인된 ADR-0004 · 0021의 "차트"와 옛 스크립트 `site/tools/req-ids-to-r.py`는 그대로. Obsidian 코드 블록 이름 `nschart`(R-FMT-12)는 설계할 때 정함

## 일하는 방식

- "로컬에서 사이트를 보겠습니다"에 전체 빌드(앱 포함)를 해 8090(첫 화면이 앱)에 띄움. 메인테이너: "앱은 빌드할 필요가 없지 않았나요? … 8090은 사이트가 아니라 앱이네요." → `.claude/launch.json`에 문서만 띄우는 `docs`(8080, `site/build.sh --serve`), [[how-we-work#11. 함께 일하는 습관]]에 "사이트만 보자면 문서만 빌드"
- `preview_stop`이 Quartz `--serve`의 자식 node를 남겨 8080을 잡고 있었음. 다시 띄우기 전에 그 프로세스를 끔
- `python .claude/hooks/doc-check.py <파일>`은 stdin을 기다려 멈춤. 단독으로 돌릴 때는 `--all`이나 `</dev/null`

## 커밋

`980ba70` `39f1d3c` `e35bfc6` `3a6c2f9` `ec8d1ca` `703326b` `873c4f2`, 판 올리기는 에이전트

## 다음 할 일

- 옛 형식 변환기(lazy loading) 구현(R-FMT-13, 1.0 전)
- [[daedalus-memory#이번과 다음 세션에 할 것|project-memory#이번과 다음 세션에 할 것]]
