---
name: wrap-up
description: 매듭 · 마무리의 정리 절차(0~10번). 메인테이너가 "마무리" · "매듭"(중간매듭)이라고 하거나 작별 인사를 할 때만 쓴다. Claude가 혼자 판단해 중간에 쓰지 않는다. 상황실과 회의실이 하는 몫이 다르다.
---

# wrap-up

메인테이너가 **"마무리"** 라고 하거나 작별 인사를 하면 한다(Claude가 혼자 판단해 중간에 하지 않음). 세션을 이어 가며 하는 같은 정리는 **매듭**("매듭" = "중간매듭"): 아래 0~10과 같되 8번(전체 검사)과 push는 하지 않고(커밋까지) 정리한 뒤 이어 간다. 한 세션에 여러 번 하면 앞 정리 뒤에 생긴 일을 빠짐없이 더한다. 매듭 · 마무리는 돌고 있는 백그라운드 에이전트가 모두 끝난 뒤에 시작한다(그 커밋이 검사와 push에 들어가야 하고, 시간 테스트는 홀로 돌 때만 믿으며, 비운 뒤의 보고는 받을 곳이 없다).

**회의실이면:** 아래에서 함께 고치는 파일(`chronicles/sessions/README.md` · `usage.md` · `bureau/project-memory.md` · `bureau/outbox.md` · `diary/timeline.md`)은 쓰지 않는다. 자기 주제의 세션 기록(1번)과 그 주제의 정리를 커밋한 뒤 상황실에 기록 파일 경로와 `project-memory`에 넣을 한 줄만 `SendMessage`로 보낸다. push와 10번은 하지 않는다. 마무리 · 작별 인사의 순서는 [[how-we-work#회의실이 지킬 것]]. 레인별 그림은 [[how-we-work#매듭과 마무리]].

0. `bureau/inbox.md`를 본다. 처리를 마친 항목은 묻지 않고 원문을 세션 기록으로 옮기고 지운다. 검토 · 결정하지 못한 항목, "다음에"라고 한 항목은 남긴다. 경계가 애매한 것만 묻는다.
1. `chronicles/sessions/YYYY-MM-DD-NN-주제.md`(NN은 그날의 순번 `01`, `02` …)에 논의 흐름, 결정, 발견한 위험, 다음 할 일을 적고 `chronicles/sessions/README.md` 목록에 더한다. `node .claude/scripts/session-usage.mjs`로 누적 토큰과 세션 시간(`chronicles/sessions/usage.md`)을 갱신한다(비용은 넣지 않음).
2. `project-memory.md`의 지금 단계와 "이번과 다음 세션에 할 것", `backlog.md`, `prototype.md`를 갱신한다. 끝난 항목은 세션 기록에 옮긴 뒤 지운다.
3. `outbox.md`를 갱신한다. 답을 못 받은 결정 요청, 확인받지 못한 것을 빠짐없이 넣는다. 미룬 일은 `backlog.md`, 프로토타입의 구멍 · 시험하지 못한 곳은 `prototype.md`, 그 밖의 보고는 그 대상의 문서로. 답을 받은 항목은 세션 기록에 옮긴 뒤 지운다.
4. `diary/timeline.md`에 전환점을 더한다. 메인테이너의 요청 원문을 짧게 인용한다. 새 날짜면 `### YYYY-MM-DD` 제목을 새로 달고 맨 위 `updated`를 올린다.
5. 메인테이너(Claude Code 초보자)가 Claude Code나 AI와 일하는 법을 새로 배웠으면 `diary/learning-claude-code.md`에 더한다.
6. 기술을 설명했으면 `til/`에 정리한다.
7. 정리: 결정은 `docs/`와 ADR · DR에 반영하고(미뤄 둔 정리를 모두 여기서), 세션 기록과 상태 문서에는 링크만.
8. (마무리만) push 전 전체 검사(회의실이 있으면 상황실이 긴 작업 대기열을 보고 어느 세션이 할지 정함): `pnpm test-list:strict`로 번역을 채우고, `pnpm check` 전체와 `pnpm e2e`. 실패하면 고치거나 알린다. 지난 push 뒤로 코드가 바뀌지 않았으면(`git diff --stat origin/main -- src`) 테스트 · E2E는 하지 않고, 바뀐 설정의 검사(lint · 포맷 등)만. 마지막 코드 변경 뒤에 이 세션에서 이미 돌린 검사(에이전트의 E2E 포함)는 다시 돌리지 않는다. E2E는 편집기의 동작이 바뀐 때만(localhost에서 돌지 않는 코드 · 문구 · 정적 HTML은 아님), 사이트 쪽은 `SKIP_APP=1 bash site/build.sh`. 다른 일이 돌고 있으면 `SKIP_TIMING=1`로 돌리고 T-1126의 판정은 push 뒤 CI에 맡긴다.
9. 바뀐 파일을 모두 커밋한다(커밋 제목에 "상황실" · "회의실" · "마무리" · "매듭" 같은 말을 넣지 않음). 마무리면 push하고(배포되는 코드가 지난 태그와 다르면 `0.y.z`의 `z`를 올려 판을 함께 낸다. 마무리가 아닌 push도 같다. 새 기능이면 `y`를 제안 → `src/README.md` "판을 낼 때"), push한 뒤 `project-memory.md`의 "정한 것이 어디까지 갔나"의 그 줄들을 "사이트에 있음"으로.
10. 정리를 다 마치면(매듭은 커밋까지, 마무리는 push까지) 보고한 뒤 다음으로 넘어간다. 매듭이든 마무리든 같다. 정리가 끝나지 않았으면(검사 실패, 답을 기다림) 넘어가지 않는다.
	- **다음 할 일이 분명하면**(정한 일이라 묻지 않고 시작할 수 있음): 새 세션을 시작하고(`start_session`, `initiation: "user_asked"`, `context: "fresh"`, 지시문은 `project-memory.md`의 그 할 일 · 읽을 문서 · 끝난 모습), 그 세션을 맨 위로 떼어 새 상황실로 삼은 뒤(`detach_session`) 지금 세션은 보관한다(`archive_session`, 보관 전에 세션 이름을 고침 → [[how-we-work#상황실과 회의실]]). 물을 것이 생기면 새 세션이 시안을 만들어 두고 기다린다.
	- 상황실은 회의실이 살아 있으면 둘 다 하지 않고 이어 간다(맥락이 길면 매듭 직후 메인테이너에게 `/compact`를 추천).
	- **분명하지 않으면**(메인테이너의 답 · 선택을 기다림): 지금 세션을 비운다(`/clear`: `mcp__ccd_session_mgmt__clear_session`에 `session_id: "self"`).
	- 어느 쪽이든 그 뒤는 새 세션이고 세션 기록도 그날의 다음 번호로 새로 쓴다(앞 기록에 덧붙이지 않음).
