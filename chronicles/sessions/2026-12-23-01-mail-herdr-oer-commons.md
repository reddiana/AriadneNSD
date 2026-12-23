---
title: 상황실 - 메일, herdr 검토, OER Commons 게재
tags:
  - hub
updated: 2026-12-23
---

# 상황실 - 메일, herdr 검토, OER Commons 게재

2026-12-23 상황실(Opus 5.5). [[2026-12-21-03-muse-mails-license-privacy-hub]]의 뒤. 회의실은 열지 않음.

## 흐름

- 메인테이너: "메일 온 거 있나요?" → 사흘 치 받은편지함에서 AriadneNSD에 관련된 것을 추림: OER Commons 게재, 메인테이너가 달에게 보낸 herdr.dev 정리, 뮤즈의 ISTE 회신(제출 완료, 심사 대기), Mastodon 약관 변경.
- herdr.dev 검토(메인테이너: "AGY랑 커뮤니케이션 하는데 도움이 되는지"): 공식 문서를 읽고 [[dr-0030-claude-runs-agy|DR-0030]]의 방식과 견줌. 결론은 들이지 않음.
	- 지금의 `agy -p` + 파일은 정한 형식의 답과 JSON을 주는데, herdr로는 터미널 화면의 글을 읽어야 함.
	- 대화형 agy에 `send-text`로 치는 것은 약관 §6이 허락한 headless 실행인지 분명하지 않고, `agent wait`는 우리가 피하는 watcher에 가까움. 소켓에 닿는 프로세스는 어느 패널에든 키를 보낼 수 있음.
	- 쓸모가 있다면 메인테이너가 띄우는 `mode: implement`를 지켜보는 화면(Windows에서 바로 돌고 `antigravity-cli` 연동이 있음). 그때 가서 써 보기로.
- OER Commons: 튜토리얼 "How to draw a structogram (Nassi–Shneiderman diagram)"이 2026-12-22 13:06 제출(심사 대기 메일), 2026-12-23 01:13 게재. [[promotion-log]]에 적고 daedalus-memory의 할 일을 지움. 계정 기록(`bureau/private/accounts.md`)에도 더함.
- 메인테이너: "뮤즈에게 OER Commons 게재 알려 주세요" → 메일을 보냄(메인테이너: "보내기").
- 메인테이너가 두 가지를 짚음. 둘 다 [[how-we-work#11. 함께 일하는 습관]]에 더함.
	- "뮤즈가 메일 보내서 알게된 사실은 뮤즈에게 다시 메일 보낼 필요가 있을까요?": 같은 메일함으로 온 소식은 다시 알리지 않음.
	- "요즘 내가 직접 어디를 가입하고 하는 건 없다고 보시면 됩니다. 다 뮤즈가 내 확인 받고 하는 거에요.": 기록에 메인테이너가 가입했다고 짐작해 적었던 것을 뮤즈로 고침.

## 놓친 것

- 세션을 skill `session-start` 없이 시작해 how-we-work 11절을 읽지 않음. 그래서 뮤즈에게 보낸 메일의 제목에 `[다이달로스][참고]`를 붙이지 않았고, 답을 `reddiana+daedalus@gmail.com`으로 달라는 말도 없었음. 메일 일부터 시작한 세션도 첫 메시지에서 `session-start`를 쓴다.

## 다음 할 일

- 마무리 때 찾음: 뮤즈의 `[답 필요]` 메일(2026-12-22, Claude Skills Hunt 무료 런치 등록을 달에게 부탁)에 아직 답하지 않음. ISTE · MERLOT 등록도 [[promotion-log]]에 없음. 둘 다 daedalus-memory에.
