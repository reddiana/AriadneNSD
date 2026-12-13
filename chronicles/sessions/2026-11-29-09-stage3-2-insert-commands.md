---
title: "2026-11-29 분신: 3단계 구현 3-2 (넣는 명령)"
tags:
  - session
---

# 2026-11-29 분신: 3단계 구현 3-2 (넣는 명령)

본체가 연 분신의 기록. 메인테이너: "3-2 승인". [[0056-field-table-and-commit-defaults|ADR-0056]]의 구현 묶음 3-2([[field-and-commit-spike#9. 단계와 순서]])를 구현했다. 브랜치 `claude/stage3-2-insert-commands-35e626`.

## 한 것

- 넣는 명령(삽입, 감싸기, 붙여넣기, 드롭, 분기 삽입, If → Case, 호출 블록의 삽입 · 대상 바꾸기 · 새 Method 만들기, 새 다이어그램, 헤더 달기)은 `created`나 `keep`을 전달하거나 아무것도 전달하지 않는다.
- `putAt` · `runInsertBranch` · `intoMissingDefault`와 호출 대상의 새 Method는 `andThen`으로 합성한다. `putAt`의 새 분기에서의 처리는 `'label' | 'filled'`로 고른다.
- 도우미 여섯(`afterInsert` · `afterHead` · `afterNamed` · `afterCall` · `afterDrop` · `toBranch`)을 지웠다.
- 3-1에서 지웠던 `session/session.ts`의 `created` · `keep` 재수출을 다시 더했다.
- 바뀐 파일은 `editor/src`뿐이고 보이는 동작은 바뀌지 않는다. 커밋 `f0a25e9`.

`call-commands.ts`와 `drop-command.ts`는 변경이 모두 3-2의 범위라 스파이크 커밋 `5ef47b1`의 내용을 그대로 옮겼고, 나머지 파일은 3-3의 몫을 빼고 고쳤다. 새 테스트는 없다(T-2413부터 비어 있음).

## 확인한 것

- 스파이크의 차등 테스트를 임시로 가져와 기존 구현과 견줬다(커밋하지 않음). 허용하지 않은 차이 0건. D1 · D2 · D3의 수가 [[2026-11-29-08-stage3-1-session-text-flow|3-1]]과 같다: 시드 16개 82 · 19 · 6, 시드 64개 321 · 78 · 16. D4는 0건. 시드 16개의 드문 경로의 실행 수는 스파이크의 변환 뒤 값과 같다.
- 시드 64개의 `edit.cut` 오류 1건(`No block b9`)은 알려진 삭제 뒤 선택의 결함이다.
- `editor` 테스트 1,585개(`SKIP_TIMING=1`), 타입 검사, 포맷 검사, `commands/` · `session/`의 lint 통과. agy의 lint 규칙 `block-kind-compare`를 임시로 복사해 같은 범위에 적용: 경고 없음.
- 전체 `pnpm check`와 `pnpm e2e`는 돌리지 않았다. 본체의 답: 3-3을 마친 뒤 3-2와 합쳐 한 번에 돌린다.

## 미룬 것

- 설계 문서의 정리는 3-4(2-5 뒤).

## 본체가 반영할 것

- [[daedalus-memory|project-memory]]: 3-2 merge, 전체 검사는 3-3과 합침, 정리 남음(3-4). 남은 묶음 3-3 → 3-4. 다음 테스트 ID는 T-2413 그대로.
- `atelier/sessions/README.md`에 이 기록을 더하기, `usage.md` 갱신.

## 다음

3-3(삭제 · 풀기 · 접기 · 이동 · Method의 `after`). 남은 변환은 `git diff main 5ef47b1 -- src/packages/editor/src/commands`로 보인다: `afterDelete`, 풀기와 접기 영역 풀기의 `keep`, 접기 영역 만들기, 새 Method로 빼기, Case → If, 헤더 제거, 문서 설정, 커서 이동. D4와 [[ux-decisions#UW1. 풀고 나온 블록이 없으면 다음 블록을 선택한다|UW1]]이 여기서 생긴다.
