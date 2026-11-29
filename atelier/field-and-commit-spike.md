---
title: 필드의 표와 commit의 기본 동작 스파이크
tags:
  - atelier
  - spike
  - architecture
status: 스파이크 진행 중(2026-11-29)
updated: 2026-11-29
---

# 필드의 표와 commit의 기본 동작 스파이크

> [!abstract] 이 문서는
> [[interaction-abstraction-review#5.2 단계]]의 3단계(필드의 기술자, 실행 취소 묶음의 메커니즘 하나, `commit`의 기본 `after`)를 실제 코드로 확인한 결과다. 방법은 앞의 두 스파이크([[container-tree-spike]], [[block-kind-descriptor-spike]])와 같다: 기존 구현의 사본을 기준으로 두고 임의의 조작으로 결과를 견준다.
> - 브랜치 `claude/spike-stage3-field-descriptor-69824f`. 코드는 이 브랜치에만 있다.
> - 시작하며 [[0055-block-kind-descriptor|ADR-0055]]의 미결정 넷을 정했다 → [[block-kind-descriptor-spike#11. 미결정 넷의 결정]]

> [!info] 미완성: 스파이크를 진행하고 있다. 결과는 끝난 뒤에 기록한다.
