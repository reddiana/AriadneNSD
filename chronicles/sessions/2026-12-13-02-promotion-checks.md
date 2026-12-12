---
title: 홍보 기록의 '확인할 것' 점검
tags:
  - plan
updated: 2026-12-13
---

# 홍보 기록의 '확인할 것' 점검

2026-12-13 회의실(Opus 5.5 · high), 브랜치 `claude/promotion-checks-390671`. 메인테이너: "홍보 md의 확인할 것 체크할 회의실 열어주세요". 바뀐 파일은 [[promotion]] 하나이고, 상황실이 다섯 번 merge했다(5d9389c · b2f663b · e630150 · ed8b484 · c34e0ce).

## 한 것

- Bing Webmaster: 이미 확인된 상태였다(Imported from GSC). DNS는 손대지 않았고, 메인테이너 승인으로 sitemap을 제출했다. 처리 결과는 2026-12-16에 본다.
- Google Search Console: 새 sitemap은 아직 다시 읽히지 않았다(12-15에 다시 봄). 튜토리얼 세 언어는 모두 색인되었다.
- Anthropic Directory: 이의 신청 CASE-00418125와 Verified 요청 CASE-44465F27은 둘 다 열려 있고 답이 없다. 그래서 `main`의 skill 단위는 계속 바꾸지 않는다.
- 메인테이너의 요청으로 '확인할 것'에 늘 볼 항목을 더했다. 올린 곳의 알림 · 반응, Cloudflare Web Analytics 추이, 주마다 보는 Search Console 실적과 YouTube 스튜디오 분석이다. 항목마다 2026-12-13의 첫 기준값을 적었다.
- 습관 하나를 [[promotion#확인할 것]]의 머리글에 적었다. 확인한 뒤 시사점과 홍보 전략에 대한 Claude의 의견을 드린다(메인테이너: "확인할 것 체크하면 시사점이나 전략에 대한 의견을 주세요.").

## 발견한 것

- 검색에서 오는 방문은 아직 적다. Search Console은 노출 8 · 클릭 0이고 검색어도 AriadneNSD와 상관없다. Cloudflare의 들어온 곳에서 Google은 4다.
- YouTube Shorts는 지난 28일 조회 104이고, 그중 14.4%가 YouTube 검색에서 왔다(flowgorithm · flowchart · nassi 같은 검색어).
- 회의실의 스스로 보관은 자동 모드에서 거절되어 메인테이너가 보관했다. 메인테이너가 Obsidian에서 고친 한 줄("홍보 전략")은 상황실이 merge할 때 잠시 stash로 치웠다가 되돌렸고, 마무리 때 커밋했다.

## 다음 할 일

[[promotion#확인할 것]]의 날짜를 따른다: 12-15 Search Console sitemap, 12-16 Bing sitemap, 12-20부터 주마다 실적.
