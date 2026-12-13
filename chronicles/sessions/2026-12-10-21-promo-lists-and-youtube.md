---
title: 목록 사이트와 YouTube Shorts
tags:
  - promotion
updated: 2026-12-11
---

# 목록 사이트와 YouTube Shorts

2026-12-10 밤 ~ 12-11 새벽 회의실(Opus 5.5), 브랜치 `claude/promo-3eabc5`. [[2026-12-10-20-promo-bluesky-lang-and-x-follows|앞 기록]]에 이어 홍보를 메인테이너와 했다. 결과는 [[promotion]]의 "올린 기록".

## 흐름

1. **목록 사이트:** 메인테이너가 AlternativeTo와 awesome 목록을 준비하자고 함("준비해 주세요"). 각 곳의 규칙과 최근 활동을 읽고 [[promotion-listings#초안 7: 목록 사이트]]를 씀. 한국 개발자는 NS 차트에 관심이 없다는 메인테이너의 말에 따라, awesome 목록은 독일 정보 수업 도구 목록(jneug/awesome-informatik-tools)으로 고름.
2. **awesome 목록 PR:** 메인테이너의 계정으로 [PR #6](https://github.com/jneug/awesome-informatik-tools/pull/6)을 엶(독일어, 만든 사람이고 독일어는 AI로 옮겼다고 밝힘). 이때 메인테이너가 짚음: "항상 한국어 번역을 주세요. 독일어는 전혀 못 합니다." → [[how-we-work#11. 함께 일하는 습관]]에 "외국어 글에는 언제나 한국어 대역".
3. **AlternativeTo:** 계정을 만들고 앱을 등록함(관리자 검토 대기). 대안으로 VisuStruct · Structorizer · Flowgorithm을 이음. 유료 우선 검토는 하지 않음. 등록 양식에 승인되지 않은 Mastodon 계정을 넣었다가 메인테이너가 짚음 → 습관 "공개되는 링크 · 계정은 넣기 전에 열어 봄".
4. **YouTube 채널:** 브랜드 채널 @AriadneNSD를 만들고 사용법의 힙 정렬 동영상 영어판 둘을 Shorts로 올림. 휴대폰 인증 전이라 설명의 링크는 눌리지 않음.
5. **순서도 → NS 차트 Shorts:** 메인테이너: "아스키플로우차트로는 복잡해보였는데 NSD로 하니까 정리가 되더라구요." Bluesky에 올렸던 "Does the Darn Thing work?" 아스키 순서도를 위에, 편집기를 아래에 둔 세로 동영상을 녹화 스크립트 `src/apps/web/promo/darn-thing.mjs`로 만듦. 메인테이너의 고침:
	- 원래의 아스키아트를 바꾸지 말 것(Claude가 다시 그렸던 것을 원본으로 바꿈).
	- 끝에 순서도와 NS 차트를 함께 보일 것.
	- 위에서 아래로, 첫 If부터 그릴 것(NO PROBLEM을 먼저 그리던 순서를 바꿈).
	- 시작을 짧게(쇼츠 시청자는 참을성이 없음).
	- 음악: BGM 추천 영상들이 요즘 추천하는 곡에서 고르자는 뜻을 Claude가 몇 번 잘못 알아들음. 2026년 추천 영상들을 찾아보고 Kevin MacLeod "Amazing Plan"(CC BY 4.0)으로 정함. 끝 효과음은 오디오 보관함의 "Magic Chime".
6. **올림:** [Shorts](https://youtube.com/shorts/1ayU9sVtmKw)를 공개로. 메인테이너의 요청으로 설명에 그림의 공유 링크를 넣고, 검색에 걸리도록 제목 · 설명 · 태그를 다듬음(Flowchart · Nassi-Shneiderman · Structogram · Struktogramm).
7. **X · Bluesky:** 같은 동영상을 X(영어)와 Bluesky(독일어, ALT 포함)에 올림. 공유 링크를 빠뜨려 메인테이너가 짚음("지우고 새로 올리는게 낫지 않나요?"). 둘 다 지우고 공유 링크를 넣어 다시 올림(X는 280자에 맞춰 문구를 줄임).
8. 메인테이너가 물음: Shorts를 보고 어떻게 우리 웹에 찾아오나? Shorts 설명의 링크는 눌리지 않는다. 길은 동영상 끝의 주소, 채널 프로필 링크(휴대폰 인증 필요), 이름 검색이다. Shorts는 주로 알리는 몫.

## 결정

- awesome 목록은 독일어권 교사의 목록 한 곳에만.
- AlternativeTo 유료 검토는 하지 않음.
- Shorts의 음악은 Amazing Plan, 끝 효과음은 Magic Chime. 원본 아스키아트는 바꾸지 않음.

## 발견한 위험

- X는 유료 플랜이 아니면 글을 고칠 수 없다. 올리기 전에 링크 · 문구를 빠짐없이 확인해야 한다.
- 같은 동영상을 다른 곳에 옮겨 올릴 때, 앞서 넣은 것(공유 링크)을 새 글에서 빠뜨리기 쉽다.
- Bluesky의 동영상 파일 선택 창은 자동화로 열 수 없어, 붙여넣기 이벤트로 붙였다.

## 다음 할 일

- YouTube 휴대폰 인증(메인테이너): 설명 링크가 눌리게.
- AlternativeTo가 승인되면 앱 페이지에 동영상을 더함.
- PR #6 · AlternativeTo 승인 · Mastodon 승인을 지켜봄.
