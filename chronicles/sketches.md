---
title: 시안 둘러보기
tags:
  - diary
updated: 2026-12-15
---

# 시안 둘러보기

AriadneNSD의 모습과 조작은 대부분 **시안**으로 정했습니다. 말로 비교하기 어려운 물음이 나오면 Claude가 안 몇 개를 실제 그림이나 눌러 볼 수 있는 화면으로 만들어 한 페이지에 나란히 놓고, 메인테이너가 그 페이지를 보고 골랐습니다. 될지 모르는 기술은 **스파이크**로 먼저 재어 보았고, 요구사항이 맞는지는 버릴 **프로토타입**으로 써 보았습니다. 2026년 10월부터 이렇게 만든 페이지가 M01부터 M115까지 백 개를 넘습니다.

이 글은 그 페이지들을 분야별로 묶어, 무엇을 고민했는지와 먼저 볼 만한 페이지를 소개합니다. 모든 페이지의 목록은 [[atelier/03-sketchbook/README|스케치북]]에 있습니다.

> [!tip] 시안 페이지를 읽는 법
> - 물음마다 `Q1`, `W1`처럼 이름이 있고, 그 아래 1번, 2번, 3번 안이 나란히 그려져 있습니다. ★나 "추천"은 Claude가 권한 안입니다.
> - 메인테이너는 대개 추천을 받아들였지만, 다르게 고르거나 처음 고른 것을 나중에 바꾼 일도 있습니다. 아래에 그런 페이지도 골라 두었습니다.
> - 고른 결과는 결정 기록(조작과 모습의 작은 결정은 [[ux-decisions|UX 결정]], 그 밖은 [[atelier/02-decision-record/README|DR]], 코드 구조 · 파일 형식 · 기술 선택은 [[atelier/01-architecture-decision-record/README|ADR]])에 남기고, 시안 페이지는 고른 과정을 보여 주는 자리로 둡니다.

> [!info] 링크
> - **페이지**는 claude.ai에 공개한 시안입니다. 로그인하지 않아도 열립니다.
> - **사본**은 저장소에 둔 같은 페이지의 HTML 파일입니다. 사이트에서 누르면 GitHub의 파일 화면으로 가므로, 내려받아 브라우저로 열어 보세요. 시안과 스파이크 페이지는 CC BY 4.0입니다(프로토타입은 Apache-2.0, → [[dr-0010-study-pages-cc-by|DR-0010]]).

## 먼저 써 보기: 프로토타입

- **M01 프로토타입**: 요구사항을 다 쓰기 전에, 적은 요구사항이 맞는지 직접 눌러 보려고 만든 편집기입니다. 블록을 넣고, 감싸고, 접어 볼 수 있습니다. 제품의 코드가 아니라 버릴 코드였고, 여기서 써 보며 나온 물음들이 뒤의 시안이 되었습니다. 처음 온 분은 여기서 시작하세요.
  [페이지](https://claude.ai/artifact/RuUjpc7YmCcbJXAdCeQiRG) · [[2026-10-10-ns-prototype.html|사본]] · 판과 리뷰의 기록 [[prototype]]

## 그림의 모양: 블록 · 색 · 글꼴 · 로고

NS 차트는 1970년대에 나온 표기라 블록마다 정해진 모양이 있지만, 화면에서 편집할 때는 정해지지 않은 것이 많습니다. If 머리의 빗금과 글자가 겹치면 넓힐지 높일지, 긴 글자는 줄을 바꿀지, 접기 영역과 선택 표시는 무슨 색으로 구분할지 같은 것입니다. 한글과 영문, 숫자가 섞인 글자를 어느 브라우저에서나 같은 폭으로 보이게 하는 것도 이 분야의 일이었습니다.

- **M33 For 블록 → M104 For와 While을 한 블록으로**: 10월에는 For(횟수 반복)를 While과 같은 모양으로 그리고 넣는 키만 따로 두기로 했습니다(M33). 12월에 드래그 앤 드롭 동영상을 준비하다가 모양이 같은 블록을 둘로 둘 까닭이 있느냐는 물음이 나와, 모델과 파일 형식에서도 For를 빼고 옛 파일의 For는 While로 읽기로 했습니다(M104). 한 번 정한 것을 다시 연 과정을 두 페이지로 따라가 볼 수 있습니다.
  M33 [페이지](https://claude.ai/artifact/TCXa7uViaEfsfVMAQJ8BkB) · [[2026-10-25-for-block-study.html|사본]] · M104 [페이지](https://claude.ai/artifact/End2B5SSjdZGxJdK8jsvBJ) · [[2026-12-04-for-while-merge-study.html|사본]] → [[ux-decisions#FB1. For 블록의 모양|FB1]], [[0057-merge-for-into-while|ADR-0057]]
- **M79 무한 반복 블록**: 표준(DIN 66261)의 그림을 함께 놓고, 표준 그대로의 빈 띠, ∞ 기호를 더한 모양, While 모양에 "무한 반복"이라고 적은 모양을 비교했습니다. 표준 그대로를 골랐습니다.
  [페이지](https://claude.ai/artifact/G3TYprDPbqavA6oEHERrK8) · [[2026-11-28-endless-loop-study.html|사본]] → [[ux-decisions#EL1. 무한 반복 블록|EL1]]
- **M19 접기 영역 색**: 펼친 접기 영역의 테두리 색 후보를 선택 표시와 함께 놓고 비교했습니다. 처음에는 녹색을 골랐다가, 접기 영역은 파랑으로 두고 선택 표시를 주황으로 바꾸는 쪽으로 다시 정했습니다. 둘 다 파랑이면 선택한 블록의 테두리가 저장되는 테두리처럼 보이기 때문입니다.
  [페이지](https://claude.ai/artifact/R6G68CKoUa8aKsj8rhsRW9) · [[2026-10-17-fold-color-study.html|사본]] → [[ux-decisions#4.1 호출 블록 펴 보기 (R6)|Q15]]
- **M29 번들 글꼴**: 블록 글꼴 후보 다섯(IBM Plex Sans KR, Pretendard, Noto Sans KR, 나눔고딕, D2Coding)으로 같은 다이어그램을 그리고, 헷갈리기 쉬운 글자와 앱에 실을 때의 파일 크기를 비교했습니다. D2Coding을 골랐습니다.
  [페이지](https://claude.ai/artifact/RBs7U8Jb3e4gCB6VKe8EqR) · [[2026-10-25-font-candidates-study.html|사본]] → [[0034-default-block-font|ADR-0034]]
- **M04 로고**: 그림 로고의 여러 안과 문자 로고의 글자 모양입니다. 로고가 된 크노소스 벽화의 여인도 이 페이지의 안 가운데 하나입니다. 이름에 얽힌 이야기는 [[name-story]]에 있습니다.
  [페이지](https://claude.ai/artifact/JZBq5xrGFdfhQzcRNgmiyD) · [[2026-10-10-logo-concepts.html|사본]] → [[dr-0006-logo|DR-0006]], [[logo-source]]

## 조작: 원칙 · 호출 블록 · 드래그 앤 드롭 · 화면

편집기는 키보드로도, 마우스로도 같은 일을 할 수 있어야 합니다. 조작 하나하나를 정하다 보니 규칙이 수십 개로 늘었고, 그 규칙들이 서로 어긋나지 않는지, 하나의 원칙으로 설명되는지를 다시 묻게 되었습니다. 이 분야의 시안은 그 원칙을 세운 과정과, 원칙을 화면 하나하나에 적용한 결과입니다.

- **M87 조작 규칙의 원칙 점검 → M89 조작의 대원칙 검토**: 그때까지 정한 조작 규칙을 원칙 후보에 하나씩 이어 보고(M87), 원칙 열 개의 높이가 서로 다르다는 것을 짚은 뒤 제품의 약속 한 문장과 대원칙 다섯으로 다시 세웠습니다(M89): ① 구조를 말하면 그림이 따라온다 ② 보이는 대로 다룬다 ③ 고르고, 명령한다 ④ 손에 익은 대로 ⑤ 멈춰 세우지 않는다. 원칙끼리 부딪힌 경우는 판례처럼 적어 두기로 했습니다.
  M87 [페이지](https://claude.ai/artifact/KGGZjKgapKTnDW6aXruM5J) · [[2026-11-28-ux-principles-audit.html|사본]] · M89 [페이지](https://claude.ai/artifact/Uy72R6mSrrEaRuaGJyfYCX) · [[2026-11-28-grand-principles-study.html|사본]] → [[dr-0025-five-grand-principles|DR-0025]]
- **M101 키보드로 되는 자리는 드롭으로도**: 기준 하나를 세우고 기계적으로 검사한 페이지입니다. 예시 다이어그램 84개에서 키와 메뉴로 낼 수 있는 결과 802가지와 드롭 구역 1,615개를 비교해, 드롭으로는 갈 수 없는 자리를 찾아냈습니다.
  [페이지](https://claude.ai/artifact/SdgaejsX8F6nB3LZiN199m) · [[2026-12-03-drop-parity-study.html|사본]] → [[ux-decisions#DP1. 키보드로 되는 자리는 드롭으로도|DP1]]
- **M59 펴 보인 호출 블록 → M60 그 테두리**: 다른 다이어그램을 부르는 호출 블록을 그 자리에 펴 보일 때의 모습입니다. M59에서 Claude가 네 안을 그렸지만, 메인테이너가 "호출블록 펼치기는 접기영역 펼치기에서 선과 띠 색상만 보라색 계열로 해주세요."라는 한 문장으로 방향을 바꿨고, M60은 그 안을 어두운 화면 · 고대비 · 흑백 인쇄에서 확인한 페이지입니다.
  M59 [페이지](https://claude.ai/artifact/KTe26Cy95dmanC62gL7xSx) · [[2026-11-17-call-peek-study.html|사본]] · M60 [페이지](https://claude.ai/artifact/Gwz1JEezrZMY9w2pYKYNi6) · [[2026-11-18-call-peek-frame-study.html|사본]] → [[ux-decisions#4.1 호출 블록 펴 보기 (R6)|Q15]]
- **M111 공유 링크의 편집 안내**: 공유 링크로 연 다이어그램이 그림으로만 보여 "편집하기"를 누를 수 있다는 것이 잘 드러나지 않던 문제입니다. 네 가지 화면을 페이지 안에서 직접 눌러 보며 비교할 수 있습니다.
  [페이지](https://claude.ai/artifact/MLAdrkKMf5gzwxQHrUPRCo) · [[2026-12-10-share-edit-hint-study.html|사본]] → [[ux-decisions#SH7. 공유 링크가 편집기로 보이게|SH7]]

## 밖에서 보이는 것: 사용법 · 소개 · AI

제품을 어떻게 설명하고 보여 줄지도 시안으로 골랐습니다. NS 차트가 플로차트와 어떻게 다른지 보여 주는 비교, 그리고 ChatGPT나 Claude 같은 AI가 AriadneNSD의 다이어그램을 그리고 읽게 하는 안내서가 이 분야에 있습니다.

- **M72 예제: NS 차트와 플로차트**: 앱의 예제 열 개를 NS 차트와 플로차트(ISO 5807 기호)로 나란히 그리고 블록 · 도형 · 화살표의 수와 그림의 크기를 비교했습니다. 무엇을 정하려는 시안이 아니라, NS 차트를 처음 보는 사람에게 차이를 보여 주려는 페이지입니다.
  [페이지](https://claude.ai/artifact/5nPfDniQytbeZvtJMdLwEo) · [[2026-11-22-example-flowcharts.html|사본]]
- **M56 LLM · 에이전트 안내서**: 다른 AI가 사용자에게 AriadneNSD의 공유 링크를 만들어 주고, 사용자가 준 링크를 읽을 수 있게 하는 안내서 `/llms.txt`의 초안입니다. 안내서만 준 Claude 모델 셋(haiku · sonnet · opus)에게 다이어그램을 그리게 해 23번의 결과를 앱의 파서로 검사했습니다.
  [페이지](https://claude.ai/artifact/RruS69wvMC5iyCkoWW6Erm) · [[2026-11-09-llm-guide-study.html|사본]] → [[ux-decisions#2026-11-10 LLM · 에이전트 안내서 (M56, 메인테이너가 추천안을 받아들임)|LG1 ~ LG7]]

## 보이지 않는 곳: 아키텍처 · 스파이크 · 일하는 방식

코드의 구조와 기술 선택, 그리고 일하는 방식도 같은 방법으로 정했습니다. 화면에 보이지 않는 결정이라도 안마다 실제 코드를 짜 보거나 재어 보면 비교할 수 있습니다.

- **M22 UI 프레임워크**: 같은 툴바를 프레임워크 없이, Svelte, React, Preact로 각각 짜서 빌드한 크기와 코드를 비교했습니다. React를 골랐고, 배포 대상마다 메뉴를 그리는 쪽이 편집기의 명령 목록을 받아 쓰는 구조도 이때 정했습니다.
  [페이지](https://claude.ai/artifact/1gXCQSyoSnPcTP3ro64d5Z) · [[2026-10-18-ui-framework-study.html|사본]] → [[0010-ui-framework|ADR-0010]], [[0033-command-list-for-shells|ADR-0033]]
- **M12 글자 폭 스파이크**: 블록의 폭은 글자의 폭으로 정해지는데, 같은 글자가 브라우저와 OS마다 같은 폭으로 측정되는지 재어 본 페이지입니다. 환경마다 조금씩 달라, 글꼴을 앱에 함께 싣고 폭을 브라우저에 측정시키지 않고 글꼴 메트릭으로 계산하기로 했습니다.
  [페이지](https://claude.ai/artifact/FNoS6pjV1zjieBgMwN8HxT) · [[2026-10-13-text-width-spike.html|사본]] → [[0026-bundled-font-metrics|ADR-0026]]
- **M39 레이아웃 속도 스파이크**: 블록 500 · 1000 · 2000개의 다이어그램을 그리는 데 걸리는 시간을 쟀습니다. 500개에서 중앙값 약 10ms라, 바뀐 곳만 다시 계산하는 복잡한 방법 없이 늘 문서 전체를 다시 계산하기로 했습니다.
  [페이지](https://claude.ai/artifact/SRbqzTEA12ZVKc61YcKCXd) · [[2026-10-25-layout-perf-spike.html|사본]]
- **M28 MVP 범위**: 첫 출시에 무엇을 넣을지 세 안(가장 중요한 기능만, 매일 쓰는 편집까지, 프로토타입만큼)에 같은 순서도를 그려 비교했습니다. "매일 쓰는 편집까지"를 골랐습니다.
  [페이지](https://claude.ai/artifact/ARpRsevwFLvMMYQnxxQSEz) · [[2026-10-25-mvp-scope-study.html|사본]] → [[dr-0015-mvp-scope|DR-0015]]
- **M106 일하는 곳을 클라우드로**: 메인테이너의 PC에서 하던 일을 클라우드 세션으로 옮길 수 있는지 공식 문서로 확인하고, 어디까지 옮길지 세 안을 비교했습니다. 정한 일과 긴 일만 클라우드로 보내기로 했고, 이 글도 그렇게 클라우드 세션에서 썼습니다. 함께 일하는 방식 전체는 [[how-we-work]]에 있습니다.
  [페이지](https://claude.ai/artifact/JZLdPpuU3FJYiYPL4Eb9HC) · [[2026-12-05-cloud-work-options.html|사본]] → [[dr-0026-cloud-for-settled-work|DR-0026]]

## 더 보려면

[[atelier/03-sketchbook/README|스케치북]]에 모든 페이지가 분야별 표로 있습니다. 페이지마다 무엇을 다루는지, 무엇을 정했는지, 어느 결정 기록으로 이어지는지가 한 줄씩 적혀 있습니다.
