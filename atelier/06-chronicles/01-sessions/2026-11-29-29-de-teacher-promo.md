---
title: "2026-11-29 독일어권 정보 교사에게 알릴 준비"
tags:
  - session
---

# 2026-11-29 독일어권 정보 교사에게 알릴 준비

분신 세션(Opus 5.5)의 기록. 코드는 고치지 않았고, 결과는 [[promotion]]에 있다(커밋 `afa1171` · `7f37b0e`).

## 흐름

1. 본체의 지시: 독일어권 김나지움 정보 교사에게 AriadneNSD를 알릴 채널을 조사하고, 채널별 독일어 초안(피드백 요청 형식, 한국어 대역)과 사용법의 "수업에서 쓰기"(Im Unterricht) 꼭지 안을 만든다.
2. 웹 조사는 Sonnet 에이전트 둘에 맡김(① Mastodon · Bluesky · 경쟁 도구, ② ZUM · 대학 정보교육과 · GI · INFOS). 가입 · 게시 · 연락은 하지 않음.
3. 꼭지 안에 넣을 기능은 독일어 사용법(`src/apps/manual/pages/ref-de.html`), 예제 · 갤러리 소스에서 확인: PNG · SVG · PDF 내보내기(PDF는 A4로 나눔), 인쇄, 흑백 인쇄 테마, 공유 링크의 보기 모드("편집"은 사본), 브라우저 언어가 독일어면 독일어 화면, 블록 텍스트의 언어(Python · Java), AI에게 그려 달라고 하기. 터치는 시험하지 않아 꼭지에 넣지 않음.
4. [[promotion]]의 "교사" 절에 채널마다 올리는 법(표) · 독일어권 차례 · 경쟁 도구가 알려진 길을, 새 절에 "초안 6: 독일어권 교사"(Mastodon 스레드 두 글, Bluesky, 운영자에게 보내는 메일)와 "사용법 꼭지 안: 수업에서 쓰기 (Im Unterricht)"를 적음.
5. 메인테이너에게 고르는 창으로 물음. 네 가지 모두 답을 받음(아래).
6. 본체가 effort를 high로 올려 첫 턴의 결론을 다시 확인함(`f3d2d12`). 꼭지 안의 메뉴 이름 · 예제 이름은 화면 문구(`messages.de.ts`)와 맞았고, 브라우저 언어를 따르는 것도 코드(`screenLocale`)로 확인함. 고친 것: bildung.social은 가입 사유가 필수(서버 API)라 사유 초안을 더함, 자기소개의 남성형 "Softwareentwickler"를 성 없는 "Ich entwickle Software"로(메인테이너가 고름), 언어 설정의 경로를 "Datei › Einstellungen… › Sprache der Oberfläche"로, 글자 수를 셈(Mastodon 434 · 420 / 500, Bluesky 238 / 300).

## 결정 (2026-11-29, 메인테이너)

- 채널 순서: Mastodon(bildung.social, `#FediLZ`) 먼저, 같은 날 Bluesky `#twlz`, 고친 뒤 대학 메일링 리스트 운영자 · GI 주별 모임 · ZUM-Link에 메일.
- Fediverse 글은 반말(ihr/du). 메일과 사용법은 존칭(Sie).
- INFOS 2027 Tool-Demonstration은 하지 않음. 저자 한 명이 기센 현장에 가야 함.
- 사용법 꼭지 안 승인. 사용법 세 언어에 같은 꼭지로 넣는 일은 새 세션으로.

## 발견한 것

- bildung.social은 가입이 관리자 승인제라 글을 올릴 날보다 먼저 신청해야 함. 서버 규칙에 자기 홍보 금지는 없음.
- 앞서 적은 Duisburg-Essen DDI의 수업 도구 목록은 새 주소로 옮기며 비어 있음.
- 가장 가까운 경쟁 도구 Stuktog(TU Dresden, 웹, 추적 없음)는 우리와 내세우는 점이 같음. 비교 질문에 답을 준비할 것.
- 조사 도구가 약해 "확인 못 함"이 많음(오스트리아 · 스위스 채널, 메일링 리스트의 게시 규칙, Bluesky 교사의 활동량). 올리기 전에 메인테이너가 직접 본다.

## 다음 할 일

- 메인테이너: bildung.social 계정 신청, 프로필 · 팔로우.
- 본체가 맡긴 독일어 검증(agy)에 [[promotion]]의 초안 6과 꼭지 안의 독일어도 넣기.
- 새 세션: 사용법 세 언어(`src/apps/manual/pages/ref-*.html`)에 "수업에서 쓰기" 꼭지를 넣기(자리는 Referenz의 Claude-Skill 뒤, 메뉴 이름은 `messages.*.ts`와 맞춤, 목차 링크 포함).
