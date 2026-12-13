---
title: "2026-11-29 분신: 3단계 구현 3-1 (세션과 텍스트 흐름)"
tags:
  - session
---

# 2026-11-29 분신: 3단계 구현 3-1 (세션과 텍스트 흐름)

본체가 연 분신의 기록. 메인테이너: "3-1 합시다." [[0056-field-table-and-commit-defaults|ADR-0056]]의 구현 묶음 3-1([[field-and-commit-spike#9. 단계와 순서]])을 구현했다. 브랜치 `claude/stage3-1-session-text-flow-ed9b91`.

## 한 것

- 새 모듈 `session/fields`(값의 표 `fieldRules`와 접근자), `session/after`(`After`와 기본 규칙), `core`의 `andThen`.
- `commit(result, after?)`의 `after`를 생략하면 `touched`를 선택한다. 텍스트의 확정은 `writeField`의 결과를 `commit(result, keep, isAmend)`로 반영하는 한 경로다.
- `Editing.joinsLast`를 `Editing.joins`(합칠 단계)로 바꿨다. 닫을 때 그 단계가 실행 취소 스택의 맨 위일 때만 합친다. 새 Method로 빼기의 `extracted`는 닫은 뒤의 처리만 한다.
- 명령 쪽은 합치기 플래그를 지우고 `fieldOfSelection`의 호출처를 옮겼다. 그 밖의 `After` 변환은 3-2 · 3-3의 몫이다.
- 동작이 바뀌는 칸은 D1([[ux-decisions#UN4. 명령이 연 인라인 에디터의 입력은 그 명령과 한 단계|UN4]]), D2, D3이다. D4와 [[ux-decisions#UW1. 풀고 나온 블록이 없으면 다음 블록을 선택한다|UW1]]은 3-3이다.
- 커밋 `0f823f8`(구현), `0cd07b1`(테스트 T-2407 ~ T-2412, `scripts/test-ids.json`의 `next` 2413).

스파이크의 기준점(`6207279`) 뒤로 `main`의 `src/`가 바뀌지 않아, `session/` · `state/` · `inline-editor` · `core`의 파일은 스파이크 커밋 `5ef47b1`의 내용을 그대로 옮겼고(`session.ts`의 아직 쓰지 않는 재수출은 지움) 명령 파일은 3-1의 범위만 고쳤다.

## 확인한 것

- 스파이크의 차등 테스트를 임시로 가져와 기존 구현과 견줬다(커밋하지 않음). 허용하지 않은 차이 0건. D1 · D2 · D3의 수가 스파이크와 같다: 시드 16개 82 · 19 · 6, 시드 64개 321 · 78 · 16. D4는 0건.
- 시드 64개에서 `edit.cut` 오류 1건(`No block b9`). 스파이크가 기록한 삭제 뒤 선택의 결함이고 기존 구현도 같다([[field-and-commit-spike#7. 스파이크가 드러낸 것]]).
- agy의 lint 규칙 `block-kind-compare`를 임시로 복사해 고친 파일에 적용: 경고 없음.
- `SKIP_TIMING=1 pnpm check` 전체 통과, `pnpm e2e --workers=1` 87개 통과. 기대값을 바꾼 기존 테스트는 없다(`apply`를 직접 부르던 `engine.test.ts`의 호출 방식만 수정).

## 미룬 것

- 설계 문서와 조작 규칙의 정리는 3-4(2-5 뒤). 커밋에 `Co-change-skip`.
- 테스트 목록의 한국어 번역은 마무리 때.

## 본체가 반영할 것

- [[daedalus-memory|project-memory]]: 3-1 merge, "로컬 앱에 있음", UN4 구현됨, 정리 남음(3-4). 남은 묶음 3-2 → 3-3 → 3-4. 다음 테스트 ID는 T-2413부터.
- `atelier/sessions/README.md`에 이 기록을 더하기, `usage.md` 갱신.

## 다음

3-2(넣는 명령의 `After`). 지시는 스파이크 브랜치의 `wiring-spec.md`의 D · D-1 · D-3. 3-1을 마친 지금은 명령이 기존 모양의 `After`를 전달해도 동작한다.
