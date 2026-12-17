---
title: "2026-12-17 회의실: Search Console 중복 페이지 알림"
tags:
  - session
updated: 2026-12-17
---

# 2026-12-17 회의실: Search Console 중복 페이지 알림

상황실이 연 회의실(Sonnet 5.5). Search Console이 "사용자가 선택한 표준이 없는 중복 페이지"로 색인에서 뺐다는 알림의 원인을 찾았다.

## 흐름

- 코드를 먼저 읽었다. Quartz 문서 페이지의 canonical은 12-14(662facc), 앱 첫 화면은 12-12(1715129)에 들어가 있었다. 사용법(`/manual/` 세 언어)과 개인정보 처리방침(`/privacy/` 세 언어)에는 canonical이 없어 `src/apps/manual/pages/*.html` · `src/apps/web/privacy/**`에 달았다(77b152f, 06-web 한 줄). 상황실이 사이트 빌드로 `_site`의 6쪽에 각자 주소의 canonical이 하나씩 있음을 확인했다.
- 메인테이너가 내장 브라우저에서 Search Console에 로그인해 예시 URL 30개를 같이 읽었다: 문서 페이지 28개(`/chronicles/sessions/…` · `/atelier/…`)와 `/?nocount` · `/?fbclid=…` 2개. 모두 canonical을 넣기 전(12-07~12-12) 크롤링이었고, 유효성 검사는 12-14부터 "시작됨". manual · privacy는 목록에 없었으므로 이번 알림의 원인은 아니고, 빠져 있던 것을 메운 것이다.
- 홍보 기록 [[promotion-log]]에 한 줄(4a88e6b).

## 결정

- 코드로 더 고칠 것은 없다. 원인은 canonical 이전의 크롤링이라 이미 해결된 것으로 본다(추측: 재크롤링 뒤 사라질 것).

## 다음 할 일

- 1주 안팎 뒤 Search Console 보고서의 30개가 줄었는지 본다. 남으면 그 URL을 확인한다.
