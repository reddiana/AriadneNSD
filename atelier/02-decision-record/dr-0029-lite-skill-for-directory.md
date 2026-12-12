---
title: "DR-0029: Anthropic Directory에는 스크립트 없는 가벼운 skill 판 ariadne-nsd-lite를 낸다"
tags:
  - dr
status: 승인
date: 2026-12-13
supersedes:
superseded-by:
---

# DR-0029: Anthropic Directory에는 스크립트 없는 가벼운 skill 판 ariadne-nsd-lite를 낸다

> [!NOTE] 이후 변경
> - 2026-12-13: 제출한 0.9.3은 보안 스캔을 통과했으나 Directory 정책의 낱말 검사("Files with commands or web addresses": `model.md`의 주소, `SKILL.md`의 설치 안내, `NOTICE`)로 거절됐다. 0.9.4에서 웹 주소를 링크의 시작 하나로 줄이고 설치 안내는 README에만, `NOTICE`는 뺐다. 남는 주소로 다시 거절되면 이의 신청(한 번)을 한다 → [[07-claude-skill#8. 가벼운 판]]
> - 2026-12-13: 0.9.4도 같은 이유로 거절됐다(`SKILL.md`의 링크 시작, `model.md`). 0.9.5에서 `model.md`의 예시를 코드 글(`f = open(path)` · `f.read()`) 대신 말로, 한 블록의 `\n`은 두 블록으로 바꿨다 → [[07-claude-skill#8. 가벼운 판]]
> - 2026-12-13: 0.9.5도 `model.md`로 거절됐다. 0.9.6에서 셸 명령처럼 보일 낱말(open · read · run · print · key · settings file · 비밀번호)을 `model.md`에서 뺐다(예시는 평균 구하기 · 퀴즈 채점으로) → [[07-claude-skill#8. 가벼운 판]]

## 배경

Claude skill `ariadne-nsd`([[01-requirements#^r-skill|R-SKILL-01]] ~ [[01-requirements#^r-skill|R-SKILL-03]])는 번들 스크립트 `nsd.mjs`(약 979 KiB: 글꼴 · hb-subset wasm · 앱의 코드)로 모델을 검증하고 `.ns.svg`와 압축 `d` 링크를 만든다(→ [[0050-claude-skill-bundle-and-distribution|ADR-0050]]). 2026-11-27 Anthropic Directory 포털의 검증이 둘로 막았다: "스크립트는 Verified 조직만", "256 KiB가 넘는 파일은 끝까지 검사하지 못함". Verified 요청(CASE-44465F27)은 2주가 넘도록 답이 없다 → [[2026-11-27-04-skill-directory]].

메인테이너는 하루빨리 플러그인 검색에 나오기를 바란다. AI가 손으로 만드는 압축하지 않은 `#ns1.u.` 링크와 그 방법(`/llms.txt`, [[01-requirements#^r-web|R-WEB-10]])은 이미 있다.

## 결정 기준

- Directory의 검증을 지금, Verified 없이 통과한다
- 전체 판(우리 마켓플레이스)의 기능을 줄이지 않는다
- 두 판의 모델 설명이 어긋나지 않는다
- 사용자가 어느 판을 깔았는지 알고, 두 판을 함께 깔아도 부딪치지 않는다

## 검토한 대안

### Verified 답을 기다린다

- 장점: 판이 하나다.
- 단점: 언제 올지 모르고, 와도 256 KiB 문제는 남는다(`nsd.mjs` 감량은 따로 큰 일).

### 같은 id `ariadne-nsd`로 가벼운 판을 낸다

- 장점: 나중에 Verified가 되면 Directory의 같은 항목을 전체 판으로 올릴 수 있다.
- 단점: 두 판을 함께 깔면 skill 이름이 겹치고, 어느 판인지 헷갈린다.

### 다른 id `ariadne-nsd-lite`로 가벼운 판을 낸다

- 장점: 이름으로 판이 구별되고 함께 깔아도 부딪치지 않는다.
- 단점: Verified가 되면 전체 판은 Directory에 새 항목으로 따로 낸다.

## 결정

메인테이너가 2026-12-13 정했다(Verified 답은 기다리지 않음).

- 플러그인 id · skill 이름 `ariadne-nsd-lite`, 표시 이름 "AriadneNSD Lite". 전체 판 `ariadne-nsd`는 우리 마켓플레이스에 그대로 둔다.
- 자리는 같은 패키지의 `src/skills/ariadne-nsd/lite/`. 버전은 전체 판과 같은 값으로 함께 오른다. 우리 마켓플레이스에는 싣지 않고 Directory에만 낸다.
- 가벼운 판은 지시문뿐이다. Claude가 모델 JSON을 쓰고 `#ns1.u.` 링크를 만든다. 코드를 실행할 수 있으면 한 줄(`urllib.parse.quote` · `encodeURIComponent`)로 인코딩하고, 없으면 손으로 한다. 사용자가 준 `u` · `j` 링크와 `.ns.svg`는 읽고, `d` 링크는 코드가 돌 때만 `zlib`으로 푼다. 검증 · `.ns.svg` 생성 · `d` 링크 생성은 없다. 설명에서 전체 판으로 안내한다.
- 두 판의 `SKILL.md`와 references는 따로 쓰고, 같아야 하는 부분(모델 JSON · 블록 표 · 규칙 · 예시, `code-to-blocks.md`)은 테스트가 글자 그대로 비교한다. 한 원본에서 생성하는 방법은 원본이 읽기 어려워져 고르지 않았다.
- Directory에는 `main`에 merge한 뒤 기본 브랜치를 따르게 해서 낸다.

## 결과

- 좋아지는 점: 2026-12-13 포털 검증(7개)을 막힘 없이 통과했다(브랜치 커밋 `29d244d`, 파일 13개 172.3 kB). Directory에 나오면 검색에서 AriadneNSD를 찾을 수 있다.
- 감수하는 점: 가벼운 판에는 모델을 검사하는 것이 없어, Claude의 손 인코딩 · id 실수는 링크를 열 때 앱이 알린다(오류 내용 복사). 두 판의 문서를 함께 고쳐야 한다(테스트가 어긋남을 잡음).
- 후속 작업: 제출 뒤의 안전 검사 · 정책 검토 결과를 본다. Verified가 되면 전체 판을 따로 낼지 정한다.
