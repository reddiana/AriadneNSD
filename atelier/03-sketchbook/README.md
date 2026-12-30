---
title: 스케치북
tags:
  - plan
updated: 2026-12-30
---

# 스케치북

> [!abstract] 이 문서는
> 지금까지 만든 **시안 페이지, 스파이크, 프로토타입의 목록**입니다. 주소와 저장소의 사본, 거기서 무엇을 정했는지를 한 줄씩 적습니다. 화실(atelier)에서 그려 보고 고른 것을 모아 두는 스케치북입니다. 2026-10-22까지 이름은 `study-pages`였습니다.
> - 처음 왔다면 분야마다 무엇을 고민했는지와 먼저 볼 페이지를 고른 [[sketches|시안 둘러보기]]부터 읽어도 좋습니다.
> - GitHub 방문자도 이 문서로 옵니다. "무엇을 다루나" 칸은 방문자를 위한 설명입니다.
> - 새 페이지를 만들거나 주소가 바뀌면 Claude가 이 문서를 고칩니다. 새 페이지의 줄은 맞는 분야의 표 끝에 넣고, 맞는 분야가 없으면 분야를 더합니다. 답을 기다리는 페이지는 [[outbox]]에 적습니다.
> - **주제로 나눠 놓았습니다**(2026-11-29, 메인테이너: "순서대로 나열한 것 보다 독자에게 도움이 될 것입니다."). 표 안은 ID 순서(대체로 만든 순서)입니다. 한 페이지는 한 곳에만 있고, 여러 주제에 걸치면 중심인 쪽에 둡니다.
> - **견준 안과 그림, 고른 과정은 시안 페이지에 둡니다.** md 문서에는 정한 것과 까닭만 몇 줄 적고 이 표의 페이지를 가리킵니다(2026-10-14, 메인테이너: "이게 md에 들어간다면 시안의 다른 내용도 md에 들어갈게 많잖아요").
> - 2026-10-14에 [[daedalus-memory]]의 "바로 가기"에서 옮겨 왔습니다.
> - **페이지마다 ID(`M01` …)가 있습니다**(2026-10-17, 메인테이너: "시안에도 ID를 부여해주세요"). 시안 · 스파이크 · 프로토타입이 한 번호 줄을 쓰고, 새 페이지는 다음 번호를 받습니다. 페이지의 제목에도 붙어 있습니다. 시안 안의 선택지는 "M11의 T1"처럼 부릅니다.

## 분야

| 분야 | 이런 것이 궁금하면 |
| --- | --- |
| [[#프로토타입]] | 직접 눌러 써 보고 싶다 |
| [[#블록의 모양과 배치]] | NS 차트를 어떻게 그릴까 |
| [[#색 · 테마 · 글꼴]] | 그림의 색과 글자는 어떻게 골랐나 |
| [[#호출 블록과 접기 영역]] | 다른 다이어그램을 부르고, 접고, 펴 보는 법 |
| [[#조작의 원칙과 규칙]] | 편집 조작은 어떤 원칙을 따르나 |
| [[#삽입과 드래그 앤 드롭]] | 블록을 어디에 어떻게 넣나 |
| [[#편집기 화면]] | 화면 배치, 버튼, 선택과 알림의 표시 |
| [[#로고와 아이콘]] | 이름 옆의 그림은 어떻게 나왔나 |
| [[#사용법과 소개]] | 제품을 어떻게 설명하고 보여 주나 |
| [[#AI와 함께 쓰기]] | AI가 다이어그램을 그리고 읽게 하려면 |
| [[#아키텍처 · 파일 형식 · 도구]] | 코드와 저장 파일은 어떻게 설계했나 |
| [[#기술 스파이크]] | 될지 모르는 일은 어떻게 확인했나 |
| [[#계획 · 문서 · 일하는 방식]] | 범위와 단계, 문서는 어떻게 정리했나 |

## 프로토타입

요구사항이 맞는지 써 보려고 만든 것입니다. 처음 온 분은 여기부터 보세요.

| ID | 무엇 | 무엇을 다루나 | 주소 | 저장소의 사본 |
| --- | --- | --- | --- | --- |
| M01 | **프로토타입** (요구사항 점검용) | 요구사항이 맞는지 써 보려고 만든 것입니다. 블록을 넣고, 감싸고, 접어 볼 수 있습니다. 제품이 아니고 버릴 코드입니다 | https://claude.ai/artifact/RuUjpc7YmCcbJXAdCeQiRG | `diary/assets/2026-10-10-ns-prototype.html` (브라우저로 직접 열어도 됨) |

## 블록의 모양과 배치

블록마다의 모양, 분기와 머리의 폭 · 높이, 긴 글자, 한 문서에 놓는 여러 다이어그램.

| ID | 무엇 | 무엇을 다루나 | 주소 | 저장소의 사본 |
| --- | --- | --- | --- | --- |
| M05 | Event와 Method 시안 (2026-10-11, 결정함: H3 · A1 · C1 · S2) | 이벤트 처리기와 부를 수 있는 다이어그램을 가르는 머리의 모양 | https://claude.ai/artifact/AAXhC9eSan97yNw6S2HXB8 | `diary/assets/2026-10-11-event-method-study.html` |
| M06 | 다이어그램 배치 시안 (2026-10-11, 결정함: L4 + 순서 바꾸기) | 한 문서에 다이어그램 여러 개를 놓는 법 | https://claude.ai/artifact/NMZH1BMT42KMJAd5HcaQkW | `diary/assets/2026-10-11-diagram-layout-study.html` |
| M24 | 빈 갈래 · 머리 모양 · 키 안내 시안 (2026-10-18, 결정함: E1 1번 `∅` · H1 1번 이름 + 딱지 · K1 1번 화면 아래 안내 상자) | inbox 세 항목의 모습: 빈 갈래의 "아무것도 없음" 기호, 머리 모양 "제목처럼"에서 Event와 Method를 가르는 법, 두 키 조합에서 첫 키 뒤의 안내 자리 | https://claude.ai/artifact/1tz2rA1UWnpdk9otNQWo8k | `diary/assets/2026-10-18-inbox-study.html` |
| M33 | For 블록 시안 (2026-10-25, 결정함: F1 2번 While과 같은 모양 · F2 1번 `f` → [[ux-decisions#FB1. For 블록의 모양\|FB1]]) | For(횟수 반복)를 While과 가르는 모양 세 안(왼쪽 띠에 눈금, 같은 모양에 글자로만, 머리를 칸으로)과 넣는 키 두 안(`f`, `r`) | https://claude.ai/artifact/TCXa7uViaEfsfVMAQJ8BkB | `diary/assets/2026-10-25-for-block-study.html` |
| M34 | If 머리의 폭과 높이 시안 (2026-10-25, 결정함: B1은 1번을 골랐다가 되돌림, B2 1번 프로토타입의 폭 그대로 + 글자 뒤 바탕 → [[ux-decisions#BH1. If · Case 머리의 폭과 높이\|BH1]]) | 조건 글자가 빗금과 겹치지 않게 머리를 넓힐지 높일지: 높이를 늘 같게(약 2.1배 넓힘), 1.5배까지 넓히고 높임, 1.25배로 높임, 그리고 지금 프로토타입 | https://claude.ai/artifact/XJkiq8syCEPfyL99Kbbk98 | `diary/assets/2026-10-25-branch-head-study.html` |
| M35 | 긴 글자 시안 (2026-10-25, 결정함: L1 1번 폭을 늘림 → [[ux-decisions#LT1. 긴 글자\|LT1]]) | 사용자가 줄을 바꾸지 않은 긴 줄: 폭을 늘림(지금 프로토타입), 가장 넓은 폭에서 저절로 줄 바꿈, 자르고 "…" | https://claude.ai/artifact/Rxe7qDL9N4oeCD8cruYe74 | `diary/assets/2026-10-25-long-text-study.html` |
| M36 | 짧은 갈래 시안 (2026-10-25, 결정함: S1 3번 블록들을 고르게 늘림 → [[ux-decisions#SB1. 짧은 갈래\|SB1]]) | If의 짧은 갈래에 남는 높이: 마지막 블록을 늘림(지금 프로토타입), 아래에 빈 칸, 블록들을 고르게 늘림 | https://claude.ai/artifact/JN9SCyvkJfRaXJ9CyaaDq6 | `diary/assets/2026-10-25-short-branch-study.html` |
| M37 | default 없는 Case 시안 (2026-10-25, 결정함: C1 2번 빈 default 칸 · C2 1번 짧은 빗금 하나 → [[ux-decisions#CD1. default가 없는 Case\|CD1]] · [[ux-decisions#CD2. default만 있는 Case\|CD2]]) | 코드에서 가져온 Case: default가 없을 때(긴 빗금이 끝까지, 빈 default 칸), default만 있을 때(짧은 빗금 하나, 빗금 없음) | https://claude.ai/artifact/NhjkFEJhd1cf6DLvxjh6Dt | `diary/assets/2026-10-25-case-default-study.html` |
| M38 | 다이어그램 배치 계산 시안 (2026-10-25, 결정함: D1 1번 두 배 88px → [[ux-decisions#DA1. Event 무리와 Method 무리 사이\|DA1]]) | Event 왼쪽 · Method 오른쪽, 16 : 10에 맞춘 배치에서 두 무리 사이 넓이(88 · 132 · 66px)와 지금 프로토타입. 줄 높이를 고르는 셈(Claude가 정함)으로 그림 | https://claude.ai/artifact/NyrNMU8fdW9CMekCXX3fpt | `diary/assets/2026-10-25-diagram-arrange-study.html` |
| M79 | 무한 반복 블록 (2026-11-28) | R-BLK-15 무한 반복의 모양 E1: 1번 DIN 그대로(위 · 왼쪽 · 아래 빈 띠, 추천), 2번 1번 + ∞ 기호, 3번 While 모양에 정해진 글자 "무한 반복". DIN 66261 그림(Wikimedia, public domain)을 함께. 정함(2026-11-28): 1번 | https://claude.ai/artifact/G3TYprDPbqavA6oEHERrK8 | `diary/assets/2026-11-28-endless-loop-study.html` |
| M80 | 탈출 블록 (2026-11-28) | R-BLK-12 탈출: X1 모양(1번 DIN 왼쪽 쐐기 추천, 2번 ↵ 기호, 3번 처리 블록 그대로), X2 글자(1번 자유 글자 추천, 2번 종류 딱지 + 값), X3 넣는 키(1번 무한 반복 `e` · 탈출 `x` 추천, 2번 `l` · `b`). 정함(2026-11-28): X1 ~ X3 모두 1번 | https://claude.ai/artifact/JEnc5ppTHaJhjz9iPNUVDB | `diary/assets/2026-11-28-exit-block-study.html` (만드는 스크립트 `diary/assets/2026-11-28-block-studies-build.mjs`) |
| M81 | 병렬 처리 블록 (2026-11-28) | R-BLK-13 병렬 처리: P1 모양(1번 위 · 아래 띠 양 끝 빗금 추천, 2번 위 띠만, 3번 굵은 막대), P2 위 띠의 글자(1번 비움 추천, 2번 적을 수 있음), P3 넣는 키(1번 `t` 추천, 2번 `=`). 정함(2026-11-28): P1 1번, P2 2번(위 띠에 글자를 적을 수 있음), P3 1번 | https://claude.ai/artifact/2WLTn2zLbwddkqphpK1dZU | `diary/assets/2026-11-28-parallel-block-study.html` (만드는 스크립트 `diary/assets/2026-11-28-block-studies-build.mjs`) |
| M82 | 주석 (2026-11-28) | R-BLK-14 주석: N1 방식(1번 주석 블록 추천, 2번 블록마다 주석 칸, 3번 블록마다 표시만), N2 모양(1번 점선 안쪽 테두리 추천, 2번 메모지, 3번 `//`), N3 넣는 키(1번 `/` 추천, 2번 `n`). 닫음(2026-11-28): 답하기 전에 R-BLK-14를 철회, 블록마다의 주석은 backlog | https://claude.ai/artifact/QLzkYe9Dp5YjbxhuQbd22u | `diary/assets/2026-11-28-comment-block-study.html` (만드는 스크립트 `diary/assets/2026-11-28-block-studies-build.mjs`) |
| M84 | 블록 셋 구현 때 정할 것 (2026-11-28) | 무한 반복 · 탈출 · 병렬 처리를 구현하기 전의 물음 둘: B1 병렬 처리의 분기를 무엇으로 고르나(1번 분기 칸 전체, 위 띠의 그 분기 위 구간을 누르거나 첫 블록에서 `↑` 추천, 2번 분기마다 8px 빈 머리칸, 3번 고르는 것 없이 메뉴만), B2 툴바(1번 아이콘 셋, 2번 "블록 더 보기" ▾ 드롭다운 추천, 3번 툴바에 없음). Claude가 정해 둔 것 D1 ~ D5(`kind` 이름, 아래 띠 18px, 빈 탈출 블록 바로 편집, 빈 분기 둘, 접기 · 복사 · 이동은 같음) | https://claude.ai/artifact/U9S8t8Sz8DVPKAee5G52X8 | `diary/assets/2026-11-28-block-impl-study.html` (만드는 스크립트 `diary/assets/2026-11-28-block-impl-study-build.mjs`) |
| M116 | 다이어그램의 폭을 끌어 좁히기 (2026-12-19, 결정함: 모두 추천대로 W1 · D1 · F1 · S1) | 메인테이너: "사용자가 다이어그램의 폭을 마우스로 조정하는 방법도 생각해보고 싶어요", 좁히기(자동 줄바꿈)를 고름. 오른쪽 가장자리 손잡이를 끌어 써 보는 그림과 물음 넷: Q1 줄을 바꾸는 곳(W1 낱말 사이 추천, W2 아무 글자), Q2 If 갈래의 폭 나누기(D1 넓은 갈래부터 추천, D2 같은 비율), Q3 정한 폭의 뜻(F1 고정 폭 추천, F2 최대 폭), Q4 저절로 바뀐 줄의 표시(S1 두 칸 들여쓰기 추천, S2 없음). 정함(메인테이너, 2026-12-19) → [[ux-decisions#LT3. 다이어그램의 폭을 끌어 정한다\|LT3]], [[0065-diagram-width-and-wrap\|ADR-0065]] | https://claude.ai/artifact/S1QsrjkuUNjE4FjeB2ikWC | `diary/assets/2026-12-19-diagram-width-drag-study.html` |

## 색 · 테마 · 글꼴

기본 색과 테마, 블록 글꼴, 글자와 외곽선.

| ID | 무엇 | 무엇을 다루나 | 주소 | 저장소의 사본 |
| --- | --- | --- | --- | --- |
| M02 | 색상 시안 (기본 스타일) | 기본 스타일의 바탕과 색조 | https://claude.ai/artifact/XVzT38DvGVir97z9j47Aaj | `diary/assets/2026-10-09-ns-color-study.html` |
| M03 | 영역 강조 시안 (없앤 기능) | 블록 묶음을 눈에 띄게 하는 법. 나중에 없앤 기능입니다 | https://claude.ai/artifact/MGnGUbUZ2gRbfGLmfqvTy7 | `diary/assets/2026-10-10-ns-region-highlight.html` |
| M17 | 테마 시안 (2026-10-17, 결정함: TH1 1번 문서마다 · TH2 1번 화면 색은 따로) | 테마를 그림의 색 묶음으로 보고, 누가 고르는지와 편집 화면의 색도 바꾸는지 | https://claude.ai/artifact/CABapWNP4NnQupcmTpwyZf | `diary/assets/2026-10-17-theme-study.html` |
| M29 | 번들 글꼴 시안 (2026-10-25, 결정함: G1 5번 D2Coding · G2 물음을 바꿔 한자만 빼고 모두 → [[0034-default-block-font\|ADR-0034]]) | 블록 글꼴 후보 다섯(IBM Plex Sans KR, Pretendard, Noto Sans KR, 나눔고딕, D2Coding)으로 같은 다이어그램을 그리고, 헷갈리기 쉬운 글자와 실을 때의 크기를 견줌. 한글 11,172자 · 2,350자 · 통째로. 견본 글자만 추린 글꼴을 페이지에 넣음 | https://claude.ai/artifact/RBs7U8Jb3e4gCB6VKe8EqR | `diary/assets/2026-10-25-font-candidates-study.html` (재는 스크립트 `…-font-candidates-measure.py`, 넣는 스크립트 `…-font-candidates-build.py`) |
| M63 | 외곽선과 PDF의 기울임 (2026-11-19, 결정함: SL1 1번) | 시각 디자인 문서 11장의 어긋남 3/7, [[defects#BUG-15\|BUG-15]]. SL1 어느 쪽으로 맞출까(1 외곽선과 PDF도 기울여 그림 ★ · 2 기울임을 모든 출력에서 없앰). 앱의 렌더러로 그린 화면 · 외곽선 · 두 안의 그림 | https://claude.ai/artifact/Ja5HHeDmG23ZE8z8VC2kQS | `diary/assets/2026-11-19-slanted-outline-study.html` (만드는 스크립트 `…-build.mjs`, 그림 `…-figs.test.ts`) |

## 호출 블록과 접기 영역

호출 블록의 글자와 대상, 새 Method로 빼기, 그 자리에서 펴 보기, 접기 영역의 모양.

| ID | 무엇 | 무엇을 다루나 | 주소 | 저장소의 사본 |
| --- | --- | --- | --- | --- |
| M07 | 호출 블록 글자 시안 (2026-10-11, 결정함: A2) | 호출 블록에 이름, 인자, 결과를 적는 법 | https://claude.ai/artifact/TACyh94j23GHzKZMYq4252 | `diary/assets/2026-10-11-call-block-text-study.html` |
| M08 | 호출 블록 펴 보기 시안 (2026-10-11, 결정함: Q13~Q16 → [[ux-decisions]]) | 부르는 다이어그램을 그 자리에 펴서 보여 주는 법 | https://claude.ai/artifact/SRXMaLyK5KFCbFiRw7iwwL | `diary/assets/2026-10-11-call-expand-study.html` |
| M11 | 접기 영역 테두리 시안 (2026-10-13, 결정함: T1 틈 1px · T2 가는 점선 · P1 똑같이 · P2 줄어듦. 확인 3 · 4는 2026-10-25에 "그대로" → [[2026-10-25-04-outbox-cleanup]]) | 접기 영역의 테두리와, 펴 보인 곳에만 두는 접기 영역 | https://claude.ai/artifact/PW426nxL2ScUNG5aPzxbW2 | `diary/assets/2026-10-13-fold-border-study.html` |
| M18 | 호출 대상 시안 (2026-10-17, 결정함: CB1 1번 이름을 적는 호출 블록 · CB2 1번 파일과 Method를 가리킴) | 부를 Method가 같은 문서에 없을 때(라이브러리 함수, 다른 파일의 Method) 호출 블록을 어떻게 하는지 | https://claude.ai/artifact/RXopHw9gKu4hmz5GvFo6Vx | `diary/assets/2026-10-17-call-target-study.html` |
| M19 | 접기 영역 색 시안 (2026-10-17, 결정함: B · S1 접기 영역은 파랑, 고른 표시는 주황. 처음엔 S3 녹색을 골랐다가 바꿈) | 펴진 접기 영역의 테두리 색 후보를 고른 표시의 파랑과 함께 견줌 | https://claude.ai/artifact/R6G68CKoUa8aKsj8rhsRW9 | `diary/assets/2026-10-17-fold-color-study.html` |
| M54 | 새 Method로 빼기 (2026-11-03, 결정함: EX1 뺀 Method 바로 뒤 · EX2 호출 블록 선택 · EX3 3번(헤더 없는 다이어그램에서는 고르는 목록) → [[ux-decisions#XM1. 새 Method의 자리\|XM1]] · [[ux-decisions#XM2. 빼고 난 뒤의 선택과 화면\|XM2]] · [[ux-decisions#XM3. 헤더 없는 다이어그램에서 블록에 m은 고르는 목록\|XM3]]) | EX1 새 Method의 자리, EX2 이름 뒤의 선택, EX3 헤더 없는 다이어그램의 `m`. Claude가 정해 둔 세부의 표 | https://claude.ai/artifact/J11wWw9DVKUZkUP2ubT94n | `diary/assets/2026-11-03-extract-method-study.html` (원본 `…-template.html`, 만드는 스크립트 `…-build.py`, 그림 `…-figs.test.ts`) |
| M59 | 펴 보인 호출 블록 (2026-11-17, M60으로 끝남) | inbox(2026-11-17) "바깥 선이 일반 블록 선과 동일하면 좋겠습니다"에서. 지금 모습과 Q15-a · T2의 까닭, CP1 바깥을 일반 블록 선으로 했을 때 펴 보인 곳을 가르는 법(1 띠만 · 2 연보라 배경 · 3 왼쪽 보라 세로 줄 · 4 배경 + 세로 줄 ★), 겹쳐 펴 봄 · 접기 영역과 함께 · 어두운 · 고대비 · 흑백 인쇄 | https://claude.ai/artifact/KTe26Cy95dmanC62gL7xSx | `diary/assets/2026-11-17-call-peek-study.html` (원본 `…-template.html`, 만드는 스크립트 `…-build.mjs`, 그림 `…-figs.test.ts`) |
| M60 | 펴 보인 호출 블록의 테두리 (2026-11-18, 결정함: 이대로 구현) | 메인테이너: "호출블록 펼치기는 접기영역 펼치기에서 선과 띠 색상만 보라색 계열로 해주세요." 펼친 접기 영역과 같은 모양(3px 실선 테두리, 띠, 안쪽은 일반 글자)에 보라색을 입힌 그림, 접기 영역과 나란히, 겹쳐 펴 봄 · 접기 영역과 함께 · 어두운 · 고대비 · 흑백 인쇄(둘의 모양이 같아짐) | https://claude.ai/artifact/Gwz1JEezrZMY9w2pYKYNi6 | `diary/assets/2026-11-18-call-peek-frame-study.html` (원본 `…-template.html`, 만드는 스크립트 `…-build.mjs`, 그림 `…-figs.test.ts`) |
| M62 | 호출 블록의 결과 기호 (2026-11-19, 결정함: AR1 1번) | 시각 디자인 문서 11장의 어긋남 2/7. AR1 결과 기호 `←`를 무엇으로 그릴까(1 문자 유지 ★ · 2 도형으로 변경). 저장 파일의 서브셋 글꼴에 U+2190이 들어 있음을 확인. 실제 크기와 확대, 선택 · 복사 · 검색의 차이 | https://claude.ai/artifact/FsPsd7WoByF58CeRNpoGKL | `diary/assets/2026-11-19-result-arrow-study.html` (만드는 스크립트 `…-build.cjs`) |
| M66 | 찾을 수 없는 다른 문서 (2026-11-19, 결정함: EX1 1번) | 시각 디자인 문서 11장의 어긋남 6/7. EX1 다른 문서를 찾을 수 없을 때 어떻게 보일까(1 저장 그림은 항상 실선, 편집 화면에만 표시 ★ · 2 저장 그림도 점선). 2번은 결정적 저장 출력(QA-03)을 어김 | https://claude.ai/artifact/DegnVr2BHXZFhDVgCZ3FMa | `diary/assets/2026-11-19-external-call-study.html` (만드는 스크립트 `…-build.mjs`, 그림 `…-figs.test.ts`) |
| M69 | 펴 보인 곳에서 Method의 접기 영역 풀기 (2026-11-21, 결정함: SF1 2번) | 메인테이너의 결함 신고에서 나온 물음. SF1 펴 보인 호출 블록 안에서 Method의 접기 영역을 풀면(1 이 자리에서만 사라짐 · 2 처음 펼 때 이 자리로 복사 · 3 Method에서 풀림 · 4 지금대로). 메인테이너: 접기 영역은 가시성과 강조를 위한 것이지 다이어그램의 내용이 아니다 | https://claude.ai/artifact/FewcYev31r8gVFanWEKiqV | `diary/assets/2026-11-21-site-fold-remove-study.html` |

## 조작의 원칙과 규칙

조작 물음을 모아 정한 것에서 대원칙, 공통 규칙의 표, 설계와의 대응까지.

| ID | 무엇 | 무엇을 다루나 | 주소 | 저장소의 사본 |
| --- | --- | --- | --- | --- |
| M09 | UX 규칙 시안 (2026-10-11, 답을 기다림: [[02-interaction-rules#미결정 사항\|조작의 미결정]] Q1 · Q2 · Q4~Q6 · Q8 · Q11 · Q12 · Q19 · Q20 · [[requirements-rework]] Q18, Q23) | 고치기, 넣기, 옮기기, 고르기의 규칙을 하나로 맞추는 물음들 | https://claude.ai/artifact/A7sWbwCA4NFC8qSZg58d3y | `diary/assets/2026-10-11-ux-rules-study.html` |
| M43 | MVP 전에 정할 조작 물음 | (2026-10-31, 결정함 2026-11-01: 모두 Claude의 추천. Q1 · Q2 1번, Q4 1번, Q6 1번, Q10 a · b · c 1번(Q5 포함), Q8 1번, Q11 2번, Q12 1번, Q19 1번 → [[ux-decisions#10. 2026-11-01의 결정]]). 그림은 프로토타입 64번째 판이 그린 SVG | https://claude.ai/artifact/N7GhRyH47c5qs98V1N9uqH | `diary/assets/2026-10-31-mvp-ux-questions-study.html` (만드는 스크립트 `…-build.py`, 틀 `…-template.html`, 그림을 뽑는 스크립트 `…-shots.mjs`와 그 결과 `…-shots.json`) |
| M87 | 조작 규칙의 원칙 점검 (2026-11-28) | 조작 규칙 · UX 결정을 원칙에 이어 봄. 원칙 후보 A ~ G(보이는 상자 하나가 한 단위, 선택한 것이 대상, 그림의 방향, 바뀐 것을 선택, 되돌릴 수 있으면 묻지 않음, 받아들이기는 넓게, 미리 보이고 알림), Q1 원칙 체계(1번 열 개로 다시 묶기 추천), 어긋난 곳 F1 ~ F8(F1 M86 정리, F2 접기 영역 끌기, F3 펴 보인 호출 블록의 가장자리, F4 헤더에서 아래에 삽입, F5 결과 기호의 실행 취소, F6 If → Case 물음, F7 분기 라벨의 복사 · 감싸기, F8 "띠"와 "분기 선택"). 답을 기다림 | https://claude.ai/artifact/KGGZjKgapKTnDW6aXruM5J | `diary/assets/2026-11-28-ux-principles-audit.html` |
| M89 | 조작의 대원칙 검토 (2026-11-28) | 원칙 열 개(DR-0024)의 추상 수준을 검토: 높이가 섞임(D1), 빠진 생각 둘(D2), 잣대 없음(D3), 부딪힌 기록 없음(D4). 제안은 제품의 약속 한 문장과 대원칙 다섯(① 구조를 말하면 그림이 따라온다 ② 보이는 대로 다룬다 ③ 고르고, 명령한다 ④ 손에 익은 대로 ⑤ 멈춰 세우지 않는다)과 원칙마다의 잣대, 살필 곳 G1 ~ G9. Q1 원칙 체계(1번 다섯 · 2번 셋 · 3번 열 개에 묶음 이름만 · 4번 그대로), Q2 부딪힌 기록(1번 판례로 적음 · 2번 다섯 모두에 순서 · 3번 적지 않음). **정함(메인테이너, 2026-11-28): Q1 1번, Q2 1번.** G2 ~ G5 · G8은 1번(접힌 줄도 드래그, 띠를 끄면 한 번에 이동, 분기 선택 구간의 호버 표시, 선택 없을 때 붙여넣기는 맨 끝, 이름 띠도 실행 취소 대상), G7은 메인테이너가 적은 규칙(캔버스에 호버면 스크롤, 다이어그램에 호버면 선택 이동, 맨 위 · 맨 아래 선택에서는 스크롤). 문서와 코드에는 아직 반영하지 않음 | https://claude.ai/artifact/Uy72R6mSrrEaRuaGJyfYCX | [[2026-11-28-grand-principles-study.html]] |
| M90 | 공통 규칙 검토 (2026-11-28) | UX 개요 3장의 R1 ~ R7을 검토: 종류가 섞임(명령의 규칙 다섯, R1의 세부 하나, 대원칙 ⑤의 규칙 하나), 빠진 규칙 넷(S1: 명령의 대상 · 명령 뒤의 선택 · 삭제와 복사 · 선택할 수 있는 것), 지금의 앱과 다른 문장 셋(R3 · R5 · R6). 명령 × 대상 표(코드의 when 조건으로 확인). 제안은 바탕 규칙 넷(K1 대상 · K2 자리 · K3 명령 뒤 · K4 되돌림)과 명령의 표. Q1 적는 법(1번 바탕 규칙 + 표 · 2번 R8 ~ R11을 더함 · 3번 문장만 고침), H1 헤더가 대표하는 것, H2 분기 라벨에서 붙여넣기. **정함(메인테이너, 2026-11-28): Q1 1번, H1 1번(헤더에서 복사는 다이어그램 복사, 붙여넣기는 그 뒤에 새 다이어그램, 삭제는 지금대로 헤더만), H2 1번(오른쪽에 새 분기를 만들어 그 안에 붙임).** 문서와 코드에는 아직 반영하지 않음 | https://claude.ai/artifact/QpcEoCXDbGLm2XsJLbgM3L | [[2026-11-28-common-rules-study.html]] |
| M91 | 조작 규칙과 설계의 대응 (2026-11-28, 답을 기다림: Q와 U1 ~ U9) | 조작 규칙 전체의 추상화와 아키텍처 · 상세 설계 · 코드의 추상화를 함께 본 검토. 규칙의 추상화 수준(A ~ D)과 코드의 모습, 숨은 개념 여섯(컨테이너와 대표 요소 · 명령마다 받는 대상 · 삽입 위치 · 블록 종류 · 텍스트 필드 · 실행 취소 단계), 컨테이너 다섯의 그림, 매트릭스를 생성하는 표 둘, 단계 0 ~ 3, 범위의 물음(Q), 추상화가 드러낸 칸(U1 ~ U9). 글로 된 검토 → [[interaction-abstraction-review]], [[0054-command-target-resolution\|ADR-0054]](제안됨) | https://claude.ai/artifact/FpRECNt8rHaVQRF45dve4S | `diary/assets/2026-11-28-interaction-abstraction-study.html` |
| M92 | 공통 규칙 다시 세우기 (2026-11-28, 답을 기다림: Q1 · Q2, 그 뒤 M91의 U1 ~ U9) | M91에서 정한 0단계의 초안. 조작 규칙의 공통 규칙을 절과 표로 다시 세운 모습: 요소와 컨테이너(컨테이너의 표와 규칙 T1 ~ T4), 블록 종류의 표, 텍스트 필드의 표, C1 ~ C5의 전 · 후, 명령마다 받는 대상(표 1 · 표 2)과 매트릭스(빈 default 칸의 열, 접기 영역 만들기 · 풀기의 행 추가), 삽입 위치의 표와 드롭의 구역 표, 장마다 링크로 대체되는 문장. 앱의 동작은 바꾸지 않음. 물음: 이 구조로 고칠지(Q1), "분기 블록"이라는 용어(Q2) | https://claude.ai/artifact/LCxma84rh5CmSAG3JuNXj7 | `diary/assets/2026-11-28-common-rules-restructure-draft.html` |
| M102 | 상위 블록으로 가는 키 (2026-12-04, 결정함: 1번) | 선택한 블록에서 그 블록을 담은 반복 · If 같은 상위 블록으로 가는 키: 1번 `Esc` 한 번(추천, 맨 바깥에서는 지금처럼 두 번에 해제), 2번 `Esc` 연속 두 번, 3번 다른 키 `Ctrl`+`Shift`+`↑`. 지금의 `Esc`(두 번에 선택 해제)와 Figma · VS Code의 관례를 견줌. 정함(메인테이너, 2026-12-04): 1번, 구현함. Q2 · Q3 맨 바깥에서 Esc가 갈 곳: 정함, 본문 전부(헤더 빼고) → 헤더(헤더 + 다이어그램) → 알림 → 해제, 구현함 | https://claude.ai/artifact/SD4JUd5hhGuCtTM7PxJATd | `diary/assets/2026-12-04-esc-parent-block-study.html` |
| M104 | For와 While을 한 블록으로 (2026-12-04, 결정함: Q1 1번 · Q2 2번 → [[0057-merge-for-into-while\|ADR-0057]]) | 반복 블록 For를 While에 합칠지(drag-video 회의실에서 나옴, 메인테이너가 "따로 정하기"). Q1 어디까지 뺄까: 1번 모델 · 파일 형식에서도 뺌, 옛 파일의 `"for"`는 While로 읽음(추천), 2번 넣기 · 감싸기 메뉴 · 키에서만 뺌, 3번 그대로. Q2(1번일 때) 옛 파일 읽기: 1번 형식 버전 1 그대로, 읽기만 받음(추천), 2번 버전 2와 마이그레이션. 정함(메인테이너, 2026-12-05): Q1 1번 · Q2 2번(Q2의 추천은 1번) | https://claude.ai/artifact/End2B5SSjdZGxJdK8jsvBJ | `diary/assets/2026-12-04-for-while-merge-study.html` |
| M120 | UX 문서 다시 세우기: 진단과 방향 (2026-12-26, 결정함: Q1 ~ Q3 모두 1번 → [[ux-decisions#UM1. UX 문서를 조작의 개념으로 다시 세움\|UM1]]) | 메인테이너: "UX 문서들을 UX 전문가의 관점으로 보완해주세요. 추상화할 수 있는 부분들은 적절하게 추상화하세요." UX 설계 문서 열 개의 진단: 조작의 개념 여섯 가운데 대상과 명령은 표로 서 있고 상태 · 입력과 진입점 · 피드백 · 문서는 기능마다의 문장에 흩어져 있음. 전과 후 다섯: 상태와 `Esc`의 표(S1 ~ S3), 알리는 방법과 알림의 종류, 진입점 · 팝업 · 수식 키, 방향키의 축(N1 ~ N4), 저장되는 것의 층. 문서마다 담는 것의 전과 후(새 문서 11 문서와 파일), 문서 안과 문서 · 앱 사이의 어긋남. 물음: Q1 어디까지 다시 세울까, Q2 명령 목록과 알림 문구의 표는 어디가 원본인가, Q3 지금 문서에 없는 UX의 관점을 어디까지 더할까 | https://claude.ai/artifact/5hknanL46rinWu4VWqrK14 | `diary/assets/2026-12-26-ux-docs-diagnosis-study.html` |

## 삽입과 드래그 앤 드롭

앞 · 뒤를 부르는 말, 드롭 위치와 그 표시.

| ID | 무엇 | 무엇을 다루나 | 주소 | 저장소의 사본 |
| --- | --- | --- | --- | --- |
| M75 | 맨 처음 · 맨 끝에 놓기 (2026-11-26) | 드래그 앤 드롭으로 다이어그램 본문 맨 앞 · 맨 끝에 놓는 자리: P1 지금, P2 헤더 아래 띠 · 다이어그램 아래 띠, P3 최상위 블록의 띠가 이김. 세 판을 직접 끌어 봄 | https://claude.ai/artifact/XuFz5j9p9QRP3NWpzbZLW7 | `diary/assets/2026-11-26-drop-at-ends-study.html` |
| M83 | 삽입 · 붙여넣기의 앞 · 뒤 (2026-11-28) | inbox의 물음 셋(삽입이 뒤에 넣는 느낌이 없음, `Ctrl`+`V`와 `p`의 이름이 다름, 앞 · 뒤가 혼란): W1 1번 위 · 아래 / 왼쪽 · 오른쪽(추천), 2번 앞 · 뒤를 양쪽에 늘, 3번 1번 + 화살표. 1번의 문구 전 / 후 표. 정함(2026-11-28): W1 1번 | https://claude.ai/artifact/A4crRvr8crouTNLy84rMfU | `diary/assets/2026-11-28-before-after-naming-study.html` (만드는 스크립트 `diary/assets/2026-11-28-naming-study-build.py`) |
| M85 | 선택한 블록 곁의 드롭 위치 (2026-11-28) | 선택한 블록의 앞뒤 · 위에 놓을 때 드롭 위치가 선택 테두리(같은 주황)에 묻히는 문제(inbox). D1: 1번 지금, 2번 끄는 동안 선택 테두리를 감춤 추천, 3번 드롭을 초록으로, 4번 굵게 + 흰 테두리 + 화살촉, 5번 틈을 벌림. 정함: 2번(끄는 동안 선택 감춤) + 4번의 드롭 표시 | https://claude.ai/artifact/Psd323PXgcsTTKFWmpZFZ9 | `diary/assets/2026-11-28-drop-indicator-study.html` |
| M86 | 접기 영역 곁의 드롭 규칙 (2026-11-28) | 접기 영역의 앞 · 뒤에 붙여 놓으면 영역 밖에 넣는 규칙(inbox, 원문의 "선택영역"은 "접기영역"). 장면 여섯(이름 띠, 아래 가장자리의 안 · 밖, 반복 본문의 마지막, 접힌 칸, 안쪽 끝). N1: 1번 지금, 2번 접기 영역을 블록 하나처럼 추천, 3번 이름 띠 · 접힌 칸만, 4번 아래 띠를 바깥 4px · 안쪽 4px로. N2 끝에서 안 · 밖을 줄로 가르기: 1번 같은 자리, 2번 테두리 안 · 밖으로 비킴 추천, 3번 커서 곁 글자. N3 감쌀 수 있는 블록의 안쪽 끝: 1번 키로, 2번 안쪽 끝 띠 8px 추천, 3번 아래 띠를 둘로, 4번 감싸기는 위 반만. 정함: N1 2번, N2 2번, N3 2번 | https://claude.ai/artifact/TBNJi5Dqn7WhGDEgchHYAb | `diary/assets/2026-11-28-drop-near-fold-study.html` |
| M93 | 분기 라벨 위 드롭과 새 다이어그램의 위치 (2026-11-28) | M91의 U3 · U6. **정함(메인테이너, 2026-11-28): Q1 1번 → BL5, Q2 1번 → NP1.** 구현함(`c99ae43`). Q1(U3) 분기 라벨 위에 블록 아이콘 · 블록을 놓을 때의 대상: 1번 그 분기(키보드와 같게) · 2번 감싸기만 그 분기 · 3번 지금대로 If · Case 블록. Q2(U6) 새 Event · Method의 자리: 1번 모두 지금 다이어그램의 바로 뒤 · 2번 호출에서 만든 Method만 바로 뒤 · 3번 지금대로 맨 뒤 | https://claude.ai/artifact/VRvfN7FPbCf5RbB5j9x4iG | `diary/assets/2026-11-28-u3-u6-study.html`(만드는 스크립트 `…-build.py`) |
| M105 | 빈 곳에 끌어 놓아 새 Method로 빼기 (2026-12-05, 결정함: Q1 ~ Q4 1번, Q5 2번) | M103 Q5의 2번(블록을 다이어그램 밖 빈 곳에 끌어 놓으면 새 Method로 빼기)의 세부. Q1 빈 곳의 범위(1번 둘레 24px를 뺀 빈 곳 · 2번 다이어그램 밖 어디든 · 3번 Method 쪽만), Q2 미리보기(1번 커서 곁 글 + 새 Method 모양의 점선 상자 · 2번 글만 · 3번 Method 무리 테두리), Q3 새 Method의 자리(1번 `m`과 같게 뺀 Method 바로 뒤 · 2번 놓은 곳에 가까운 순서 · 3번 맨 뒤), Q4 놓은 뒤(1번 이름 필드를 바로 엶 · 2번 헤더 선택 · 3번 호출 블록 선택), Q5 툴바의 블록 아이콘(1번 놓을 수 없음 · 2번 그 블록이 든 새 Method), 확인만 C1 ~ C5. **정함(메인테이너, 2026-12-05): Q1 ~ Q4 1번, Q5 2번(추천은 1번)** → [[ux-decisions#XM4. 빈 곳에 끌어 놓아 새 Method로 빼기\|XM4]], 구현함 | https://claude.ai/artifact/VnG73cU2zip2PWBQr9XhqS | `diary/assets/2026-12-05-drag-extract-study.html`(만드는 스크립트 `…-build.py`) |
| M106 | 일하는 곳을 클라우드로 (2026-12-05, 결정함: Q1 2번) | inbox "우리가 일하는 것을 클라우드로 옮기고 싶습니다"의 검토: 클라우드 세션 · Remote Control · Projects를 공식 문서로 확인, 궁금한 것(가능 · 비용 · 제약 · 베타)의 짧은 답, 지금 방식의 기둥별 표, 메모리 58개와 저장소 대조, Q1 어디까지 옮길까(1번 지금 그대로 + Remote Control, 2번 정한 일과 긴 일만 클라우드(추천), 3번 모두 클라우드(Projects)). 정함(메인테이너, 2026-12-05): 2번 → [[dr-0026-cloud-for-settled-work\|DR-0026]] | https://claude.ai/artifact/JZLdPpuU3FJYiYPL4Eb9HC | `diary/assets/2026-12-05-cloud-work-options.html` |

## 편집기 화면

웹 앱의 화면과 툴바, 선택 · 포커스 · 키 힌트 · 알림, 브라우저 안의 문서.

| ID | 무엇 | 무엇을 다루나 | 주소 | 저장소의 사본 |
| --- | --- | --- | --- | --- |
| M44 | 웹 화면 배치 | (2026-11-01, 결정함(W1 ~ W6): W1 1번 메뉴 막대 + 블록 아이콘(Structorizer식, 둘째 판에서 더함), W2 누르기는 넣기 · 감싸기는 `Ctrl`+클릭과 끌어 놓기(메인테이너의 놓는 자리 규칙) → [[ux-decisions#11. 웹 화면 (2026-11-01)]]. W3 하나면 탭 숨김(macOS식, 다섯째 판에서 정함). W3-b 1번 자동 저장 기본 켬. W4 1번 새 탭 사용법과 `?` 겹창. W5 2번 창 둘(Claude의 추천은 1번), W6 명령 찾기를 MVP에(R-EDIT-24). 모두 정함. 넷째 판에서 VS Code · IntelliJ를 참고해 W3에 편집기 탭, W5의 추천을 설정 창 하나로, W6 명령 찾기 창을 더함(메인테이너: "VSCode나 IntelliJ 같은 IDE를 참고해봅시다")) | https://claude.ai/artifact/VpocjhpW3vtPJ8UHvoyFgX | `diary/assets/2026-11-01-web-screen-study.html` (만드는 스크립트 `…-build.py`. 다이어그램 그림은 M43의 `…-shots.json`) |
| M46 | 예제 고르기 | (2026-11-01, 결정함: E1 1번 4×3(빈 문서 · 파일 열기도 카드), 도움말 › 예제…도 같은 모달(제목 "예제 열기"), 예제 열과 순서, 툴바 드롭다운 → [[2026-11-01-02-docs-current-examples]]) | https://claude.ai/artifact/UCv5JocwUAvNxL5KjKf9ri | `diary/assets/2026-11-01-example-picker-study.html` (썸네일 `…-example-thumb-*.png`, 찍는 스크립트 `2026-11-01-example-thumbs.mjs`) |
| M52 | 키 힌트의 자리 (2026-11-02, 결정함: K3 1번 선택 바로 아래, 세로 목록 → [[ux-decisions#K3. 두 키 조합의 안내 자리 (다시)\|K3]]) | K3 두 키 명령의 힌트를 어디에(선택 바로 아래 세로 목록 · 가로 한 줄 · 오른쪽 옆 · 지금처럼 화면 아래). 바탕은 MVP의 실제 화면 | https://claude.ai/artifact/QUoafRaWBjmuKg6vhp2jZA | `diary/assets/2026-11-02-key-hint-study.html` (틀 `…-template.html`, 만드는 스크립트 `…-build.py`) |
| M53 | 캔버스의 포커스 표시 (2026-11-03, 결정함: 4번에 더해 클릭 · 아무 일도 하지 않은 키에도 1초, 늘 보이기 설정 → [[ux-decisions#CF2. 캔버스의 포커스는 잠깐 보인다\|CF2]]) | CF2 선택한 것이 없을 때 포커스를 어떻게 보일까(키보드로 들어오면 첫 블록 선택 · 상태 표시줄 · 위 가장자리 띠 · 잠깐 테두리 · 표시 없음) | https://claude.ai/artifact/BrHSHnwUmVXn9MuG4hYSni | `diary/assets/2026-11-03-canvas-focus-study.html` (원본 `…-template.html`, 만드는 스크립트 `…-build.py`) |
| M55 | 브라우저 안의 문서 (2026-11-03, 결정함: BS1 2번 열기 · 저장 창 안에서 고르기(추천은 1번) · BS2 1번 브라우저가 그 문서의 자리 · BS3 1번 표 · BS4 1번 늘 보이는 경고 + 모두 내보내기 · 가져오기 → [[ux-decisions#BS1. 브라우저 안의 문서는 열기 · 저장 창 안에서 고른다\|BS1]] ~ [[ux-decisions#BS4. 함께 지워진다는 경고와 백업\|BS4]]) | [[01-requirements#^r-web\|R-WEB-09]]의 BS1 메뉴의 자리, BS2 `Ctrl`+`S`의 대상, BS3 목록, BS4 경고와 백업. 다른 도구(SequenceDiagram.org · draw.io · Excalidraw)의 방식, Claude가 정해 둔 세부의 표 | https://claude.ai/artifact/CLz2Y1yXLYJfdn6q27Y1PV | `diary/assets/2026-11-03-browser-storage-study.html` |
| M61 | 편집 중의 선택 표시 (2026-11-19, 결정함: IE1 1번) | 시각 디자인 문서 11장의 어긋남 1/7. IE1 인라인 에디터가 열린 동안 선택 하이라이트를 그릴까(1 그리지 않음 ★ · 2 유지). 처리 블록 · If · 반복 · 호출 블록을 실제 앱에서 찍어 비교 | https://claude.ai/artifact/WkEz8gZxssBrk8Dwmoxbp1 | `diary/assets/2026-11-19-inline-editor-selection-study.html` (만드는 스크립트 `…-build.cjs`) |
| M64 | 상태 표시줄 알림의 색 (2026-11-19, 결정함: NT1 1번) | 시각 디자인 문서 11장의 어긋남 4/7. NT1 알림이 나타날 때 색을 잠깐 바꿀까(1 색을 바꾸지 않음 ★ · 2 1.6초 동안 강조색). 실제 앱의 상태 표시줄과 실제 시간의 재생 | https://claude.ai/artifact/TUshhZRjFRG4uWKDj4qLSH | `diary/assets/2026-11-19-status-notice-study.html` (만드는 스크립트 `…-build.cjs`) |
| M65 | 키 힌트의 가로 위치 (2026-11-19, 결정함: KA1 2번) | 시각 디자인 문서 11장의 어긋남 5/7. KA1 키 힌트와 키보드 메뉴를 가로로 어디에 둘까(1 선택의 왼쪽 끝에 맞춤 ★ · 2 24px 안쪽 유지). 키 힌트 · 좁은 분기 · `Shift`+`F10` 메뉴를 실제 앱에서 찍어 비교 | https://claude.ai/artifact/Ejqi2kDF2ZzZ27mADjVNrc | `diary/assets/2026-11-19-key-hint-anchor-study.html` (만드는 스크립트 `…-build.cjs`) |
| M67 | 경고색 글자의 대비 (2026-11-19, 결정함: WC1 1번) | 시각 디자인 문서 11장의 어긋남 7/7. WC1 삭제 버튼의 대비(4.23:1)를 어떻게 맞출까(1 `ui.warn`을 `#ad560f`로 어둡게 ★ · 2 삭제 버튼의 배경만 흰색 · 3 지금대로 두고 명세에 예외). 실제 앱의 버튼과 경고 알림, 계산한 대비율 | https://claude.ai/artifact/TEwWHzRF2nQ3SBGZfeVWca | `diary/assets/2026-11-19-warn-contrast-study.html` (만드는 스크립트 `…-build.cjs`) |
| M68 | 툴바의 감싸기 버튼 (2026-11-21, 결정함: WS1 2번(안쪽 네모는 실선으로) · WS2 1번) | inbox의 두 건. WS1 감싸기 아이콘을 블록 아이콘 크기로(1 22×16 테두리 · 글자색 · 2 블록 아이콘처럼 색을 칠함 · 3 지금 그림을 키움). WS2 감쌀 것이 선택되지 않았을 때(1 흐리게, 누르면 이유 · 2 흐리게, 메뉴는 열림 · 3 반응 없음). 앱의 CSS와 아이콘을 옮긴 툴바 그림 | https://claude.ai/artifact/JuCtRXh9hjqwPAVA635fA6 | `diary/assets/2026-11-21-wrap-button-study.html` |
| M74 | 흐린 메뉴와 정보 창의 로고 (2026-11-26) | 쓸 수 없는 메뉴 항목이 흐리다는 것이 한눈에 보이게(D1~D3: 더 옅은 글자색, 흐린 항목의 hover 배경, 까닭 툴팁, 고대비 기준), 도움말 › "AriadneNSD에 대하여" 창의 로고 자리(A1~A3). 라이트 · 다크 나란히 | https://claude.ai/artifact/JHosVr1MGzmc8ZkYfSegUU | `diary/assets/2026-11-26-disabled-and-about-study.html` |
| M76 | 확대 · 축소 버튼 (2026-11-27) | 툴바의 "확대 ▾" 드롭다운 대신 바로 누르는 버튼: Z1 [−] 100% [+](숫자는 100%로), Z2 [−] [100% ▾] [+], Z3 [−] [+]만(숫자는 상태 표시줄) | https://claude.ai/artifact/Fz3ttWwSbTiwsjshA18ubn | `diary/assets/2026-11-27-zoom-buttons-study.html` |
| M118 | If 조건을 입력하는 동안의 사선 (2026-12-26, 결정함: C → [[ux-decisions#IE2. 조건은 글자 둘레의 작은 칸에서 입력한다\|IE2]]) | 메인테이너: "입력하는 동안에도 그 사선이 보이면 좋겠어요". 지금은 인라인 에디터의 바탕이 머리 칸 전체를 덮어 사선 · 라벨 · 블록 색이 사라짐(Case · 병렬 처리도 같음). 직접 입력해 보는 네 안: A 지금, B 블록 색 그대로 + 사선 · 라벨, C 글자 둘레만 작은 입력 칸, D 종이 색 바탕 + 사선 · 라벨(추천). 상황 여덟(긴 글 · 여러 줄 · 빈 조건 · 좁은 칸 등)과 테마 넷. 뒤에 더한 비교(결정함: 안쪽 3px → [[ux-decisions#IE3. 입력 칸의 테두리는 블록의 선 안쪽에 가는 주황\|IE3]]): 블록 전체가 입력 칸일 때 주황 테두리의 자리와 굵기(선 위에 겹치기 1 · 2px(2px 추천), 1px로 안쪽 1 · 2 · 3px)와 배포된 2px 테두리 | https://claude.ai/artifact/CdVMboTc4SjUrkXWqxp7qU | `diary/assets/2026-12-26-if-input-diagonals-study.html` |
| M122 | 이 브라우저에 남은 것 지우기 (2026-12-27, 결정함: Q1 ~ Q3 모두 1번 → [[ux-decisions#BC1. 이 브라우저에 남은 것 지우기\|BC1]]) | 함께 쓰는 PC에서 최근 파일 · 로컬 백업 · 환경 설정 · 브라우저 문서를 앱 안에서 지우기. Q1 최근 파일 목록 지우기의 자리: 1번 최근 파일 ▸ 의 맨 아래(추천), 2번 따로 두지 않음. Q2 모두 지우는 명령의 자리: 1번 파일 메뉴의 맨 아래(추천), 2번 환경 설정 창. Q3 묻는 창: 1번 무엇을 지울지 고르기, 저장한 문서는 처음에 꺼짐(추천), 2번 한 번에 모두 | https://claude.ai/artifact/CCvFpmyj9bm7DdkrnuFcFq | `diary/assets/2026-12-27-clear-browser-data-study.html` |
| M123 | 놓치면 안 되는 경고를 토스트로 (2026-12-29, 결정함: Q1 3번, Q5 2번, 나머지 1번 → [[ux-decisions#NT2. 모든 알림을 토스트로도\|NT2]]) | 상태 표시줄의 경고가 눈에 안 띄고 다음 알림에 덮임. 실제 편집기 화면에서 알림을 띄워 보며 고른다. Q1 무엇을 토스트로(놓치면 안 되는 경고만 ★ · 거절까지 · 모두), Q2 자리(캔버스 오른쪽 위 ★ · 오른쪽 아래 · 툴바 아래 띠), Q3 모습(테두리 ★ · 채움), Q4 머무는 시간(닫거나 풀릴 때까지 ★ · 10초), Q5 상태 표시줄에도(토스트에만 ★ · 두 곳), Q6 Obsidian(편집기의 토스트 ★ · 기본 Notice) | https://claude.ai/artifact/UpujoVj94swYu6CDEMW7nZ | `diary/assets/2026-12-29-warning-toast-study.html` (만드는 스크립트 `….mjs`, 틀 `….template.html`, 화면을 뽑는 `….capture.tsx`) |
| M124 | 블록마다의 주석 (2026-12-30, 결정함: Q1 ~ Q4 모두 1번 → [[ux-decisions#CN1. 블록마다의 주석\|CN1]]) | R-BLK-14를 철회하며 남긴 물음. M82의 장면을 앱의 `core`로 다시 그림. Q1 어디에(1번 블록마다 주석 칸, 맨 윗줄 ★ · 2번 표시만 · 3번 흐름 안의 주석 블록 · 4번 두지 않음), Q2 저장되는 그림과 PNG(1번 "주석 보기"를 켠 대로 ★ · 2번 언제나 · 3번 화면에만), Q3 코드의 주석(1번 딸린 블록의 주석으로 ★ · 2번 지금처럼 뺌), Q4 Structorizer의 주석(1번 그대로 주고받음 ★ · 2번 버리고 알림 · 3번 블록 글자에 합침) | https://claude.ai/artifact/7fGLSw7sgnz9PW4jWNXnm1 | `diary/assets/2026-12-30-block-comments-study.html` (만드는 스크립트 `….mjs`, 화면 코드 `….src.mjs`, 틀 `….template.html`) |
| M127 | 이름이 중복된 헤더의 표시 (2026-12-30, 결정함: Q1 ~ Q3 모두 1번 → [[ux-decisions#DN1. 이름이 중복된 헤더의 표시\|DN1]]) | 다른 도구나 손으로 고친 파일을 열거나 문서의 언어를 바꿔 중복된 헤더가 생겼을 때의 표시와 알림([[defects#BUG-20\|BUG-20]], 중복의 기준 [[0068-duplicate-name-by-language\|ADR-0068]]). 실제 편집기 화면에 표시를 그려 견준다. Q1 표시의 모양(세모와 "이름 중복" ★ · 물결 밑줄 · 헤더 둘레의 점선), Q2 알림(경고 토스트 ★ · 표시만), Q3 붙이는 곳(이름이 같은 헤더 모두 ★ · 두 번째부터) | https://claude.ai/artifact/WjJtGU87omJXTVvVn6z2Cb | `diary/assets/2026-12-30-duplicate-header-mark-study.html` (만드는 스크립트 `….mjs`, 틀 `….template.html`) |
| M128 | 주석을 달고 고치기 (2026-12-30, 결정함: Q1 ~ Q4 1번, Q5 2번 → [[ux-decisions#CN2. 주석을 달고 고치기\|CN2]]) | M124의 다음. 앱의 `core`로 그린 다이어그램에서 직접 달아 보는 "해 보기"가 있다. Q1 여는 키(`gc`와 `Shift`+`F2` ★ · `n` · `Ctrl`+`/`), Q2 텍스트와 함께 고치기(칸 둘을 `Tab`으로 ★ · 한 칸에 · 옆 패널), Q3 모자 · 아치 헤더(이름 아래 ★ · 헤더와 본문 사이), Q4 펴 보인 호출 블록(띠 위 ★ · 테두리 안), Q5 주석 보기를 껐을 때(모서리 세모 ★ · 말풍선 · 없음) | https://claude.ai/artifact/BwJvpeXcbr2yB1wgaHdMJS | `diary/assets/2026-12-30-comment-editing-study.html` (만드는 스크립트 `….mjs`, 화면 코드 `….src.mjs`, 틀 `….template.html`) |

## 로고와 아이콘

그림 로고와 문자 로고, 플러그인 아이콘.

| ID | 무엇 | 무엇을 다루나 | 주소 | 저장소의 사본 |
| --- | --- | --- | --- | --- |
| M04 | 로고 시안 (2026-10-10. 2026-10-14에 "미소" 단락을 더함) | 그림 로고의 안들, 미소의 선, 문자 로고의 글자 모양 | https://claude.ai/artifact/JZBq5xrGFdfhQzcRNgmiyD | `diary/assets/2026-10-10-logo-concepts.html` |
| M10 | 문자 로고 바탕 시안 (2026-10-11) | 밝은 화면과 어두운 화면 모두에서 읽히는 문자 로고 | https://claude.ai/artifact/VmPiuJk7cLMYDMA2ePKKs7 | `diary/assets/2026-10-11-wordmark-any-background.html` |
| M78 | 플러그인 아이콘 (2026-11-27) | Anthropic Directory에 낼 플러그인 `ariadne-nsd`의 아이콘: I1 큰 판, I2 작은 판(추천), I3 작은 판 + NS 차트 배지, I4 NS 차트 기호만. 256 ~ 24px, 밝은 · 어두운 바탕, 목록 줄. 정함(2026-11-27): I1 큰 판 → `src/skills/ariadne-nsd/plugin/.claude-plugin/icon.png` | https://claude.ai/artifact/JdF3GFDwMZ2tXzzc1cXMQz | `diary/assets/2026-11-27-plugin-icon-study.html` |
| M114 | 사이트 머리의 로고 (2026-12-12) | 알고리즘 갤러리 · 튜토리얼 · 사용법 좌측 상단의 그림 로고: 작은 판과 큰 판, 큰 판의 크기 L1 30px · L2 36px · L3 40px, 사용법에 머리를 두는 자리 U1 목차 맨 위 · U2 머리 줄. 밝은 · 어두운 화면. 정함(2026-12-12): L2 + U1, 개인정보 처리방침도 같은 머리 → [[06-web#5.1 알고리즘 갤러리]] | https://claude.ai/artifact/EtzvxgikNM4G65ZN3raTny | `diary/assets/2026-12-12-site-header-logo-study.html` |

## 사용법과 소개

사용법의 목차 · 그림 · 동영상, README, 알고리즘 갤러리, 플로차트와의 비교.

| ID | 무엇 | 무엇을 다루나 | 주소 | 저장소의 사본 |
| --- | --- | --- | --- | --- |
| M41 | README 그림 후보 (2026-10-31, 결정함: 5번 다익스트라와 7번 병합 정렬(접기 영역 없이, 머리 모양 "제목처럼")을 나란히 → `README.md`, 그림 `diary/assets/2026-10-31-readme-dijkstra.png` · `…-merge-sort.png`, 찍는 스크립트 `…-readme-sample-shots.mjs`. 2026-11-02에 MVP의 예제를 저장한 `.ns.svg`로 바꿈 → `diary/assets/2026-11-02-readme-dijkstra.ns.svg` · `…-merge-sort.ns.svg`, 만드는 스크립트 `src/packages/editor/scripts/readme-images.script.ts`) | 저장소 첫 화면에 넣을 다이어그램 그림: 5 다익스트라 · 6 미로 찾기(재귀) · 7 병합 정렬 · 8 이진 탐색 한 장(알고리즘, 한 곳에서만 쓰이는 Method 없이), 첫 판의 1 자판기(문장식) · 2 이진 탐색(코드식) · 3 엘리베이터(문장식, 가장 넓음) · 4 Raft(프로토타입의 예제). 프로토타입을 복사해 그림 | https://claude.ai/artifact/VfXVPTtneN9KBFjEB5bz9j | `diary/assets/2026-10-31-readme-sample-study.html` (만드는 스크립트 `…-readme-sample-build.py`) |
| M42 | README 첫 화면 다듬기 (2026-10-31, 결정함: 인용절의 링크는 채운 버튼(나11) → `README.md`, `site/custom.scss`, 버튼 그림 `diary/assets/2026-10-31-readme-prototype-button.svg`(만드는 스크립트 `…-readme-buttons.py`). 한때 넣었던 가2 종이 카드와 나8의 작은 버튼은 펴낸 사이트를 보고 같은 날 뺌(가1로 되돌림)) | 펴낸 사이트 첫 화면: (가) 예제 그림의 하얀 바탕(가1 지금 · 가2 종이 카드 · 가3 밝은 테마는 녹이고 어두운 테마는 카드), (나) 프로토타입 링크(나1 지금 · 나2 그림 아래 버튼 · 나3 맨 위 버튼, 다시 M41의 버튼처럼: 나4 M41의 색 · 나5 사이트의 색, 그림 아래 · 나6 사이트의 색, 맨 위, 나5에 더해 그림마다 작은 버튼: 나7, 작은 버튼은 M41처럼 왼쪽 아래 + 큰 버튼은 나2: 나8, 큰 버튼 없이 나1의 인용절에서 링크만 눈에 띄게: 나9 색과 밑줄 · 나10 작은 버튼 · 나11 채운 버튼). 테마를 바꿔 볼 수 있음 | https://claude.ai/artifact/QWcSPDyaPq8SfGfafkRmeT | `diary/assets/2026-10-31-readme-polish-study.html` (틀 `…-readme-polish-template.html`, 만드는 스크립트 `…-readme-polish-build.py`) |
| M48 | 사용법 목차 (2026-11-02, 결정함: U1 1번 · U2 1번 + 어려운 곳은 3번 · U3 1번 · U4 1번 → [[dr-0020-user-guide\|DR-0020]]) | U1 목차의 짜임(둘러보기 + 찾아보기 · 따라 하기 · 사전), U2 한 꼭지의 모양(전 · 후 그림 · 글과 키 · 움직이는 그림), U3 키를 보이는 법(나란히 · 전환 · 표준 먼저), U4 언어(영어와 한국어 · 한국어 먼저 · 영어만). 지금 모습 스크린숏과 Claude가 정해 둔 것 | https://claude.ai/artifact/7rKqHPCcR6UYn8zXbJZCS4 | `diary/assets/2026-11-02-manual-toc-study.html` (틀 `…-template.html`, 만드는 스크립트 `…-build.py`, 스크린숏 `…-shots.spec.ts`, 그림 `…-figs.test.ts`) |
| M49 | 5분 둘러보기 (2026-11-02, 결정함: 그대로 → `src/apps/manual`) | 사용법의 첫 부분 초안: 첫 블록 · 블록 더 넣기 · While로 감싸기(움직이는 그림) · If 넣기 · 저장. 그림은 MVP를 조작하며 찍음, Vim 키와 표준 키를 나란히 | https://claude.ai/artifact/1Us5W4r5QRh2s4rghe1Deq | `diary/assets/2026-11-02-manual-tour-study.html` (틀 `…-template.html`, 만드는 스크립트 `…-build.py`, 찍는 스크립트 `…-shots.spec.ts`) |
| M51 | 사용법 초안 (2026-11-02, 답을 기다림) | `ariadnensd.com/manual/ko/`의 전체: 5분 둘러보기와 찾아보기 열두 꼭지. 그림은 MVP에서 찍음(`src/apps/web/manual-shots`), 단축키 전체는 앱의 단축키 목록에서 | https://claude.ai/artifact/MG7ez6KtKUaFZYAf275Ehq | `diary/assets/2026-11-02-manual-full-study.html` (만드는 스크립트 `…-build.py`, 원본은 `src/apps/manual`) |
| M70 | 알고리즘 갤러리 배치 (2026-11-22, 결정함: G3) | 홍보용 `/gallery/` 페이지의 배치: G1 카드 그리드 + 누르면 큰 그림 · G2 한 장씩 크게 · G3 목록 + 큰 그림. 들어갈 알고리즘 21개 | https://claude.ai/artifact/1Vc5umdeaw4e36hzAhnv5C | `diary/assets/2026-11-22-gallery-layout-study.html` (만드는 스크립트 `diary/assets/tools/make-gallery-study.py`) |
| M71 | 머지 소트: NS 차트와 플로차트 (2026-11-22, 비교용) | 앱 예제의 머지 소트를 NS 차트(갤러리 그림)와 플로차트(ISO 5807 기호)로 나란히 | https://claude.ai/artifact/GnWTuY9YT64qGgr3UsJbjp | `diary/assets/2026-11-22-merge-sort-flowchart.html` (만드는 스크립트 `diary/assets/tools/make-merge-sort-flowchart.py`) |
| M72 | 예제: NS 차트와 플로차트 (2026-11-22, 비교용) | 앱 예제 열 개를 모두 NS 차트(앱이 저장하는 그림)와 플로차트(ISO 5807 기호, 블록 트리에서 자동 배치)로 나란히. 예제마다 버튼, 블록 · 도형 · 화살표 수와 크기 | https://claude.ai/artifact/5nPfDniQytbeZvtJMdLwEo | `diary/assets/2026-11-22-example-flowcharts.html` (만드는 스크립트 `src/packages/editor/scripts/example-flowcharts.script.ts`, `pnpm --filter @ariadne-nsd/editor example-flowcharts`) |
| M73 | 사용법의 힙 정렬 동영상 (2026-11-22) | LinkedIn에 올린 힙 정렬 동영상(키보드)과 같은 장면의 마우스판을 사용법에 싣는 자리(V1), 재생 방식(V2), 언어(V3) | https://claude.ai/artifact/8zz38aYBffrbAgeTcc8g5P | `diary/assets/2026-11-22-manual-video-study.html` |
| M88 | 갤러리 선 굵기 (2026-11-28) | 갤러리 그림의 선이 화면 배율 125 · 150 · 175%에서 굵게 · 가늘게 · 흐리게 섞이는 까닭(원본은 고름, `<img>`로 보여 줘 편집기의 선 맞춤이 없음)과 고치는 안. ①(갤러리가 그림을 페이지 안에 넣고 편집기와 같은 규칙으로 선을 맞춤)으로 정함. 파일 안의 배율별 CSS는 `<img>`에서 듣지 않아 뺌 | https://claude.ai/artifact/FagEiA7eCEi1HxmdwqfPEY | [[2026-11-28-gallery-line-width-study.html]] |
| M107 | 사용법 예제 시안 (2026-12-05, 결정함: Q1 2번 · Q2 1번 · Q3 1번 · Q4 1번 · Q5 1번 → `src/apps/manual`) | 찾아보기의 "블록" 절 · "감싸기 · 풀기, 분기 삽입" 절의 빈 블록뿐인 예제를 교육 자료의 알고리즘으로 바꾸는 안: Q1 첫 그림(1번 성적 프로그램 하나 · 2번 블록마다 작은 예제 넷), Q2 무한 반복 · 탈출(1번 메뉴 · 2번 숫자 맞히기), Q3 병렬 처리의 자리(1번 표 맨 끝으로 · 2번 · 3번 절 끝의 작은 그림), Q4 분기 삽입(1번 등급 · 2번 메뉴 · 3번 계산기), Q5 감싸기 그림(1번 If로 · 2번 For로 · 3번 없음). 그림은 skill 엔진으로 그림 | https://claude.ai/artifact/RvAZmWoMuThwc2ECLEue8p | `diary/assets/2026-12-05-manual-examples-study.html` (만드는 스크립트 `…-diagrams.mjs` · `…-build.py`) |
| M113 | 검색 노출과 수업용 예제 (2026-12-12, 결정함: 모두 추천대로) | ★1 · ★2([[promotion#더 할 곳 (2026-12-12)]])의 모양. 정함(메인테이너, 2026-12-12, 추천대로): 앱을 `/de/` · `/ko/`에도 둠, 알고리즘 페이지 주소는 세 언어 모두 영어 이름(`/gallery/de/bubble-sort/`), 수업 예제 10개, 수업 칸은 언어마다 블록 글. 견준 것: 검색 결과의 제목 · 설명(지금과 바꾼 뒤), 독일어 첫 화면 A 앱 · B 소개 페이지, 알고리즘 페이지 모양, 버블 정렬을 코드 방식 · 학교 방식으로. Q1 ~ Q6 정함(메인테이너, 2026-12-12, 모두 추천대로): 언어는 저장된 설정 → 주소 → 브라우저, 언어를 바꿔도 주소는 그대로, 설명 글은 수업 칸에만, 학교 방식의 약속(`←` · 1부터 · 입력 · 출력 블록 · 이름 헤더), 숫자 맞히기 · 성적 등급을 더해 12개, 세 언어 모두 수업 칸이 맨 위이고 첫 그림은 버블 정렬 | https://claude.ai/artifact/SgVLh4tMYfH7eJFDggggoW | `diary/assets/2026-12-12-search-and-school-examples-study.html` |
| M115 | 첫 화면 소개 글과 Structorizer 대안 페이지 (2026-12-12, 결정함: 모두 추천대로) | 검색 노출 둘째 판. 정함(메인테이너, 2026-12-12): 소개 글은 첫 방문 환영 창과 로딩 화면에, 새 랜딩 페이지는 Structorizer 대안 하나(다른 검색어는 첫 화면 · 튜토리얼의 제목과 글로). 견준 것: 환영 창 W1 소개가 위 · W2 왼쪽 단, 로딩 화면, 검색 결과의 제목 · 설명(지금과 바꾼 뒤, 세 언어), 대안 페이지(비교 표 · .nsd 열기 · Structorizer가 나은 때), 넣을 JSON-LD. Q1 ~ Q4 정함(메인테이너, 2026-12-12, 모두 추천대로): W1, 시안의 문구 그대로, 대안 페이지는 독일어 · 영어, 그림 파일 이름은 그대로 → [[ux-decisions#SR2. 첫 화면의 소개 글]] | https://claude.ai/artifact/KGvhFR7TYyHa4mCkau14pb | `diary/assets/2026-12-12-front-intro-landing-study.html` |

## AI와 함께 쓰기

LLM에게 주는 안내서와, AI가 준 결과를 붙여넣는 길.

| ID | 무엇 | 무엇을 다루나 | 주소 | 저장소의 사본 |
| --- | --- | --- | --- | --- |
| M56 | LLM · 에이전트 안내서 (2026-11-09, 결정함 2026-11-10: LG1 4번, LG2 ~ LG6 1번, 모두 추천안) | 다른 LLM(Grok · ChatGPT · Claude)이 공유 링크를 만들어 주고 사용자가 준 공유 링크를 읽게 하는 안내서 `/llms.txt`의 초안(영어)과, 그것만 준 haiku · sonnet · opus로 해 본 실험(23번, 앱의 `parseModel`로 검사). LG1 안내서의 자리와 언어, LG2 손으로 쓰는 링크 꾸림 `u`, LG3 JSON Schema, LG4 요구사항 ID, LG5 사용자가 준 `d` 링크를 읽는 길, LG6 열지 못한 링크의 까닭 | https://claude.ai/artifact/RruS69wvMC5iyCkoWW6Erm | `diary/assets/2026-11-09-llm-guide-study.html` (만드는 스크립트 `…-build.mjs`, 검사 `…-check.mjs`, 로컬 앱에서 열기 `…-open.mjs`, 안내서 `2026-11-09-llms-v1.txt` ~ `-v3.txt`, 스키마 `…-model.schema.json`, 모델들의 답 `…-runs/`) |
| M57 | AI 붙여넣기 · 요청문 · 안내서 손질 (2026-11-10, 결정함 2026-11-21: 여섯 물음 모두 ★ 추천대로) | 안내서를 배포한 뒤 AI 넷(ChatGPT · Gemini · Grok · claude.ai)에 그려 달라고 해 본 결과와, 거기서 나온 물음: JP1 붙여넣기에서 문서를 알아보는 기준, JP2 알아본 뒤의 동작, JP3 메뉴의 길, RQ1 요청문 복사, GD1 안내서 손질(영어 문장의 변경 전 · 후), RQ2 요구사항 ID | https://claude.ai/artifact/QzYU7rsi5r15Xevc6XNgYm | `diary/assets/2026-11-10-ai-paste-study.html` (만드는 스크립트 `…-build.mjs`, 시험 기록 `2026-11-10-chatgpt-hanoi/` · `-gemini-bubble/` · `-grok-bubble/`) |

## 아키텍처 · 파일 형식 · 도구

구성 요소와 모델, UI 프레임워크, 파일 형식, 코드의 자리, 도구, 리팩토링.

| ID | 무엇 | 무엇을 다루나 | 주소 | 저장소의 사본 |
| --- | --- | --- | --- | --- |
| M13 | 아키텍처 전 물음 시안 (2026-10-13, 결정함: A4 1 · A6 3 · A8 1 · A8-가 1) | 저장된 그림의 색, 실행 취소의 대상 같은 물음 | https://claude.ai/artifact/Jez6xT5qB9HbdoN1aRSKSn | `diary/assets/2026-10-13-before-architecture-study.html` |
| M20 | 아키텍처 제안 확인 (2026-10-17, 결정함: A1 · A2 · A3 · A4 1번, A5 1번이되 2번으로 바꾸기 쉽게 → ADR-0029 · 0030, A6 1번 → ADR-0031, A7 1번 → ADR-0032. 모두 정함) | [[01-architecture]]의 일곱 가지를 대안과 나란히 그림으로. A6은 다른 문서 읽기와 설정 보관을 더한 고친 제안 | https://claude.ai/artifact/R8RJxg8V1qweiMfusMKk87 | `diary/assets/2026-10-17-architecture-proposals-study.html` |
| M22 | UI 프레임워크 시안 · 스파이크 (2026-10-18, 결정함: U1 1번 → [[0033-command-list-for-shells\|ADR-0033]], U2 3번 React → [[0010-ui-framework\|ADR-0010]]) | 배포 대상마다 메뉴와 설정을 누가 그리는가(편집기가 명령의 목록을 내놓을지), 편집기의 둘레 화면 부품을 무엇으로 짤지. 같은 도구 모음을 프레임워크 없음 · Svelte · React · Preact로 짜서 빌드한 크기와 코드를 견줌 | https://claude.ai/artifact/1gXCQSyoSnPcTP3ro64d5Z | `diary/assets/2026-10-18-ui-framework-study.html` (코드와 재는 스크립트, 페이지를 만드는 스크립트는 `diary/assets/2026-10-18-ui-framework-spike/`) |
| M23 | 모델 설계의 물음 (2026-10-18, 결정함: MD1 1번 · MD2 1번 · MD3 1번 + If ↔ Case로 바꿀지 묻기, Case는 모델은 넓게 명령은 좁게 → [[01-model]]) | 문서 모델을 설계하며 나온, 사용자에게 보이는 물음: 접기 영역의 끝에 넣은 블록은 안인가 밖인가, 글자 고치기의 실행 취소 단위, Case 갈래의 최소 수 | https://claude.ai/artifact/9jAXzr6fe4cjfRhcdx4z6f | `diary/assets/2026-10-18-model-questions-study.html` |
| M30 | 파일 형식의 이름 시안 (2026-10-25, 결정함: N1 3번 저장소 주소 · N2 1번 열지 않음 → [[0035-model-namespace-and-v0\|ADR-0035]]) | 모델 요소의 네임스페이스 URI 네 안(펴낸 사이트 주소, 도메인, 저장소 주소, URN)과 프로토타입의 `version: 0` 파일을 다루는 세 안을 파일의 실제 모습으로 견줌 | https://claude.ai/artifact/PB8PsUo575CvUJMJbhuupE | `diary/assets/2026-10-25-file-format-names-study.html` |
| M32 | 코드의 자리 시안 (2026-10-25, 결정함: S1 2번 `src/` 아래 · S2 1번 `core`는 패키지 하나 · S3 1번 맨 위에 `manifest.json` 사본 → [[0036-code-layout\|ADR-0036]]) | 배포 대상 일곱의 코드 자리와 내보내는 곳, 코드 폴더의 자리 세 안(맨 위 · `src/` 아래 · 다른 저장소), `core`를 나누는 정도, Obsidian `manifest.json`의 자리를 폴더 그림으로 견줌 | https://claude.ai/artifact/1DvKn8bNcYKUkwvQv5bnhM | `diary/assets/2026-10-25-code-layout-study.html` |
| M40 | 시험과 빌드 도구 시안 (2026-10-25, 결정함: T1 1번 소스 옆 · T2 1번 ESLint + Prettier · T3 1번 Vite + esbuild → [[0038-build-and-test-tools\|ADR-0038]]) | 테스트 전략 전에: 시험 파일의 자리(소스 옆 · `test/`), 린트 · 포맷(ESLint + Prettier · Biome), 빌드(Vite + esbuild · 모두 Vite). Java에 빗댄 설명 | https://claude.ai/artifact/L3vJp6CtYa4qzkCisFkJew | `diary/assets/2026-10-25-test-tools-study.html` |
| M45 | 서브셋 글꼴의 형식 | (2026-11-01, 결정함: 2 WOFF(Claude의 추천) → [[0039-woff-subset-font\|ADR-0039]]) | https://claude.ai/artifact/F5tWhj2q6X6uSGGjrAezRE | `diary/assets/2026-11-01-subset-font-format-study.html` |
| M58 | 실행 중의 모습, C&C 뷰 (2026-11-17, 결정함: CV1 1번(구성 요소 앞 새 장), CV2 1번(그림 둘), CV3 draw.io의 편집할 수 있는 SVG, 배치 B(웹 셸이 아래) → [[01-architecture#3. 실행 중의 모습]]) | 아키텍처 정의서(A-Cert) 5.3.1을 본받은 웹 앱의 Component & Connector View 초안: 한눈에 · 자세히 그림, 범례, 컴포넌트 · 커넥터(C-01 ~ C-26) 카탈로그, 스레드, 품질 속성과의 대응. CV1 문서의 자리, CV2 그림의 장 수, CV3 그리는 도구 | https://claude.ai/artifact/SdY22rP1VtVofLojccBd87 | `diary/assets/2026-11-17-cc-view-study.html` |
| M77 | 리팩토링 범위 (2026-11-27) | 큰 파일 다섯을 나눌 곳 R1 웹 셸 · R2 편집 명령 · R3 세션 · R4 캔버스 · R5 create-editor, 물음 Q1 범위 · Q2 때 · Q3 공통 후보의 자리 · Q4 AT-05 함께. 정함(2026-11-27): Q1 ② 다섯 모두(처음 ①에서 바꿈), Q2 ① Obsidian 베타 전(앞당겨 바로 시작), Q3 ① 웹 안에서 파일만, Q4 ① R4 뒤 바뀐 블록만 DOM 반영 | https://claude.ai/artifact/SzSbNuXyzC1xd9zib347Xf | `diary/assets/2026-11-27-refactoring-scope-study.html` |
| M108 | Structorizer `.nsd` 가져오기 · 내보내기 (2026-12-05, 결정함: Q1 · Q2 · Q3 · Q5 1번, Q4 Try 블록을 만듦 → M109) | 교수가 과제를 `.nsd`로 나눠 준다는 사용자 사례로 [[01-requirements#^r-exp\|R-EXP-05]]를 다시 봄: 블록 대응표(잃는 것), Q1 우선순위(1번 `P1`로 올림, 추천), Q2 저장(1번 새 문서로 가져오고 `.nsd`는 내보내기로, 추천 · 2번 `.nsd`가 원래 파일), Q3 이름 칸(1번 셋 모두 Method 헤더, 추천 · 2번 program은 헤더 없음), Q4 Try(1번 표지 블록으로 폄, 추천 · 2번 try 본문만 · 3번 열지 않음), Q5 다이어그램 여럿(1번 지금 다이어그램 하나, 추천 · 2번 zip) | https://claude.ai/artifact/2DB6iVF6axGFSnyBdauafM | `diary/assets/2026-12-05-nsd-import-export-study.html` |
| M109 | Try 블록 (2026-12-05, 결정함: Q1 1번 · Q1-가 다 · Q2 2번 · Q2-가 1번 · Q3 1번 · Q4 1번 · Q5 라 장미빛) | M108 Q4에 메인테이너가 "Try를 만듭시다."라고 답해 예외 처리 블록을 새로 만드는 안: Structorizer의 Try(catch 하나, 빈 finally는 숨김, 표준 밖)를 조사, Q1 모양(1번 머리 띠 셋과 왼쪽 띠, 추천 · 2번 try를 점선으로 · 3번 가로 칸), Q1-가 띠와 왼쪽 띠의 이음(가 띠마다 선 · 나 구역마다 ㄱ자, 추천 · 다 왼쪽 띠 하나), Q2-가 catch가 여럿일 때 `.nsd`로(1번 겹친 Try, 추천 · 2번 첫 catch만), Q2 catch의 수(1번 하나, 추천 · 2번 여럿), Q3 finally가 없을 때(1번 있어도 없어도, 추천 · 2번 늘 있음 · 3번 비면 숨김), Q4 키 · 툴바(1번 `a` `y`, 툴바에는 넣지 않음, 추천 · 2번 툴바에도), 확인만 C1 ~ C5(글은 예외 변수, 고정 낱말은 영어, 감싸기 · 풀기, 던지기는 탈출, 형식 버전 3), 구현하며 나온 Q5 색(가 라벤더 · 나 분기 색 · 다 반복 색 · 라 새 색 장미빛) | https://claude.ai/artifact/JxnWy846Gyj1JZwhKk9Shc | `diary/assets/2026-12-05-try-block-study.html` |
| M110 | 배포 단위와 패키지 (2026-12-10, 결정함: Q1 1번 · Q2 1번 → [[01-architecture#4. 구성 요소]]) | [[01-architecture#4. 구성 요소]]에 넣을 포함 관계 그림: 어느 배포 단위(웹, Obsidian 플러그인, Claude skill, 계획된 데스크톱 · Confluence · IDE 플러그인)가 어느 패키지(`fonts` · `core` · `editor`)를 번들하는지. Q1 모양: 1번 꽃잎(Euler), 2번 띠 × 기둥(추천). Q2 둘 곳: 1번 4장 머리 `src/` 그림 뒤(추천), 2번 4.1 맨 앞, 3번 7장. 정함(메인테이너, 2026-12-10): Q1 1번, 꽃잎에 매이지 않고 보기 좋게 다시 그림(모든 배포 단위가 같은 모양인 Euler 다이어그램) · Q2 1번 | https://claude.ai/artifact/BPDouL4i8xEEjqozJ8RiM4 | `diary/assets/2026-12-10-deploy-units-packages-study.html` |
| M111 | 공유 링크의 편집 안내 (2026-12-10, 결정함: Q1 C · Q2 1 · Q3 2) | 공유 링크로 연 보기 모드가 그림 링크로만 읽히는 문제(메인테이너: "'편집하기' 버튼이 있지만 잘 안 보이거든요"). 만져 볼 수 있는 화면 넷: A 지금, B 막대의 문구 · 버튼만 강화, C B + 열 때 안내 카드(추천), E 편집 화면을 흐리게 + 띠. Q2 편집을 시도할 때 그 자리에 "편집하기" 말풍선(추천) / 막대의 알림, Q3 문구 셋. 정함(메인테이너, 2026-12-10) → [[ux-decisions#SH7. 공유 링크가 편집기로 보이게\|SH7]], 구현함 | https://claude.ai/artifact/MLAdrkKMf5gzwxQHrUPRCo | `diary/assets/2026-12-10-share-edit-hint-study.html` |
| M112 | 편집 안내 카드의 자리 (2026-12-10, 결정함: D) | M111(SH7)의 안내 카드가 세로로 긴 창에서 다이어그램과 편집하기 모두에서 멀리 아래에 뜨는 문제(메인테이너: "팝업위치가 이상해요"). 창 모양(넓은 창 · 세로로 긴 창 · 휴대폰)과 다이어그램 크기를 바꿔 가며 보는 네 자리: A 아래 가운데(지금), B 편집하기 버튼 바로 아래(추천), C 다이어그램 바로 아래, D 위 가운데. 정함(메인테이너, 2026-12-10): D → [[ux-decisions#SH7. 공유 링크가 편집기로 보이게\|SH7]], 구현함 | https://claude.ai/artifact/Di49xsTSipKqA4M8ZVoXwY | `diary/assets/2026-12-10-share-hint-position-study.html` |
| M117 | 다이어그램의 우클릭 메뉴 (2026-12-26, 결정함: Q1 D · Q2 ~ Q4 1번 · Q5 2번) | 메인테이너: "마우스 우클릭 메뉴가 되게 장황하면서도 그 블록을 삽입하는 기능이 제일 많이 쓸 것 같은데 … 한참 중간에 밑에 있고". 진짜 편집기에 메뉴만 바꿔 끼워 우클릭해 써 보고, 삽입까지의 시간과 마우스 이동을 잰다. 지금 메뉴의 실측(블록에서 22줄, 삽입은 11 · 12번째 줄), UX 이론과 다른 도구의 선례. 물음: Q1 모양(A 아이콘 + 이름 5×2 추천, B 아이콘만, C 세 칸씩, D 떠 있는 띠), Q2 위에 삽입 · 감싸기(1 전환 단추 추천, 2 하위 메뉴), Q3 지금 할 수 없는 항목(1 숨김 추천, 2 비활성), Q4 빈 캔버스(1 새 다이어그램 · 붙여넣기를 맨 위에 추천, 2 지금 그대로). 정함(메인테이너, 2026-12-26) → [[ux-decisions#CM2. 컨텍스트 메뉴에 블록 아이콘의 띠\|CM2]]. 둘째 판에서 더함: Q5 띠의 아이콘을 끌어 놓기(1 띠를 벗어나면 시작 추천, 2 4px부터, 3 클릭만) | https://claude.ai/artifact/R1Dfc4ktnMu4rEj9g6QA6f | `diary/assets/2026-12-26-context-menu-study.html` (소스와 빌드 `diary/assets/2026-12-26-context-menu-study-src/`) |
| M119 | 팝업 메뉴의 블록 아이콘과 이동 키 (2026-12-26, 결정함: Q1 ~ Q3 모두 1번, 순서는 툴바대로 → [[ux-decisions#MI1. 팝업 메뉴의 블록 아이콘과 순서\|MI1]] · [[ux-decisions#MI2. 모든 팝업 메뉴의 이동 키\|MI2]]) | 메인테이너: "팝업 메뉴에 나오는 블럭 관련된 부분들은 앞에 블럭 아이콘 붙여주는 거 요걸 원칙으로". 키 힌트의 모양을 `j` `k` · 화살표로 줄을 옮겨 보며 비교하고, 팝업 메뉴 전부의 아이콘 · 이동 키를 표로 셈. 물음: Q1 키 힌트에서 아이콘의 자리(1 글자 · 아이콘 · 이름 추천, 2 아이콘 · 글자 · 이름, 3 아이콘 · 이름 · 글자), Q2 키 힌트에서 `h` `l` `←` `→`(1 아무 일도 하지 않음 추천, 2 닫기 · 실행, 3 지금처럼 닫음), Q3 커맨드 팔레트의 아이콘(1 붙임 추천, 2 붙이지 않음) | https://claude.ai/artifact/Wb51QyGqzgVArvo7uxJEMK | `diary/assets/2026-12-26-popup-menu-icons-keys-study.html` |
| M121 | 다이어그램의 폭과 자리를 키로 (2026-12-26, 결정함: Q1 ~ Q3 모두 1번 → [[ux-decisions#WK1. 폭과 수동 배치를 키로\|WK1]]) | [[ux-decisions#UM2. 문서와 코드를 대조하며 나온 물음 여덟\|UM2]]의 I13. 작은 캔버스에서 눌러 봄. Q1 폭을 좁히고 넓히는 키: 1번 `<` `>`(추천), 2번 `Alt`+`Shift`+`←` `→`, 3번 키 없이 숫자로 "폭 정하기…". Q2 처음 수동 배치로: 1번 "수동 배치로" 명령 뒤 이미 있는 `Alt`+방향키(추천), 2번 `Ctrl`+`Alt`+방향키로 바로. Q3 헤더 없는 다이어그램 옮기기: 1번 본문 전부를 선택하고 `Alt`+방향키(추천), 2번 그대로 | https://claude.ai/artifact/NsgLtj8F5Cb2y1HksHJdxz | `diary/assets/2026-12-26-width-and-place-keys-study.html` |

## 기술 스파이크

재어 보거나 돌려 본 실험. 기술을 고르는 시안에 함께 든 실험(예: M22)은 그 주제의 표에 있습니다.

| ID | 무엇 | 무엇을 다루나 | 주소 | 저장소의 사본 |
| --- | --- | --- | --- | --- |
| M12 | 글자 폭 스파이크 (2026-10-13, 결정함: 글꼴 번들 · F1 2번 → [[0026-bundled-font-metrics\|ADR-0026]]. 답을 기다림: Firefox에서 열어 보기) | 같은 글자가 브라우저마다 같은 폭으로 재어지는지 재어 본 페이지 | https://claude.ai/artifact/FNoS6pjV1zjieBgMwN8HxT | `diary/assets/2026-10-13-text-width-spike.html` (만드는 스크립트 `…-spike-build.py`, 재는 스크립트 `…-spike-measure.mjs`) |
| M39 | 레이아웃 속도 스파이크 (2026-10-25, 결과: 블록 500개 중앙값 약 10ms → 증분 레이아웃 없이 전체를 다시 셈 → [[02-layout#4. 성능]]) | 레이아웃 설계의 두 단계와 장면 → SVG 글자를 그대로 돌려 블록 500 · 1000 · 2000개의 시간을 잼(늘 문서 전체를 다시 셈) | https://claude.ai/artifact/SRbqzTEA12ZVKc61YcKCXd | `diary/assets/2026-10-25-layout-perf-spike.html` |

페이지가 없는 스파이크:

- **M15** Obsidian에서 `.ns.svg`만 가로채는 스파이크(2026-10-10)는 페이지가 아니라 플러그인 코드입니다: `diary/assets/2026-10-10-obsidian-spike-main.js`
- **M16** 글꼴 추리기 스파이크(2026-10-13)는 Node 스크립트입니다: `diary/assets/2026-10-13-font-subset-spike.mjs`

## 계획 · 문서 · 일하는 방식

MVP의 범위와 출시 단계, 문제를 받는 곳, 결정 기록과 설계 문서의 짜임.

| ID | 무엇 | 무엇을 다루나 | 주소 | 저장소의 사본 |
| --- | --- | --- | --- | --- |
| M14 | UX 문서 구조 시안 (2026-10-17, 결정함: S 1번 목적별 다섯) | `docs/02-ux-design`의 세 문서가 생긴 내력과 문제, 나누는 안 셋 | https://claude.ai/artifact/KWD4NzTgixXj7bdkhFiU3D | `diary/assets/2026-10-17-ux-docs-structure-study.html` |
| M21 | 결정 기록 나누기 시안 (2026-10-17, 결정함: DR1 · DR2 · DR3 모두 1번 → [[dr-0001-split-decision-records\|DR-0001]]) | ADR은 아키텍처만 남기고 다른 결정을 같은 구조의 기록으로 나누는 법: 이름과 자리, 옮기는 ADR의 번호, 애매한 넷 | https://claude.ai/artifact/6rrnQ2NBf5kWYXkJkrC6kM | `diary/assets/2026-10-17-decision-records-study.html` |
| M25 | 결정을 한곳에 (2026-10-18, 결정함: D1 1번 → [[dr-0012-decisions-in-atelier\|DR-0012]]) | 결정 기록이 흩어진 곳(ADR, DR, UX 결정 기록, 규칙 문서의 꼬리표)과, 작은 UX 결정까지 한곳에 모으는 안 셋 | https://claude.ai/artifact/RjNNgjKPdLuKV2a6P4YJT2 | `diary/assets/2026-10-18-decision-place-study.html` |
| M26 | 유즈케이스 형식 시안 (2026-10-22, 결정함: 4번 1과 2를 섞기(처음에 1번을 골랐다가 바꿈) → [[dr-0014-light-use-cases\|DR-0014]]) | 같은 유즈케이스(UC-07 노트에 다이어그램을 넣어 보인다)를 가벼운 유즈케이스, 자세한 유즈케이스(Cockburn), 사용자 스토리로 나란히 쓰고 견줌. 자세한 형식에서 드러난 요구사항의 빈 곳 넷 | https://claude.ai/artifact/WK5QVcxxd27tEKEYs8uwYF | `diary/assets/2026-10-22-use-case-forms-study.html` |
| M27 | 인터페이스 그림 배치 시안 (2026-10-22, 결정함: 1번 셸을 오른쪽으로, 상자 안의 괄호 글도 고침 → [[01-architecture#4.2 editor와 셸의 인터페이스]]) | 아키텍처 개요 3.2의 editor · 셸 인터페이스 그림에서 «use» 선이 엇갈리는 까닭과 고치는 안 셋(셸을 오른쪽으로, 두 그림으로 나누기, 롤리팝 표기). 사이트와 같은 Mermaid 11.4.0으로 그림 | https://claude.ai/artifact/QnzvMvs5Xxft9jHRz6zWQG | `diary/assets/2026-10-22-interface-diagram-study.html` |
| M28 | MVP 범위 시안 (2026-10-25, 결정함: S1 2번 매일 쓰는 편집까지 · S2 1번 기능의 우선순위 → [[dr-0015-mvp-scope\|DR-0015]]) | MVP에 무엇을 넣을지 세 안(`P0`만, 매일 쓰는 편집까지, 프로토타입만큼)에 같은 순서도를 그려 견줌. 우선순위 태그가 무엇의 순서인지(요구사항 다시 짜기 Q22) | https://claude.ai/artifact/ARpRsevwFLvMMYQnxxQSEz | `diary/assets/2026-10-25-mvp-scope-study.html` |
| M31 | 문서 지도 시안 (2026-10-25, 결정함: D1 1번 흐름 그림 + 폴더별 표 → [[docs/README#문서 지도\|문서 지도]]) | 설계 문서 색인의 문서 지도를 세 모양(흐름 그림 + 폴더별 표, 폴더 나무, 모든 문서를 그림 하나에)으로 실제 문서 내용을 넣어 견줌 | https://claude.ai/artifact/9vKu5rgSfoERH5zx2wYqST | `diary/assets/2026-10-25-docs-map-study.html` |
| M47 | MVP 다음의 단계 (2026-11-02, 결정함: S1 1번 MVP → 베타 → 1.0, S2 3번 웹 1.0부터(추천은 2번), S3 2번 베타 동안 BRAT, S4 3번 웹의 P1 모두(추천은 2번), S5 1번 SemVer → [[dr-0018-release-stages\|DR-0018]]) | S1 단계의 틀(MVP → 베타 → 1.0 · MVP → 1.0 · 알파 · RC까지), S2 파일이 열린다고 약속하는 때(MVP · 베타 · 1.0부터), S3 Obsidian을 시작하는 때(베타 전 · 베타 동안 BRAT · 1.0 뒤), S4 웹 1.0의 기능(MVP 그대로 · 미룬 편집까지 · 웹 P1 모두), S5 버전 번호(SemVer · CalVer · 이름만). 띠 그림 | https://claude.ai/artifact/UR5XBcsn55ZpgMAZZeqvFN | `diary/assets/2026-11-02-release-stages-study.html` |
| M50 | 비공개 문제 알리기 (2026-11-02, 결정함: P1 1번 전용 이메일. 보이는 주소 `report@ariadnensd.com`, 받는 곳은 새 Gmail → [[dr-0021-domain-and-front-page\|DR-0021]]) | P1 받는 곳(전용 이메일 · Google 설문지 · 둘 다) | https://claude.ai/artifact/KLE5ECAE8ZT37PkasQwcLa | `diary/assets/2026-11-02-private-report-study.html` |
| M94 | 아뜰리에 폴더 구성 (2026-11-29) | `atelier/` 맨 위의 낱개 문서를 어디에 둘지 다섯 안. **정함(메인테이너, 2026-11-29): 4안** — 계속 쌓이는 기록은 `records/`, 끝난 문서는 `archive/`, 프로토타입의 상태는 `spikes/`. 같은 날 메인테이너가 직접 번호 붙은 폴더로 다시 옮김(→ [[atelier/README#구성\|아뜰리에의 구성]]) | https://claude.ai/artifact/6CtWvQSUcRm18XKnXQipEB | `diary/assets/2026-11-29-atelier-layout-study.html` |
| M95 | commit 규칙의 그림 (2026-11-29, 결정함: 2번) | [[0056-field-table-and-commit-defaults\|ADR-0056]]의 그림 2를 NS 차트로 바꿀지: 1번 갈래만(추천), 2번 `keep`을 If로 펼침, 3번 지금의 Mermaid flowchart. 정함(메인테이너, 2026-11-29): 2번 | https://claude.ai/artifact/TZpoSNSxnpB3AbpfTyFGHv | `diary/assets/2026-11-29-adr-0056-figure2-study.html` |
| M96 | 독일어 그림의 머리글 라벨 (2026-11-29, 결정함: 1번) | 헤더 모양 "제목처럼"의 라벨이 모든 언어에서 `Event` · `Method`인 것: 1번 독일어는 라벨과 새 헤더의 기본 이름을 Ereignis · Methode로(추천), 2번 라벨만, 3번 그대로. 지금의 한국어 그림을 참고로 함께. 정함(메인테이너, 2026-11-29): 1번, 구현함 | https://claude.ai/artifact/YAXAR22pg4P3JXqnZH2NqE | `diary/assets/2026-11-29-de-head-label-study.html` |
| M97 | 문서 사이트의 `docs/` 폴더 이름 (2026-12-02, 결정함: 2번 Design) | 탐색기에서 "문서"로 보이는 이름: 1번 요구사항과 설계(추천), 2번 Design, 3번 Specification, 4번 애플리케이션 문서. 보이는 이름만 바꾸는 것과 폴더 이름까지 바꾸는 것의 범위. 정함(메인테이너, 2026-12-02): 2번(추천은 1번), 폴더 이름 `docs/`는 그대로. 같은 때 `atelier/`의 보이는 이름 "아뜰리에"도 불어 `Atelier`로(메인테이너: "아뜰리에도 한글로 하지 말고 불어로 합시다.") | https://claude.ai/artifact/AJ8KJACTpDo2G5dEBmnheV | `diary/assets/2026-12-02-docs-folder-name-study.html` |
| M98 | 제어 블록이 끝일 때 그 뒤에 놓기 (2026-12-03, 결정함: 1번) | [[defects#BUG-23\|BUG-23]]. If · Case · While · For가 본문 · 분기의 마지막이라 아랫선이 겹친 곳에서 어느 끝에 놓을지: 1번 겹마다 8px, 아래로 갈수록 바깥(추천), 2번 가장 안쪽 제어 블록 하나만(DF1과 같게), 3번 맨 아래는 가장 바깥, 안쪽 끝 칸 없음, 4번 지금 그대로(키로만). 장면 넷. 정함(메인테이너, 2026-12-03): 1번 → [[ux-decisions#DE2. 아랫선이 겹친 끝에 놓기\|DE2]], 구현함 | https://claude.ai/artifact/8iwp2VYQHoQARdjr8jfitF | `diary/assets/2026-12-03-drop-after-last-control-study.html` |
| M99 | 마지막 블록이 빈 블록일 때 맨 끝에 놓기 (2026-12-03, 결정함: Q1 1번 · Q2 1번) | [[defects#BUG-24\|BUG-24]]. Q1 다이어그램 아래에 놓을 때 마지막 블록이 `∅`이면: 1번 `∅` 뒤에 넣고 남김, 본문이 `∅` 하나뿐이면 바꿈, 선택 없는 삽입 · 붙여넣기도 같게(추천), 2번 드롭만, 3번 지금 그대로(바꿈). Q2 "본문의 맨 끝" 히트 영역의 높이: 1번 카드의 아래 여백 전체 · 다이어그램 사이는 간격의 위 반(추천), 2번 간격 전체, 3번 지금 12px. 장면 다섯. 정함(메인테이너, 2026-12-03): Q1 1번 · Q2 1번 → [[ux-decisions#DE3. 마지막 블록이 빈 블록일 때의 맨 끝\|DE3]], 구현함 | https://claude.ai/artifact/GVWYeWAtochofk6doc84oP | `diary/assets/2026-12-03-drop-after-empty-end-study.html` |
| M100 | 빈 블록 위의 겹 (2026-12-03, 결정함: 1번) | [[ux-decisions#DE2. 아랫선이 겹친 끝에 놓기\|DE2]]의 쓰임새(drag-video 회의실이 찾음): `∅` 글자를 겨누어도 제어 블록 뒤로 들어감. Q1 `∅` 위의 "뒤" 칸: 1번 아래 8px 하나만, 가장 안쪽 제어 블록의 뒤(추천), 2번 겹 없음(전체 바꾸기), 3번 지금 그대로. 정함(메인테이너, 2026-12-03): 1번 → [[ux-decisions#DE4. 빈 블록 위의 겹은 아래 8px 하나\|DE4]], [[defects#BUG-25\|BUG-25]], 구현함 | https://claude.ai/artifact/DdQ6vfh8kWJh6GBjaR9ft8 | `diary/assets/2026-12-03-drop-on-empty-ends-study.html` |
| M101 | 키보드로 되는 자리는 드롭으로도 (2026-12-03, 결정함: Q1 1번 · Q2 1번 · Q3 1번, C1 ~ C3 추천대로) | 기준: 키 · 우클릭 메뉴로 삽입 · 붙여넣기 · 이동이 되는 자리는 드롭으로도 되어야 함. 84개 예시 다이어그램의 802가지 키 · 메뉴 결과와 1,615개 드롭 구역을 비교한 구멍: Q1 분기의 좌우에 새 분기, Q2 접힌 줄에 놓기, Q3 다른 블록과 함께 있는 ∅의 곁, 확인만 C1 접기 영역의 끝과 제어 블록의 끝이 겹친 곳 · C2 접기 영역의 가장자리 블록을 영역 밖으로. 정함(메인테이너, 2026-12-04, 모두 추천대로) → [[ux-decisions#DP1. 키보드로 되는 자리는 드롭으로도\|DP1]], [[ux-decisions#BL6. 분기 라벨의 가장자리에 놓기\|BL6]], [[ux-decisions#DF5. 접힌 줄에 놓으면 넣고 편다\|DF5]], [[ux-decisions#DE5. 제어 블록 안의 빈 블록 곁은 키로만\|DE5]], [[ux-decisions#DE6. 접기 영역의 끝도 겹에 쌓는다\|DE6]], [[ux-decisions#DF6. 접기 영역의 가장자리 블록을 끌어 영역 밖으로\|DF6]], [[ux-decisions#DE7. 본문의 맨 앞도 빈 블록을 남긴다\|DE7]], 구현함 | https://claude.ai/artifact/SdgaejsX8F6nB3LZiN199m | `diary/assets/2026-12-03-drop-parity-study.html` |
| M103 | 마우스판 동영상의 장면 계획 (2026-12-04, Q2 우클릭 · Q4 1번, Q1은 For · While 통합 뒤, Q3은 단축 방법 Q5로, Q5 2번 빈 곳에 끌어 놓기) | 마우스판 힙 정렬 동영상을 드래그 위주로 다시 찍기 전의 계획: 이번 판이 지킬 것(메뉴는 다른 방법이 없을 때만), 메뉴 없이는 못 하는 조작, Q1 For를 무엇으로 · Q2 heap_sort 헤더 · Q3 꼭 필요한 메뉴는 어느 것 · Q4 키보드판도 무한 반복 · 탈출로, 장면 표와 메뉴 셈 | https://claude.ai/artifact/NhthHpUJyqPeofPZZkJt4x | `diary/assets/2026-12-04-mouse-video-plan.html` |

## 공개와 사본

- **시안과 스파이크 페이지는 CC BY 4.0입니다**(프로토타입은 Apache-2.0). 페이지마다 맨 아래에 안내가 있습니다 → [[dr-0010-study-pages-cc-by|DR-0010]]. 안내는 `diary/assets/2026-10-14-add-license-note.py`로 넣습니다. 새 시안을 만들면 이 스크립트를 한 번 돌립니다. claude.ai의 열두 페이지도 2026-10-14에 안내가 든 판으로 다시 올렸습니다.
- **방문자에게는 claude.ai의 공개 링크로 보여 줍니다**(2026-10-14, 메인테이너: ""나"로 합시다"). 페이지마다 메인테이너가 Share 메뉴에서 "링크를 가진 누구나"로 바꿉니다. Claude는 공유 설정을 바꿀 수 없습니다. 견준 다른 길은 GitHub Pages였습니다.
- 공개한 페이지는 Claude가 새 판을 올리는 순간 방문자에게도 보입니다. 고치는 도중의 판도 보입니다. 새 판을 올려도 공개는 유지됩니다(2026-10-14에 게시 결과로 확인).
- 2026-10-14에 메인테이너가 그때까지의 시안을 공개로 바꿨습니다("시안들은 이미 공개로 바꿨습니다"). 저장소 맨 위 `README.md`에는 프로토타입의 주소와 이 문서의 링크만 둡니다(2026-10-14, 대문이 길어져서 목록을 이리로 모음). 새 페이지를 만들면 Claude가 "공개로 바꿔 주세요"라고 알리고 이 표에 줄을 더합니다.
- Claude는 공개 여부를 **확인**할 수는 있습니다: 페이지를 읽거나(맨 위에 "shared with anyone with the link") 다시 올린 결과에 나옵니다. 2026-10-25에 M17 · M18 · M28 · M29 · M30이 모두 공개인 것을 확인했습니다(status의 할 일은 기록이 늦은 것이었음).
- 저장소의 사본은 브라우저로 직접 열어도 됩니다. 스파이크 페이지를 만들고 재는 스크립트도 같은 폴더(`diary/assets/`)에 있습니다.
