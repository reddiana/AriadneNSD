---
paths:
  - "src/**"
---

# 코드를 고칠 때의 검사와 정리

코드의 규칙은 [[07-coding-guide]], 개발 환경은 `src/README.md`. 여기는 고친 뒤 무엇을 언제 검사하는지다. 까닭과 경위는 [[how-we-work#2. 세션의 리듬]]의 "전체 검사는 push 전에 한 번".

- 에이전트는 바뀐 패키지의 테스트 · 타입 검사 · lint만. "바뀐 패키지"에는 그것을 쓰는 파생물도 든다: core · fonts · editor · web을 바꾸면(skill이 묶어 쓰는 패키지) skill 묶음을 다시 빌드해(`pnpm --filter @ariadne-nsd/skill build`, 묶음 파일이 바뀌면 함께 커밋) `src/skills/ariadne-nsd`의 테스트도 돌린다.
- 전체 검사(`pnpm check` 전체, `pnpm e2e`, 커버리지)는 push 전에 한 번, 상황실이 정한 때와 세션에서. 회의실은 "긴 작업 요청"으로 허락을 받는다 → [[how-we-work#회의실이 지킬 것]]
- 테스트 목록의 한국어 번역(`src/scripts/test-list-ko.json`)은 에이전트가 채우지 않는다. 마무리 때 Claude가 `pnpm test-list:strict`로 남은 것을 한 번에 채운다.
- 시간 예산 테스트(T-1126)는 로컬에서 다른 일이 돌 때 `SKIP_TIMING=1`로 skip하고, 판정은 push 뒤 CI가 한다. 나란히 도는 동안의 실패로 원인을 찾거나 한도를 바꾸지 않는다. T-0171은 성능 테스트가 아니다(시간 제한만 넉넉히).
- E2E 전에 `node .claude/scripts/e2e-preflight.mjs`로 PC를 잰다(0이면 그대로, 2면 불충분). 불충분하면 그 회의실이 메인테이너께 알림(PushNotification)과 함께 잰 값 · 워커 수 선택(1 / 2 / 기본 / 기다렸다 다시 재기)을 묻고 `pnpm e2e --workers=N`으로 돌린다. 워커 수는 동시 실행 수일 뿐 같은 테스트를 돈다.
- 정한 일은 보이는 변경(코드 · 테스트)만 먼저 한다. **정리**(`docs/` · ADR · DR · UX 결정 · 테스트 목록에 반영, 쓰지 않게 된 코드와 형식 걷어 내기)는 메인테이너가 하자고 할 때나 매듭 · 마무리 때 한다. 그 전의 커밋은 `Co-change-skip: … — 정리 때 맞춤`, 미룬 정리는 `daedalus-memory.md`의 그 결정 줄에 "정리 남음"으로(회의실이면 상황실에 보냄).
