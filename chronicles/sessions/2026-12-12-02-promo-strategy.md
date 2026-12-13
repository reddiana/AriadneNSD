---
title: 홍보 전략 — 더 할 곳과 방문 통계
tags:
  - promotion
updated: 2026-12-12
---

# 홍보 전략 — 더 할 곳과 방문 통계

2026-12-12 회의실(Opus 5.5, high), 브랜치 `claude/promo-strategy-438171`. 메인테이너의 물음: "AriadneNSD를 알리기 위해 많은 일을 했지만 아직 부족한 게 있을지도 모르겠어요. 뭘 더 할까요?" 결과는 [[promotion#더 할 곳 (2026-12-12)]]과 [[promotion-teachers#초안 8: inf-schule 의견 양식]].

## 흐름

1. **진단:** 올린 기록 30여 줄과 반응을 읽고, 실제 사이트를 열어 봄. 첫 화면의 `<title>`이 `AriadneNSD` 하나, 설명은 영어뿐, `sitemap.xml`의 385줄은 모두 문서 사이트(앱 · 갤러리 · 사용법 없음), 갤러리는 한 페이지의 앵커뿐이고 예제가 고급 알고리즘. 가설: NS 차트를 써야만 하는 사람(독일어권 학생 · 교사)은 피드가 아니라 검색과 교사용 목록에서 도구를 만나는데, 우리는 거의 글 올리기만 했다.
2. **조사:** Sonnet 에이전트 둘이 각 곳의 규칙 페이지를 읽음(개발자 · 제품 채널, 독일어권 교육 채널). Reddit은 에이전트가 읽지 못해 규칙을 확인 못 함으로 둠. inf-schule의 도구 목록과 독일어 위키백과의 편집기 절은 Claude가 직접 다시 확인.
3. **추천과 결정:** ★1 검색 노출, ★2 수업용 예제 · 알고리즘마다의 갤러리 페이지(둘 다 코드 일이라 상황실에 새 회의실 요청), ★3 inf-schule, 4 Claude 스킬 목록, 5 informatik-bg.de · YouTube 강의 채널 메일, 6 dev.to · velog 교육 글, 7 bildungsserver.de, 나중에 Obsidian 공식 목록 · 독일어 위키백과 토론 페이지. 뺀 곳: Product Hunt · r/programming · Lobsters. 메인테이너: "이대로 넣기".
4. **방문 통계:** 메인테이너가 Cloudflare 대시보드 화면을 붙여 줌. 30일 화면은 10 단위 표본이라 독일 · 아일랜드가 빠져 Claude가 처음에 "독일 0"이라고 잘못 읽음(메인테이너: "분명히 독일 방문자들 있었는데"). 72시간 · 7일 화면은 1 단위. 메인테이너가 Cloudflare 공식 플러그인을 설치했으나 열려 있던 회의실에는 MCP가 실리지 않아(`/mcp`에도 없음), 통계만 읽는 작은 세션(cf-stats, Sonnet)을 열어 GraphQL `rumPageloadEventsAdaptiveGroups`로 읽음(메인테이너가 그 세션에서 Cloudflare에 로그인). 지난 7일 91회, 사람을 데려온 곳은 페이스북 19 · Bluesky 5 · Google 3(독일 2), X · LinkedIn · YouTube · AlternativeTo · GitHub는 0. 페이스북은 12-05 이후에만 잡힘.
5. **초안:** ★3 inf-schule "Rückmeldung geben" 양식(칸 넷)의 독일어 글과 한국어 대역. 그 목록이 "교재에서 쓰는 도구"의 소개라, 더해 달라기보다 알리고 의견을 청하는 글로. ★4는 다시 읽어 보니 ComposioHQ는 2026-05 뒤로 merge 없음(열린 PR 200+), claudemarketplaces.com은 이제 일반 등록도 유료라 뺌. awesome-claude-code는 "추천 글은 사람이 써야 함" · "쓰는 사람을 얻은 뒤 내라"(우리 별 3)라서, 메인테이너: "별 늘 때까지 미룸".
6. **Google Search Console:** 메인테이너가 처음 등록함(전에는 하지 않음). AriadneNSD Gmail 프로필의 Chrome에서 도메인 속성 `ariadnensd.com`, Cloudflare 자동 확인(Domain Connect, 일회성 권한)으로 TXT 레코드, sitemap 제출 "성공"(385). 개인 Gmail을 소유자로 더함. 계정은 git 밖 `bureau/private/accounts.md`.

## 결정

- 홍보의 무게를 글 올리기에서 찾아오게 만들기(검색 · 교사용 목록)로 옮긴다. 순서는 [[promotion#올릴 곳과 순서]]의 ★다음 1 ~ 3, 다음 4 ~ 7, 나중.
- r/programming · Lobsters · Product Hunt는 하지 않는다. awesome-claude-code는 별이 늘 때까지 미루고, 낼 때는 메인테이너가 영어로 직접 쓴다.
- 나라를 볼 때는 Cloudflare의 7일 이하 화면(또는 API)으로 본다.

## 배운 것

- Cloudflare Web Analytics의 긴 기간 화면은 표본이라 작은 나라가 통째로 빠진다. 단정하기 전에 짧은 기간으로 확인한다.
- 세션 중에 설치한 플러그인의 MCP는 열려 있던 세션에 실리지 않는다. 새 세션에서 쓴다.
- Claude in Chrome은 Chrome 프로필마다 따로 깔고 로그인한다. 이번에는 연결되지 않아 메인테이너가 화면을 찍어 날랐다.

## 다음 할 일

- 상황실: 새 회의실 "검색 노출 · 수업용 예제 페이지"(★1 · ★2).
- 메인테이너: inf-schule 양식 보내기(초안 8), 페이스북 대기 두 그룹이 승인됐는지 보기, 브라우저마다 `?nocount`, reddiana 프로필에 Claude 확장 로그인, 한 주 뒤 Search Console "실적" 보기.
- 남은 초안: ★5 informatik-bg.de · YouTube 강의 채널 메일(받을 사람부터 고름), ★6 dev.to · velog 교육 글.
