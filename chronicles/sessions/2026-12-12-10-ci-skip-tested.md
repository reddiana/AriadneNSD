---
title: main push에서 이미 검사한 코드의 CI 건너뛰기
tags:
  - plan
updated: 2026-12-12
---

# main push에서 이미 검사한 코드의 CI 건너뛰기

2026-12-12 회의실(Opus 5.5), 브랜치 `claude/ci-skip-tested-6a46ec`. 메인테이너: "바뀐게 없는데 CI가 돌아가는 것은 엄청난 시간낭비입니다." PR [#13](https://github.com/reddiana/AriadneNSD/pull/13)이 CI를 통과한 뒤 `main`에 merge · push하자 CI가 처음부터 다시 돌았다. 판을 회의실 브랜치에서 올리는 규칙(380de8f)이 첫째 장치, 이 회의실이 둘째 장치.

## 한 것

- `.github/workflows/ci.yml`에 첫 job `gate`(2b509ae).
  - main push에서 `node scripts/versions.mjs --strict`(check job에서 옮김, pnpm install 없이).
  - 최근에 성공한 pull_request 실행들(`gh api …/workflows/ci.yml/runs?event=pull_request&status=success`)의 head_sha와 push한 커밋을 `on.push.paths`의 파일로만 견줌(`git diff --quiet`, 경로는 ci.yml에서 읽음). 같은 것이 있으면 `check` · `coverage` · `co-change`를 건너뜀(`needs: gate`, `if: tested != 'true'`). 권한 `actions: read`.
  - 함께 고친 곳: ci.yml 상단 주석, [[02-test-architecture#5. 도구와 CI]](표의 gate 행과 설명), [[how-we-work#8. 커밋과 push]]의 한 문장.
- 메인테이너와 정한 것: 위 설계 그대로, 버전 검사(엄격)는 gate로, 시험은 "이 브랜치를 잠깐 `on.push.branches`에 넣기"(B안).
- 시험(draft PR [#14](https://github.com/reddiana/AriadneNSD/pull/14), 상황실이 push · rerun): 시험 커밋 4717a03의 push 실행 48982826423 1차는 성공한 PR 실행이 아직 없어 `tested=false`, 모두 돌아 success. PR 실행 48982838261 success 뒤 같은 push 실행을 rerun하자 `tested=true`("같은 코드(4717a03…)를 이미 검사"), 세 job skipped. 버전 검사(엄격)는 두 번 다 통과.
- 시험 트리거를 되돌림(3fdbf9e). 이 커밋은 ci.yml을 바꾸므로 PR CI가 한 번 더 돌고, 그 실행이 merge 뒤 main push가 건너뛸 근거가 된다.

## 판단과 그 까닭

- "같은 코드"는 PR의 머리 커밋과 push한 커밋의 CI 경로 트리가 같은 것. PR의 CI가 실제로 검사한 것은 그때의 base와 합친 `refs/pull/N/merge`지만, main은 앞으로만 가므로 push한 트리가 머리와 같으면 그 사이 base의 변화도 머리에 이미 들어 있다.
- PR이 main 최신을 받지 않고 그 사이 main에서 CI 경로가 바뀌었으면 merge 결과가 머리와 달라 저절로 모두 돈다.
- PR 실행만 견주므로 건너뛴 main 실행 · 취소된 실행은 판정에 끼지 않는다. 실행 목록을 못 읽으면 경고하고 모두 돈다.

## 발견한 위험

- Actions가 `actions/checkout@v4` · `setup-node@v4`(Node.js 20)의 deprecated 경고를 냄(기존 job도 같음). 이 회의실에서는 고치지 않음.
- 회의실이 `git revert -q`(없는 옵션)로 되돌리기에 실패한 채 `commit --amend`를 해 시험 커밋의 메시지만 바뀜. push 전에 알아채 4717a03으로 돌려 다시 되돌림(push된 이력은 그대로).

## 다음 할 일

- merge 뒤 main push의 CI에서 gate가 `tested=true`로 건너뛰는지 본다(마지막 실전 시험).
- Node.js 20 deprecated: 액션들을 Node 24 판(v5 등)으로 올릴지 → backlog 후보.
