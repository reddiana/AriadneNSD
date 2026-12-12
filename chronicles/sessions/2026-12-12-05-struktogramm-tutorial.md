---
title: 구조도 그리는 법(튜토리얼) 페이지
tags:
  - promotion
  - web
updated: 2026-12-12
---

# 구조도 그리는 법(튜토리얼) 페이지

2026-12-12 회의실(Opus 5.5), 브랜치 `claude/struktogramm-tutorial-ae1457`. 상황실의 지시는 검색 엔진이 읽을 안내 페이지를 만드는 것이다. 목적은 AriadneNSD라는 이름을 모르는 사람이 "Struktogramm Editor" · "Struktogramm erstellen" · "structogram editor" · "Nassi–Shneiderman diagram editor"로 찾아오게 하는 것이다. 지금 1위는 ZAP-Hosting의 "Create a structogram"이다. 숨긴 글과 키워드 채우기는 쓰지 않고, 보이는 글만 쓴다.

## 흐름

1. **방향:** 메인테이너가 넷을 골랐다.
	- 자리: 갤러리 같은 새 정적 페이지
	- 주소: `/tutorial/` · `/tutorial/de/`
	- 언어: "ko도 이번에"(Claude는 de · en 먼저를 추천함)
	- 순서: 시안 없이 독일어 페이지를 바로
2. **구현:**
	- Claude가 기호 11개의 그림 정의(`editor`의 `tutorialSymbols`)와 세 언어의 본문을 썼다.
	- Sonnet 에이전트가 나머지를 만들었다: 그림 스크립트 `tutorial-images`, 빌드 `src/apps/tutorial/build.mjs`(자리표시자 · 목차 · hreflang), 사이트 넣기(`pages.yml` · `build.sh` · sitemap), 갤러리 · 사용법의 링크, 테스트 T-3031 ~ T-3039.
3. **NS 차트의 이름:** 메인테이너가 언어마다 무엇으로 썼는지 물었다.
	- de: "Struktogramm"(+ "Nassi-Shneiderman-Diagramm")
	- en: "structogram"(+ "Nassi–Shneiderman diagram")
	- ko: "NS 차트"
	- 영어만 앱 · 갤러리와 앞뒤가 다르다. 메인테이너: "지금처럼 두세요".
4. **Muse의 전언:**
	- 첫 화면의 제목 · robots · sitemap은 이미 되어 있다. 남은 것은 본문에 검색어와 쓰는 법 · 예제 · 설치 없음을 적는 일이었는데, 확인해 보니 이미 들어 있었다.
	- Bing Webmaster는 상황실에 넘겼다. 메인테이너가 직접 등록하기로 했다(Search Console에서 가져오기).
5. **글의 검토:** 메인테이너가 독일어를 읽지 못한다는 것을 알면서 독일어 페이지부터 보라고 한 것을 짚었다("아시면서 왜 이러세요?"). 그래서 글은 검토 둘에 맡기고, 메인테이너는 한국어 페이지로 내용 · 그림 · 모양을 보기로 했다.
	- Claude 검토 에이전트: 사실 오류는 없었다. 번역투 · 쉼표 · "x positiv?"(0은 양수가 아님) · 함수 이름 `größere`를 `maximum(a, b)`로 고쳤다(c42468a).
	- Gemini(agy, Gemini 4 Neon): 호출 그림의 자리를 "옆"에서 "아래"로 고치고(세 언어), 독일어 ALT의 대문자, "multiple choice"를 "multi-way selection"으로, "by mail"을 "by email"로 고쳤다(b563351). 따르지 않은 것은 둘이다. "병렬은 DIN 66261 밖"이라는 지적과 첫 문단의 "Struktogramm-Editor"를 빼라는 제안(Muse가 넣어 달라고 한 검색어).
6. **써 보기:**
	- 상황실이 `site/local/dist`를 8097에 띄웠다. 중간에 서버가 내려가 다시 띄웠다.
	- 메인테이너가 한국어 페이지를 보고 "좋습니다. 도움말 메뉴에는 넣지 마세요."라고 했다.
7. **정리:**
	- `06-web`의 5 · 5.4와 새 5.5
	- UX 결정 [[ux-decisions#TU1. 튜토리얼 페이지|TU1]]
	- 테스트 목록: 튜토리얼 테스트가 어느 영역에도 없어 `test-list:check`가 실패했다(`pnpm check`가 잡았을 것). 영역 "메뉴 · 화면 · 시작"에 넣고 한국어 12개를 채웠다.

## 결정

- [[ux-decisions#TU1. 튜토리얼 페이지|TU1]]. 지금의 규칙은 [[06-web#5.5 튜토리얼]].

## 확인받지 못한 것

- 머리의 브랜드 · "Editor" 링크는 갤러리처럼 사이트 맨 위(`/`)로 간다. 본문의 "편집기 열기" 버튼은 그 언어의 `/de/` · `/ko/`로 간다.
- 기호 그림의 예와 예제 여섯의 고름은 Claude가 정했다.
- 독일어 · 영어 글을 원어민이 본 적은 없다. 검토는 두 모델이 했다.

## 발견한 위험 · 남은 것

- 배포 뒤 며칠 지나 Search Console에서 `/tutorial/` 세 페이지가 색인되는지 본다.
- 처음 검사 때 site-sitemap T-3030이 web 전체 실행에서 한 번 실패했다가 혼자 돌리니 통과했다. 원인은 찾지 못했다.
