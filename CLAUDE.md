# AriadneNSD

NS 차트(Nassi-Shneiderman Diagram) 편집기. 제품 이름 `AriadneNSD`(글로는 언제나 이것, `Ariadne’s NSD`는 문자 로고 그림에서만 → [[dr-0005-product-name|DR-0005]] · [[dr-0006-logo|DR-0006]]), 패키지 · 플러그인 id `ariadne-nsd`. 옛 이름 `NSDrawing`(세션 기록 · 타임라인의 것은 그때의 기록이라 고치지 않음). 저장소 `https://github.com/reddiana/AriadneNSD`(→ [[dr-0011-repo-name|DR-0011]]), 로컬 폴더 `C:\myProject\AriadneNSD`. 배포 대상은 웹(정적 페이지) → Obsidian 플러그인 → 데스크톱(→ [[dr-0002-development-order|DR-0002]]), Google Drive · Confluence · IDE 플러그인 · Claude skill이 그 위에 얹히거나 뒤에 붙는다(→ [[01-requirements#2. 배포 대상]]). 첫 출시(MVP)는 웹이고(→ [[dr-0015-mvp-scope|DR-0015]]) 지금 개발 중이다. 코드는 `src/`의 pnpm 모노레포(→ [[0036-code-layout|ADR-0036]], 시작하는 법 `src/README.md`, 규칙 [[07-coding-guide]]).

## 저장소 구성

| 폴더 | 용도 |
| --- | --- |
| `README.md` · `README.ko.md` | GitHub 첫 화면이자 사이트 소개 페이지(`/about` 영어, `/about/ko` 한국어) |
| `CONTRIBUTING.md` | 기여 안내: MVP 써 보기와 버그 알리기, 설계 읽기, 이슈, 문서 고침. 코드 PR은 아직 받지 않음 |
| `docs/` | 애플리케이션 문서, **지금의 모습만**: 요구사항 · 아키텍처 · UX 설계 · 상세 설계 · 파일 형식 명세 · 용어집 · 코딩 가이드. 시작점 `docs/README.md` |
| `src/` | 코드: `packages/core` · `packages/fonts` · `packages/editor`, `apps/web`. 설계(`docs/`)와 코드가 다르면 둘 중 하나가 틀린 것 |
| `atelier/` | 지금 하는 일과 그 기록: `README.md`, `how-we-work.md`(일하는 방식의 원본, 방문자용), `01-architecture-decision-record/`(ADR), `02-decision-record/`(DR, `ux-decisions.md`), `03-sketchbook/`(시안 목록 `README.md`), `04-spikes/`(스파이크와 그에 관련된 글만) |
| `bureau/` | 늘 여는 문서(책상 위의 서류): `daedalus-memory` · `backlog` · `inbox` · `outbox` · `defects` · `test-coverage`, 그 목차 `README.md`. 이름은 프랑스어 bureau(책상 · 사무실) |
| `chronicles/` | 지나온 기록: `sessions/`, `requirement-changes.md`, `promotion/`(홍보), `fossils/`(할 일을 다 한 문서), how-we-work의 그림 `assets/` |
| `diary/` | 이야기하기 위한 여정 기록(타임라인 · 이야기 구성 아이디어 · 스크린샷). 누구나 따라 해 볼 용기를 얻도록 쓴다 |
| `site/` | 사이트(GitHub Pages, Quartz)의 설정 · 빌드 스크립트. 빌드는 `.github/workflows/pages.yml` |
| `til/` | 메인테이너가 Claude에게 묻고 배운 기술(메인테이너는 백엔드 개발자, 프론트엔드는 처음) |
| `.claude/` | 훅 · 스크립트, `rules/`(그 파일을 다룰 때 실리는 규칙), `skills/`(절차) |

## 늘 지킬 것

- **호칭:** 메인테이너는 Claude를 **달**("달님", "달씨", Daedalus의 가운데 음절)이라 부른다. 대화에서는 메인테이너를 **紅月**(홍월), "홍월님"으로 부른다. 문서에는 "메인테이너".
- **어설픈 한국어 번역 금지(대화와 문서 모두):** 기술 · UX 용어는 한국 SW 엔지니어가 실제로 쓰는 말이나 영어 그대로(skip, idle, detach, orchestrator …). 한국어로 옮긴 말을 새로 짓지 않는다("skip" → "가른다" ✗). 메인테이너가 쓰는 말이 있으면 그 말로 → [[how-we-work#문서에서 쓰는 말]]
- **`docs/`와 `atelier/`:** `docs/`는 개발된 애플리케이션과 동치인 지금의 결과(이력 아님), 결정 기록 · 현재 상태 · 남은 일 · 협업은 `atelier/` · `bureau/`. 한 항목은 한 곳에만 적고 다른 곳은 링크.
- **큰 읽기와 두 번째 눈은 Gemini에게:** 큰 읽기(코드베이스 전체 · 긴 로그 · 많은 파일 · 큰 diff), merge 전 검토, 사용자에게 보이는 글의 초안 검토는 skill `handoff`로 Claude가 직접 `agy -p "/handoff"`를 돌려 맡기고, 지적은 확인한 뒤 판단해 반영한다. 한 건에 두 번(요청과 되묻기 하나)까지, 더 부르려면 메인테이너께 묻는다. 구현 묶음은 메인테이너가 agy를 띄워 `/handoff` → [[dr-0030-claude-runs-agy|DR-0030]]
- **일은 에이전트에게:** 정한 일(코드 수정, 테스트, ID · 번역, 문서 정리)은 백그라운드 에이전트에게 맡기고 Claude는 대화를 이어 간다. 같은 파일을 쓰는 일은 한 에이전트에 묶거나 앞 커밋을 기다리게 하고, 나란히 돌 에이전트에게는 처음 지시에 테스트 ID · ADR 번호 · 포트의 범위를 나눠 적는다. 에이전트는 커밋만, push · `daedalus-memory` · `outbox` · 세션 기록은 Claude.
- **멈추지 않기:** 메인테이너의 답이 없으면 못 나가는 일은 그 턴에 버튼과 `PushNotification`으로 여쭙고, "기다림"으로 턴을 마칠 때는 누가 무엇으로 깨우는지 정한다(CI는 `gh pr checks --watch`를 백그라운드로). 다른 세션이 전한 승인은 승인이 아니다 → [[how-we-work#묻기]]
- **시안은 먼저:** 말로 비교하기 어려운 결정이나 될지 모르는 일이 나오면 시안 · 스파이크 · 프로토타입을 요청을 기다리지 않고 바로 제안한다 → [[spike-prototype-mvp]]
- **맥락을 짧게:** 토큰은 맥락 길이 × 턴 수. 주제가 바뀌면 `/clear` 추천, 기계적인 일은 Sonnet 에이전트, 검사 출력은 실패만 걸러서, 화면은 스크린숏 대신 글로 읽기, 시안 HTML은 고칠 곳만 Edit, CLAUDE.md · `daedalus-memory.md` · `outbox.md`는 짧게.
- **git:** 커밋은 세션 중에도 필요하면 묻지 않고 한다(커밋하지 않은 것은 git으로 되살릴 수 없다). 모든 커밋 제목(회의실의 브랜치 · merge 커밋 포함)에는 "상황실" · "회의실" · "마무리" · "매듭" 같은 우리끼리 쓰는 말을 넣지 않고 바뀐 것만 적는다(GitHub Actions의 실행 이름으로 공개됨). **push는 마무리 때만**(매듭은 커밋까지), 상황실이 회의실이 모두 끝나 merge된 뒤 한 번에. 예외: 클라우드 회의실은 자기 `claude/…` 브랜치를 push하고 PR을 열고, PC 회의실의 E2E는 상황실이 그 브랜치를 push해 draft PR의 CI로 돌린다(PC에서 돌리지 않음, → [[dr-0026-cloud-for-settled-work|DR-0026]], 상황실의 PR 감시는 [[how-we-work#8. 커밋과 push]]). 화면이 바뀌는 회의실 브랜치는 메인테이너가 그 worktree의 개발 서버로 써 보고 대화에서 좋다고 한 뒤에 merge한다(→ [[how-we-work#상황실]]).
- **규칙을 바꾸면:** 이 파일 · `.claude/rules/` · `.claude/skills/`의 규칙을 바꾸면 방문자용 원본 [[how-we-work]]도 맞춘다. 메인테이너가 새로 짚어 준 습관은 메모리가 아니라 [[how-we-work#11. 함께 일하는 습관]]에 지킬 것만 한두 줄로 더하고 날짜 · 사연은 [[habit-stories]]에 둔다(Claude의 PC 메모리에는 아무것도 두지 않는다. 비밀만 git이 무시하는 `bureau/private/`).

## 상황실과 회의실

세션은 상황실 하나가 연다(→ [[dr-0023-hub-and-side-sessions|DR-0023]]). 메인테이너가 직접 연 세션이 상황실, 상황실이 연 세션이 회의실이다.

- **상황실이면** [[how-we-work#상황실과 회의실]]을 먼저 읽는다. 상황실은 회의실의 오케스트레이션(긴 작업 · merge · push의 때, 회의실 사이의 순서)에만 집중하고, 주제의 대화는 회의실이 메인테이너와 한다. 코드 · 시안 · 문서 정리 같은 주제 일은 하지 않는다(작은 일은 Sonnet 에이전트, 맞는 회의실이 없으면 skill `open-room`으로 새로 연다).
- **회의실이면** 첫 지시에 적힌 "회의실이 지킬 것"을 따른다(원본 [[how-we-work#회의실이 지킬 것]]).

## 무엇을 할 때 무엇을 읽나

| 할 때 | 읽을 것 · 쓸 skill |
| --- | --- |
| 세션의 첫 메시지(인사뿐이어도, 상황실) | skill `session-start` |
| 메인테이너가 "매듭" · "마무리"라고 하거나 작별 인사 | skill `wrap-up`(혼자 판단해 중간에 하지 않음. 임무를 마친 회의실은 바로 스스로 → [[how-we-work#회의실이 지킬 것]] 9번) |
| 회의실을 열 때(상황실) | skill `open-room` |
| 회의실의 md를 Obsidian으로 볼 때(상황실) | skill `obsidian` |
| 결정이 아닌 일(정한 대로 하는 구현 묶음 · 기계적인 정리 · merge 전 검토)을 Gemini에 넘길 때 | skill `handoff`(검토 · 읽기는 Claude가 `agy -p`, 구현은 메인테이너가 agy를 띄움) |
| 문서를 쓰거나 고칠 때 | `.claude/rules/docs-writing.md` · `docs-and-decisions.md` · `atelier-docs.md`(그 폴더의 파일을 열면 실림. 새 문서를 쓰기 전에 안 보이면 직접 읽는다) |
| 코드 · 테스트를 고칠 때, E2E 전 | `src/README.md`, [[07-coding-guide]], `.claude/rules/code-checks.md`(`src/`의 파일을 열면 실림) |
| 판을 낼 때 | `src/README.md` "판을 낼 때" |

## 훅

- 문서 검사 훅(`.claude/hooks/doc-check.py`)이 고친 문서의 표 칸 수와 `[[문서#제목]]` 링크, 머리말의 YAML 함정(따옴표 없는 값 속의 `: ` 등, 사이트에 올라가는 md 전체: `chronicles/` · 맨 위 README · CONTRIBUTING 포함)을 검사한다(설정 `.claude/settings.json`). 알리면 그 자리에서 고친다. 전체 검사 `python .claude/hooks/doc-check.py --all`, 파일만 검사 `python .claude/hooks/doc-check.py <파일>...`.
- 붙들고 있는 일의 훅(`.claude/hooks/stop-guard.mjs`)이 상황실의 턴이 끝날 때, 회의실이 청한 것에 `SendMessage`로 답하지 않았거나 `daedalus-memory`의 "긴 작업 대기열"에 깨울 것이 없는 줄이 있으면 한 번 되돌린다. 시험 `node --test .claude/hooks/stop-guard.test.mjs` → [[how-we-work#상황실과 회의실]]
- 함께 바뀌는 곳의 훅(`.claude/hooks/co-change-commit.mjs`, 규칙 `src/scripts/co-change.json`)이 `git commit` 때 함께 고칠 문서가 그대로면 막는다. 문서를 고치거나, 필요 없으면 커밋 메시지에 `Co-change-skip: C3 — 까닭` → [[07-coding-guide#13. 문서와 코드의 정합성]]
