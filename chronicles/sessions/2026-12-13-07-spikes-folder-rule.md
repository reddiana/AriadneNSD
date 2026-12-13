---
title: 스파이크 폴더의 기준
tags:
  - plan
updated: 2026-12-13
---

# 스파이크 폴더의 기준

2026-12-13 회의실(Opus 5.5, 브랜치 `claude/spikes-folder-rule-7aa4bb`). 특허 검색 회의실에서 상황실이 "스파이크 · 검토의 글"이라는 규칙을 넓게 읽어 결과를 `atelier/04-spikes/`에 두라고 했고, 메인테이너는 그것을 `chronicles/`에 두었다(→ [[2026-12-13-06-patent-search]]). 메인테이너의 뜻: "스파이크 폴더에는 스파이크에 관련된 것만".

## 흐름

- `04-spikes/`의 문서 일곱을 성격별로 나눴다.
  - 스파이크 넷(`container-tree-spike` · `block-kind-descriptor-spike` · `field-and-commit-spike` · `quartz-v5-spike`): 실제 코드 · 빌드로 기술 질문에 답한 실험. 그대로 둔다.
  - `prototype`: 이미 `chronicles/fossils/`에 있었는데 `04-spikes/README.md`의 표에 줄이 남아 있었다. 줄을 지웠다.
  - 검토의 글 둘(`interaction-abstraction-review` · `block-kind-addition-review`): 앞의 것은 스파이크 셋을 낳았고, 뒤의 것은 스파이크로 정한 블록 종류 기술자(ADR-0055)를 다시 봤다. Claude는 새 폴더 `05-reviews/`를 추천했으나 메인테이너가 "스파이크 곁에 둠"을 골랐다.
- 옮긴 문서가 없어 링크 · `permalink`는 바뀌지 않았다.

## 정한 것

- `04-spikes/`에는 스파이크의 글과, 스파이크를 낳거나 스파이크로 정한 설계를 다시 본 검토의 글만 둔다. 스파이크와 상관없는 조사(특허 검색 등)는 성격에 맞는 곳에 둔다. 고친 곳: `04-spikes/README.md` · `atelier/README.md` · [[how-we-work#3. 문서]] · `.claude/rules/atelier-docs.md` · `CLAUDE.md`의 표.

## 다음 할 일

- 없음.
