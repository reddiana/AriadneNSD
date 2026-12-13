---
title: Reddit에 댓글로 알리기
tags:
  - plan
updated: 2026-12-06
---

# Reddit에 댓글로 알리기

2026-12-05 ~ 06 회의실(Opus 5.5). 상황실이 Show HN을 뺀 뒤 영어권의 다음 곳인 Reddit을 맡겨 열었다. 기록은 [[promotion-howto#3. Reddit (r/algorithms · r/coolgithubprojects · r/compsci)]]과 [[promotion-log#올린 기록]].

## 흐름

- Claude의 브라우저 도구(내장 브라우저 · Claude in Chrome · WebFetch · WebSearch)는 모두 reddit.com에 들어가지 못했다. 메인테이너가 old.reddit의 Rules 페이지와 글을 복사해 붙여 넣고, Claude는 `Start-Process chrome`으로 페이지를 띄워 주었다.
- 계정은 만든 지 4년, karma 1. karma를 쌓지 않고 바로 하기로 했다(메인테이너: "B").
- 서브레딧 규칙을 읽고 순서를 정했다: r/algorithms → r/coolgithubprojects → r/compsci, r/computerscience는 뺌(광고 · AI가 쓴 글 금지). 초안 3(r/algorithms)을 다듬고 한국어 번역을 맞췄다.
- 메인테이너가 r/algorithms의 글들을 보고 "이 사람들 까칠한데요?"라고 해, 새 글 대신 NS 차트를 묻는 글을 찾아 댓글을 달기로 바꿨다.
- 댓글 넷을 달았다(메인테이너가 직접, 글은 Claude가 영어 · 독일어로 쓰고 한국어 번역을 곁들임):
  - r/pythontips: AI에게 그려 달라고 하기 · Claude 스킬 · 블록 텍스트의 언어 Python.
  - r/csharp: Structorizer 대신 쓸 것을 찾는 글. 차트를 실행하지는 못한다고 밝힘.
  - r/javahelp: 학생의 손그림(숫자 맞히기)을 skill `ariadne-nsd`로 옮겨 공유 링크 셋을 붙임. 반복문 안에서 다시 입력받지 않아 끝나지 않는 결함을 짚음.
  - r/informatik: 맥에서 Structorizer를 설치하지 못하고 교수가 과제를 `.nsd`로 준다는 대학생. 처음에는 `.nsd` 가져오기가 없어 "나중에 돌아올 글"로 적어 두었고, 가져오기가 main에 들어온 뒤(2026-12-06) 독일어로 답했다.
- 건너뛴 곳: 댓글이 닫힌 블로그(eagereyes), 보관된 글(r/learnprogramming), 유머 서브레딧(r/softwaregore), 프로필의 홍보 글(Dare2Compete).
- 메인테이너: "reddit 홍보는 여기까지 하겠습니다. 실망스럽게도 ns차트에 대한 언급이 거의 없네요." 답할 만한 글이 적고 대개 1 ~ 2년 전의 것이었다.

## 정한 것

- Reddit은 새 글보다 NS 차트를 묻는 글에 댓글부터(2026-12-05). 새 글(초안 3)은 올리지 않은 채 멈춤.
- 댓글에는 그 글이 물은 것만 쓴다. r/informatik 답글에서 메인테이너가 "이제 된다"는 말, Try/Catch, 가져오지 않는 것(주석 · 색)을 차례로 뺐다: "써보면 알게 되겠지요. 미리 알려주고 싶지 않습니다. 써보고 좋아했을 사람이 그런 말을 보고 시도조차 안할지도 모르니까요." → [[promotion-howto#3. Reddit (r/algorithms · r/coolgithubprojects · r/compsci)]]의 콜아웃.
- 기록은 댓글마다 하지 않고 끝에 한꺼번에(메인테이너).

## 발견한 위험

- r/informatik 댓글은 사이트에 `.nsd` 가져오기가 올라가기 전에 달렸다(origin/main f5bfeed, 사이트 0.8.2). 판이 올라갈 때까지는 댓글을 보고 온 사람이 `.nsd`를 열지 못한다. 상황실에 판을 올릴 때를 잡아 달라고 청했다.
- 갤러리의 OG 이미지(`src/apps/gallery/pages/og-image.png`)가 아직 "22 algorithms"다(지금 23개).

## 다음

- `.nsd` 가져오기가 든 판이 사이트에 올라가면, r/informatik 댓글의 말이 맞는지(브라우저에서 `.nsd`가 열리는지) 확인한다.
- 사용자 사례: 독일 대학에서 교수가 과제를 `.nsd`로 나눠 주고, 맥을 쓰는 학생은 열지 못한다. `.nsd` 가져오기를 독일어권 학생 · 교사에게 알릴 때의 근거.
