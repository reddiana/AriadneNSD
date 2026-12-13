---
title: 대문 README의 라이선스 절 점검
tags:
  - plan
updated: 2026-12-14
---

# 대문 README의 라이선스 절 점검

2026-12-14 회의실(Opus 5.5), 브랜치 `claude/readme-license-4f7432`. 메인테이너가 대문 README의 라이선스 절에 `chronicles/`가 빠졌다고 짚어 상황실이 연 회의실.

## 흐름

- 라이선스 절, 맨 위와 skill의 `LICENSE` · `NOTICE` · `OFL.txt`, `src/packages/fonts`의 표기, 저장소의 그림 · 동영상 · 서드파티 자료를 견줌. 빠진 것 여섯: `chronicles/` · `bureau/`, `.claude/` · `src/` 안의 md, 그림 · 동영상(DR-0010은 "그 안의 그림"까지 CC BY로 정했으나 README에 없음), 번들 글꼴 D2Coding 서브셋(OFL인데 코드 행에 묻힘), NOTICE가 글꼴을 skill에만 적음, 서드파티 자료(Shorts의 BGM Kevin MacLeod "Amazing Plan" CC BY 4.0은 출처 표시가 필요한데 promo README에만 있었음, Magic Chime, "Does the Darn Thing work?" 아스키아트, 시안의 견본 글꼴).
- 추천안 셋(글은 폴더를 늘어놓지 않고 "모든 문서와 그 안의 그림 · 동영상"으로 묶기, 글꼴 행과 NOTICE 고침, 남의 것 목록)을 보였고 메인테이너: "추천안대로".
- 고치다가 글꼴 후보 시안에는 Pretendard 말고도 다른 후보 글꼴의 조각이 들어 있고, `.ns.svg` 파일들에도 번들 글꼴이 들어 있음을 봄. 글꼴 행에 `.ns.svg`를, 견본 글꼴 줄에 "Pretendard와 다른 글꼴 후보"를 넣음. README 영어판 · 한국어판, 맨 위 `NOTICE`와 그 사본인 skill의 `NOTICE`(바이트가 같아야 함, T-1475)를 고침(`c349323`).

## 정한 것

- 글(CC BY 4.0)은 "이 README를 비롯한 저장소의 모든 문서와 그 안의 그림 · 동영상, 시안과 스파이크 페이지"(메인테이너).
- 글꼴 `AriadneNSD Mono`(D2Coding 서브셋)는 표의 행 하나로, SIL OFL 1.1(메인테이너).
- 남의 것(Met 사진 CC0, Amazing Plan CC BY 4.0, Magic Chime, 아스키아트, 견본 글꼴)은 표 아래 목록으로, 우리 라이선스가 적용되지 않는다고 밝힘(메인테이너).

## 발견한 위험

- skill의 `NOTICE`가 바뀌어 다음 skill 판의 zip에 새 문장이 들어간다. 판 번호는 올리지 않았다.
- 웹 앱의 배포물(사이트)에는 NOTICE · OFL이 함께 실리는지 보지 않았다.

## 다음 할 일

- 없음.
