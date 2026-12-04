---
title: "상황실: 문서만 바뀌면 CI를 건너뜀 (마무리)"
tags:
  - plan
updated: 2026-12-05
---

# 상황실: 문서만 바뀌면 CI를 건너뜀 (마무리)

2026-12-05 상황실(Sonnet). 회의실 없이 백그라운드 에이전트(Sonnet) 하나로 끝낸 작은 일.

## 논의 흐름

- 메인테이너: "push할 때 마다 ci가 도나요?" → `main`에 push할 때마다 `ci.yml`과 `pages.yml`이 돌고, `paths` 조건이 없어 문서만 고쳐도 CI 전체가 돎을 확인. → [[github-actions-triggers]]
- 메인테이너: "문서만 바뀌면 CI는 건너뛰게 해주세요"
	- 상황실이 먼저 확인: `src/`의 테스트가 `docs/`를 읽으므로(`docs-agree.test.ts` 등) `docs/`는 CI 대상에 남김. `main`에 브랜치 보호가 없어 건너뛴 PR 검사가 merge를 막지 않음.
	- 에이전트가 `ci.yml`의 `push` · `pull_request`에 `paths` 포함 목록(YAML anchor로 공유)을 넣고, 테스트 · 스크립트가 읽는 `src/` 밖의 파일을 찾아 더함: `.editorconfig` · `.gitattributes`, `bureau/defects.md` · `ux-decisions.md`(테스트 목록 검사), 사이트 설정 세 파일, `.claude-plugin/` · `LICENSE` · `NOTICE`, 갤러리 로고 두 개. 테스트 아키텍처 5장에 같은 설명(C8). `4921f99`
- 메인테이너: "단위 테스트가 참조하는 docs/의 범위를 확인해서 ci 범위를 더 좁힐 수 있나요?" → 실제로 읽는 것은 `docs/`의 8개 파일과 `05-spec/` 폴더. 좁히면 새로 읽게 된 문서를 목록에 빠뜨릴 위험이 있음을 알림. 메인테이너: "docs/** 그대로".

## 결정

- CI는 코드 · `docs/` · 테스트가 읽는 파일이 바뀔 때만 돈다. 사이트 빌드(`pages.yml`)는 그대로 매 push.

## 발견한 위험

- YAML anchor를 GitHub Actions에서 쓴 것은 처음. 이번 push가 `ci.yml`을 바꾸므로 CI가 도는지로 확인.
- 테스트가 `src/` 밖의 파일을 새로 읽게 되면 `ci.yml`의 `paths`에 더해야 한다(잊으면 그 파일만 바뀐 push에서 CI를 건너뜀).

## 다음 할 일

- 지난 기록의 다음 할 일 그대로 → [[2026-12-05-06-control-room-cloud-test#다음 할 일]]
