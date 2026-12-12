---
title: 검색 노출 둘째 판 (첫 화면 소개 글 · JSON-LD · Structorizer 대안)
tags:
  - promotion
  - web
updated: 2026-12-12
---

# 검색 노출 둘째 판 (첫 화면 소개 글 · JSON-LD · Structorizer 대안)

2026-12-12 회의실(Opus 5.5), 브랜치 `claude/search-seo-2-4faa6c`. 상황실이 실제 사이트에서 본 네 빈 곳을 맡았다.
1. 첫 화면에는 사람이 읽을 글이 없었다.
2. 어느 페이지에도 JSON-LD가 없었다.
3. 검색어마다의 랜딩 페이지가 없었다.
4. 그림의 alt와 파일 이름이 검색에 맞는지 봐야 했다.

대상은 검색으로 도구를 찾는 독일어권 학생 · 교사다([[promotion#더 할 곳 (2026-12-12)]]).

## 흐름

1. **살핌:** 앱에는 이미 첫 방문 환영 창(예제 고르기)이 있었다. 검색엔진은 저장된 설정이 없어 언제나 첫 방문이므로 늘 이 창을 본다. 이 점을 소개 글 자리의 근거로 삼았다. 튜토리얼의 그림 alt는 이미 자세했다. 갤러리 그림의 alt에도 알고리즘 이름이 있었다. 다만 알고리즘 페이지의 큰 그림은 HTML에 `src`가 없고 스크립트가 채우고 있었다.
2. **선택지와 시안:**
	- 선택 카드에서 메인테이너가 둘을 골랐다. 소개 글은 "환영 창 + 로딩 화면", 새 랜딩 페이지는 "Structorizer 대안" 하나다.
	- 메인테이너: "시안 만들어주세요". 그래서 시안 M115를 만들었다. 견준 것은 환영 창 W1 · W2, 로딩 화면, 세 언어의 검색 결과 제목 · 설명, 대안 페이지, 넣을 JSON-LD다.
	- 메인테이너: "모두 추천대로". Q1은 W1, Q2는 시안의 문구 그대로, Q3은 독일어 · 영어, Q4는 그림 파일 이름을 그대로 두는 것이다.
3. **구현:** 서로 다른 파일을 맡은 에이전트 셋이 나란히 했다.
	- 첫 화면(2ab77ce): 환영 창에 소개 글을 넣었다(`ExamplesHost.welcomeIntro`, Obsidian은 그대로). 로딩 화면에도 같은 글을 두었다(`front-intro.ts` · `site-languages.ts`). 제목 · 설명을 바꾸고 `WebApplication` · `WebSite` JSON-LD를 달았다.
	- 갤러리(c4d937d): 그림 `src`를 HTML에 넣었다. JSON-LD는 `CollectionPage`/`ItemList`, `ImageObject`, `BreadcrumbList`를 달았다.
	- 튜토리얼과 대안 페이지(5698308): 튜토리얼에 `Article` + `LearningResource`, `FAQPage`를 달았다. 한국어 제목에 "구조도"를 더했다. `/structorizer-alternative/`(en · de) 페이지를 새로 만들었다. 튜토리얼 `dist/`는 `tutorial/` · `structorizer-alternative/`로 나뉘었다. Structorizer의 사실은 structorizer.fisch.lu와 그 도움말에서 확인한 것만 적었다(Java 11, Android 앱, PNG · EMF · PDF · SVG, 중단점 실행기, 코드 내보내기, GPL 3).
	- 문서 · 테스트 목록(56abdf8): Sonnet 에이전트가 맞췄다.
4. **탭 제목:**
	- 개발 서버를 보다가 Claude가 찾았다. 앱이 뜨면 탭 제목이 "Unbenannt.ns.svg – AriadneNSD"로 바뀌어, 다듬은 제목이 검색엔진에 남지 않을 수 있었다.
	- 메인테이너: "네, 그렇게 고쳐요"(8a5c325).
	- 첫 CI가 e2e 여섯 곳에서 실패했다. 조건을 "제목 없음 · 고치지 않은 새 문서"로 잡아서, 저장한 뒤나 링크 · 붙여 넣은 JSON으로 연 문서에서도 검색용 제목이 다시 나왔기 때문이다.
	- 조건을 "시작할 때의 문서가 처음 바뀔 때까지만, 그 뒤로는 돌아가지 않음"으로 좁혔다(f397508).
	- 같은 CI가 사용법 HTML 세 파일의 prettier도 잡았다. main에서 온 형식 문제라 형식만 맞췄다.
5. **검사:**
	- 이 worktree의 전체 `pnpm check`: 사용법 HTML 형식 말고는 통과했다. 모든 패키지를 한꺼번에 돌리면 PC 부하로 매번 다른 테스트 하나가 5초 제한에 걸렸다. 패키지를 차례로 돌리면 모두 통과했다.
	- 사이트 전체 빌드: 통과했다(새 페이지 · 링크 · sitemap · JSON-LD 확인).
	- PR #13의 CI: 0a91d3b에서 check · co-change · e2e가 모두 통과했다.

## 결정

- [[ux-decisions#SR2. 첫 화면의 소개 글|SR2]]: 소개 글은 환영 창의 맨 위(W1)와 로딩 화면에 둔다. 제목 · 설명을 다듬는다.
- [[ux-decisions#SR3. Structorizer 대안 페이지|SR3]]: 대안 페이지는 en · de로 만든다. 그림 파일 이름은 그대로 두고, `src`와 JSON-LD를 단다.
- 탭 제목: 시작할 때의 문서가 처음 바뀔 때까지 페이지의 제목을 둔다 → [[06-web#5.4 검색과 언어 주소]]

## 확인받지 못한 것

에이전트가 스스로 정한 것이다.
- 환영 창의 링크는 새 탭으로 연다.
- 첫 화면 JSON-LD에 그림이 없다. 대표 그림이 `/static/og-image.png`에 있어 넣지 않았다.
- 가격은 0 EUR로 적었다.
- 대안 페이지의 문구는 확인한 사실에 맞춰 시안에서 조금 바뀌었다. "an Android app", "EMF", "Dateien" 같은 곳이다.

## 발견한 위험 · 남은 것

- Google이 소개 글 · JSON-LD를 실제로 쓰는지는 배포 뒤 Search Console에서 본다. 리치 결과 테스트도 거기서 본다. 둘 다 메인테이너 몫이다.
- 모든 패키지를 한꺼번에 돌리는 `pnpm test`는 PC가 바쁠 때 5초 제한에 걸리는 테스트가 그때마다 다르다. 이번 변경과는 관계없다.
- 검색어 "Struktogramm Generator"(코드 · AI로 생성)를 위한 페이지는 만들지 않았다. 메인테이너가 고르지 않았다.
