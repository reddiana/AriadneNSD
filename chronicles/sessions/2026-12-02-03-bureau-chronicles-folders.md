---
title: "2026-12-02 bureau · chronicles를 맨 위로, 폴더 번호 규칙"
tags:
  - session
---

# 2026-12-02 bureau · chronicles를 맨 위로, 폴더 번호 규칙

상황실의 기록(Opus 5.5, main에서). inbox는 비어 있었다. 작은 일이라 회의실 없이 Sonnet 에이전트 둘에 맡김.

## 흐름

1. **`05-bbs`의 새 이름.** 메인테이너: "@atelier/05-bbs/ 대신 좀 멋들어진 이름 없을까요? 유럽어에서 고르면 더 좋겠어요" agora · etabli · vademecum · tableau를 냄.
2. **맨 위로.** 메인테이너: "@atelier/05-bbs/ 를 @atelier/ 동급으로 다음 순서에 넣겠습니다. 이 때도 추천이 동일한가요?" 맨 위 폴더는 번호가 없어 알파벳 순서로 놓이므로 `atelier`와 `docs` 사이에 오는 이름(atrium · bureau)으로 추천을 바꿈. 메인테이너: "bureau로". 06-chronicles를 05로 당기기로 함.
3. **chronicles도 맨 위로.** 메인테이너: "@atelier/06-chronicles/ 도 bureau랑 같은 레벨로 그 다음 순서로 넣겠습니다." 맨 위 순서 atelier → bureau → chronicles, atelier 안에는 01~04만 → `88b946d`
4. **로컬 사이트 확인.** `SKIP_APP=1 bash site/build.sh`, 8080에서 Chrome으로.
5. **두 번째 레벨의 번호.** 메인테이너: "두번째 레벨은 repo에서 [0-9]{2} 연번이 붙는 곳도 있고 안 붙는 곳도 있어요. 일관성이 없네요." 규칙을 "번호는 읽는 순서가 있는 문서 폴더(`docs/` · `atelier/`)에만"으로 정하고 `chronicles/01-sessions` · `98-fossils` · `99-assets`를 `sessions` · `fossils` · `assets`로. 탐색기의 차례는 사이트 설정으로 sessions → fossils → assets → `d3e0479`
6. **순서 확인.** 메인테이너: "번호를 빼도 publishing했을 때 기존 순서는 그대로지요?" 빌드한 사이트의 탐색기를 읽어 확인(Design → Atelier → Bureau → Chronicles → TIL, chronicles 안 세션 기록 → 아카이브). 바뀌는 것은 주소뿐.

## 결정

- 늘 여는 문서의 폴더는 맨 위 `bureau/`(프랑스어 '책상 · 사무실'), 지나온 기록은 맨 위 `chronicles/`
- 폴더 번호(두 자리)는 읽는 순서가 있는 `docs/` · `atelier/`에만. 기록(`chronicles/` · `journal/`)과 코드 · 빌드(`src/` · `site/`)에는 붙이지 않음

## 위험 · 남은 것

- 옛 사이트 주소 `/atelier/bbs/…` · `/atelier/chronicles/…`는 열리지 않는다(바깥 링크가 있으면 깨짐).
- 지난 세션 기록 · 시안 HTML · `project-memory`의 지난 결정 줄에는 옛 경로가 남아 있다(그때의 기록).
- `bureau/README.md`의 promotion 줄은 이미 낡음(promotion은 chronicles에 있음).

## 다음 할 일

`project-memory.md`의 "이번과 다음 세션에 할 것" 그대로.
