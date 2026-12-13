---
title: "2026-11-29 본체: 아뜰리에 정리 · ADR 그림 (마무리)"
tags:
  - session
---

# 2026-11-29 본체: 아뜰리에 정리 · ADR 그림 (마무리)

본체 세션(`local_a75ad7d7-…`)이 [[2026-11-29-16-hub-stage3-done]]에 이어 간 기록. 주제의 내용은 분신의 기록에 있고, 여기에는 흐름 · 결정 · 일하는 방식만 적는다.

## 흐름

1. 메인테이너: "아뜰리에 정리하고 싶어요. prototype.md는 따로 나와있는게 생뚱 맞아요. reuirements-xxx 문서도 어딘가에 정리가 필요합니다." → Sonnet 분신 `atelier-tidy`. M94의 4안으로 `records/` · `archive/` · `spikes/`에 옮김, 사이트 빌드 통과, merge `bfae750` → [[2026-11-29-17-atelier-folders]]
2. 메인테이너: "adr-0054~56 문서에 이해를 돕기위한  다이어그램이나 svg를 적절하게 삽입해주세요." → 분신 `adr-diagrams`. 승인 ADR의 본문 규칙에 걸려 분신이 묻게 함.
3. 메인테이너(본체에): "본문을 고쳐도 되지 않나요? 이해를 돕기위한 그림일 뿐 내용을 변경하는 것은 아니잖아요?" → 분신에 원문으로 넘김.
4. 메인테이너: "ADR을 다이어그램 잘 만드려면 상위모델을 써야하지 않을까요?" → 분신을 Sonnet에서 Opus · effort high로 바꿈. 바꾼 뒤 앞서 그린 그림을 다시 검토해 세 곳을 고침.
5. 본체가 분신의 빌드를 로컬 서버(8080)로 띄워 메인테이너의 Chrome에 세 ADR을 엶. 그림 21개, 가장 넓은 것 744px. merge → [[2026-11-29-18-adr-diagrams]]
6. 마무리: 문서만 바뀌어(코드는 `src/scripts/test-list.mjs`의 경로 두 줄) 문서 검사와 사이트 빌드(분신에서 통과)로 갈음하고 push. 배포되는 코드가 바뀌지 않아 판은 올리지 않음.

## 결정

- 아뜰리에 구성: 맨 위에는 README · how-we-work · status · backlog · outbox · inbox · sketchbook만. 기록 문서는 `records/`, 끝난 검토는 `archive/`, 프로토타입은 `spikes/` → [[2026-11-29-17-atelier-folders]]
- 승인된 ADR에도 결정을 바꾸지 않는 설명 그림은 더할 수 있고, "이후 변경"에 한 줄을 단다 → `CLAUDE.md`, [[how-we-work]]

## 일하는 방식

- 그림 · 도식처럼 구조를 정확히 읽어야 하는 일은 "정한 대로 하는 문서 일"이어도 Sonnet이 아니라 Opus로 연다(메인테이너가 짚음).

## 다음 할 일

- [[daedalus-memory#이번과 다음 세션에 할 것|project-memory#이번과 다음 세션에 할 것]] 그대로.
