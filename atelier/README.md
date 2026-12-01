---
title: Atelier
tags:
  - plan
updated: 2026-12-02
---

# Atelier

메인테이너와 Claude가 지금 하고 있는 일이 모두 여기서 일어납니다. 지금 어디에 있는지([[project-memory]]), 무엇이 남았는지([[backlog]]), 메인테이너의 답을 기다리는 것([[outbox]]), 프로토타입의 상태([[prototype]])를 볼 수 있고, 결정의 근거(ADR과 DR)와 세션 기록이 쌓입니다. `docs/`가 내놓는 작품이라면 여기는 그것을 만드는 방(atelier)입니다.
애플리케이션 자체에 대한 문서(요구사항, 아키텍처, UX 설계, 상세 설계, 명세)는 `docs/`에 있습니다. → [[docs/README|문서 색인]]

## `docs/`와의 차이

| | `docs/` | `atelier/` |
| --- | --- | --- |
| 대상 | 애플리케이션 | 우리가 하고 있는 일 |
| 내용 | 지금의 모습: 요구사항, 설계, 명세 | 지금 하는 일: 현재 상태, 할 일, 답을 기다리는 것, 프로토타입. 거기에 이른 과정: 결정 기록(ADR · DR), 세션 기록, 검토 |
| 수명 | 제품과 함께 계속 유지 | 세션 기록은 쌓이고, 계획은 진행에 따라 갱신 |

논의 끝에 결정이 나면 **무엇이 되었는지**는 `docs/`(요구사항, 설계)에 반영하고, **왜 그렇게 정했는지**는 ADR(`01-architecture-decision-record/`, 아키텍처) 또는 DR(`02-decision-record/`, 그 밖)에 남깁니다. 세션 기록과 상태 문서에는 링크만 남깁니다.

이 폴더의 이름은 `collab/`(2026-10-07) → `plan/`(2026-10-09) → `atelier/`(2026-10-12)로 바뀌어 왔습니다. 세션 기록과 타임라인에 적힌 `plan/…` 경로는 그때의 기록이고, 지금의 `atelier/…`입니다.

## 구성

질문 하나에 문서 하나입니다. 한 항목은 한 곳에만 적고, 다른 문서에서는 링크로 가리킵니다.

| 위치 | 내용 |
| --- | --- |
| [[atelier/01-architecture-decision-record/README\|01-architecture-decision-record/]] | 아키텍처 결정 기록(ADR): 결정 1건이 파일 1개. 배경, 검토한 대안, 결정, 결과. 목록이 그 폴더의 첫 페이지에 있음 |
| [[atelier/02-decision-record/README\|02-decision-record/]] | 결정 기록(DR): 아키텍처가 아닌 결정. ADR과 같은 형식. 목록이 그 폴더의 첫 페이지에 있음. 작은 조작 · 화면 결정은 [[ux-decisions\|UX 결정 모음]] |
| [[atelier/03-sketchbook/README\|03-sketchbook/]] | 스케치북. 시안과 스파이크가 어디 있나: 주소, 저장소의 사본, 거기서 정한 것 |
| [[atelier/04-spikes/README\|04-spikes/]] | 스파이크 · 검토의 글: 기술 질문에 답한 실험이나 설계 검토의 결과 하나에 문서 하나. 시안 페이지의 목록은 [[atelier/03-sketchbook/README\|스케치북]] |
| [[atelier/05-bbs/README\|05-bbs/]] | 늘 여는 문서. [[backlog]](아직 하지 않은 일 전체, 미뤄 둔 일), [[defects]](결함 목록), [[test-coverage]](마지막으로 잰 커버리지), [[inbox]](세션 사이에 메인테이너가 생각을 적어 두는 페이지. 세션을 시작할 때 함께 검토), [[outbox]](메인테이너가 답할 것: 정해 주세요, 확인해 주세요, 알아만 두세요. inbox의 짝), [[project-memory]](지금 어디인가: 바로 가기, 지금 단계, 이번과 다음 세션에 할 것. 한 화면) |
| [[atelier/06-chronicles/README\|06-chronicles/]] | 지나온 기록. [[atelier/06-chronicles/01-sessions/README\|01-sessions/]](세션 기록: 작업 세션마다 하나씩, 논의한 것, 결정한 것, 다음 할 일. 목록이 그 폴더의 첫 페이지에 있음), [[requirement-changes]](철회한 요구사항의 원문과 까닭, 요구사항 ID는 다시 쓰지 않음), [[promotion]](홍보 글과 올린 기록), [[atelier/06-chronicles/98-fossils/README\|98-fossils/]](할 일을 다 해 더 고치지 않는 문서: [[requirements-rework]], 버린 프로토타입의 상태 [[prototype]]), `99-assets/`([[how-we-work]]의 그림) |
| [[how-we-work]] | 어떻게 일하나: 큰 순서, 세션의 리듬, 문서 · 결정 기록, 그림으로 묻기, 코드와 테스트, 올리기 전에 로컬에서 보기, 커밋과 push |
