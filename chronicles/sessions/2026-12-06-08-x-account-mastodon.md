---
title: X 계정과 첫 답글, Mastodon을 mastodon.social로
tags:
  - plan
updated: 2026-12-06
---

# X 계정과 첫 답글, Mastodon을 mastodon.social로

2026-12-06 상황실(Opus 5.5). 홍보만 한 세션이다. 메인테이너가 첫 메시지로 X 글 주소를 주며 "여기에 답글로 홍보하고 싶어요".

## 흐름

1. **X 글 고르기.** 메인테이너가 준 글(@hans_denkt, "배우긴 했는데 오래 안 썼다", 조회 112)보다 그 원글(@Retrojournal_de, 1986년 잡지 PASCAL-International의 Struktogramm 사진, "아는 사람?", 조회 4.7천)에 다는 쪽을 추천.
2. **X 계정 @AriadneNSD.** 메인테이너: "새 계정을 만들겠습니다." "같이 합시다". report@로 가입, 인증 코드는 메인테이너가 Gmail에서 넣음. 소개는 영어(X는 한국어 · 영어 독자도 봄). "Built in Korea"를 메인테이너가 어색하다고 해 위치 칸에 South Korea를 넣고 소개는 "Solo project – feedback welcome"으로. 웹의 글쓰기 창에서는 동영상에 ALT를 넣을 곳이 없었다. 소개 글(영어 마우스 동영상)을 올려 고정.
3. **잡지 그림을 공유 링크로.** 메인테이너: "캡처의 로직을 공유링크로 만들면 관심있어하지 않을까요?" → 사진 원본을 크게 열어 네 그림(Beispiel · Einlesen · LiesZeichen · Berechne)을 메서드 넷으로 옮김(스킬 `ariadne-nsd`). Claude가 LiesZeichen 호출을 반복 안에 넣었다가 메인테이너가 짚어 원본대로 반복 앞으로. 옮기다 잡지의 실수 둘을 찾음(`ergebnis := ergebnis * ergebnis`는 제곱을 거듭함, LiesZeichen이 반복 밖). 원본대로 두고 답글에는 적지 않음.
4. **답글.** 메인테이너: "기억할 뿐만 아니라 작성도구까지 만들었다고 애용해주십사 하는 내용으로". 독일어 du · ihr. 올린 뒤 "스팸일 수 있음" 칸으로 내려감(새 빈 계정 + 긴 링크 + 한 번 지우고 다시 올림, 추측). → [[promotion-teachers#X]]
5. **더 달 글 찾기.** "Struktogramm" 등으로 검색하니 최근 1년에 열 개 남짓이고 맞는 글이 없음. 며칠은 링크 답글 없이 좋아요로 계정 이력을 쌓기로.
6. **팔로우.** 독일 정보 교육 계정(GI · BwInf · Tilman Michaeli)은 2024~2025년 초에 X를 떠남. Retrojournal_de · Computeum · CompSciFact, 이어 ICPCNews · LeetCode · cphof_org. 남은 넷은 내일 이후 나눠서. Claude가 사이드바의 추천 계정까지 팔로우 목록으로 잘못 셌다가 메인테이너의 캡처로 바로잡음.
7. **Bluesky 확인.** 답글 0. 첫 글에 바덴뷔르템베르크 교사(@hartificial.de)가 좋아요 → 팔로우하고 그의 글 두 개에 좋아요.
8. **Mastodon.** 메인테이너: "Mastodon은 죽은 곳인가봐요. 아무 응답이 없어요" → 서버는 살아 있음(월 활동 734명). 가입 메일을 아무도 기억하지 못해 보관된 세션을 찾아 report@임을 확인. 비밀번호 재설정 메일도 오지 않아 신청이 거절돼 지워졌을 수 있음(추측). 메인테이너가 mastodon.social에 `@ariadnensd`로 새로 가입: 메일 확인은 끝났고 스태프 검사 대기(서버 설정은 승인 불필요인데 일부 가입을 골라 검사하는 것으로 보임). 대기 중에는 프로필도 고칠 수 없음.
9. **계정 기록.** 메인테이너: "이제 나도 나이를 먹어서 기억하기 힘드네요. 달님이 저를 도와줘야해요" → git에 올리지 않는 `bureau/private/accounts.md`에 곳 · 계정 · 가입 메일(이름표)을 적고, 습관 "계정은 Claude가 기록"을 [[how-we-work#11. 함께 일하는 습관]]에 더함. 비밀번호는 적지 않음.

## 발견한 위험

- X는 새 계정의 링크 답글을 스팸으로 숨긴다. 지우고 다시 올리면 더 나빠질 수 있다.
- 공유 링크로 남의 그림을 옮길 때 Claude가 구조를 틀리게 읽을 수 있다(LiesZeichen). 올리기 전에 원본과 나란히 본다.

## 다음 할 일

- X: 내일 neetcode1 · geeksforgeeks, 모레 atcoder · TLE_Eliminators 팔로우. 3~4일 뒤 링크 답글을 다시 시도.
- Mastodon: mastodon.social 승인 메일이 오면 프로필(promotion.md 초안, 표시 이름 AriadneNSD)과 `#FediLZ` 첫 글.
- Bluesky: 답글에 답하기, 12-09~10쯤 둘째 글.
- 계정 기록의 "모름" 칸을 메인테이너가 생각나는 대로 채움.
