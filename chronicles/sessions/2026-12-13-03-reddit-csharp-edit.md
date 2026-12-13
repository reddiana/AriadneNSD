---
title: Reddit r/csharp 댓글에 .nsd 한 줄 더하기
tags:
  - plan
updated: 2026-12-13
---

# Reddit r/csharp 댓글에 .nsd 한 줄 더하기

2026-12-13 회의실(Opus 5.5), 브랜치 `claude/reddit-comment-d3c7e1`. 상황실이 Reddit에 AriadneNSD 댓글을 달려고 열었다. 앞선 Reddit 일은 [[2026-12-06-02-reddit-promo]], 기록은 [[promotion-log#올린 기록]].

## 흐름

- WebSearch도 reddit.com을 막아(`not accessible to our user agent`) 글을 찾지 못했다. 메인테이너의 Chrome에 Reddit 검색 넷(nassi shneiderman · struktogramm · structorizer · structogram, 최신순)을 `Start-Process chrome`으로 띄웠다.
- 메인테이너가 고른 글은 r/csharp "Does anyone use Nassi Schneiderman diagrams"였는데, 2026-12-05에 이미 댓글을 단 글이었다. 같은 글에 새 댓글을 달지 않고 그 댓글을 고쳐 한 줄을 더하자고 제안했다. 그 글은 Structorizer 대신 쓸 것을 찾는 글이고, 그 뒤에 생긴 `.nsd` 가져오기 · 내보내기가 그 물음에 바로 닿는다.
- 메인테이너가 영어 한 줄(한국어 대역을 붙여 드림)을 댓글 끝에 더해 고쳤다: "Edit (Dec 2026): It now opens Structorizer files (.nsd) directly — just drag one onto the page — and can export back to .nsd, so you can move between the two." 고친 댓글의 점수는 0, 답글은 없음.
- 상황실의 알림으로, 메인테이너가 허락해 더한 저장소 topic `nassi-shneiderman-diagrams`를 [[promotion-listings#GitHub 저장소 About]]에 적었다.

## 정한 것

- 이미 댓글을 단 글에 다시 알릴 것이 생기면 새 댓글 대신 그 댓글을 고쳐 "Edit (날짜):" 한 줄을 더한다(같은 사람의 두 번째 소개 댓글은 스팸처럼 보임).

## 다음

- 띄워 둔 검색에서 새로 댓글 달 글은 고르지 않았다. 더 달려면 메인테이너가 글을 골라 붙여 준다.
