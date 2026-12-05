---
title: Gmail 커넥터와 메일 전달
tags:
  - plan
updated: 2026-12-06
---

# Gmail 커넥터와 메일 전달

2026-12-06 회의실(Sonnet 5.5). 홍보 회의실에서 메인테이너가 Claude 앱의 Gmail 커넥터로 메일 두 계정(개인 Gmail · ariadnensd Gmail)을 관리하고 싶다며 연 회의실이다. 설정은 메인테이너가 직접 했고, 회의실은 확인과 안내만 했다.

## 정한 것

- Gmail 커넥터는 개인 Gmail 하나만 연결하고, ariadnensd Gmail은 개인 Gmail로 자동 전달한다. 홍보 회의실이 추천한 방법을 따졌고, 메인테이너가 그대로 설정했다.
  - 까닭: 커넥터는 한 번에 Google 계정 하나만 본다(공식 도움말: "Claude can only access the Gmail, Calendar, and Drive data for the Google account you've connected."). 계정을 바꾸려면 연결을 끊고 다시 연결해야 한다. 여러 계정을 지원하는 제3자 커넥터(Superhuman Mail · Spark)는 메일이 서비스 하나를 더 거쳐 쓰지 않는다.
  - report@ 메일(Cloudflare Email Routing → ariadnensd Gmail, [[dr-0021-domain-and-front-page|DR-0021]])과 Mastodon(bildung.social) 알림도 이 전달로 개인 Gmail에 모인다.
  - LinkedIn 알림을 어느 Gmail로 받을지는 더 정할 것이 없다. 어느 계정으로 오든 개인 Gmail에 모인다.
- ariadnensd Gmail의 전달 설정: 개인 Gmail로 전달하고 ariadnensd의 사본은 보관처리. "삭제"는 전달에 문제가 생기면 되찾을 곳이 없어 고르지 않았다.
- 개인 Gmail의 필터: 받는 사람이 report@ 주소나 ariadnensd Gmail이면 라벨 `AriadneNSD`, 스팸함으로 보내지 않음. 두 번 전달된 메일이 스팸함으로 가는 것을 막는다.

## 발견

- 이 세션의 Gmail 커넥터는 개인 Gmail에 연결되어 있었다.
- 전달 확인 메일에는 숫자 코드가 없고 확인 링크만 있었다. 회의실은 커넥터로 메일을 찾아 링크를 드리고, 누르는 것은 메인테이너가 했다.
- 확인 뒤에도 Gmail 설정 화면이 예전 상태("확인" 대기)를 보여 줬다. 탭을 새로 열자 전달 선택지가 나왔다.
- 전달할 주소 칸은 목록이 열리지 않고 직접 입력하는 칸이었다.

## 확인하지 못한 것

- report@로 보낸 시험 메일이 개인 Gmail에 오는지, 예약 작업의 실행 기록이 맞는지. 메인테이너가 필터를 만든 뒤 회의실 보관을 청해 시험 전에 마쳤다.
