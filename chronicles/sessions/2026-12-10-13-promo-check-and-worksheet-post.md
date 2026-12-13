---
title: 홍보 반응 점검과 학습지 글
tags:
  - promotion
updated: 2026-12-10
---

# 홍보 반응 점검과 학습지 글

2026-12-10 회의실(Opus 5.5), 브랜치 `claude/promotion-1a5cf4`. 상황실의 지시: 홍보의 남은 일(Bluesky · X · Mastodon · Reddit · 페이스북 · LinkedIn, 사용법의 "수업에서 쓰기" 꼭지)을 메인테이너와 정하고 진행한다. 결과는 [[promotion-log#올린 기록]]과 [[promotion-teachers#Bluesky (`#blueLZ`)]].

## 흐름

1. **Mastodon 승인:** 메인테이너가 먼저 물음. mastodon.social `@ariadnensd`는 계정 조회 API에는 있으나(12-06 생성, 글 0) 프로필 페이지가 404이고 승인 메일이 없음(스팸 · 휴지통 포함) → 스태프 검사 대기. 메인테이너가 "두 군데 신청하지 않았나" 짚음: bildung.social은 `ariadnensd`로 조회해도 계정이 없어(대기 중인 계정도 조회되는 것을 mastodon.social에서 확인) 거절돼 지워진 것으로 봄. 다시 신청하지 않음(`#FediLZ`는 서버와 상관없이 닿음).
2. **Bluesky 둘째 글:** 메인테이너가 12-06 기록의 "NO PROBLEM" 글이 그 둘째 글이라고 알려 줌.
3. **반응 점검** (메인테이너의 Chrome과 Claude의 브라우저, Bluesky는 공개 API): 남의 답글 · 댓글은 어디에도 없음. Bluesky 첫 글에 교사 한 명(@mac-guffin.bsky.social)의 좋아요 · 팔로우가 더해짐. "NO PROBLEM" 글은 X · Bluesky 모두 실제로는 12-08 21시 무렵이고, Bluesky 판의 글 언어가 `ko`. X에는 기록에 없던 소개 글(12-06)과 J_no_7 글에 단 링크 답글(12-08, 조회 1)이 있었고, 팔로우는 열 계정(neetcode1 · atcoder · TLE_Eliminators는 아직). 페이스북 두 곳은 여전히 승인 대기. Reddit은 Claude의 두 브라우저 모두에서 막혀 보지 못함. 사이트에서 Structorizer 파일(For · If)을 끌어다 놓아 `.nsd`가 열리는 것과 `.nsd` 내보내기 메뉴를 확인해, r/informatik 댓글의 말이 이제 맞음. 올린 기록 표의 날짜 · 반응을 고치고 빠진 두 줄을 더함.
4. **다음 글:** Claude가 Bluesky 독일어 글 두 안을 냄(A 기능 목록, B 학습지의 빈칸 채우기). 메인테이너가 B를 고름. 그림은 Claude 스킬로 빈칸 유클리드 호제법(`ggT(a, b)`)을 그리고 Chrome headless로 PNG를 찍음. 독일어 검증(agy)은 하지 않고 올리기로 함.
5. **글을 다듬음:** 메인테이너 "대화를 오르락내리락 안 해도 되게" → 그림 · 글 · ALT · 링크를 한 메시지에 모음. 메인테이너 "공유 링크를 왜 안 넣나요? 교사가 보면 '어쩌라는 거지?' 할 것" → 그림의 문제를 바로 여는 공유 링크를 넣음(Bluesky는 링크를 30자 안으로 줄여 셈). 메인테이너 "`#NSD` 같은 태그를?" → 독일 교사가 쓰는 말인 `#Struktogramm`을 본문 낱말에 붙임(297자).
6. **올림:** 처음 판이 또 글 언어 `ko`로 잡혀, 반응 0일 때 지우고 Deutsch로 다시 올림(12-10 17:51, [글](https://bsky.app/profile/ariadnensd.com/post/3n4cirmf2sk2y)). 언어 `de` · 링크 · 태그 셋 · ALT를 API로 확인.

## 결정

- Bluesky 셋째 글은 학습지의 빈칸 채우기(B). 글에는 그림의 문제를 여는 공유 링크를 넣는다(사이트 주소만 달면 볼 사람이 할 일을 모름).
- 독일어 글의 태그는 `#Struktogramm`. `#NSD`는 독일 교사가 쓰지 않고 뜻이 여럿이라 쓰지 않음.
- bildung.social에는 다시 신청하지 않고 mastodon.social의 승인을 기다림.

## 발견한 위험

- Bluesky 앱은 글마다 글 언어를 앱 화면 언어(한국어)로 잡는다. 이번까지 세 번 `ko`로 올라감. 독일어만 보도록 설정한 사람의 피드에서 빠질 수 있다. 설정 › 언어의 게시물 기본 언어를 Deutsch로 바꿔 두기를 메인테이너께 권함(메뉴 위치는 확인 못 함).
- X의 새 계정이 다는 링크 답글은 두 번 모두 걸러진 것으로 보임(조회 15 · 1).
- Claude 스킬(`src/skills/ariadne-nsd`)이 `settings.locale: "de"`로 저장한 `.ns.svg`의 그림은 머리 글자를 "Methode"가 아니라 "Method"로 그린다(사이트에서 열면 "Methode"). 이번 PNG는 그 글자를 고쳐 찍음.

## 다음 할 일

- [ ] Bluesky 학습지 글의 반응(독일 오후 = 한국 저녁부터). 답글에 답하기
- [ ] mastodon.social 승인 메일이 오면 프로필 · `#FediLZ` 첫 글(초안 [[promotion-teachers#Mastodon (bildung.social, `#FediLZ`)]]), 그 뒤 메일
- [ ] X: neetcode1 · atcoder · TLE_Eliminators 팔로우(나눠서), 링크 답글은 당분간 달지 않음
- [ ] r/informatik 댓글의 답글은 메인테이너가 봄(Claude의 브라우저에서 Reddit이 막힘)
- [ ] 사용법의 "수업에서 쓰기" 꼭지: 학습지 글의 반응을 본 뒤 범위를 정함
- [ ] 스킬이 독일어 그림에서 "Methode" 대신 "Method"를 그리는 결함
