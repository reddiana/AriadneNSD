---
title: Bluesky 글 언어와 X 팔로우
tags:
  - promotion
updated: 2026-12-10
---

# Bluesky 글 언어와 X 팔로우

2026-12-10 저녁 회의실(Opus 5.5), 브랜치 `claude/promo-3eabc5`. 상황실의 지시: 홍보의 남은 일(Bluesky 반응 · 글 언어, Mastodon 승인, X 팔로우, 다른 채널의 반응)을 메인테이너와 정해 이어 간다. 결과는 [[promotion]].

## 흐름

1. **현황:** Bluesky 공개 API로 반응을 봄. 학습지 글(12-10 17:52)은 반응 0, 첫 글은 좋아요 3 · 재게시 1, 팔로워 3.
2. **muse의 Show HN 제안:** 메인테이너가 muse(다른 AI)가 쓴 "5분 투어 GIF와 Show HN" 안을 붙여 줌. 실제로는 사용법 5분 투어의 "While로 감싸기" 한 장면을 찍는 20초 GIF 계획이었다. Claude가 짚은 것: 사용법에 같은 장면의 그림 넘김 네 장(`tour-3a`~`3d`)이 이미 있어 녹화 없이 GIF를 만들 수 있음, Show HN은 12-05에 HN의 AI 글 금지로 뺐음(muse는 그 결정을 모름), HN 계정이 없어 새 계정 문제도 있음, README에 GIF를 넣는 일은 상황실 몫. 메인테이너: "하지 않기" → [[promotion#올릴 곳과 순서]]의 HN 줄에 더함.
3. **Bluesky 글 언어:** Claude in Chrome이 처음에 연결되지 않아 메인테이너가 다시 연결함. 설정 › Sprachen을 보니 App-Sprache는 이미 Deutsch이고 Primäre Sprache가 Koreanisch였다. 글쓰기 창에서 Deutsch를 골라도 다음 창에서는 다시 Koreanisch로 돌아와, 글 언어의 기본값은 Primäre Sprache를 따른다고 보고 이것을 Deutsch로 바꿈. 새 글쓰기 창의 기본값이 Deutsch인 것을 확인(글은 쓰지 않음) → [[promotion-teachers#Bluesky (`#blueLZ`)]]
4. **Mastodon:** Gmail에는 12-06의 확인 메일 · 암호 변경 메일뿐이고, 프로필은 여전히 404. 승인 대기 나흘째.
5. **Claude 플러그인(Directory) 허가:** 메인테이너가 물음. 케이스 CASE-44465F27은 "열림", Anthropic 답 없음. 마지막 글은 12-09 메인테이너의 후속 답글. 상태만 확인(주제 밖).
6. **X 팔로우:** @AriadneNSD로 로그인된 것을 확인하고 neetcode1 · atcoder · TLE_Eliminators를 팔로우(열세 계정) → [[promotion-teachers#X]]

## 결정

- Show HN은 다시 제안받았지만 하지 않는다(메인테이너: "하지 않기").
- Bluesky Primäre Sprache를 Deutsch로(피드 번역의 목표 언어도 독일어가 됨).

## 발견한 위험

- Bluesky의 이 설정은 기기(브라우저 · 앱)마다 따로일 수 있다. 휴대폰 앱에서 올릴 때는 글 언어를 확인한다(확인하지 않음).
- Claude in Chrome은 브라우저를 다시 켜면 연결이 풀릴 수 있다.

## 다음 할 일

- [ ] Bluesky 학습지 글의 반응(독일 오후 = 한국 저녁부터). 답글에 답하기
- [ ] mastodon.social 승인 메일이 오면 프로필 · `#FediLZ` 첫 글. 주말까지 없으면 다른 교사 서버를 찾아봄
- [ ] (하게 되면) 홍보용 20초 GIF(사용법 `tour-3a`~`3d` 네 장)와 README에 넣기: 새 회의실 요청으로
