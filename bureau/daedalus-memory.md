---
title: Daedalus Memory
permalink: bureau/project-memory
tags:
  - plan
updated: 2026-12-26
---

# Daedalus Memory

> [!abstract] 이 문서는
> Claude만 세션 시작에 읽는 메모리로, 세션과 세션 사이에서 **지금 어디에 있는지**를 이어 줍니다.

## 지금 단계

**웹 베타 중(2026-11-21 시작), Obsidian 첫 베타 0.1.0을 냄(2026-12-10, BRAT).** 베타 동안 웹의 `P1`을 다듬고, 그다음 웹 1.0 → [[backlog#웹 1.0의 문턱]], [[dr-0018-release-stages|DR-0018]]

- 앱 https://ariadnensd.com/ (사용법 `/manual/`, 소개 `/about`). 지금의 판 번호는 적지 않고 `git tag --sort=-creatordate`로 본다(낡기 때문). 1.0 전 형식의 파일은 열 때만 불러오는 변환기로 연다(구현 전, backlog)

## 정한 것이 어디까지 갔나

사이트에 아직 없는 결정만 적습니다. 사이트에 올라가면 그 줄을 지웁니다(메인테이너가 확인할 것은 [[outbox]]로).

| 결정 | 정한 곳 | 지금 | 커밋 |
| --- | --- | --- | --- |
| 우클릭 메뉴의 블록 아이콘 띠와 감싸기 ▾ 목록의 아이콘(web 0.13.1). 남은 확인(스크린 리더 · 손가락 끌기 · Obsidian)은 [[backlog]] | [[ux-decisions\|CM2 · TB5]] | main에 있음, push 전 (2026-12-26) | `e343b66` |
| 공유 링크의 "편집하기"가 안내 카드가 떠 있어도 첫 클릭에 눌림(web 0.13.2) | 결함 고침, T-3400 | main에 있음, push 전 (2026-12-26) | `ada7c70` |
| If · Case · 병렬 처리는 글자 둘레만 덮는 입력 칸, 모든 입력 칸의 테두리는 선 안쪽 3px의 주황 1px(web 0.13.3). 남은 확인(한글 조합 입력, 라벨의 칸이 아래 글자를 가림)은 [[backlog]] | [[ux-decisions\|IE2 · IE3]] | main에 있음, push 전 (2026-12-26) | `c8e1c88` |
| 등록 검토가 오류로 보는 코드를 없앰(web · editor 0.13.4), 플러그인 0.2.0. 남은 것: 메인테이너가 Obsidian에서 써 보기 → 태그 `0.2.0`과 Release(push하는 마무리 때, 허락 뒤. 설치 안내를 0.2.0으로 바꾼 `claude/obsidian-community-listing-a95ac0`의 6e7706c는 Release를 낼 때만 함께 merge) → 등록 신청 | [[dr-0032-obsidian-community-listing-in-beta\|DR-0032]] | main에 있음, push 전 (2026-12-26) | `a7acaa8` |

## 긴 작업 대기열

push · E2E · 전체 검사 · 커버리지 · 사이트 빌드는 상황실이 허락한 세션이 돌립니다. 상태는 기다림 → 허락 → 도는 중 → 끝, 끝난 줄은 세션 기록으로 옮기고 지웁니다.

| 세션 | 할 일 | 대상 커밋 | 상태 | 순서 · 조건 |
| --- | --- | --- | --- | --- |

## 이번과 다음 세션에 할 것

줄 끝의 날짜는 마지막으로 참임을 확인한 날입니다. 브랜치 · PR · worktree · push 상태는 적힌 대로 믿지 않고 `git branch -a` · `git worktree list` · `gh pr list`로 봅니다.

- [ ] 사용법(`src/apps/manual/pages/*.html`)에 탭 아이콘이 없음(사이트 머리 M114의 남은 것) → [[2026-12-12-07-site-header-logo]] (2026-12-25)
- [ ] 클라우드 첫 시험(BUG-26, PR #1 merge됨)의 결과 비교 정리. 커넥터 deny(Google Docs · Drive …)가 다음 클라우드 회의실의 `/context`에서 빠졌는지 확인 → [[dr-0026-cloud-for-settled-work|DR-0026]] (2026-12-05)
- [ ] 다음 클라우드 회의실 때: 앱의 PR 감시(`bind_pr` · `set_monitor`)가 CI 통과에도 상황실을 깨우는지, 클라우드가 연 PR에 걸리는지 시험해 [[how-we-work#8. 커밋과 push]]에 적음 → [[2026-12-15-02-competitor-room-placement-duplicate-hub]] (2026-12-15)
- [ ] 뒷정리: worktree `key-hint-arrows-e65c75`(브랜치는 main에 merge됨, 원격에도 있음)에 커밋하지 않은 변경 7개(사용법 6쪽 · `context-menu.tsx`)가 있어 남겨 둠. 살펴보고 버리거나 살림. 로컬 브랜치는 `git branch`로 (2026-12-25)
- [ ] 브랜치 `claude/wizardly-newton-3ikl2s`(원격에만 있음, 촬영 스크립트의 선택 테두리 수정, main에 없는 커밋 셋, PR 없음): 살펴보고 merge하거나 버림 → [[2026-12-05-10-docs-sync-ux]] (2026-12-25)
- [ ] C&C 그림을 메인테이너가 고친 뒤 [[01-architecture#3. 실행 중의 모습]]의 카탈로그 표와 맞춤 (2026-12-15)
- [ ] CI에서 T-0022가 간헐 실패하는지 지켜봄(2026-12-17, 2026-12-26에도 한 번씩, 다시 돌면 통과) → [[backlog]] (2026-12-26)
- [ ] T-2582(`src/apps/obsidian/src/ns-view.test.ts`)가 웹 테스트와 나란히 돌 때 한 번 실패(저장을 `vi.waitFor`의 기본 1초로 기다림, 홀로는 세 번 통과). 또 실패하면 기다리는 시간을 늘림 (2026-12-22)
- [ ] AT-05: 메인테이너가 기준 기기를 정하면 다시 재고, 남은 여섯 명령을 어떻게 할지 → [[backlog#리팩토링]] (2026-12-15)
- [ ] 결함 후보: Claude 스킬이 locale "de"로 저장한 .ns.svg 그림의 머리 글자를 "Method"로 그림(사이트에서는 "Methode"). 재현해 보고 [[defects]]로 → [[2026-12-10-13-promo-check-and-worksheet-post]] (2026-12-10)
- [ ] 새 회의실 후보: 사용법 세 언어(`src/apps/manual/pages/ref-*.html`)에 "수업에서 쓰기" 꼭지([[promotion-teachers#교사]]의 안 그대로) (2026-12-12)
- [ ] Directory 가벼운 판 `ariadne-nsd-lite`: 0.9.6의 이의 신청 CASE-00418125는 skill 0.10.0(형식 버전 4, 0.11.0 릴리즈와 함께)을 내며 닫힘(메인테이너가 정함). 새 판이 포털에 잡히면 자동 심사 결과를 보고, 같은 까닭으로 거절되면 메인테이너가 새 판에 이의 신청을 다시 냄(글은 [[2026-12-13-01-skill-directory-lite]]). Verified 요청 CASE-44465F27은 거절로 닫힘(2026-12-15), 다시 요청은 2026-12-30 이후, 초안 [[2026-12-17-01-verified-rejection-and-uneed]]. NOTICE(맨 위와 skill 사본)의 D2Coding 문장 고치기가 남음 → [[2026-12-14-03-readme-license]] (2026-12-19)
- [ ] 홍보: Mastodon 승인 · AlternativeTo 검토 · 페이스북 그룹 승인 · Reddit 이의 신청의 답을 기다림, awesome PR #6은 1월 초 다시 봄. Show HN · X 링크 답글은 하지 않고 Reddit 새 글은 정지가 풀리기 전엔 없음 → [[promotion]] (2026-12-13)
- [ ] 리트코드 초보자 시험(Two Sum)을 LeetCode 풀이 글 · YouTube Shorts(AriadneNSD 채널) · X · Bluesky에 2026-12-20 올림. 다음은 네 곳의 반응을 보고 나머지 네 문제 · velog로 갈지 정함, Shorts 저작권 검사 결과도 확인 → [[promotion#리트코드 초보자 (2026-12-15)]] (2026-12-20)
- [ ] YouTube Shorts: 영상 인증(관련 동영상에 필요)이 검토 중(보통 24시간, 승인되면 메일). 승인되면 관련 동영상을 고리로 걸기(힙 정렬 키보드 → 마우스 → 순서도 → Two Sum → 키보드). 다음 Shorts의 절차는 `src/apps/web/promo/README.md` → [[2026-12-25-01-shorts-comments-short-links]] (2026-12-25)
- [ ] Claude Skills Hunt: 2026-12-25 공개, 제작자 댓글 하나 올림. 런치가 끝난 뒤(2026-12-26 09:00 KST) 달린 댓글 · 추천 수를 확인 → [[promotion-log]] (2026-12-25)
- [ ] ISTE 디렉터리(2026-12-22 뮤즈가 제출, 심사 대기, 승인 전엔 아무도 편집하지 않음) · MERLOT(뮤즈가 튜토리얼 등록 마침)이 [[promotion-log]]에 없음. 날짜는 아래 AIHotMess의 `dashboard-requirements.md` 4장에 있고, 주소는 뮤즈에게 받아 적음 (2026-12-25)
- [ ] Uneed: 무료 줄에 등록됨(2026-12-18, 뮤즈). 출시일 2027-09-16에 업보트 10 이상이면 게시 유지, 20 이상이면 do-follow → [[promotion-listings]] (2026-12-20)
- [ ] Search Console "사용자가 선택한 표준이 없는 중복 페이지" 30개는 canonical을 넣기 전(12-07~12-12)에 크롤링된 것이라 해결된 것으로 봄. manual · privacy에도 canonical을 더함(배포 뒤). 2026-12-24 즈음 보고서를 다시 확인 → [[2026-12-17-02-search-console-duplicate]] (2026-12-17)
- [ ] AI 에이전트 팀 AIHotMess: Claude는 거기서 "다이달로스"이고 맡은 일은 그대로 AriadneNSD. 팀 저장소를 맡은 Claude Code는 따로 있음("해장"). 팀 일이 나오면 먼저 이 PC의 `C:\Obsidian\AIHotMess\agents.md`를 읽음. 비공개 문서라 내용은 이 저장소에 옮기지 않음 (2026-12-25)
- [ ] 개인정보 처리방침(`src/apps/web/privacy/`, 세 언어)의 "Muse의 비공개 대시보드" 부분: 통계 담당이 바뀔 예정이라 **메인테이너가 말하면** 고침. 그 전에는 고치지 않음 → `C:\Obsidian\AIHotMess\dashboard-requirements.md` (2026-12-25)
- [ ] (늘) AriadneNSD를 새 디렉토리에 등록하거나 새 채널을 만들면 팀의 Slack 방에서 말라니에게 알림. 적을 것과 말머리는 위 두 문서에. 글을 쓸 수 없으면 메인테이너께 말함 (2026-12-25)
- [ ] 검토 · 큰 읽기는 Claude가 `agy -p "/handoff"`로 직접 돌림(한 건 2번까지), 구현 묶음은 메인테이너가 띄움 → [[dr-0030-claude-runs-agy|DR-0030]]. 구현도 넘길지는 몇 번 써 본 뒤 정함 (2026-12-19)
