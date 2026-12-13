---
title: 튜토리얼의 push 전 검사와 0.10.6
tags:
  - plan
updated: 2026-12-12
---

# 튜토리얼의 push 전 검사와 0.10.6

2026-12-12 상황실(Opus 5.5). 메인테이너의 요청: "마무리".

## 한 것

- push하지 않은 커밋 13개(Struktogramm 튜토리얼의 merge, 홍보의 확인할 것, YouTube 아바타 PNG)를 push 전에 검사함. `pnpm test-list:strict`는 채울 것이 없었음.
- `pnpm check`에서 T-3038(튜토리얼 빌드가 잘못된 조각에서 실패하는지)이 5초 제한을 넘어 실패(6.4초). 홀로는 통과했음. 빌드를 다섯 번 띄우는 테스트라 성능 테스트가 아니므로 제한을 30초로 늘림. 다시 돌린 전체 검사는 통과. 사이트 빌드(`SKIP_APP=1`) 통과. E2E는 편집기의 동작이 바뀌지 않아 돌리지 않음.
- `pnpm versions`가 editor(튜토리얼 기호 그림 `tutorialSymbols`의 export)와 web(갤러리 머리 · 꼬리의 튜토리얼 링크)을 올리라고 알려, 둘을 0.10.6으로 올리고 "이 버전에서 바뀐 것"을 튜토리얼로 고침(en · ko · de). 판 `v0.10.6`을 냄.

## 다음 할 일

[[daedalus-memory#이번과 다음 세션에 할 것|project-memory#이번과 다음 세션에 할 것]] 그대로.
