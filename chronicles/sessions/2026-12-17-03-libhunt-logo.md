---
title: LibHunt 로고 확인
tags:
  - release
updated: 2026-12-17
---

# LibHunt 로고 확인

2026-12-17 회의실(Sonnet 5.5), 브랜치 `claude/libhunt-logo-04638b`. 임무: LibHunt 프로젝트 페이지에 AriadneNSD 로고가 보이게 한다.

## 흐름

- 페이지의 그림(고양이)은 이미지 alt가 "reddiana logo"로, GitHub 소유자 프로필 사진을 가져온 것이다.
- Edit details 폼(`libhunt.com/repo/3929786/edit`)에는 이름 · 설명 · 토픽 · 웹사이트 · 문서 URL · 언어 · 라이선스 · Self-hosted 표시뿐이고 로고를 올리는 칸이 없다. 도움말 `/faq`는 404.
- 방법은 둘: GitHub 프로필 사진을 로고(`site/icon.png`)로 바꾸기, 그대로 두기(저장소별 로고는 organization으로 옮겨야 가능).

## 결정

- 메인테이너: 그대로 둔다. 개인 계정 사진이라 다른 저장소에도 쓰이고 organization은 과하다.
- Self-hosted 체크는 직접 서버에 올려 돌리는 소프트웨어용이라 정적 웹 편집기인 AriadneNSD는 해당하지 않는다(체크 안 함 유지).

## 다음 할 일

없음. 폼에는 아무것도 제출하지 않았다. 홍보 기록의 LibHunt 행에 결정을 적었다.
