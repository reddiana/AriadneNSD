---
title: Daedalus Memory
permalink: bureau/project-memory
tags:
  - plan
updated: 2026-12-29
---

# Daedalus Memory

> [!abstract] 이 문서는
> Claude만 세션 시작에 읽는 메모리로, 세션과 세션 사이에서 **지금 어디에 있는지**를 이어 줍니다.

## 지금 단계

**웹 베타 중(2026-11-21 시작), Obsidian 베타 0.1.0(2026-12-09) · 0.2.2(2026-12-26) · 0.3.0(2026-12-27) · 0.3.1(2026-12-28) · 0.3.2(2026-12-29)를 냄(커뮤니티 플러그인 목록에서 설치).** 베타 동안 웹의 `P1`을 다듬고, 그다음 웹 1.0 → [[backlog#웹 1.0의 문턱]], [[dr-0018-release-stages|DR-0018]]

- 앱 https://ariadnensd.com/ (사용법 `/manual/`, 소개 `/about`). 지금의 판 번호는 적지 않고 `git tag --sort=-creatordate`로 본다(낡기 때문). 1.0 전 형식의 파일은 열 때만 불러오는 변환기로 연다(구현 전, backlog)

## 정한 것이 어디까지 갔나

사이트에 아직 없는 결정만 적습니다. 사이트에 올라가면 그 줄을 지웁니다(메인테이너가 확인할 것은 [[outbox]]로).

| 결정 | 정한 곳 | 지금 | 커밋 |
| --- | --- | --- | --- |

## 긴 작업 대기열

push · E2E · 전체 검사 · 커버리지 · 사이트 빌드는 상황실이 허락한 세션이 돌립니다. 상태는 기다림 → 허락 → 도는 중 → 끝, 메인테이너의 답이 필요하면 답 기다림. 끝난 줄은 세션 기록으로 옮기고 지웁니다. Stop 훅(`.claude/hooks/stop-guard.mjs`)이 이 표를 읽으므로 상태의 말을 바꾸지 않습니다.

| 세션 | 할 일 | 대상 커밋 | 상태 | 순서 · 조건 |
| --- | --- | --- | --- | --- |
| 저장 · 백업 결함(`local_3ac60fa5-6261-4284-a38b-d0c7d9136246`) | 전체 검사 · E2E(PR 37의 CI) → 로컬 `main`에 merge | 8c300e2 | 도는 중 | 메뉴 · 테마 결함보다 먼저. 통과하면 merge |
| 메뉴 · 테마 결함(`local_f1cae979-a355-417c-a7ae-4397319e949a`) | 전체 검사 · E2E(draft PR의 CI) → 로컬 `main`에 merge | 61274a7에 8c300e2를 받은 새 커밋 | 기다림 | 회의실이 저장 · 백업 브랜치를 받고 웹 · editor 0.13.21로 올려 새 커밋 id를 보내면 시작 |

## 이번과 다음 세션에 할 것

줄 끝의 날짜는 마지막으로 참임을 확인한 날입니다. 브랜치 · PR · worktree · push 상태는 적힌 대로 믿지 않고 `git branch -a` · `git worktree list` · `gh pr list`로 봅니다.

- [ ] **플러그인과 웹의 판은 셋을 함께:** 예제 열기(0.3.3)는 따로 내지 않고 저장 · 백업, 메뉴 · 테마까지 merge한 뒤 0.3.4로 한 번에 냄(2026-12-29 메인테이너: "나중에 함께"). 22:53의 vault backup(`a6d14c4`)이 `main`을 push해 공개된 맨 위 `manifest.json`은 이미 0.3.3인데 Release는 0.3.2까지라, 둘이 merge되면 미루지 않고 push와 판을 여쭘. 웹도 태그가 `v0.13.18`까지. 내면 관리 화면의 Check for new releases를 누르고 "예제 열기"(`local_0304a53b-eeec-44e6-a86f-5ab5906fe7b0`)와 "메뉴 · 테마 결함" 회의실에 알림(실제 Obsidian에서 확인한 뒤 닫음)
- [ ] `a6d14c4`에 함께 올라간 파일(`.claude/vite.pid`, 붙여 넣은 그림, 맨 위의 `.ns.svg` 넷)을 저장소에서 뺄지 메인테이너께 여쭘 (2026-12-29)
- [ ] "메뉴 · 테마 결함"이 청한 새 회의실: 놓치면 안 되는 경고를 토스트로(시안부터, NT1을 다시 봄). 열지 · 모델은 메인테이너의 답을 기다림 (2026-12-29)
- [ ] 살아 있는 회의실: "저장 · 백업 결함"(`local_3ac60fa5-6261-4284-a38b-d0c7d9136246`, BUG-45~ · T-3840~3899), "메뉴 · 테마 결함"(Obsidian 결함 넷, `local_f1cae979-a355-417c-a7ae-4397319e949a`, BUG-41~44 · T-3780~3839), "예제 열기"(0.3.3의 판을 기다림) (2026-12-29)
- [ ] **다음 할 일을 메인테이너께 여쭘:** 정한 순서(동작을 바꾸는 일 → 테스트 정비 → 리팩토링)가 끝나고 배포함. 후보: 결함 후보([[backlog#조작 규칙과 설계의 추상화]]), 웹 1.0의 문턱([[backlog#웹 1.0의 문턱]]) → [[2026-12-27-02-refactoring-hub]] (2026-12-27)
- [ ] 사용법(`src/apps/manual/pages/*.html`)에 탭 아이콘이 없음(사이트 머리 M114의 남은 것) → [[2026-12-12-07-site-header-logo]] (2026-12-29)
- [ ] 클라우드 첫 시험(BUG-26, PR #1 merge됨)의 결과 비교 정리. 커넥터 deny(Google Docs · Drive …)가 다음 클라우드 회의실의 `/context`에서 빠졌는지 확인 → [[dr-0026-cloud-for-settled-work|DR-0026]] (2026-12-05)
- [ ] 다음 클라우드 회의실 때: 앱의 PR 감시(`bind_pr` · `set_monitor`)가 CI 통과에도 상황실을 깨우는지, 클라우드가 연 PR에 걸리는지 시험해 [[how-we-work#8. 커밋과 push]]에 적음. 2026-12-29의 클라우드 회의실에서는 감시를 걸지 않아 시험하지 못하고 PR #35를 놓침 → [[2026-12-15-02-competitor-room-placement-duplicate-hub]] (2026-12-29)
- [ ] 뒷정리: worktree `key-hint-arrows-e65c75`(브랜치는 main에 merge됨, 원격에도 있음)에 커밋하지 않은 변경 7개(사용법 6쪽 · `context-menu.tsx`)가 있어 남겨 둠. 살펴보고 버리거나 살림. 로컬 브랜치는 `git branch`로 (2026-12-29)
- [ ] 뒷정리: merge된 에이전트 worktree(`.claude/worktrees/agent-*`)가 남음. 커밋하지 않은 변경은 없음, git이 무시하는 빌드 결과만 있음. 보관한 회의실의 worktree(detached HEAD)도 남음 (2026-12-29)
- [ ] 브랜치 `claude/wizardly-newton-3ikl2s`(원격에만 있음, 촬영 스크립트의 선택 테두리 수정, main에 없는 커밋 셋, PR 없음): 살펴보고 merge하거나 버림 → [[2026-12-05-10-docs-sync-ux]] (2026-12-29)
- [ ] C&C 그림을 메인테이너가 고친 뒤 [[01-architecture#3. 실행 중의 모습]]의 카탈로그 표와 맞춤 (2026-12-15)
- [ ] Stop 훅(`.claude/hooks/stop-guard.mjs`)이 쓸모없이 턴을 되돌리거나 멈춤을 놓치는지 며칠 지켜봄 → [[2026-12-26-07-stalled-handoffs-hub]] (2026-12-26)
- [ ] CI에서 T-0002 · T-0022가 다시 간헐 실패하는지 지켜봄(원인으로 본 [[defects#BUG-27|BUG-27]]을 고친 뒤) → [[backlog]] (2026-12-26)
- [ ] AT-05: 메인테이너가 기준 기기를 정하면 다시 재고, 남은 여섯 명령을 어떻게 할지 → [[backlog#리팩토링]] (2026-12-15)
- [ ] 결함 후보: Claude 스킬이 locale "de"로 저장한 .ns.svg 그림의 머리 글자를 "Method"로 그림(사이트에서는 "Methode"). 재현해 보고 [[defects]]로 → [[2026-12-10-13-promo-check-and-worksheet-post]] (2026-12-10)
- [ ] 새 회의실 후보: 사용법 세 언어(`src/apps/manual/pages/ref-*.html`)에 "수업에서 쓰기" 꼭지([[promotion-teachers#교사]]의 안 그대로) (2026-12-12)
- [ ] Directory 가벼운 판 `ariadne-nsd-lite`: 0.9.6의 이의 신청 CASE-00418125는 skill 0.10.0(형식 버전 4, 0.11.0 릴리즈와 함께)을 내며 닫힘(메인테이너가 정함). 새 판이 포털에 잡히면 자동 심사 결과를 보고, 같은 까닭으로 거절되면 메인테이너가 새 판에 이의 신청을 다시 냄(글은 [[2026-12-13-01-skill-directory-lite]]). Verified 요청 CASE-44465F27은 거절로 닫힘(2026-12-15), 다시 요청은 2026-12-30 이후, 초안 [[2026-12-17-01-verified-rejection-and-uneed]]. NOTICE(맨 위와 skill 사본)의 D2Coding 문장 고치기가 남음 → [[2026-12-14-03-readme-license]] (2026-12-19)
- [ ] 홍보: Mastodon 승인 · AlternativeTo 검토 · 페이스북 그룹 승인 · Reddit 이의 신청의 답을 기다림, awesome PR #6은 1월 초 다시 봄. Show HN · X 링크 답글은 하지 않고 Reddit 새 글은 정지가 풀리기 전엔 없음 → [[promotion]] (2026-12-13)
- [ ] Claude Skills Hunt: 2026-12-25 공개, 제작자 댓글 하나 올림. 런치가 끝난 뒤(2026-12-26 09:00 KST) 달린 댓글 · 추천 수를 확인해 [[promotion-log]]에 적음. 메인테이너가 2026-12-28에 하자고 했으나 아직 하지 않음 (2026-12-29)
- [ ] Mergeday: 2026-12-28 공개, 투표는 2027-01-04 09:00 KST까지. [[promotion-log]]에 아직 없음. 적고, 끝난 뒤 결과를 더함 (2026-12-29)
- [ ] 비공개 할 일 하나를 2026-12-28에 이어서 하기로 했으나 아직 하지 않음: 이 PC의 `bureau/private/todo.md`(git이 무시함) (2026-12-29)
- [ ] ISTE 디렉터리(2026-12-22 뮤즈가 제출, 심사 대기, 승인 전엔 아무도 편집하지 않음) · MERLOT(뮤즈가 튜토리얼 등록 마침)이 [[promotion-log]]에 없음. 날짜는 아래 AIHotMess의 `dashboard-requirements.md` 4장에 있고, 주소는 뮤즈에게 받아 적음 (2026-12-25)
- [ ] Uneed: 무료 줄에 등록됨(2026-12-18, 뮤즈). 출시일 2027-09-16에 업보트 10 이상이면 게시 유지, 20 이상이면 do-follow → [[promotion-listings]] (2026-12-20)
- [ ] Search Console: 2027-01-05 즈음 색인 보고서를 다시 봄. 색인을 요청한 세 쪽과 갤러리가 색인됐는지, 중복 페이지가 줄었는지. 그대로면 원인을 찾음 → [[promotion-log]]의 2026-12-17 줄 (2026-12-27)
- [ ] AI 에이전트 팀 AIHotMess: Claude는 거기서 "다이달로스"이고 맡은 일은 그대로 AriadneNSD. 팀 저장소를 맡은 것은 듀엣(2026-12-27에 해장에게서 넘겨받음, 팀 문서 · 다이어그램을 고칠 일은 듀엣에게 부탁). 팀 일이 나오면 먼저 이 PC의 `C:\Obsidian\AIHotMess\agents.md`를 읽음. 비공개 문서라 내용은 이 저장소에 옮기지 않음 (2026-12-25)
- [ ] 개인정보 처리방침(`src/apps/web/privacy/`, 세 언어)의 "Muse의 비공개 대시보드" 부분: 통계 담당이 바뀔 예정이라 **메인테이너가 말하면** 고침. 그 전에는 고치지 않음 → `C:\Obsidian\AIHotMess\dashboard-requirements.md` (2026-12-25)
- [ ] (늘) 보안 검토를 2주에 한 번. **다음은 2027-01-10 즈음**, 절차와 확인 목록은 이 PC의 `bureau/private/security/drafts/security-check-skill.md`. 세션을 시작할 때 이 날짜가 지났으면 메인테이너께 알리고, 마치면 날짜를 고침. 고치지 않은 취약점과 보안 문서 초안의 내용은 공개되는 곳에 적지 않음(초안은 메인테이너가 당분간 공개하지 않기로 함) → [[2026-12-27-06-security-review-web-0-13-16-hub]] (2026-12-27)
- [ ] (늘) Obsidian 판을 낸 뒤 관리 화면의 Check for new releases를 누르고 Review가 Passed인지 봄 → [[promotion-obsidian#Review 등급]] (2026-12-29)
- [ ] (늘) AriadneNSD를 새 디렉토리에 등록하거나 새 채널을 만들면 팀의 Slack 방에서 말라니에게 알림. 적을 것과 말머리는 위 두 문서에. 글을 쓸 수 없으면 메인테이너께 말함 (2026-12-25)
- [ ] 검토 · 큰 읽기는 Claude가 `agy -p "/handoff"`로 직접 돌림(한 건 2번까지), 구현 묶음은 메인테이너가 띄움 → [[dr-0030-claude-runs-agy|DR-0030]]. 구현도 넘길지는 몇 번 써 본 뒤 정함 (2026-12-19)
- [ ] agy에서 GPT 모델도 필요하면 쓴다(메인테이너, 2026-12-27). 지금 `agy models`에는 GPT가 없음. 생기면 [[dr-0030-claude-runs-agy|DR-0030]] · [[how-we-work]] · skill `handoff`의 "Gemini 모델만"을 고친다 (2026-12-27)
