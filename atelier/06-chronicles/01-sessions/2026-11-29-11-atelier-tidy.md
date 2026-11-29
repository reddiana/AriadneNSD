---
title: "2026-11-29 분신: atelier 정리"
tags:
  - session
---

# 2026-11-29 분신: atelier 정리

본체가 연 분신의 기록. 브랜치 `claude/atelier-tidy-603197`(worktree `mockup-u3-u6-1d8628`). 코드는 바꾸지 않았다.

## 과제

메인테이너의 요청: `atelier/` 디렉토리 정리, 본체가 든 세 가지 모두("모두"). backlog의 끝난 항목 걷어 내기, 스파이크 문서를 폴더로 옮기기, `status.md`를 줄인 안 만들기.

## 한 것

- **backlog**(`bb14bea`): 체크된 항목 18개를 지움. 17개는 내용이 세션 기록에 있었고, "바뀐 블록만 DOM에 반영" 항목은 커밋과 AT-05 측정값이 기록에 없어 원문을 [[2026-11-27-03-refactoring#backlog에서 옮긴 원문]]으로 옮김. 끝난 항목에 섞여 있던 남은 일 둘은 `[ ]`로 남김: R1 에이전트가 본 결함 후보(`untitledName`), QA-22 제목의 "(제안)" 떼기(새 줄에는 남은 문장만)
- **스파이크 · 검토 문서**(`e3a8921`): [[container-tree-spike]] · [[block-kind-descriptor-spike]] · [[field-and-commit-spike]] · [[interaction-abstraction-review]]를 `atelier/spikes/`로. 위키링크는 파일 이름만이라 그대로. 경로를 적은 곳은 시안 HTML 한 곳과 agy 요청서(`~/ai-handoff/request.md`, 저장소 밖) 한 줄. `CLAUDE.md`의 저장소 구성 표, [[atelier/README|atelier의 첫 페이지]], [[atelier/README|아뜰리에]]에 `spikes/`를 더함
- **status 줄인 안:** `atelier/status-draft.md`(커밋하지 않음, 본체가 반영). 할 일의 긴 줄 둘을 남은 일만으로, 결정 표의 지난 상태 두 줄(추상화 검토, BL3 · BL4 · UN3)을 지금 상태로

## Claude가 정한 것 (확인받지 않음)

- `requirements-rework.md`는 옮기지 않았다. 성격이 비슷한 후보지만 속성이 `plan` · `review`이고 요구사항을 다시 짤 때의 할 일 목록이다
- 줄인 안에서 "merge 전 검토에서 볼 것(분신 arch-doc)" 문장을 뺐다. 2-5의 merge를 앞두고 넣은 주의이고(`9a21d68`), 3-3의 바탕 `b4af376`에는 3단계 스파이크의 merge(`fc14122` · `c18341f`)가 들어 있으며, 4.6의 콜아웃 충돌은 [[2026-11-29-10-stage2-5-review]]에서 풀었다

## 확인한 정도

- `python .claude/hooks/doc-check.py --all` 통과
- `node site/prepare-content.mjs`로 `atelier/spikes/`의 네 문서가 사이트의 content에 복사되는 것을 확인. Quartz 빌드는 하지 않았다. 네 문서의 사이트 주소는 `/atelier/spikes/…`로 바뀐다

## 남은 것

- agy의 worktree `agy-stage3-3`(바탕 `b4af376`)에는 문서가 옛 경로에 있다. 이 브랜치를 받기 전에 agy를 실행하면 요청서의 새 경로가 그 worktree에 없다
- `status.md`는 줄인 안도 한 화면을 넘는다. 대부분은 "정한 것이 어디까지 갔나"의 "사이트에 있음" 줄이고, 그 줄은 메인테이너가 확인한 뒤 마무리 때 지운다
- "판 0.6.0 · 0.6.1" 줄(`[x]`)의 실제 시간은 세션 기록에 없다. 지우기 전에 기록으로 옮겨야 한다(줄인 안에는 그대로 둠)
