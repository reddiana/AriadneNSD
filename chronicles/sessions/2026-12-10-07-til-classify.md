---
title: til 목차의 분류 다시 보기
tags:
  - plan
updated: 2026-12-10
---

# til 목차의 분류 다시 보기

2026-12-10 회의실(Opus 5.5), 브랜치 `claude/til-classify-005732`.

## 메인테이너의 요청

상황실을 거쳐 받은 요청: 글이 늘었으니 `til/`의 지금 분류(폴더 · 목차)가 맞는지 다시 보자.

## 흐름

1. [[til/README]]의 목차(9묶음, 글 46개)와 각 글의 제목을 읽었다. 파일은 모두 `til/` 바로 아래에 있다(2026-10-25에 "목록만 묶기"로 정함 → [[2026-10-25-03-inbox-structure-code-layout]]). 위키링크는 파일 이름만으로 걸리고 사이트(Quartz)도 `markdownLinkResolution: "shortest"`라, 폴더를 바꿔도 링크는 끊기지 않는다. 다만 사이트 주소는 바뀐다.
2. 어긋난 자리: 글꼴 글(`web-font-formats` · `font-slices-unicode-range`)이 '브라우저'에, `yaml-and-json`이 '테스트와 빌드'에, `llms-txt-and-doc-consistency`가 'git과 GitHub'에, `video-for-sharing` · `web-analytics`가 '작업 환경'에 있었다.
3. 메인테이너에게 두 가지를 물었다. 메인테이너는 둘 다 추천안을 골랐다.
	- 주제 묶음: **10묶음으로 다시 나눔**. 브라우저와 웹 페이지 · 글꼴과 글자 · 그림과 시각 디자인 · 설계와 코드 · 테스트와 빌드 · 배포 대상과 출시 · git과 GitHub · 문서와 사이트 · 일하는 방식 · 오픈소스 운영과 알리기
	- 폴더: **목차만 다시 묶기**(파일 그대로, 사이트 주소 그대로)
4. 목차의 줄은 한 글자도 고치지 않고 자리만 옮겼다(`fd1c036`). `doc-check.py --all`도 문제없이 끝났다.

## 남은 것

- `lock-screen-and-sleep`(화면 잠금과 절전)은 다른 묶음에 맞는 곳이 없어서 '일하는 방식'에 두었다. 더 맞는 곳이 생기면 옮긴다.
