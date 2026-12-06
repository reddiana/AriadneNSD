---
title: 아스키아트 순서도를 NS 차트로, X와 Bluesky에 올림
tags:
  - plan
updated: 2026-12-06
---

# 아스키아트 순서도를 NS 차트로, X와 Bluesky에 올림

2026-12-06 상황실(Sonnet 5.5). 메인테이너가 인터넷의 오래된 아스키아트 순서도 "Does the Darn Thing work?"를 붙여 "ns차트로 만들 수 있나요?"라고 물었다. 홍보 글 한 편으로 이어졌다.

## 흐름

1. **NS 차트로 옮김.** Claude 스킬(`ariadne-nsd`)로 모델 JSON을 쓰고 `check` · `save` · `link`. 순서도의 "탓을 돌릴 수 있나?"가 NO일 때 되돌아가는 화살표는 Do-While("while you can't blame someone else")로, 모든 길이 NO PROBLEM으로 모이는 것은 맨 아래 블록 하나로 옮김.
2. **글.** 메인테이너: "무엇으로 해도 NO PROBLEM" → 영어 "NO PROBLEM either way / Same logic, no arrows needed." 긴 공유 링크는 X가 23자로 세고 Bluesky 앱이 줄여 보여 글자 수 걱정이 없음(처음에 Claude가 과하게 말해 바로잡음). 그림은 아스키아트와 NS 차트 둘을 한 글에 붙임. 타임라인에서는 NS 차트 글자가 작아 눌러야 읽힘.
3. **Bluesky 독일어 판.** "Struktogramm"을 쓰고 첫 줄에 무엇과 무엇인지 드러냄. 그림마다 ALT가 필요하다는 메인테이너의 지적("그림이 두 개에요 대체 텍스트도 두 개 필요해요")에 영어 · 독일어 ALT 둘씩.
4. **기록.** `promotion.md` "올린 기록"에 X 글과 Bluesky 글. 메인테이너가 준 두 주소가 같은 X 글이라 Bluesky 글의 주소는 못 적음.

## 발견한 위험

- 글 언어: 앱 화면 언어가 한국어라 Bluesky 글이 `ko`로 잡힐 수 있음(07:33 글에서 겪음). 올릴 때 `de`인지 확인해야 함.

## 다음 할 일

- [ ] Bluesky 글의 주소를 `promotion.md` "올린 기록"에 채우고 글 언어가 `de`인지 확인.
- [ ] 반응을 보고 아쉬우면 NS 차트만 크게 잘라 올리기.
