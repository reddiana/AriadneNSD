---
title: 시각 디자인
aliases:
  - 시각 디자인
tags:
  - design
  - ux
status: 초안
updated: 2026-12-30
---

# 시각 디자인

> [!abstract] 이 문서는
> **AriadneNSD가 어떻게 보이는가**를 정한 명세입니다. 원칙, 디자인 토큰(색 · 타이포그래피 · 치수), 블록의 해부도, 상태마다의 모습, 테마, 렌더링 규칙, 접근성 검증을 담습니다.
> - **입력:** [[01-requirements]]의 [[01-requirements#1. 핵심 원칙|핵심 원칙]](주 사용자는 실무의 설계 문서 작성자), [[01-requirements#3.3 레이아웃 · 렌더링|3.3 레이아웃 · 렌더링]], [[01-requirements#^r-fmt|R-FMT-08]], [[01-requirements#^r-nfr|R-NFR-05]], [[01-requirements#^r-nfr|R-NFR-07]]. 결정의 근거는 [[dr-0003-default-visual-style|DR-0003]](기본 스타일), [[0018-save-as-shown|ADR-0018]](화면 그대로 저장), [[0026-bundled-font-metrics|ADR-0026]](글꼴 번들)입니다.
> - **쌍이 되는 문서:** 사용자와 조작의 원칙은 [[01-ux-overview]], 무엇을 누르면 어떻게 되는지는 [[02-interaction-rules]], 질문과 결정은 [[ux-decisions]]에 있습니다. 이 문서는 그 규칙이 **어떤 모습으로** 보이는지를 담당합니다. 색 · 선 굵기 · 글자 크기의 값은 이 문서에만 적고, 다른 문서는 이 문서를 가리킵니다.
> - **이 문서를 쓰는 곳:** 렌더러의 테마 구조([[02-layout#3. SVG 렌더링]]), 편집기 화면([[03-editor]]), 배포 대상마다의 테마 연동([[04-obsidian-plugin#5. 테마 연동]]).
> - **지금 상태:** 초안입니다. 지금 코드가 이 문서를 따릅니다. 토큰은 이 문서의 이름 그대로 문서 레이어는 `src/packages/core/src/render/theme.ts`, 편집 레이어는 `src/packages/editor/src/dom/overlay.ts`에 있습니다. 명세와 코드가 다른 곳은 11장에 적습니다.

> [!info] 읽는 법
> - 바쁘면 **1장**(원칙), **7장**(상태 표), **10장**(접근성 검증)을 보세요.
> - 그림은 화면에서 찍거나 스크립트로 그린 것입니다: `src/apps/web/doc-shots/ux-design.spec.ts`(화면과 그림의 캡처, 앱에서 찍음. 다시 찍기 `pnpm --filter @ariadne-nsd/web doc-shots`), `diary/assets/2026-10-17-color-check.py`(대비 · 색각 · 명도 계산). 해부도는 SVG를 직접 수정합니다
> - **용어.**
> 	- **대비율**은 WCAG 2.2의 contrast ratio(상대 휘도의 비)입니다. 텍스트는 4.5:1(AA, 1.4.3), 뜻을 가진 선과 도형은 3:1(1.4.11)이 기준입니다.
> 	- **테마**는 그림의 색 묶음입니다. 문서마다 선택하고 파일과 함께 갑니다. 밝은 테마 · 어두운 테마 · 고대비 · 흑백 인쇄의 넷이 있습니다. **화면 색**은 툴바 · 캔버스 배경 같은 편집 화면의 색이고, 테마와 따로 갑니다(2장, 8장).
> 	- **토큰**은 값 대신 쓰는 이름입니다(<span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#5b77ad;border:1px solid #8888;vertical-align:-0.1em"></span> `line.structure` → <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#5b77ad;border:1px solid #8888;vertical-align:-0.1em"></span> `#5b77ad`). 코드와 문서는 값이 아니라 이름을 씁니다.

![[visual-design-code.png|500]]

*밝은 기본 테마로 그린 코드식 예제. Event 헤더, 처리, If, 펴진 접기 영역("센서 읽기"), 접힌 접기 영역("로그 남기기"), Do-While, 구문 강조.*

## 1. 원칙

이 제품의 그림은 화면의 장식이 아니라 **남는 문서**입니다. 주 사용자는 실무에서 설계 문서를 쓰는 사람이고, 그림은 코드 옆, 위키, PDF, 인쇄물에서 읽힙니다. 아래 여섯 원칙은 거기서 나오며, 서로 부딪치면 앞의 것이 이깁니다. 원칙마다 **어떻게 지키는지 확인하는 방법**을 붙였습니다.

### 원칙 1. 로직이 상자보다 먼저 읽힌다

NS 차트를 읽는 사람이 알고 싶은 것은 조건과 처리입니다. 블록의 배경은 흰 종이와 1.03 ~ 1.26:1밖에 벌어지지 않는 옅은 색으로 두고(가장 진한 배경인 펴 보기의 띠도 1.42:1), 블록 텍스트는 그 위에서 13.9:1 이상입니다. 그림에서 가장 진한 것은 항상 텍스트입니다.

- 근거: 종류별 진한 색(Scratch식)과 옅은 단색(EasyCODE식)을 같은 그림으로 비교했고, 진한 색은 "글자보다 상자가 먼저 보인다"는 이유로 떨어졌습니다 → [[dr-0003-default-visual-style|DR-0003]]
- 확인: 블록 배경 위의 <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#151a22;border:1px solid #8888;vertical-align:-0.1em"></span> `text.primary` 대비율이 그 배경과 종이의 대비율보다 열 배 이상 높은가(13.9 ÷ 1.26 ≈ 11). 보조 텍스트와 펴 보기의 띠는 이 확인에 넣지 않습니다(10.1절).

### 원칙 2. 뜻은 모양이 나르고, 색은 거들기만 한다

블록 종류는 색이 없어도 모양만으로 구분됩니다. 흑백으로 인쇄해도, 색을 구분하지 못하는 사람이 보아도 뜻이 같아야 합니다(WCAG 1.4.1).

횟수 반복(For)은 별도의 블록 종류가 아니라 While입니다. 조건 칸의 텍스트(`for …`)로 적으므로 모양으로 구분할 일이 없고, 텍스트는 흑백에서도 읽힙니다 → [[0057-merge-for-into-while|ADR-0057]]

| 블록 | 모양 (의미 전달) | 배경 (보조) |
| --- | --- | --- |
| 처리 | 직사각형 | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#edf0f5;border:1px solid #8888;vertical-align:-0.1em"></span> `block.process` |
| If | 조건 칸에 V자 빗금(꼭짓점이 아래인 삼각형), 아래 양쪽 구석에 분기 라벨(기본값은 "참" · "거짓"으로 그림 문구의 언어를 따름. 독일어는 "ja" · "nein" → [[ux-decisions#DL1. 독일어의 그림 문구\|DL1]]. 편집할 수 있음) | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#f6ebdc;border:1px solid #8888;vertical-align:-0.1em"></span> `block.branch` |
| Case | 조건 칸에 긴 빗금과 짧은 빗금, 분기마다 세로선과 분기 라벨. 분기 라벨은 칸의 왼쪽에 붙이고, **default 분기의 라벨만 오른쪽에** 붙인다(짧은 빗금 아래 오른쪽 구석 → [[ux-decisions#Q25. Case의 default 이름의 자리\|Q25]]). 코드에서 가져와 default가 없으면 빈 default 칸(`∅`)을 그려 두고, default만 있으면 짧은 빗금 하나만 그린다(→ [[ux-decisions#CD1. default가 없는 Case\|CD1]] · [[ux-decisions#CD2. default만 있는 Case\|CD2]]) | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#f6ebdc;border:1px solid #8888;vertical-align:-0.1em"></span> `block.branch` |
| While / Do-While | 왼쪽 띠 안에 본문. 조건 칸이 위(While)인지 아래(Do-While)인지 | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#dce6f6;border:1px solid #8888;vertical-align:-0.1em"></span> `block.loop` |
| 호출 블록 | 양옆 안쪽의 세로 이중선, 항상 실선. Method가 없는 호출 블록(이름을 입력하는 호출 블록, Method를 삭제하거나 헤더를 제거함)도 모양이 같다 → [[0049-call-without-method-is-named\|ADR-0049]] | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#ebe7f4;border:1px solid #8888;vertical-align:-0.1em"></span> `block.call` |
| 무한 반복 | 위 · 왼쪽 · 아래에 빈 띠, 띠에는 텍스트가 없음. 위 · 아래 띠의 두께는 왼쪽 띠의 폭(`size.loop-strip`, 22px)과 같고, 본문의 오른쪽은 바깥 틀에 붙는다. DIN 66261의 그림 그대로다 → [[ux-decisions#EL1. 무한 반복 블록\|EL1]] | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#dce6f6;border:1px solid #8888;vertical-align:-0.1em"></span> `block.loop` |
| 탈출 | 왼쪽에 꼭짓점이 왼쪽을 향하는 쐐기(선이 (14px, 위) → (0, 가운데) → (14px, 아래)), 텍스트는 쐐기 오른쪽. DIN 66261의 Aussprung → [[ux-decisions#XB1. 탈출 블록\|XB1]] | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#edf0f5;border:1px solid #8888;vertical-align:-0.1em"></span> `block.process` |
| 병렬 처리 | 위 · 아래 띠, 띠의 양 끝을 빗금으로 자름. 분기는 세로선으로 나뉜 칸. 위 띠는 텍스트가 있으면 조건 칸의 높이, 없으면 얇은 띠(18px) → [[ux-decisions#PB1. 병렬 처리 블록\|PB1]] | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#dce6f6;border:1px solid #8888;vertical-align:-0.1em"></span> `block.loop` |
| Try | 왼쪽 띠가 블록의 위에서 아래까지 끊기지 않고, 폭 전체의 띠 `try` · catch마다 `catch 라벨` · 있으면 `finally`가 위에서부터 차례로 놓인다. 띠와 왼쪽 띠 사이에는 선이 없고, 띠는 위아래 본문의 테두리로만 나뉜다. 낱말은 굵게, 그림 문구의 언어와 상관없이 영어 → [[0058-try-block\|ADR-0058]] | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#f6e3e6;border:1px solid #8888;vertical-align:-0.1em"></span> `block.try` |
| Event 헤더 | 왼쪽에 솟은 모자 | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#e2efdf;border:1px solid #8888;vertical-align:-0.1em"></span> `block.event` |
| Method 헤더 | 폭 전체에 걸친 낮은 아치 | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#ebe7f4;border:1px solid #8888;vertical-align:-0.1em"></span> `block.call` ("호출하는 것과 호출되는 것"이라 같은 색) |

- **빈 분기:** If · Case · 병렬 처리의 분기에 빈 블록 하나만 있으면 칸 가운데에 `∅`를 `text.muted`로 표시합니다. 저장되는 그림에도 들어가고, 텍스트를 입력하면 사라집니다. 기호는 도형(path)으로 그립니다(2장). 반복의 빈 본문에는 넣지 않습니다. → [[01-requirements#^r-lay|R-LAY-09]], [[ux-decisions#E1. 빈 갈래의 기호|E1]]
- **헤더 모양 "제목처럼":** 문서 설정에서 헤더 모양을 "제목처럼"으로 선택하면 Event 모자와 Method 아치를 그리지 않습니다. 이름을 굵게 쓰고, 그 위에 흐린 작은 텍스트 `Event` · `Method` 라벨(그림 문구의 언어를 따름. 독일어는 `Ereignis` · `Methode` → [[ux-decisions#DL3. 독일어의 머리글 라벨과 새 헤더의 기본 이름|DL3]])을, 아래에 가는 줄 하나를 둡니다. 배경은 칠하지 않습니다(종이 그대로). 헤더는 여전히 블록이라 선택하고 편집할 수 있습니다. 타이포그래피는 4.2절, 치수는 5장에 있습니다. 문서 설정의 위치는 [[01-model]]의 `settings.headStyle`입니다. → [[01-requirements#^r-lay|R-LAY-10]], [[ux-decisions#H1. 머리 모양 제목처럼|H1]]

  > [!example] 헤더 모양 설정: "모자 · 아치"(왼쪽)와 "제목처럼"(오른쪽)
  > 같은 퀵소트입니다. 이 문서의 다른 그림은 모두 "제목처럼"으로 그렸습니다. 새 문서의 기본값과 고르는 법은 [[03-block-rules#헤더 모양]]에 있습니다.
  >
  > ![[visual-design-head-shape.png|380]] ![[visual-design-head-title.png|380]]

- If · Case · 반복 · 처리의 모양은 표준(DIN 66261, Nassi와 Shneiderman의 원 논문)을 따릅니다. Event · Method 헤더와 접기 표시는 표준에 없는 어휘라, 표준의 모양과 중복되지 않게 정했습니다 → [[0021-event-and-method|ADR-0021]]
- 확인: 흑백과 색각 이상 세 가지로 본 그림에서 모든 블록 종류가 구분되는가(10.2절). 적색맹으로 보면 If와 Event의 배경은 거의 같은 색(ΔE 1.1)이 되지만, 모양이 다르므로 원칙은 지켜집니다.

### 원칙 3. 문서의 표시와 편집의 표시는 다른 레이어다

그림 위의 모든 표시는 **문서 레이어**(파일에 저장됨)와 **편집 레이어**(화면에만 있음) 가운데 하나에 속합니다. 사용자는 화면을 보고 항상 "이것이 파일에 들어가는가"를 알 수 있어야 합니다. 그래서 이렇게 약속합니다.

> [!important] 레이어의 약속
> **2px 이상의 선으로 무언가를 두르는 표시**는 문서 레이어에 둘(펴진 접기 영역은 파랑 <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#4f74d6;border:1px solid #8888;vertical-align:-0.1em"></span> `blue.500`, 펴 보인 호출 블록은 보라 <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#7a5fb8;border:1px solid #8888;vertical-align:-0.1em"></span> `violet.500`, 둘 다 맨 위에 띠), 편집 레이어에 하나(선택한 요소 · 블록 위 드롭 표시, 주황 <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#d0500b;border:1px solid #8888;vertical-align:-0.1em"></span> `orange.600`, 띠 없음)뿐이다. 인라인 에디터의 테두리는 같은 주황의 1px이고, 거절된 이름의 칸만 2px 빨강이다. 그 밖의 문서 레이어의 색(1px 구조선의 회청, 키워드의 파랑 텍스트)은 두르는 표시가 아니므로 편집 레이어와 헷갈리지 않는다.

| 구분하는 것 | 펴진 접기 영역 (문서 레이어) | 선택 하이라이트 (편집 레이어) |
| --- | --- | --- |
| 색 | 파랑 <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#4f74d6;border:1px solid #8888;vertical-align:-0.1em"></span> `blue.500` | 주황 <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#d0500b;border:1px solid #8888;vertical-align:-0.1em"></span> `orange.600` |
| 밝기 | L* 51 | L* 51. 흑백으로는 같음(대비 1.01:1). 그래서 색상(서로 반대색)과 모양(띠, 위치)으로 구분한다. 적록 · 청황 색각 이상에서도 파랑과 주황은 구분된다 |
| 모양 | 맨 위에 이름 띠가 붙음 | 띠 없는 실선 상자 |
| 인쇄 | 인쇄됨 | 인쇄되지 않음. 그래서 흑백 인쇄 팔레트에서 둘이 같은 검정이 되어도 문제없음 |

- 근거: 접기 영역과 선택 하이라이트가 같은 파랑이면 선택 하이라이트가 저장되는 테두리처럼 보입니다(52번째 버전까지 그랬음). 그래서 둘 가운데 하나는 파랑이 아니어야 하고, 접기 영역은 파랑으로 두고 선택 하이라이트를 주황으로 했습니다([[ux-decisions#4.1 호출 블록 펴 보기 (R6)|Q15-d]]). 주황은 블록 배경 위에서 3:1을 지키려고 시안의 <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#e8590c;border:1px solid #8888;vertical-align:-0.1em"></span> `#e8590c`보다 조금 진한 값입니다. 선택한 과정 → M19 접기 영역 색 시안 B · S1: https://claude.ai/artifact/R6G68CKoUa8aKsj8rhsRW9, 사본 `diary/assets/2026-10-17-fold-color-study.html`
- 확인: 저장된 SVG에 편집 레이어의 색(<span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#d0500b;border:1px solid #8888;vertical-align:-0.1em"></span> `orange.600`)이 한 번도 나오지 않고, 조건 텍스트의 배경색 테두리(`size.text-halo`)를 뺀 굵기 2px 이상의 선은 모두 <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#4f74d6;border:1px solid #8888;vertical-align:-0.1em"></span> `fold.edge`나 <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#7a5fb8;border:1px solid #8888;vertical-align:-0.1em"></span> `peek.edge`의 색인가.

### 원칙 4. 문서는 종이다

그림은 문서의 테마가 정한 종이에 그립니다. 편집 화면이 어둡다고 그림이 어두워지지 않습니다. 같은 파일은 GitHub에서도, 어두운 Obsidian에서도, 인쇄물에서도 같은 색이어야 하기 때문입니다([[01-requirements#^r-fmt|R-FMT-08]]). 종이 둘레의 그림자와 바깥 배경의 점 무늬가 "여기부터 종이다"를 알립니다. 어두운 화면에서 흰 종이가 밝은 것은 감수합니다.

- 종이의 그림자는 화면에만 그립니다(편집 화면의 문서 레이어 둘레, 저장 파일 · PNG에는 없음). 모서리는 반지름 4px로 둥글리고, 그림자는 두 겹입니다: 가까이 진한 것(`0 1px 3px`, 불투명도 12%)과 멀리 옅은 것(`0 6px 20px`, 6%), 색은 남색 바탕(`rgb(20, 30, 60)`). 밝은 화면 · 어두운 화면이 같습니다 → [[03-editor#1. 화면 구성]]

> [!example] 밝은 화면 색과 어두운 화면 색
> 메뉴 바 · 툴바 · 상태 표시줄은 화면 색을 따르고, 가운데의 종이는 그대로입니다. 앱에서 찍은 화면입니다(배치는 [[10-screen-layout|화면 배치]]).
>
> ![[visual-design-screen-light.png|640]]
> ![[visual-design-screen-dark.png|640]]

### 원칙 5. 두드러짐은 지금의 중요도 순서를 따른다

화면에서 눈에 띄는 순서는 "사용자가 지금 다루는 것 → 사용자가 묶거나 펴 본 것 → 구조"입니다. 시각적 위계는 색의 채도, 선 굵기, 선 모양을 함께 써서 만듭니다. 같은 강조 표시가 다른 뜻으로 쓰이지 않습니다. 선 굵기의 표는 6장에 있습니다.

- 펴 보인 호출 블록은 펴진 접기 영역과 시각적 위계가 같습니다. 모양이 같고 색(보라 · 파랑)으로 구분합니다 → [[ux-decisions#4.1 호출 블록 펴 보기 (R6)|Q15-a]], 시안 M60: https://claude.ai/artifact/Gwz1JEezrZMY9w2pYKYNi6, 사본 `diary/assets/2026-11-18-call-peek-frame-study.html`
- 펴 보인 곳 안의 접기 영역은 보통 접기 영역과 **똑같이** 그립니다. 같은 것은 어디서나 같게 보여야 한다는 메인테이너의 결정입니다([[ux-decisions#4.1 호출 블록 펴 보기 (R6)|P1]], 시안 M11).
- 확인: 그림을 흐리게 보았을 때(블러 테스트) 선택한 것 → 접기 영역 · 펴 보인 호출 블록 → 나머지 순서로 보이는가.

### 원칙 6. 테마는 색만 바꾸고 기하는 바꾸지 않는다

테마를 바꿔도 블록의 크기와 위치는 한 픽셀도 바뀌지 않습니다. 그래서 테마는 git 기록에 그림의 이동을 남기지 않고, 다른 사람이 다른 테마로 열어도 그림의 모양은 같습니다([[01-requirements#^r-nfr|R-NFR-02]]).

- 그래서 **글꼴은 테마에 넣지 않습니다.** 블록의 폭은 번들한 글꼴의 문자 폭 표로 계산하므로, 글꼴이 바뀌면 레이아웃이 바뀝니다([[0026-bundled-font-metrics|ADR-0026]]). 문서 설정인 "블록 텍스트의 언어"([[01-requirements#^r-lay|R-LAY-06]])도 글꼴을 바꾸지 않고 구문 강조의 색만 정합니다 → [[0042-text-kind-keeps-block-font|ADR-0042]]
- 그래서 **선 굵기도 테마에 넣지 않습니다.** 접기 영역 테두리의 굵기는 안쪽에 겹친 테두리가 들어가는 깊이(`size.nest-inset`)를 정하므로, 굵기가 바뀌면 레이아웃이 바뀝니다.
- 테마가 바꿀 수 있는 것은 3장의 **색 토큰뿐**입니다.

## 2. 레이어와 출력

```mermaid
flowchart LR
  M[(모델)] --> L[레이아웃<br/>폭 표로 계산한 좌표]
  L --> D["문서 레이어<br/>테마"]
  L --> E["편집 레이어<br/>화면 색"]
  D --> S[저장되는 SVG]
  D --> V[편집 화면]
  E --> V
```

| | 문서 레이어 | 편집 레이어 |
| --- | --- | --- |
| 무엇 | 블록, 선, 텍스트, 펴진 접기 영역의 테두리와 이름 띠, 펴 보인 호출 블록, 접힌 칸 | 선택한 블록과 범위, 분기 라벨 선택, 인라인 에디터, 호버, 드래그할 때의 드롭 위치, 오류, 캔버스 포커스, 펼침 삼각형(`▸` `▾`), 키 힌트 |
| 저장 | 된다. 저장되는 그림은 지금 화면 그대로 → [[0018-save-as-shown\|ADR-0018]] | 되지 않는다 |
| 색을 정하는 것 | 테마 (문서마다 선택함, 파일과 함께 감) | 화면 색 (사용자 설정) |

**저장되는 SVG에 들어가는 것:**

- 테마의 종이 색 사각형(밝은 기본 테마에서는 <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#ffffff;border:1px solid #8888;vertical-align:-0.1em"></span> `fill.paper`) 하나. 투명하게 두지 않습니다. 어두운 뷰어에서도 원칙 4가 지켜집니다.
- 그림 둘레 여백 24px.
- 쓰인 문자만 추린 번들 글꼴과 대체 글꼴 목록 → [[01-requirements#^r-fmt|R-FMT-07]]
- 모델: `<metadata>` 안의 `<ans:document>` 요소에 모델 JSON을 CDATA로 넣고, 형식 버전(`version`)과 그림 지문(`drawing-sha256`)을 속성으로 둡니다 → [[01-file-format#4.1 그림 지문]]. 내보내기의 순수 SVG(그림만)에는 `<metadata>`가 없어 다시 열어 편집할 수 없습니다 → [[01-file-format#4.2 순수 SVG]]
- 기호 `⋯`와 `∅`는 **도형(path)으로** 그립니다. 호출 블록의 결과 기호 `←`는 **문자로** 그립니다. 저장 파일의 서브셋 글꼴에 그 글리프가 포함되므로 앱이 없는 뷰어에서도 보이고, 텍스트로 선택 · 복사 · 검색할 수 있습니다 → [[ux-decisions#AR1. 호출 블록의 결과 기호는 문자로|AR1]]. 펼침 삼각형(`▸` `▾`)은 편집 레이어에만 그리므로 저장되는 그림에 들어가지 않습니다 → [[ux-decisions#Q1 · Q2. 고치기를 시작하는 방법과 더블클릭|Q2]]
- 편집 레이어의 표시는 하나도 들어가지 않습니다.
- 문서 설정의 "텍스트를 외곽선으로 저장"을 켜면 글꼴에 있는 글자를 도형(path)으로 저장합니다 → [[01-requirements#^r-fmt|R-FMT-10]]

## 3. 디자인 토큰

### 3.1 세 단계

토큰은 세 단계로 둡니다. 코드와 다른 문서는 **의미 토큰이나 구성 요소 토큰**만 씁니다. 원시 토큰은 팔레트의 재료이고, 테마는 의미 토큰이 어느 원시 토큰을 가리킬지를 바꿉니다.

| 단계 | 예 | 뜻 |
| --- | --- | --- |
| 원시 (primitive) | `ink.700 = #343b48` | 색 자체. 뜻이 없다 |
| 의미 (semantic) | `text.primary → ink.900` | 역할. 테마가 바꾸는 곳 |
| 구성 요소 (component) | `fold.edge → blue.500` | 한 구성 요소의 한 부분 |

### 3.2 원시 팔레트

| 토큰 | 값 | 흑백 명도 L* | 토큰 | 값 | 흑백 명도 L* |
| --- | --- | --- | --- | --- | --- |
| `ink.900` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#151a22;border:1px solid #8888;vertical-align:-0.1em"></span> `#151a22` | 9 | `fill.paper` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#ffffff;border:1px solid #8888;vertical-align:-0.1em"></span> `#ffffff` | 100 |
| `ink.700` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#343b48;border:1px solid #8888;vertical-align:-0.1em"></span> `#343b48` | 25 | `fill.snow` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#fbfcfe;border:1px solid #8888;vertical-align:-0.1em"></span> `#fbfcfe` | 99 |
| `ink.600` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#4b5567;border:1px solid #8888;vertical-align:-0.1em"></span> `#4b5567` | 36 | `fill.slate` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#edf0f5;border:1px solid #8888;vertical-align:-0.1em"></span> `#edf0f5` | 95 |
| `ink.500` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#5a6476;border:1px solid #8888;vertical-align:-0.1em"></span> `#5a6476` | 42 | `fill.sand` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#f6ebdc;border:1px solid #8888;vertical-align:-0.1em"></span> `#f6ebdc` | 94 |
| `slate.500` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#5b77ad;border:1px solid #8888;vertical-align:-0.1em"></span> `#5b77ad` | 50 | `fill.mint` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#e2efdf;border:1px solid #8888;vertical-align:-0.1em"></span> `#e2efdf` | 93 |
| `blue.700` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#1f45d6;border:1px solid #8888;vertical-align:-0.1em"></span> `#1f45d6` | 37 | `fill.lilac` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#ebe7f4;border:1px solid #8888;vertical-align:-0.1em"></span> `#ebe7f4` | 92 |
| `blue.600` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#2c55c9;border:1px solid #8888;vertical-align:-0.1em"></span> `#2c55c9` | 40 | `fill.sky` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#dce6f6;border:1px solid #8888;vertical-align:-0.1em"></span> `#dce6f6` | 91 |
| `blue.500` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#4f74d6;border:1px solid #8888;vertical-align:-0.1em"></span> `#4f74d6` | 51 | `fill.ice` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#e6ecfb;border:1px solid #8888;vertical-align:-0.1em"></span> `#e6ecfb` | 93 |
| `orange.600` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#d0500b;border:1px solid #8888;vertical-align:-0.1em"></span> `#d0500b` | 51 | `fill.rose` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#f6e3e6;border:1px solid #8888;vertical-align:-0.1em"></span> `#f6e3e6` | 92 |
| `violet.700` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#5f459f;border:1px solid #8888;vertical-align:-0.1em"></span> `#5f459f` | 36 | | | |
| `violet.500` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#7a5fb8;border:1px solid #8888;vertical-align:-0.1em"></span> `#7a5fb8` | 47 | `fill.lilac-strong` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#ddd4ef;border:1px solid #8888;vertical-align:-0.1em"></span> `#ddd4ef` | 86 |
| `green.700` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#22702a;border:1px solid #8888;vertical-align:-0.1em"></span> `#22702a` | 41 | `red.700` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#b42318;border:1px solid #8888;vertical-align:-0.1em"></span> `#b42318` | 40 |
| `amber.800` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#8a5a00;border:1px solid #8888;vertical-align:-0.1em"></span> `#8a5a00` | 42 | | | |

어두운 테마 · 고대비 · 흑백 인쇄가 쓰는 원시 토큰(`night.*` · `deep.*` · `ink.50` 등)은 3.5 · 3.6 · 9.3절의 표에 값과 함께 있습니다.

### 3.3 밝은 기본 테마

대비율은 블록 배경 다섯과 종이에 대어 본 가장 낮은 값 ~ 가장 높은 값입니다. 전부 기준을 넘습니다.

| 의미 · 구성 요소 토큰 | → 원시 | 역할 | 대비율 | 기준 |
| --- | --- | --- | --- | --- |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#ffffff;border:1px solid #8888;vertical-align:-0.1em"></span> `paper` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#ffffff;border:1px solid #8888;vertical-align:-0.1em"></span> `fill.paper` | 종이(그림 전체의 배경). 저장되는 그림에도 칠함 | | |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#edf0f5;border:1px solid #8888;vertical-align:-0.1em"></span> `block.process` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#edf0f5;border:1px solid #8888;vertical-align:-0.1em"></span> `fill.slate` | 처리 블록 배경 | | |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#f6ebdc;border:1px solid #8888;vertical-align:-0.1em"></span> `block.branch` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#f6ebdc;border:1px solid #8888;vertical-align:-0.1em"></span> `fill.sand` | If · Case의 조건 칸 배경 | | |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#dce6f6;border:1px solid #8888;vertical-align:-0.1em"></span> `block.loop` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#dce6f6;border:1px solid #8888;vertical-align:-0.1em"></span> `fill.sky` | 반복 블록의 띠와 조건 칸 | | |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#e2efdf;border:1px solid #8888;vertical-align:-0.1em"></span> `block.event` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#e2efdf;border:1px solid #8888;vertical-align:-0.1em"></span> `fill.mint` | Event 헤더 | | |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#ebe7f4;border:1px solid #8888;vertical-align:-0.1em"></span> `block.call` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#ebe7f4;border:1px solid #8888;vertical-align:-0.1em"></span> `fill.lilac` | 호출 블록, Method 헤더 | | |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#f6e3e6;border:1px solid #8888;vertical-align:-0.1em"></span> `block.try` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#f6e3e6;border:1px solid #8888;vertical-align:-0.1em"></span> `fill.rose` | Try 블록의 띠와 왼쪽 띠 | | |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#fbfcfe;border:1px solid #8888;vertical-align:-0.1em"></span> `block.folded` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#fbfcfe;border:1px solid #8888;vertical-align:-0.1em"></span> `fill.snow` | 접힌 칸 | | |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#5b77ad;border:1px solid #8888;vertical-align:-0.1em"></span> `line.structure` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#5b77ad;border:1px solid #8888;vertical-align:-0.1em"></span> `slate.500` | 블록의 경계와 빗금 | 3.56 ~ 4.48 | 3:1 |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#151a22;border:1px solid #8888;vertical-align:-0.1em"></span> `text.primary` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#151a22;border:1px solid #8888;vertical-align:-0.1em"></span> `ink.900` | 블록 텍스트 | 13.88 ~ 17.46 | 4.5:1 |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#4b5567;border:1px solid #8888;vertical-align:-0.1em"></span> `text.secondary` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#4b5567;border:1px solid #8888;vertical-align:-0.1em"></span> `ink.600` | 분기 라벨("참" · "거짓", Case 분기) | 5.97 ~ 7.51 | 4.5:1 |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#5a6476;border:1px solid #8888;vertical-align:-0.1em"></span> `text.muted` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#5a6476;border:1px solid #8888;vertical-align:-0.1em"></span> `ink.500` | 접힌 제어 블록 분기의 "⋯ 블록 n개", 펼침 삼각형 `▸` `▾`(편집 레이어), 빈 분기의 `∅`, 헤더 모양 "제목처럼"의 `Event` · `Method` 라벨 | 4.74 ~ 5.97 | 4.5:1 |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#1f45d6;border:1px solid #8888;vertical-align:-0.1em"></span> `syntax.keyword` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#1f45d6;border:1px solid #8888;vertical-align:-0.1em"></span> `blue.700` | 키워드 | 5.80 ~ 7.29 | 4.5:1 |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#22702a;border:1px solid #8888;vertical-align:-0.1em"></span> `syntax.comment` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#22702a;border:1px solid #8888;vertical-align:-0.1em"></span> `green.700` | 주석 | 4.88 ~ 6.14 | 4.5:1 |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#8a5a00;border:1px solid #8888;vertical-align:-0.1em"></span> `syntax.literal` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#8a5a00;border:1px solid #8888;vertical-align:-0.1em"></span> `amber.800` | 숫자, 문자열 | 4.71 ~ 5.93 | 4.5:1 |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#4f74d6;border:1px solid #8888;vertical-align:-0.1em"></span> `fold.edge` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#4f74d6;border:1px solid #8888;vertical-align:-0.1em"></span> `blue.500` | 펴진 접기 영역의 테두리 | 3.48 ~ 4.37 | 3:1 |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#e6ecfb;border:1px solid #8888;vertical-align:-0.1em"></span> `fold.band` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#e6ecfb;border:1px solid #8888;vertical-align:-0.1em"></span> `fill.ice` | 이름 띠 배경 | | |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#2c55c9;border:1px solid #8888;vertical-align:-0.1em"></span> `fold.name` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#2c55c9;border:1px solid #8888;vertical-align:-0.1em"></span> `blue.600` | 이름 띠 텍스트 | 5.46 (띠 위) | 4.5:1 |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#7a5fb8;border:1px solid #8888;vertical-align:-0.1em"></span> `peek.edge` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#7a5fb8;border:1px solid #8888;vertical-align:-0.1em"></span> `violet.500` | 펴 보인 호출 블록의 테두리 | 4.02 ~ 5.05 | 3:1 |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#ddd4ef;border:1px solid #8888;vertical-align:-0.1em"></span> `peek.band` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#ddd4ef;border:1px solid #8888;vertical-align:-0.1em"></span> `fill.lilac-strong` | 펴 보인 호출 블록의 띠 배경 | | |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#5f459f;border:1px solid #8888;vertical-align:-0.1em"></span> `peek.name` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#5f459f;border:1px solid #8888;vertical-align:-0.1em"></span> `violet.700` | 펴 보인 호출 블록의 띠 텍스트 | 5.19 (띠 위) | 4.5:1 |

- 구문 강조는 블록 텍스트를 토큰으로 분리해 예약어는 `syntax.keyword`, 주석은 `syntax.comment`, 문자열과 숫자는 `syntax.literal`로 칠합니다. 그 밖의 단어는 `text.primary`입니다. 블록 텍스트의 언어가 "일반 텍스트"면 칠하지 않습니다 → [[0032-token-highlighting|ADR-0032]]. 칠하는 것은 처리 블록의 텍스트와 조건 칸이고, 헤더의 이름 · 분기 라벨 · 호출 블록은 칠하지 않습니다([[ux-decisions#SY1. 칠하는 텍스트|SY1]]). 굵기와 기울임은 쓰지 않으므로 강조해도 폭은 그대로입니다. 언어마다의 규칙 → [[02-layout#3.1 구문 강조]]
- 분기 라벨은 구문 강조의 색(<span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#1f45d6;border:1px solid #8888;vertical-align:-0.1em"></span> `blue.700`)을 쓰지 않습니다. 구조의 텍스트가 코드의 일부처럼 보이지 않게 하려는 것입니다.
- 펴 보인 블록의 텍스트는 다른 블록과 같은 색이고 구문 강조도 같습니다. "편집할 수 없다"는 것은 보라색 테두리와 띠가 알립니다.

### 3.4 화면 색

| 토큰 | 밝은 화면 | 어두운 화면 | 역할 |
| --- | --- | --- | --- |
| `ui.bg` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#eef1f6;border:1px solid #8888;vertical-align:-0.1em"></span> `#eef1f6` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#12151b;border:1px solid #8888;vertical-align:-0.1em"></span> `#12151b` | 종이 바깥의 배경 |
| `ui.dots` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#d3d9e4;border:1px solid #8888;vertical-align:-0.1em"></span> `#d3d9e4` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#262c37;border:1px solid #8888;vertical-align:-0.1em"></span> `#262c37` | 배경의 점 무늬 (18px 간격) |
| `ui.panel` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#ffffff;border:1px solid #8888;vertical-align:-0.1em"></span> `#ffffff` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#1a1e26;border:1px solid #8888;vertical-align:-0.1em"></span> `#1a1e26` | 메뉴 바, 툴바, 상태 표시줄, 메뉴, 모달, 키 힌트 |
| `ui.text` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#1c2230;border:1px solid #8888;vertical-align:-0.1em"></span> `#1c2230` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#e5e8ee;border:1px solid #8888;vertical-align:-0.1em"></span> `#e5e8ee` | 화면 텍스트 |
| `ui.muted` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#5a6476;border:1px solid #8888;vertical-align:-0.1em"></span> `#5a6476` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#9aa3b3;border:1px solid #8888;vertical-align:-0.1em"></span> `#9aa3b3` | 보조 텍스트 |
| `ui.disabled` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#9aa1ad;border:1px solid #8888;vertical-align:-0.1em"></span> `#9aa1ad` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#5f6676;border:1px solid #8888;vertical-align:-0.1em"></span> `#5f6676` | 쓸 수 없는 메뉴 · 커맨드 팔레트 항목과 툴바 버튼의 글자 |
| `ui.line` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#d4dbe6;border:1px solid #8888;vertical-align:-0.1em"></span> `#d4dbe6` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#2b313c;border:1px solid #8888;vertical-align:-0.1em"></span> `#2b313c` | 화면의 구분선 |
| `ui.accent` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#2c55c9;border:1px solid #8888;vertical-align:-0.1em"></span> `#2c55c9` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#8ba7ff;border:1px solid #8888;vertical-align:-0.1em"></span> `#8ba7ff` | 포커스, 상태 표시줄의 모드, 캔버스 포커스, 기본 버튼, 링크 |
| `ui.accent-soft` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#e4eafb;border:1px solid #8888;vertical-align:-0.1em"></span> `#e4eafb` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#232c45;border:1px solid #8888;vertical-align:-0.1em"></span> `#232c45` | 호버와 고른 항목의 배경 |
| `ui.warn` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#ad560f;border:1px solid #8888;vertical-align:-0.1em"></span> `#ad560f` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#f0a560;border:1px solid #8888;vertical-align:-0.1em"></span> `#f0a560` | 키 힌트의 왼쪽 줄, 경고 알림 · 삭제 버튼의 글자 |
| `ui.shadow` | `rgba(20, 30, 60, 0.18)` | `rgba(0, 0, 0, 0.5)` | 메뉴 · 키 힌트 · 모달의 그림자 |
| `ui.backdrop` | `rgba(20, 26, 34, 0.32)` | `rgba(0, 0, 0, 0.5)` | 모달 뒤를 덮는 막 |

화면 색의 대비율(밝은 / 어두운): `ui.text` 15.90 / 13.60, `ui.muted` 5.97 / 6.57 (패널 위), `ui.accent` 5.71 / 7.89, `ui.warn` 4.51 / 8.93 (배경 위), 5.10 / 8.16 (패널 위), `ui.disabled` 2.60 / 2.90 (패널 위). `ui.warn`은 경고 알림과 삭제 버튼의 글자에도 쓰므로 기준은 텍스트의 4.5:1입니다 → [[ux-decisions#WC1. 경고색 글자의 대비|WC1]]

**고대비 화면 색**([[01-requirements#^r-nfr|R-NFR-07]]): 운영체제가 더 높은 대비를 요청하면(`prefers-contrast: more`, Windows의 대비 테마 · macOS의 "대비 증가") 아래 여섯 토큰만 바뀝니다. 나머지는 위 표 그대로입니다. 그림의 색은 바뀌지 않습니다. 그림은 문서의 테마(3.6절의 고대비 테마)가 정합니다 → [[ux-decisions#TM5. 고대비는 화면 색과 테마로 나눈다|TM5]]

| 토큰 | 밝은 화면 | 어두운 화면 | 역할 |
| --- | --- | --- | --- |
| `ui.text` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#000000;border:1px solid #8888;vertical-align:-0.1em"></span> `#000000` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#ffffff;border:1px solid #8888;vertical-align:-0.1em"></span> `#ffffff` | 화면 텍스트 |
| `ui.muted` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#3d4554;border:1px solid #8888;vertical-align:-0.1em"></span> `#3d4554` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#c5ccd8;border:1px solid #8888;vertical-align:-0.1em"></span> `#c5ccd8` | 보조 텍스트 |
| `ui.disabled` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#6b7486;border:1px solid #8888;vertical-align:-0.1em"></span> `#6b7486` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#8790a0;border:1px solid #8888;vertical-align:-0.1em"></span> `#8790a0` | 쓸 수 없는 메뉴 · 커맨드 팔레트 항목과 툴바 버튼의 글자 |
| `ui.line` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#6b7486;border:1px solid #8888;vertical-align:-0.1em"></span> `#6b7486` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#8790a0;border:1px solid #8888;vertical-align:-0.1em"></span> `#8790a0` | 화면의 구분선 (패널 위 3:1 이상) |
| `ui.accent` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#1f3fb8;border:1px solid #8888;vertical-align:-0.1em"></span> `#1f3fb8` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#a8bdff;border:1px solid #8888;vertical-align:-0.1em"></span> `#a8bdff` | 포커스, 상태 표시줄의 모드, 캔버스 포커스, 기본 버튼, 링크 |
| `ui.warn` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#7f3c06;border:1px solid #8888;vertical-align:-0.1em"></span> `#7f3c06` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#f5b97a;border:1px solid #8888;vertical-align:-0.1em"></span> `#f5b97a` | 키 힌트의 왼쪽 줄, 경고 알림 · 삭제 버튼의 글자 |

고대비 화면 색의 대비율(밝은 / 어두운): `ui.text` 21.00 / 16.70, `ui.muted` 9.64 / 10.34 (패널 위), `ui.accent` 8.53 / 9.06 (호버 배경 위 7.09 / 7.50), `ui.disabled`와 `ui.line` 4.70 / 5.19 (패널 위), `ui.warn` 7.27 / 10.54 (배경 위). `ui.disabled`는 비활성 항목의 글자라 WCAG의 대비 기준에서 빠지므로 흐린 정도를 보이는 값이고(보통 화면 2.60 / 2.90), 고대비에서는 `ui.line`과 같은 값으로 읽을 수 있게 합니다 → [[ux-decisions#DD1. 흐린 메뉴 항목과 까닭 툴팁|DD1]]. 나머지 텍스트는 모두 7:1을 넘습니다.

편집 레이어의 표시는 종이 위에 그려지므로, 화면 색이 아니라 **테마의 종류**(종이가 밝은가 어두운가)를 따릅니다. 밝은 종이(밝은 테마 · 흑백 인쇄)에는 주황 `orange.600`을, 어두운 종이(어두운 테마 · 고대비)에는 더 밝은 주황을 씁니다. 인라인 에디터의 바탕과 글자도 그 테마의 `paper` · `text.primary`이고, 플레이스홀더 텍스트는 `text.muted`입니다 → [[ux-decisions#TM4. 편집 레이어는 종이의 종류를 따른다|TM4]]

| 토큰 | 밝은 종이 | 어두운 종이 | 역할 |
| --- | --- | --- | --- |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#d0500b;border:1px solid #8888;vertical-align:-0.1em"></span> `edit.select` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#d0500b;border:1px solid #8888;vertical-align:-0.1em"></span> `orange.600` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#f08a4b;border:1px solid #8888;vertical-align:-0.1em"></span> `#f08a4b` | 선택한 블록 · 범위의 테두리 |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#d0500b;border:1px solid #8888;vertical-align:-0.1em"></span> `edit.hover` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#d0500b;border:1px solid #8888;vertical-align:-0.1em"></span> `orange.600` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#f08a4b;border:1px solid #8888;vertical-align:-0.1em"></span> `#f08a4b` | 호버한 블록 (1px) |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#d0500b;border:1px solid #8888;vertical-align:-0.1em"></span> `edit.field` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#d0500b;border:1px solid #8888;vertical-align:-0.1em"></span> `orange.600` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#f08a4b;border:1px solid #8888;vertical-align:-0.1em"></span> `#f08a4b` | 인라인 에디터의 테두리 |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#d0500b;border:1px solid #8888;vertical-align:-0.1em"></span> `edit.drop` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#d0500b;border:1px solid #8888;vertical-align:-0.1em"></span> `orange.600` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#f08a4b;border:1px solid #8888;vertical-align:-0.1em"></span> `#f08a4b` | 드래그할 때의 드롭 위치의 줄과 블록 위 드롭의 테두리 |
| 드롭 표시의 테두리 | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#ffffff;border:1px solid #8888;vertical-align:-0.1em"></span> 흰색 `#ffffff` | 종이 색(그 테마의 `paper`) | 드롭 위치 · 블록 위 드롭의 주황 밑에 까는 2px 테두리. 구조선 위에서도 드롭 표시가 떨어져 보이게 한다. 어두운 종이에서 흰색은 너무 튀어 종이 색으로 한다 → [[ux-decisions#DI1. 드롭 표시와 선택\|DI1]] |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#b42318;border:1px solid #8888;vertical-align:-0.1em"></span> `edit.error` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#b42318;border:1px solid #8888;vertical-align:-0.1em"></span> `red.700` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#ff7b72;border:1px solid #8888;vertical-align:-0.1em"></span> `#ff7b72` | 받아들일 수 없는 입력 |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#5a6476;border:1px solid #8888;vertical-align:-0.1em"></span> `edit.toggle` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#5a6476;border:1px solid #8888;vertical-align:-0.1em"></span> `ink.500` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#a3acbc;border:1px solid #8888;vertical-align:-0.1em"></span> `ink.300` (<span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#a3acbc;border:1px solid #8888;vertical-align:-0.1em"></span> `#a3acbc`) | 펼침 삼각형 `▸` `▾` (밝은 · 어두운 기본 테마의 `text.muted`와 같음) |

편집 레이어의 대비율(종이와 블록 배경 · 이름 띠 · 펴 보기의 띠 위, 가장 낮은 값 ~ 가장 높은 값): 선택 · 호버 · 드롭은 밝은 테마 3.05 ~ 4.34, 어두운 테마 4.80 ~ 7.00, 고대비 6.43 ~ 8.44, 흑백 인쇄 4.34. 오류는 밝은 테마 4.61 ~ 6.57, 어두운 테마 4.73 ~ 6.90, 고대비 6.35 ~ 8.33, 흑백 인쇄 6.57. 모두 3:1을 넘습니다(테두리와 줄이라 기준은 3:1).

### 3.5 어두운 기본 테마

3.3절과 같은 색상(회청 · 모래 · 하늘 · 민트 · 라일락)을 어두운 종이 위에 옮겼습니다. 역할은 3.3절과 같습니다. 대비율은 블록 배경 다섯과 종이에 대어 본 가장 낮은 값 ~ 가장 높은 값이고, 전부 3.3절과 같은 기준(AA)을 넘습니다. 초안은 M17 테마 시안에 있었고, 값은 이 기준에 맞춰 정했습니다 → [[ux-decisions#TM1. 테마는 넷 (밝은 · 어두운 · 고대비 · 흑백 인쇄)|TM1]]

| 의미 · 구성 요소 토큰 | → 원시 | 대비율 | 기준 |
| --- | --- | --- | --- |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#171a21;border:1px solid #8888;vertical-align:-0.1em"></span> `paper` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#171a21;border:1px solid #8888;vertical-align:-0.1em"></span> `night.paper` (`#171a21`) |  |  |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#232833;border:1px solid #8888;vertical-align:-0.1em"></span> `block.process` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#232833;border:1px solid #8888;vertical-align:-0.1em"></span> `night.slate` (`#232833`) |  |  |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#3a3226;border:1px solid #8888;vertical-align:-0.1em"></span> `block.branch` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#3a3226;border:1px solid #8888;vertical-align:-0.1em"></span> `night.sand` (`#3a3226`) |  |  |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#22304a;border:1px solid #8888;vertical-align:-0.1em"></span> `block.loop` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#22304a;border:1px solid #8888;vertical-align:-0.1em"></span> `night.sky` (`#22304a`) |  |  |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#213328;border:1px solid #8888;vertical-align:-0.1em"></span> `block.event` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#213328;border:1px solid #8888;vertical-align:-0.1em"></span> `night.mint` (`#213328`) |  |  |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#2c2840;border:1px solid #8888;vertical-align:-0.1em"></span> `block.call` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#2c2840;border:1px solid #8888;vertical-align:-0.1em"></span> `night.lilac` (`#2c2840`) |  |  |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#3a262b;border:1px solid #8888;vertical-align:-0.1em"></span> `block.try` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#3a262b;border:1px solid #8888;vertical-align:-0.1em"></span> `night.rose` (`#3a262b`) |  |  |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#1c2029;border:1px solid #8888;vertical-align:-0.1em"></span> `block.folded` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#1c2029;border:1px solid #8888;vertical-align:-0.1em"></span> `night.snow` (`#1c2029`) |  |  |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#7d93c4;border:1px solid #8888;vertical-align:-0.1em"></span> `line.structure` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#7d93c4;border:1px solid #8888;vertical-align:-0.1em"></span> `slate.300` (`#7d93c4`) | 4.11 ~ 5.67 | 3:1 |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#e6e9ef;border:1px solid #8888;vertical-align:-0.1em"></span> `text.primary` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#e6e9ef;border:1px solid #8888;vertical-align:-0.1em"></span> `ink.50` (`#e6e9ef`) | 10.38 ~ 14.32 | 4.5:1 |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#b4bccb;border:1px solid #8888;vertical-align:-0.1em"></span> `text.secondary` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#b4bccb;border:1px solid #8888;vertical-align:-0.1em"></span> `ink.200` (`#b4bccb`) | 6.61 ~ 9.12 | 4.5:1 |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#a3acbc;border:1px solid #8888;vertical-align:-0.1em"></span> `text.muted` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#a3acbc;border:1px solid #8888;vertical-align:-0.1em"></span> `ink.300` (`#a3acbc`) | 5.52 ~ 7.61 | 4.5:1 |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#9db8ff;border:1px solid #8888;vertical-align:-0.1em"></span> `syntax.keyword` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#9db8ff;border:1px solid #8888;vertical-align:-0.1em"></span> `blue.300` (`#9db8ff`) | 6.45 ~ 8.90 | 4.5:1 |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#82c98a;border:1px solid #8888;vertical-align:-0.1em"></span> `syntax.comment` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#82c98a;border:1px solid #8888;vertical-align:-0.1em"></span> `green.300` (`#82c98a`) | 6.41 ~ 8.85 | 4.5:1 |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#e3b862;border:1px solid #8888;vertical-align:-0.1em"></span> `syntax.literal` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#e3b862;border:1px solid #8888;vertical-align:-0.1em"></span> `amber.300` (`#e3b862`) | 6.79 ~ 9.37 | 4.5:1 |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#7f9cf0;border:1px solid #8888;vertical-align:-0.1em"></span> `fold.edge` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#7f9cf0;border:1px solid #8888;vertical-align:-0.1em"></span> `blue.400` (`#7f9cf0`) | 4.76 ~ 6.56 | 3:1 |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#1f2a45;border:1px solid #8888;vertical-align:-0.1em"></span> `fold.band` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#1f2a45;border:1px solid #8888;vertical-align:-0.1em"></span> `night.ice` (`#1f2a45`) |  |  |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#a9c0ff;border:1px solid #8888;vertical-align:-0.1em"></span> `fold.name` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#a9c0ff;border:1px solid #8888;vertical-align:-0.1em"></span> `blue.200` (`#a9c0ff`) | 7.91 (띠 위) | 4.5:1 |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#a58be0;border:1px solid #8888;vertical-align:-0.1em"></span> `peek.edge` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#a58be0;border:1px solid #8888;vertical-align:-0.1em"></span> `violet.300` (`#a58be0`) | 4.43 ~ 6.11 | 3:1 |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#3a3158;border:1px solid #8888;vertical-align:-0.1em"></span> `peek.band` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#3a3158;border:1px solid #8888;vertical-align:-0.1em"></span> `night.lilac-strong` (`#3a3158`) |  |  |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#cdbcf5;border:1px solid #8888;vertical-align:-0.1em"></span> `peek.name` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#cdbcf5;border:1px solid #8888;vertical-align:-0.1em"></span> `violet.150` (`#cdbcf5`) | 6.88 (띠 위) | 4.5:1 |

### 3.6 고대비 테마

검은 종이에 흰 선과 흰 글자입니다([[01-requirements#^r-nfr|R-NFR-07]]). 블록 배경은 블록 종류의 색상을 아주 어둡게 남겨, 색이 보조하는 역할(원칙 2)은 그대로 둡니다. 텍스트와 뜻을 가진 선이 모두 **7:1**(WCAG 1.4.6, AAA)을 넘습니다. Windows의 대비 테마("야간 하늘")처럼 검은 바탕이 고대비 화면의 관례라 어두운 쪽으로 정했습니다. 흰 종이에 검정이 필요하면 흑백 인쇄(9.3절, 21:1)가 그 역할을 합니다 → [[ux-decisions#TM1. 테마는 넷 (밝은 · 어두운 · 고대비 · 흑백 인쇄)|TM1]]

| 의미 · 구성 요소 토큰 | → 원시 | 대비율 | 기준 |
| --- | --- | --- | --- |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#000000;border:1px solid #8888;vertical-align:-0.1em"></span> `paper` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#000000;border:1px solid #8888;vertical-align:-0.1em"></span> `black` (`#000000`) |  |  |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#000000;border:1px solid #8888;vertical-align:-0.1em"></span> `block.process` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#000000;border:1px solid #8888;vertical-align:-0.1em"></span> `black` (`#000000`) |  |  |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#1f1a00;border:1px solid #8888;vertical-align:-0.1em"></span> `block.branch` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#1f1a00;border:1px solid #8888;vertical-align:-0.1em"></span> `deep.sand` (`#1f1a00`) |  |  |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#00183d;border:1px solid #8888;vertical-align:-0.1em"></span> `block.loop` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#00183d;border:1px solid #8888;vertical-align:-0.1em"></span> `deep.sky` (`#00183d`) |  |  |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#002208;border:1px solid #8888;vertical-align:-0.1em"></span> `block.event` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#002208;border:1px solid #8888;vertical-align:-0.1em"></span> `deep.mint` (`#002208`) |  |  |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#1c0d33;border:1px solid #8888;vertical-align:-0.1em"></span> `block.call` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#1c0d33;border:1px solid #8888;vertical-align:-0.1em"></span> `deep.lilac` (`#1c0d33`) |  |  |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#2e0a14;border:1px solid #8888;vertical-align:-0.1em"></span> `block.try` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#2e0a14;border:1px solid #8888;vertical-align:-0.1em"></span> `deep.rose` (`#2e0a14`) |  |  |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#0f0f0f;border:1px solid #8888;vertical-align:-0.1em"></span> `block.folded` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#0f0f0f;border:1px solid #8888;vertical-align:-0.1em"></span> `deep.snow` (`#0f0f0f`) |  |  |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#ffffff;border:1px solid #8888;vertical-align:-0.1em"></span> `line.structure` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#ffffff;border:1px solid #8888;vertical-align:-0.1em"></span> `white` (`#ffffff`) | 17.04 ~ 21.00 | 7:1 |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#ffffff;border:1px solid #8888;vertical-align:-0.1em"></span> `text.primary` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#ffffff;border:1px solid #8888;vertical-align:-0.1em"></span> `white` (`#ffffff`) | 17.04 ~ 21.00 | 7:1 |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#f0f0f0;border:1px solid #8888;vertical-align:-0.1em"></span> `text.secondary` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#f0f0f0;border:1px solid #8888;vertical-align:-0.1em"></span> `gray.100` (`#f0f0f0`) | 14.95 ~ 18.43 | 7:1 |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#d6d6d6;border:1px solid #8888;vertical-align:-0.1em"></span> `text.muted` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#d6d6d6;border:1px solid #8888;vertical-align:-0.1em"></span> `gray.200` (`#d6d6d6`) | 11.72 ~ 14.45 | 7:1 |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#8fd0ff;border:1px solid #8888;vertical-align:-0.1em"></span> `syntax.keyword` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#8fd0ff;border:1px solid #8888;vertical-align:-0.1em"></span> `cyan.200` (`#8fd0ff`) | 10.25 ~ 12.63 | 7:1 |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#7ee08a;border:1px solid #8888;vertical-align:-0.1em"></span> `syntax.comment` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#7ee08a;border:1px solid #8888;vertical-align:-0.1em"></span> `green.200` (`#7ee08a`) | 10.48 ~ 12.92 | 7:1 |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#ffd84d;border:1px solid #8888;vertical-align:-0.1em"></span> `syntax.literal` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#ffd84d;border:1px solid #8888;vertical-align:-0.1em"></span> `yellow.300` (`#ffd84d`) | 12.32 ~ 15.18 | 7:1 |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#6cb6ff;border:1px solid #8888;vertical-align:-0.1em"></span> `fold.edge` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#6cb6ff;border:1px solid #8888;vertical-align:-0.1em"></span> `sky.300` (`#6cb6ff`) | 7.93 ~ 9.77 | 7:1 |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#00183d;border:1px solid #8888;vertical-align:-0.1em"></span> `fold.band` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#00183d;border:1px solid #8888;vertical-align:-0.1em"></span> `deep.sky` (`#00183d`) |  |  |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#9fd0ff;border:1px solid #8888;vertical-align:-0.1em"></span> `fold.name` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#9fd0ff;border:1px solid #8888;vertical-align:-0.1em"></span> `sky.200` (`#9fd0ff`) | 10.80 (띠 위) | 7:1 |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#d2a8ff;border:1px solid #8888;vertical-align:-0.1em"></span> `peek.edge` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#d2a8ff;border:1px solid #8888;vertical-align:-0.1em"></span> `violet.200` (`#d2a8ff`) | 8.75 ~ 10.79 | 7:1 |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#2a1747;border:1px solid #8888;vertical-align:-0.1em"></span> `peek.band` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#2a1747;border:1px solid #8888;vertical-align:-0.1em"></span> `deep.lilac-strong` (`#2a1747`) |  |  |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#e3c9ff;border:1px solid #8888;vertical-align:-0.1em"></span> `peek.name` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#e3c9ff;border:1px solid #8888;vertical-align:-0.1em"></span> `violet.100` (`#e3c9ff`) | 10.72 (띠 위) | 7:1 |

## 4. 타이포그래피

### 4.1 크기 단계

글자 크기는 **두 단계**뿐입니다. 크기가 많을수록 위계가 흐려지고, 테마와 배율마다 맞출 값이 늘어납니다.

| 단계 | 크기 / 줄 높이 | 인쇄 (96dpi 기준) |
| --- | --- | --- |
| 본문 | 13px / 18px | 9.75pt |
| 보조 | 12px | 9pt |

### 4.2 텍스트의 역할

그림 안의 텍스트는 모두 아래 표의 한 줄에 해당합니다. 글꼴은 모두 블록 글꼴(4.3절) 하나입니다.

| 역할 | 단계 | 글꼴 | 굵기 · 모양 | 색 |
| --- | --- | --- | --- | --- |
| 블록 텍스트 | 본문 | 블록 글꼴 | 보통 | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#151a22;border:1px solid #8888;vertical-align:-0.1em"></span> `text.primary`, 구문 강조는 `syntax.*` |
| 주석 | 본문 | 블록 글꼴 | 보통, 기울임, 구문 강조 없음 | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#22702a;border:1px solid #8888;vertical-align:-0.1em"></span> `syntax.comment` |
| 호출 블록 | 본문 | 블록 글꼴 | Method 이름만 굵게(600) | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#151a22;border:1px solid #8888;vertical-align:-0.1em"></span> `text.primary` |
| 접힌 접기 영역의 이름 | 본문 | 블록 글꼴 | 보통. 이름이 없으면 기울임 | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#151a22;border:1px solid #8888;vertical-align:-0.1em"></span> `text.primary` |
| 분기 라벨 ("참" · "거짓", Case 분기) | 보조 | 블록 글꼴 | 보통 | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#4b5567;border:1px solid #8888;vertical-align:-0.1em"></span> `text.secondary` |
| 접기 영역의 이름 띠 | 보조 | 블록 글꼴 | 굵게(600). 이름이 없으면 기울임 | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#2c55c9;border:1px solid #8888;vertical-align:-0.1em"></span> `fold.name` |
| 펴 보기의 띠 | 보조 | 블록 글꼴 | 호출 블록처럼 Method 이름만 굵게 | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#5f459f;border:1px solid #8888;vertical-align:-0.1em"></span> `peek.name` |
| 접힌 제어 블록 분기 ("⋯ 블록 n개") | 보조 | 블록 글꼴 | 기울임 | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#5a6476;border:1px solid #8888;vertical-align:-0.1em"></span> `text.muted` |
| 빈 분기의 `∅` | 본문 | 도형 (글자 크기에 맞춤) | 보통 | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#5a6476;border:1px solid #8888;vertical-align:-0.1em"></span> `text.muted` |
| 헤더 모양 "모자 · 아치"의 이름 | 본문 | 블록 글꼴 | 보통, 구문 강조 없음 | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#151a22;border:1px solid #8888;vertical-align:-0.1em"></span> `text.primary` |
| 헤더 모양 "제목처럼"의 이름 | 본문 | 블록 글꼴 | 굵게(600) | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#151a22;border:1px solid #8888;vertical-align:-0.1em"></span> `text.primary` |
| 헤더 모양 "제목처럼"의 라벨 (`Event` · `Method`) | 보조 | 블록 글꼴 | 보통 | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#5a6476;border:1px solid #8888;vertical-align:-0.1em"></span> `text.muted` |

- 한글은 획이 많아 같은 크기의 영문보다 작게 읽힙니다. 그래서 그림 안의 가장 작은 텍스트를 **12px(인쇄 9pt)**로 둡니다. 52번째 버전까지 있던 11px(인쇄 8.25pt)은 없앴습니다.
- 굵기는 보통(400)과 굵게(600)만 씁니다. 굵게는 이름(호출 블록의 Method 이름, 펴진 접기 영역의 이름 띠, "제목처럼" 헤더의 이름)에만 씁니다. 이름이 없으면 기울임으로 "아직 이름이 없다"를 보입니다.
- 기울임은 모든 출력에서 같게 보입니다. 번들 글꼴에는 기울임체가 없으므로 화면과 보통의 저장 파일은 브라우저의 합성 기울임으로, 텍스트 외곽선과 PDF는 글리프 외곽선을 기준선 기준으로 약 14도(높이의 1/4) 기울여 그립니다. 글자 폭과 레이아웃은 바뀌지 않습니다 → [[ux-decisions#SL1. 외곽선과 PDF도 기울여 그린다|SL1]]

### 4.3 글꼴

| 자리 | 글꼴 | 정하는 것 |
| --- | --- | --- |
| 그림의 모든 텍스트 | 고정폭 (기본 블록 글꼴) | 고정. 블록 텍스트의 언어와 상관없음 → [[0042-text-kind-keeps-block-font\|ADR-0042]] |
| 화면 | 배포 대상의 기본 글꼴 | 배포 대상 (Obsidian이면 Obsidian의 글꼴) |

- **기본 블록 글꼴은 D2Coding**(고정폭, 보통 굵기)입니다. 블록 텍스트의 언어를 지정하지 않은 문서는 이 글꼴로 그립니다. 나중에 블록 텍스트의 언어나 문서마다 글꼴을 고르는 기능이 들어와도, 그 값이 없는 파일(MVP로 저장한 파일 전부)은 이 글꼴로 그립니다. 라틴 · 유럽 확장, 한글, 그리스, 키릴, 가나를 포함하고 한자는 포함하지 않습니다 → [[0034-default-block-font|ADR-0034]]
- 번들한 글꼴 파일 안의 이름(패밀리 이름)은 `AriadneNSD Mono`입니다. "D2Coding"은 OFL의 예약 글꼴 이름(Reserved Font Name)이라, 문자를 추려 고친 글꼴에는 쓸 수 없습니다. 고정폭 글꼴의 관례(JetBrains Mono 등)를 따른 이름이고, 비례폭 글꼴을 번들하면 `AriadneNSD Sans`로 합니다 → [[dr-0019-bundled-font-name|DR-0019]]. 그림의 `font-family`는 이 이름 다음에 폴백 글꼴 목록을 적습니다 → [[01-file-format#2. 문서 구조]]
- 글꼴은 하나뿐입니다. 언어를 바꾸면 색만 바뀌고 블록의 폭은 그대로라, MVP로 저장한 파일(일반 텍스트)도 그대로 열립니다 → [[0042-text-kind-keeps-block-font|ADR-0042]]
- 블록 텍스트의 공백은 그대로 둡니다(`white-space: pre`). 코드의 들여쓰기가 그림에서도 보여야 합니다.
- 폭은 번들한 글꼴의 폭 표로 계산합니다. 커닝을 끄고, 정수 px로 올립니다 → [[0026-bundled-font-metrics|ADR-0026]]

## 5. 기하와 해부도

*블록마다의 치수. 그림은 렌더러로 그린 실제 블록에 치수선을 얹은 것이다(`pnpm --filter @ariadne-nsd/editor anatomy-figures`로 다시 만듦). 초록 선과 초록 글자는 치수선이고 그림에는 들어가지 않는다. 그림마다 그 그림이 설명하는 배치 규칙 바로 뒤에 둔다.*

| 토큰 | 값 | 무엇 |
| --- | --- | --- |
| `space.pad-x` / `space.pad-y` | 10 / 7px | 블록 안 텍스트의 왼쪽 · 위 여백 |
| `space.line` | 18px | 블록 텍스트 한 줄 |
| `size.block-min-w` | 52px | 블록의 가장 좁은 폭 |
| `size.loop-strip` | 22px | 반복 블록 왼쪽 띠의 폭 |
| `size.if-label` / `size.case-label` | 16 / 28px | If · Case의 조건 칸 아래 분기 라벨 줄 |
| `size.if-head-extra` / `size.case-head-extra` | 70 / 90px | If · Case 조건 칸의 최소 폭에서 조건 텍스트와 양옆 여백에 더하는 폭(빗금이 지나갈 자리) |
| `size.label-room` | 18px | If · Case 분기 하나의 최소 폭에서 분기 라벨의 폭에 더하는 여유 |
| `size.label-inset` | 6px | 분기 라벨과 칸의 구석 사이(왼쪽에 붙는 라벨은 왼쪽 구석, "거짓"과 default 라벨은 오른쪽 구석에서) |
| `size.hat` | 16px | Event · Method 헤더가 솟은 높이 |
| `size.hat-w` | min(110px, 폭 × 0.45) | Event 모자의 폭 |
| `size.hat-room` | 24px | 헤더 모양 그대로일 때 헤더의 최소 폭에서 이름과 양옆 여백에 더하는 폭 |
| `size.diagram-min-w` | 160px | 다이어그램의 가장 좁은 폭 |
| `size.title-tag` | 16px | 헤더 모양 "제목처럼"에서 라벨 줄의 높이. 그 아래 이름 줄은 `space.line` |
| `size.title-gap` | 6px | "제목처럼" 헤더에서 이름 줄과 아랫줄 사이. 헤더의 높이는 16 + 18 + 6 = 40px. 텍스트는 다이어그램의 왼쪽 선에 맞춥니다(`space.pad-x` 없음) |
| `size.comment-top` | 5px | 블록의 위 끝에서 주석의 첫 줄까지 |
| `size.call-bar` | 7px | 호출 블록 세로 이중선의 안쪽 거리 |
| `size.exit-wedge` | 14px | 탈출 블록의 쐐기의 깊이(꼭짓점은 왼쪽 선의 가운데) → [[ux-decisions#XB1. 탈출 블록\|XB1]] |
| `size.parallel-band` | 18px | 병렬 처리 블록의 아래 띠와 텍스트가 없는 위 띠의 두께, 띠 끝 빗금의 가로 폭 → [[ux-decisions#PB1. 병렬 처리 블록\|PB1]] |
| `size.band` | 18px | 이름 띠의 높이 |
| `size.band-text-x` | 10px | 이름 띠 · 펴 보기 띠의 왼쪽 끝에서 펼침 삼각형 자리까지 |
| `size.band-icon-room` | 10px | 이름 띠 · 펴 보기 띠에서 텍스트 앞 펼침 삼각형(`▾`)의 자리. 텍스트는 왼쪽 끝에서 `size.band-text-x` + 10 = 20px(접힌 칸과 같은 자리)에서 시작합니다. 삼각형은 편집 레이어에만 그리지만 이 자리는 저장되는 그림에도 남습니다 → [[ux-decisions#FD8. 이름 띠의 텍스트 자리\|FD8]] |
| `size.fold-icon-room` / `size.fold-extra-h` | 20 / 4px | 접힌 접기 영역 칸에서 이름 앞 펼침 삼각형(`▸`)의 자리, 높이에 더하는 여유. 칸의 높이는 이름의 줄 수 × `space.line` + 2 × `space.pad-y` + 4px(한 줄이면 36px)이고, 가장 좁은 폭은 이름의 폭 + 2 × `space.pad-x` + 20px입니다. 삼각형은 편집 레이어에만 그리지만 이 20px은 저장되는 그림에도 그대로 남습니다. 화면과 파일의 기하는 같기 때문입니다(화면 그대로 → [[0018-save-as-shown\|ADR-0018]]) |
| `size.fold-edge` | 3px | 펴진 접기 영역의 테두리 굵기 (M11에서 선택한 굵기) |
| `size.nest-gap` | 1px | 테두리 안에 테두리가 들어갈 때의 틈 |
| `size.nest-inset` | 4px (= `size.fold-edge` + `size.nest-gap`) | 접기 영역 안에 겹친 테두리가 들어가는 깊이. 제어 블록을 거쳐 들어가도 바깥 테두리의 변에 닿는 쪽은 같은 깊이다 |
| `size.peek-inset` | 4px (= `size.fold-edge` + `size.nest-gap`) | 펴 보인 호출 블록 안에 겹친 테두리(펴진 접기 영역, 펴 보인 호출 블록)가 들어가는 깊이. 보통 블록은 들이지 않고 테두리에 붙인다. 제어 블록을 거쳐 들어가도 바깥 테두리의 변에 닿는 쪽은 같은 깊이다 |
| `size.text-halo` | 3px | If · Case 조건 텍스트 둘레에 까는 배경색 테두리의 두께(텍스트 바깥으로) |
| `space.diagram` | 44px | 다이어그램 사이 |
| `space.kind-gap` | 88px (= 2 × `space.diagram`) | Event 그룹과 Method 그룹 사이 → [[ux-decisions#DA1. Event 무리와 Method 무리 사이\|DA1]] |
| `size.column-min` | 420px | 여러 다이어그램을 줄로 놓을 때 한 줄의 가장 좁은 폭 |
| `space.paper` | 24px | 그림 둘레의 여백 |

**배치 규칙:**

- 블록은 서로 맞붙습니다(NS 차트의 표기). 블록 사이에 틈을 두지 않습니다.
- 텍스트의 기준선은 그 줄(`space.line` 18px)의 아래 끝에서 5px 위입니다. If · Case의 조건 텍스트는 블록 텍스트보다 2px 더 위에 둡니다. 분기 라벨의 기준선은 조건 칸의 아래 끝에서 5px 위입니다(프로토타입의 그림과 같음).
- 블록의 크기: 처리 블록의 높이는 줄 수 × `space.line` + 2 × `space.pad-y`(한 줄이면 32px), 가장 좁은 폭은 `size.block-min-w`와 텍스트 폭 + 2 × `space.pad-x` 가운데 큰 값입니다. 호출 블록의 높이는 32px, 폭은 텍스트 폭 + 2 × `space.pad-x` + 2 × `size.call-bar`입니다. 반복 블록의 조건 칸은 줄 수 × `space.line` + 2 × `space.pad-y`, If는 여기에 `size.if-label`, Case는 `size.case-label`을 더합니다(한 줄이면 32 · 48 · 60px). 모자 · 아치 헤더의 높이는 `size.hat` + 줄 수 × `space.line` + 2 × `space.pad-y`(한 줄이면 48px)입니다.

![[visual-design-anatomy-process.svg|520]]

*처리 블록의 여백과 줄, 여러 줄의 높이, 호출 블록의 세로 이중선.*

- 빈 분기의 `∅`는 지름 7px의 원과 빗금이고 선은 1.1px입니다. 빗금의 양 끝은 원을 둘러싼 사각형보다 가로세로로 1px씩 더 나갑니다 → [[ux-decisions#E1. 빈 갈래의 기호|E1]]
- If · Case의 조건 텍스트는 빗금의 꼭짓점 위 가운데에 두되, 블록 안 여백(`space.pad-x`)을 넘지 않게 밉니다. 조건 칸의 폭과 높이는 늘리지 않으므로(최소 폭은 텍스트 + 양옆 여백 20px + If 70px · Case 90px, 높이는 텍스트 줄 수로 정해짐), 조건이 길면 빗금이 텍스트에 닿을 수 있습니다. 그래서 조건 텍스트 뒤에 **조건 칸의 배경색(`block.branch`)으로 테두리**(`size.text-halo`)를 깔아, 닿는 곳에서만 빗금이 텍스트 둘레에서 끊기게 합니다. 닿지 않으면 테두리는 배경과 같은 색이라 보이지 않습니다 → [[ux-decisions#BH1. If · Case 머리의 폭과 높이|BH1]]

![[visual-design-anatomy-if.svg|720]]

*If의 조건 칸(조건 줄 + 분기 라벨 줄), 분기 라벨의 자리와 빗금의 꼭짓점, 여러 줄 조건, 빈 분기의 `∅`, 조건 텍스트의 배경색 테두리.*

- Case의 선: 긴 빗금은 조건 칸의 왼쪽 위에서 default 칸의 왼쪽 아래까지, 짧은 빗금은 거기서 오른쪽 위까지입니다. 분기 사이의 세로선은 긴 빗금 위의 점에서 조건 칸의 아래 끝까지 내려옵니다. default만 있으면 오른쪽 위에서 왼쪽 아래까지 짧은 빗금 하나만 그립니다.

![[visual-design-anatomy-case.svg|700]]

*Case의 조건 칸과 분기 라벨(default만 오른쪽), default가 없는 Case와 default만 있는 Case.*

- 접힌 분기 · 본문의 칸: 높이는 32px, 가장 좁은 폭은 `space.pad-x` + 16px + 텍스트 폭 + `space.pad-x`입니다. 세 점은 반지름 0.6px에 선 1.2px의 원이고, 중심은 칸의 왼쪽 끝에서 `space.pad-x` + 3 · 7 · 11px, 기준선에서 3.5px 위입니다. 텍스트는 `space.pad-x` + 16px에서 시작합니다.

![[visual-design-anatomy-loop.svg|720]]

*While · Do-While의 왼쪽 띠와 조건 칸, 접힌 본문의 칸(접힌 분기도 같다).*

- 헤더의 곡선: 헤더의 왼쪽 위를 (x, y), 폭을 w, 모자의 폭을 h라 하면, Event 모자는 (x, y + 16)에서 (x + h, y + 16)까지 제어점 (x + 22, y − 2) · (x + h − 22, y − 2)의 3차 베지에 곡선이고, Method 아치는 (x, y + 16)에서 (x + w, y + 16)까지 제어점 (x + 0.2w, y + 1) · (x + 0.8w, y + 1)의 3차 베지에 곡선입니다.

![[visual-design-anatomy-head.svg|690]]

*두 헤더 모양: 모자 · 아치(위)와 "제목처럼"(아래). 다이어그램의 가장 좁은 폭.*

- 이름 띠 · 펴 보기 띠: 가장 좁은 폭은 20px + 텍스트 폭 + `space.pad-x`입니다. 이름 띠의 이름은 줄 바꿈을 공백으로 바꿔 한 줄로 씁니다. 펼침 삼각형은 `▾`가 폭 8px · 높이 5px, `▸`가 폭 5px · 높이 8px입니다.
- 토큰이 없는 작은 값: 접힌 줄의 세 점이 차지하는 자리 16px, 펼침 삼각형의 클릭 영역의 폭 18px, 펼침 삼각형의 중심은 왼쪽 끝에서 11px이고, 이름 띠 · 펴 보기 띠에서는 위 끝에서 9px(띠의 가운데), 접힌 칸에서는 위 끝에서 16px(`space.pad-y` + `space.line` / 2, 이름 첫 줄의 가운데 → [[ux-decisions#FD11. 접힌 칸의 펼침 삼각형 자리|FD11]]), 한 줄에서 맞붙은 두 테두리 사이에 더하는 높이 2px(경계선 1px + `size.nest-gap`). 헤더 모양 "제목처럼"의 라벨은 기준선이 라벨 줄의 아래 끝에서 4px 위입니다.

![[visual-design-anatomy-fold.svg|720]]

*펴진 접기 영역의 이름 띠와 테두리, 접힌 접기 영역의 칸, 이름이 없는 영역, 펴 보인 호출 블록. 펼침 삼각형(`▸` `▾`)은 편집 화면에만 보이고 저장되는 그림에는 들어가지 않는다.*

- 펴진 접기 영역의 안쪽 블록은 테두리에 붙습니다. 테두리 안에 다른 테두리(겹친 접기 영역, 펴 보인 호출 블록)가 들어가면 `size.nest-gap`만큼 띄웁니다. 제어 블록을 몇 겹 거쳐 들어가도, 안쪽 테두리의 변이 바깥 테두리의 왼쪽 · 오른쪽 · 아래 변에 닿으면 똑같이 띄웁니다. 닿지 않는 변은 들이지 않습니다. 겹치거나 이어져도 상자가 따로 보입니다 → [[06-folding#접기 · 펼치기]], [[ux-decisions#NF1. 제어 블록을 거쳐 겹친 테두리|NF1]]

![[visual-design-anatomy-nesting.svg|600]]

*겹친 테두리를 두 배로 키워 그렸다. 테두리 안의 테두리와 이어진 테두리(위), 제어 블록을 거쳐 겹친 테두리(아래).*

![[visual-design-anatomy-diagrams.svg|520]]

*다이어그램 사이와 종이 둘레. Event 무리는 왼쪽, Method 무리는 오른쪽에 쌓는다.*

- 무한 반복 · 탈출 · 병렬 처리의 크기: 무한 반복의 폭은 `size.loop-strip` + 본문의 폭, 높이는 위 · 아래 띠(`size.loop-strip`)와 본문의 높이를 더한 것입니다. 탈출의 높이는 처리 블록과 같고, 가장 좁은 폭은 `size.block-min-w`와 `size.exit-wedge` + 텍스트 폭 + 2 × `space.pad-x` 가운데 큰 값이며, 텍스트는 왼쪽 끝에서 `size.exit-wedge` + `space.pad-x`(24px)에서 시작합니다. 병렬 처리의 아래 띠는 `size.parallel-band`, 위 띠는 텍스트가 없으면 `size.parallel-band`, 있으면 줄 수 × `space.line` + 2 × `space.pad-y`이고 텍스트는 위 띠의 가운데에 둡니다. 띠 끝의 빗금은 가로로 `size.parallel-band`(폭의 반을 넘지 않음)입니다. 가장 좁은 폭은 2 × `size.parallel-band` + `size.block-min-w`, 텍스트 폭 + 2 × `space.pad-x` + 2 × `size.parallel-band`, 분기 폭의 합 가운데 큰 값입니다.

![[visual-design-anatomy-endless-exit-parallel.svg|720]]

*무한 반복의 세 띠, 탈출의 쐐기, 병렬 처리의 띠와 띠 끝의 빗금(위 띠에 텍스트가 없을 때와 있을 때).*

- 편집 레이어의 사각형: 그림은 반 픽셀 옮겨 그리므로 블록의 오른쪽 · 아래 구조선은 상자에서 1px 바깥에 있습니다. 선택 · 호버 · 블록 위 드롭의 사각형은 그 선까지 덮도록 폭과 높이에 1px을 더해 계산합니다. 블록의 왼쪽 위에서 선의 가운데까지의 거리는 선택 1.5px(3px 선), 호버 1.5px(1px 선), 블록 위 드롭 4px(4px 선, 그 밑의 8px 테두리 선도 4px)입니다. 그래서 블록 위 드롭의 테두리 선은 블록의 구조선을 덮고, 주황은 안쪽 2 ~ 6px에 놓입니다. 드롭 위치의 줄은 블록의 양 끝보다 7px 바깥까지 그리고, 양 끝의 화살촉(길이 8px, 높이 12px)은 밑변이 그 바깥 끝에, 꼭짓점이 블록 쪽(안쪽)을 향합니다.

![[visual-design-anatomy-edit-layer.svg|640]]

*편집 레이어(화면에만 보이고 저장되지 않음)를 두 배로 키워 그렸다. 선택, 호버, 드롭 위치, 드래그 중인 블록, 헤더와 분기 라벨의 선택. 인라인 에디터는 7.2의 그림에 있다.*

## 6. 선

| 두드러짐 | 무엇 | 레이어 | 선 | 인쇄 |
| --- | --- | --- | --- | --- |
| 1 (가장 강함) | 인라인 에디터 | 편집 | 1px 실선 <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#d0500b;border:1px solid #8888;vertical-align:-0.1em"></span> `edit.field` + 종이 색 배경(테마의 `paper`) + 커서. 테두리는 선택 하이라이트(3px)보다 가늘고, 블록의 선에서 3px 안쪽에 있어 그 사이 2px에 블록의 색이 보인다. 이 간격은 어느 배율에서나 네 변이 같다. → [[ux-decisions#IE3. 입력 칸의 테두리는 블록의 선 안쪽에 가는 주황\|IE3]]. If · Case · 병렬 처리에서는 글자 둘레(좌우 7px, 위아래 3px, 폭은 60px 이상)만 덮어 사선 · 분기 라벨 · 블록 색이 보인다 → [[ux-decisions#IE2. 조건은 글자 둘레의 작은 칸에서 입력한다\|IE2]]. 분기 라벨과 이름 띠는 12px 글자의 줄(높이 16px, 좌우 4px, 라벨의 폭은 60px 이상)만, 제목 헤더는 이름의 줄(좌우 4px, 위 2px, 아래 4px)만 덮는다 | — |
| 1 | 선택한 블록 · 범위 | 편집 | 3px 실선 <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#d0500b;border:1px solid #8888;vertical-align:-0.1em"></span> `edit.select`. 배경은 칠하지 않음 | — |
| 2 | 펴진 접기 영역 | 문서 | 3px 실선 <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#4f74d6;border:1px solid #8888;vertical-align:-0.1em"></span> `fold.edge` + 이름 띠 | 2.25pt |
| 2 | 펴 보인 호출 블록 | 문서 | 3px 실선 <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#7a5fb8;border:1px solid #8888;vertical-align:-0.1em"></span> `peek.edge` + 띠. 가운데가 블록의 바깥 선에서 1px 안 | 2.25pt |
| 3 | 구조: 블록의 경계, 빗금, Case의 분기 세로선, 호출 블록의 세로 이중선, 이름 띠 · 펴 보기 띠의 아랫줄, "제목처럼" 헤더의 아랫줄 | 문서 | 1px 실선 <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#5b77ad;border:1px solid #8888;vertical-align:-0.1em"></span> `line.structure` | 0.75pt |
| — | 호버 | 편집 | 1px 실선 <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#d0500b;border:1px solid #8888;vertical-align:-0.1em"></span> `edit.hover`. 블록의 바깥 선에서 1px 안(구조선과 겹치지 않음). 병렬 처리의 분기 선택 구간에 호버하면 그 구간과 분기 칸을 합친 상자에 같은 선([[ux-decisions#PH1. 병렬 처리의 분기 선택 구간에 호버 표시\|PH1]]) | — |

- 선택 하이라이트에 배경을 칠하지 않는 이유: 옅은 파랑을 덮으면 블록 배경의 색조가 흐려지고(원칙 2), 구조선의 대비가 2:1 아래로 떨어집니다(원칙 1).
- 선택 하이라이트를 블록 **안쪽**에 그리는 이유: NS 차트의 블록은 서로 맞붙어 있어서, 바깥에 두르면 이웃 블록과 접기 영역의 테두리를 덮습니다.

## 7. 상태

### 7.1 상태 표

| 상태 | 모습 | 레이어 | 토큰 | MVP |
| --- | --- | --- | --- | --- |
| 기본 | 2 ~ 6장 그대로 | 문서 | | 있음 |
| 펴진 접기 영역 | 테두리 + 이름 띠(이름, 굵게) + 띠 아래 1px 구조선(`line.structure`). 이름 띠를 끄면 접기 영역이 없는 것과 똑같음. 편집할 때는 이름 앞에 펼침 삼각형 `▾`(편집 레이어, 저장되지 않음) | 문서 | `fold.*` | 있음 (2026-11-03) |
| 접힌 접기 영역 | 한 줄 칸 + 이름. 편집할 때는 이름 앞에 펼침 삼각형 `▸`(편집 레이어, 저장되지 않음) | 문서 | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#fbfcfe;border:1px solid #8888;vertical-align:-0.1em"></span> `block.folded` | 있음 (2026-11-03) |
| 접힌 제어 블록의 분기 | 한 줄 칸 + "⋯ 블록 n개" (기울임) | 문서 | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#fbfcfe;border:1px solid #8888;vertical-align:-0.1em"></span> `block.folded`, <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#5a6476;border:1px solid #8888;vertical-align:-0.1em"></span> `text.muted` | 있음 (2026-11-03) |
| 펴 보인 호출 블록 | 3px 테두리 + 띠(호출 블록의 텍스트. 편집할 때는 앞에 펼침 삼각형 `▾`, 편집 레이어). 펴진 접기 영역과 모양이 같고 색이 보라다. 안의 텍스트는 다른 블록과 같다. 띠가 있는 동안 세로 이중선은 그리지 않음 | 문서 | `peek.*` | 있음 (2026-11-03) |
| 이름 없는 접기 영역 (펴짐) | 이름 띠에 기본 이름([[06-folding#접기 · 펼치기]])을 기울여 씀 | 문서 | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#2c55c9;border:1px solid #8888;vertical-align:-0.1em"></span> `fold.name` | 있음 (2026-11-03) |
| 이름 없는 접기 영역 (접힘) | 접힌 칸에 기본 이름을 기울여 씀 | 문서 | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#151a22;border:1px solid #8888;vertical-align:-0.1em"></span> `text.primary` | 있음 (2026-11-03) |
| 호버 | 블록의 바깥 선에서 1px 안에 1px 테두리. 선택한 블록에는 그리지 않음 | 편집 | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#d0500b;border:1px solid #8888;vertical-align:-0.1em"></span> `edit.hover` | 있음 |
| 블록 하나를 선택함 | 블록 안쪽 3px 테두리 | 편집 | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#d0500b;border:1px solid #8888;vertical-align:-0.1em"></span> `edit.select` | 있음 |
| 분기 라벨을 선택함 | 조건 칸 아래쪽의 분기 라벨 칸(높이 If `size.if-label` 16px, Case `size.case-label` 28px → [[02-layout#1.4 블록]]) 안쪽 3px 테두리. 블록 선택과 같은 모습 → [[04-navigation-and-selection#분기 라벨 선택]] | 편집 | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#d0500b;border:1px solid #8888;vertical-align:-0.1em"></span> `edit.select` | 있음 |
| 여러 블록을 선택함 | 선택한 블록들을 감싸는 상자 하나. 블록 하나와 같은 모습 | 편집 | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#d0500b;border:1px solid #8888;vertical-align:-0.1em"></span> `edit.select` | 있음 |
| 텍스트를 편집하는 중 | 블록 위치에 종이 색(테마의 `paper`) 입력 필드 + 1px 테두리 + 커서. 상태 표시줄 오른쪽에 `-- 편집 --` | 편집 | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#d0500b;border:1px solid #8888;vertical-align:-0.1em"></span> `edit.field` | 있음 |
| 영역을 선택하는 중 (`v` `V`) | 선택 테두리는 여러 블록을 선택한 것과 같음. 상태 표시줄 오른쪽에 `-- 영역 --` | 편집 (UI) | `edit.select` | 있음 |
| 받아들일 수 없는 입력 | 입력 필드의 테두리가 2px <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#b42318;border:1px solid #8888;vertical-align:-0.1em"></span> `edit.error`로 바뀌고, 상태 표시줄에 이유를 적음. 색에만 기대지 않음 | 편집 | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#b42318;border:1px solid #8888;vertical-align:-0.1em"></span> `edit.error` | 있음 (헤더 이름이 중복될 때만 → [[03-block-rules#Event 헤더]]) |
| 이름이 중복된 헤더 | 경고 세모(11 × 10px, 1.3px 선)와 "이름 중복"(12px). "제목처럼"은 종류 글자의 오른쪽 8px, "도형"은 이름의 오른쪽 8px. 글이 헤더의 오른쪽 끝을 넘으면 세모만 둔다. 이름이 같은 헤더 모두에 붙이고, 이름을 편집하는 헤더에는 붙이지 않는다. 저장 · 내보내기 · 보기 모드에는 없다 → [[ux-decisions#DN1. 이름이 중복된 헤더의 표시\|DN1]] | 편집 | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#b42318;border:1px solid #8888;vertical-align:-0.1em"></span> `edit.error` | 있음 ([[03-block-rules#Event 헤더]]) |
| 주석 보기를 껐을 때 주석이 있는 블록 | 오른쪽 위 18 × 16px 안에 말풍선(11 × 8px, 1px 선, 안은 종이의 색). 헤더에서는 헤더의 오른쪽 위("제목처럼"은 종류 글자의 줄, "도형"은 이름의 줄), 헤더 없는 다이어그램은 본문 위. 포인터를 올리면 주석을 곁에 띄운다 | 편집 | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#22702a;border:1px solid #8888;vertical-align:-0.1em"></span> `syntax.comment` | 있음 ([[03-block-rules#주석]]) |
| 선택한 것이 없음 | 그림에는 표시가 없음. 캔버스 안쪽의 2px 포커스 테두리는 포커스가 올 때 · 빈 곳을 클릭할 때 · 아무 일도 하지 않은 키를 누를 때 1초 보이고 0.3초에 걸쳐 사라짐. 환경 설정으로 항상 보이게 할 수 있음 → [[ux-decisions#CF2. 캔버스의 포커스는 잠깐 보인다\|CF2]] | 편집 (UI) | `ui.accent` | 있음 |
| 드래그 중 | 선택 하이라이트를 그리지 않는다(놓거나 취소하면 다시 그림 → [[ux-decisions#DI1. 드롭 표시와 선택\|DI1]]). 드래그하고 있는 블록은 제자리에서 불투명도 40%(툴바의 블록 아이콘을 드래그할 때는 제자리 표시 없음). 커서 곁에 블록의 텍스트 첫 줄(12px, `ui.panel` 배경, 1px `ui.line` 테두리, 반지름 4px) | 편집 | | 있음 |
| 드롭 위치 | 블록 사이(본문의 맨 앞 · 맨 끝은 본문의 윗선 · 다이어그램의 아랫선)에 4px 가로줄. 밑에 위아래 2px씩의 테두리(8px 줄, 밝은 종이는 흰색, 어두운 종이는 종이 색)를 깐다. 줄은 블록의 양 끝보다 7px 바깥까지 가고, 양 끝에 꼭짓점이 안쪽을 향하는 채운 화살촉(테두리 1.5px) → [[ux-decisions#DI1. 드롭 표시와 선택\|DI1]] | 편집 | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#d0500b;border:1px solid #8888;vertical-align:-0.1em"></span> `edit.drop` | 있음 |
| 분기 사이의 드롭 위치 | 분기 라벨의 왼쪽 · 오른쪽 가장자리에 놓을 때, 새 분기가 생길 경계에 세로 줄. 가로줄을 세운 모양이다: 같은 4px 줄과 8px 테두리, 라벨의 윗변부터 분기 칸의 아랫변까지 가고 양 끝 7px 바깥에 꼭짓점이 안쪽을 향하는 화살촉(`dropBar`, 오버레이의 `bar`). If는 참 칸과 거짓 칸 사이, default 분기 곁은 실제로 생길 자리에 그린다 → [[ux-decisions#BL6. 분기 라벨의 가장자리에 놓기\|BL6]] | 편집 | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#d0500b;border:1px solid #8888;vertical-align:-0.1em"></span> `edit.drop` | 있음 |
| 블록 위에 드롭 (감싸기, 빈 블록 · 빈 default 칸 채우기) | 그 블록 안쪽 4px에 가운데를 둔 4px 실선 테두리. 밑에 같은 위치의 8px 테두리(드롭 위치와 같은 색)를 깔아 안팎 2px씩 떨어져 보인다. 칠과 점선은 없다. 감싸기일 때만 커서 곁에 "If로 감싸기"처럼 결과의 이름 → [[07-drag-and-drop]] | 편집 | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#d0500b;border:1px solid #8888;vertical-align:-0.1em"></span> `edit.drop` | 있음 |
| 드롭할 수 없는 곳 | 줄을 그리지 않고, 커서가 금지 모양 | 편집 | | 있음 |
| 다이어그램의 폭 손잡이 | 포인터가 다이어그램 위에 있으면 오른쪽 선에서 3px 바깥에 4 × 28px 둥근(2px) 막대를 높이의 가운데에 흐리게. 손잡이 위에 오거나 끄는 동안은 선택 색이 되고 오른쪽 선 위에 2px 세로줄, 커서는 좌우 화살표(`ew-resize`). 끄는 동안 커서 곁에 폭(`240 px`). 블록을 끄는 동안과 읽기 전용에서는 그리지 않음 → [[ux-decisions#LT3. 다이어그램의 폭을 끌어 정한다\|LT3]] | 편집 | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#5a6476;border:1px solid #8888;vertical-align:-0.1em"></span> `edit.toggle` · <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#d0500b;border:1px solid #8888;vertical-align:-0.1em"></span> `edit.select` | 있음 |
| 다이어그램의 옮기기 손잡이 | 포인터가 다이어그램 위에 있으면 위 끝의 왼쪽(다이어그램에서 2px 바깥) 12 × 20px 안에 반지름 1.5px 점 여섯(두 줄 세 칸)을 흐리게. 손잡이 위에 오거나 끄는 동안은 선택 색, 커서는 손바닥(`grab`, 끄는 동안 `grabbing`). 끄는 동안 붙은 가장자리에 1px 안내선(선택 색). 블록 · 폭을 끄는 동안과 읽기 전용에서는 그리지 않음 → [[ux-decisions#DG1. 다이어그램을 끌어 옮긴다\|DG1]] | 편집 | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#5a6476;border:1px solid #8888;vertical-align:-0.1em"></span> `edit.toggle` · <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#d0500b;border:1px solid #8888;vertical-align:-0.1em"></span> `edit.select` | 있음 |
| 빈 분기 | If · Case · 병렬 처리의 분기에 빈 블록 하나만 있으면 칸 가운데에 `∅` | 문서 | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#5a6476;border:1px solid #8888;vertical-align:-0.1em"></span> `text.muted` | 있음 |
| 헤더 모양 "제목처럼" | 모자 · 아치 없이 라벨 + 굵은 이름 + 아랫줄 1px. 선택하면 헤더 전체(라벨부터 아랫줄까지)를 블록 하나처럼 두름. 글자가 다이어그램의 왼쪽 선에 붙어 있으므로 선택 테두리는 왼쪽 · 위 · 오른쪽으로 4px 넓혀(아래는 그대로) 글자를 덮지 않음 | 문서 | `text.*`, `line.structure` | 있음 |
| 두 키 조합을 기다림 | 첫 키 뒤 0.4초가 지나면 선택 바로 아래(선택의 왼쪽 끝에서 최대 24px 안쪽, 선택 아래 4px → [[ux-decisions#KA1. 키 힌트와 키보드 메뉴의 가로 위치\|KA1]])에 키 힌트. 맨 위에 첫 키와 묶음 이름(`ui.muted`), 그 아래에 한 줄에 하나씩 이어 누를 키(화면 글꼴 굵게 `ui.accent`), 블록 종류의 줄이면 블록 아이콘(툴바와 같은 22 × 16px → [[ux-decisions#MI1. 팝업 메뉴의 블록 아이콘과 순서\|MI1]]), 명령 이름(`ui.text`). 키 · 포인터로 고른 줄은 바탕 `ui.accent-soft`(메뉴의 포커스 받은 줄과 같음 → [[ux-decisions#K5. 키 힌트에서 줄을 고른다\|K5]]). 배경 `ui.panel`, 테두리 1px `ui.line`, 왼쪽 띠 3px `ui.warn`, 그림자. 아래에 공간이 모자라면 선택 위로 뒤집고, 뷰포트 밖으로 나가지 않게 밀어 넣음 → [[08-keymap]], [[ux-decisions#K3. 두 키 조합의 안내 자리 (다시)\|K3]] | 편집 (UI) | `ui.*` | 있음 |

**겹칠 때의 규칙:**

- 편집 레이어는 항상 문서 레이어 위에 그립니다. 선택 하이라이트는 접기 영역과 펴 보인 호출 블록의 테두리 위에 옵니다.
- 인라인 에디터가 열리면 그 블록의 선택 하이라이트는 그리지 않습니다(같은 위치에 두 테두리를 겹치지 않음) → [[ux-decisions#IE1. 인라인 에디터가 열린 동안의 선택 하이라이트|IE1]]
- 드래그하는 동안 선택 하이라이트를 그리지 않는 것(7.1의 '드래그 중')은, 선택한 블록의 곁 · 위에 놓을 때 드롭 표시가 같은 주황의 선택 테두리에 묻히지 않게 하려는 것입니다 → [[ux-decisions#DI1. 드롭 표시와 선택|DI1]]
- 펴 보인 블록도 선택할 수 있고 모습은 같습니다. 편집할 수 없다는 것은 보라색 테두리와 띠가 이미 알립니다 → [[06-folding#호출 블록 펴 보기]]

### 7.2 그림

> [!example] 문서 레이어: 호출 블록 · Method · 펴 보기 · 접기 영역
> 왼쪽 quicksort에서 partition 호출 블록을 펴 보았습니다(보라색 테두리와 띠). 오른쪽 partition의 접기 영역 "준비"는 펴 보인 곳에도 같은 모습입니다. 아래 두 블록은 접힌 호출 블록(세로 이중선)입니다.
>
> ![[visual-design-document-marks.png|560]]

> [!example] 접힌 모습과 Case
> 왼쪽은 If의 "참" 분기를 접은 모습입니다(아래에 접힌 접기 영역 "로그 남기기"). 오른쪽은 분기가 넷인 Case입니다.
>
> ![[visual-design-folded.png|330]] ![[visual-design-case.png|500]]

> [!example] 편집 레이어: 블록 하나를 선택함 · 여러 블록을 선택함 · 편집하는 중
> 선택 하이라이트는 주황, 펴진 접기 영역("센서 읽기")의 테두리는 파랑입니다. 선택 하이라이트가 파일에 들어가는 표시와 섞이지 않습니다.
>
> ![[visual-design-select-one.png|320]] ![[visual-design-select-range.png|320]] ![[visual-design-editing.png|320]]

> [!example] 분기 라벨을 선택함 · 선택한 것이 없을 때의 키보드 포커스
> ![[interaction-branch-label.png|480]] ![[visual-design-focus-none.png|380]]

> [!example] 키 힌트 (`a`를 누르고 0.4초 뒤)
> ![[visual-design-key-hint.png|300]]

## 8. 테마

- **테마**는 그림의 색 묶음입니다. 3장의 의미 · 구성 요소 토큰이 어느 색을 가리키는지를 정합니다. 문서마다 선택하고 파일과 함께 갑니다. 그래서 누가 어디서 열어도, 저장된 그림과 인쇄물과 PNG도 같은 색입니다([[01-requirements#^r-lay|R-LAY-08]], [[01-requirements#^r-fmt|R-FMT-08]]). → 선택한 과정은 M17 테마 시안(TH1 · 1번): https://claude.ai/artifact/CABapWNP4NnQupcmTpwyZf, 사본 `diary/assets/2026-10-17-theme-study.html`
- 테마는 **넷**입니다. 문서 설정의 "테마"에서 이 차례로 나옵니다 → [[ux-decisions#TM1. 테마는 넷 (밝은 · 어두운 · 고대비 · 흑백 인쇄)|TM1]]

| 테마 (화면의 이름, 영어 화면) | 파일의 이름 | 종류 | 값 | 대비의 기준 |
| --- | --- | --- | --- | --- |
| 밝은 테마 (Light) | `default` | 밝음 | 3.3절 | 텍스트 4.5:1, 선 3:1 |
| 어두운 테마 (Dark) | `dark` | 어두움 | 3.5절 | 텍스트 4.5:1, 선 3:1 |
| 고대비 (High contrast) | `high-contrast` | 어두움 | 3.6절 | 텍스트 7:1, 선 7:1 |
| 흑백 인쇄 (Black and white print) | `print` | 밝음 | 9.3절 | 21:1 |

- 새 문서는 밝은 테마로 시작합니다. 테마를 바꾸는 것은 문서를 수정하는 것이라 실행 취소의 대상이고, 저장하지 않은 표시(`●`)가 붙습니다. 저장되는 그림은 고른 테마 그대로입니다(화면 그대로 저장, [[0018-save-as-shown|ADR-0018]]) → [[ux-decisions#TM2. 테마는 문서 설정의 한 줄|TM2]], [[ux-decisions#TM3. 테마를 바꾸는 것은 실행 취소의 대상|TM3]]
- 파일에는 테마의 **이름만** 적습니다(`settings.theme`). 지원하지 않는 이름(뒤 버전의 테마)으로 그린 문서는 밝은 테마로 그리고, 이름은 유지하므로 다시 저장해도 사라지지 않습니다 → [[0044-document-themes|ADR-0044]], [[01-file-format]]
- **종류**(밝음 · 어두움)는 종이의 밝기입니다. 편집 레이어(선택 · 호버 · 드롭 위치 · 인라인 에디터)는 화면 색이 아니라 이 종류를 따릅니다(3.4절) → [[ux-decisions#TM4. 편집 레이어는 종이의 종류를 따른다|TM4]]
- **흑백 인쇄**([[01-requirements#^r-lay|R-LAY-08]]의 흑백 인쇄 모드)는 문서의 테마 하나입니다. 모든 배경은 흰색, 선과 텍스트는 검정, 구문 강조는 끄고, 점선과 테두리 굵기는 유지합니다. 원칙 2 덕분에 뜻은 그대로입니다. 펴진 접기 영역과 펴 보인 호출 블록은 모양이 같아지고 띠의 글자(영역 이름과 호출문)로 구별합니다 → [[ux-decisions#4.1 호출 블록 펴 보기 (R6)|Q15-a]]. 값은 9.3절에 있습니다.
- **화면 색**(메뉴 바, 툴바, 캔버스 배경, 메뉴)은 테마에 넣지 않습니다. 사용자의 설정이고 파일에 저장되지 않습니다. 밝은 화면 색과 어두운 화면 색이 있고, Obsidian에서는 Obsidian의 밝기를, 데스크톱과 웹에서는 기기의 밝기를 따릅니다([[01-requirements#^r-obs-3|R-OBS-10]]). 그래서 어두운 화면에 밝은 테마의 종이가 놓일 수 있습니다(M17의 TH2 · 1번). 반대로 밝은 화면에 어두운 테마의 종이도 놓입니다.
- **고대비**([[01-requirements#^r-nfr|R-NFR-07]])는 두 곳에 나뉩니다. 화면은 운영체제가 더 높은 대비를 요청할 때(`prefers-contrast: more`) 고대비 화면 색으로 바뀝니다(3.4절). 그림은 문서의 테마로 고대비를 고릅니다(3.6절). 운영체제의 설정이 문서의 테마를 바꾸지는 않습니다. 바꾸면 저장되는 그림과 다른 사람이 보는 그림이 달라지기 때문입니다 → [[ux-decisions#TM5. 고대비는 화면 색과 테마로 나눈다|TM5]]
- 테마가 바꿀 수 없는 것: 5장의 치수, 6장의 선 굵기, 블록의 모양, 글꼴(원칙 6).

> [!example] 같은 그림을 네 테마로 (왼쪽부터 밝은 테마 · 어두운 테마 · 고대비 · 흑백 인쇄)
> 블록의 크기와 자리는 넷이 같습니다.
>
> ![[visual-design-themes.png|720]]

## 9. 렌더링 규칙

### 9.1 픽셀에 맞추기

설계 문서는 확대해서 보고 인쇄합니다. 100% 배율에서 곧은 선은 픽셀 격자에 맞춥니다.

- 그림 전체를 반 픽셀 옮깁니다(`translate(.5 .5)`). 그러면 정수 좌표에 놓은 1px 선이 한 픽셀 줄을 꼭 채웁니다.
- **홀수 굵기**(1px, 3px)의 선은 가운데가 반 픽셀에, **짝수 굵기**(2px)의 선은 가운데가 정수 픽셀에 오게 놓습니다. 그래서 3px인 접기 영역 테두리와 선택 하이라이트는 블록의 경계에서 1px 안에 가운데를 둡니다.
- 가로세로 사각형과, 가로세로로만 이은 채우지 않은 경로(Case 갈래 선, 호출 막대)에 `shape-rendering="crispEdges"`를 씁니다. 빗금과 곡선은 안티앨리어싱 그대로 둡니다.
- 테두리 안의 테두리는 1px 틈을 두므로, 겹치거나 이어져도 선이 하나로 뭉개지지 않습니다.

### 9.2 배율과 출력

| 어디서 | 1px은 | 규칙 |
| --- | --- | --- |
| 편집 화면 100% | 화면의 1 CSS px | 9.1의 규칙으로 곧음 |
| 편집 화면 40 ~ 300% | 배율만큼 굵어짐 | 벡터로 다시 그리므로 흐려지지 않음. 선 굵기도 함께 커짐(그림의 비례를 지킴). 배율 × 화면 배율(`devicePixelRatio`)이 정수가 아니면 화면에서만 크리스프 도형의 `stroke-width`를 `max(1, round(굵기 × 배율)) / 배율`로 맞춰 언제나 정수 장치 픽셀로 그림(1px 선이 1px과 2px로 섞이는 것을 막음). 줌 · 화면 배율이 바뀌면 다시 맞추고, 저장하는 그림은 바뀌지 않음 |
| 고해상도 화면 (2배) | 물리 2픽셀 | 반 픽셀 문제가 사라짐 |
| Obsidian 노트에 넣은 SVG | 노트 폭에 맞춰 줄어들 수 있음 | 50%까지 줄면 1px 선이 옅어짐. 선은 0.5px까지, 본문은 6.5px, 보조 텍스트는 6px까지 내려감 |
| PDF와 인쇄 | 0.75pt (96dpi 기준) | 가장 가는 선 0.75pt, 가장 작은 텍스트 9pt |

### 9.3 흑백 인쇄 팔레트의 값

테마 `print`(흑백 인쇄)의 값입니다. 원시 토큰은 `white`(`#ffffff`) · `black`(`#000000`)입니다.

| 의미 토큰 | 값 |
| --- | --- |
| `paper`, 모든 `block.*`, `fold.band`, `peek.band` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#ffffff;border:1px solid #8888;vertical-align:-0.1em"></span> `#ffffff` |
| `line.structure`, `text.*`, `fold.edge`, `fold.name`, `peek.edge`, `peek.name` | <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#000000;border:1px solid #8888;vertical-align:-0.1em"></span> `#000000` |
| `syntax.*` | `text.primary`와 같음 (강조 끔) |

### 9.4 움직임

움직임은 두지 않습니다. 접기와 펴기, 펴 보기, 선택은 바로 바뀝니다. 편집기는 키보드로 빠르게 다루는 도구라, 움직임이 입력을 기다리게 해서는 안 됩니다. 예외: 캔버스 포커스 테두리는 0.3초에 걸쳐 사라지고, 보기 모드의 편집하기 버튼은 반짝입니다(둘 다 "움직임 줄이기" 설정에서는 없습니다).

- 상태 표시줄의 알림은 나타날 때 색을 바꾸지 않습니다 → [[ux-decisions#NT1. 상태 표시줄의 알림은 나타날 때 색을 바꾸지 않는다|NT1]]. 토스트도 움직임 없이 나타나고 사라집니다. 사라지는 때 → [[02-interaction-rules#피드백]]
- 키 힌트는 0.4초를 기다렸다가 한 번에 나타나고 한 번에 사라집니다(서서히 나타나지 않음). 기다리는 것은 키를 잘 아는 사람의 화면이 깜박이지 않게 하려는 것입니다.
- 키나 휠로 선택한 블록이 화면 밖으로 나가면 캔버스가 따라 스크롤합니다. 이것은 바로 이동합니다(부드러운 스크롤 없음).
- 운영체제의 "움직임 줄이기" 설정(`prefers-reduced-motion`)을 따릅니다.

## 10. 접근성 검증

방법: 대비율은 WCAG 2.2의 상대 휘도로 계산했습니다. 색각 이상은 Machado(2009) 행렬로 색 차이 ΔE(CIE76)를 계산하고, Chrome의 시각 결함 에뮬레이션으로 그림을 찍었습니다. 흑백 명도는 CIELAB의 L*입니다. 계산은 `diary/assets/2026-10-17-color-check.py`가 합니다.

### 10.1 대비율

3.3 · 3.5 · 3.6 · 9.3절의 표가 결과입니다. 네 테마의 모든 텍스트와 뜻을 가진 선이, 쓰이는 모든 배경에서 기준을 넘습니다. 밝은 테마 · 어두운 테마 · 흑백 인쇄는 AA(텍스트 4.5:1, 선 3:1), 고대비는 텍스트와 선 모두 7:1입니다. 편집 레이어의 표시는 네 테마 모두에서 3:1을 넘습니다(3.4절). 단위 테스트(`theme.test.ts`, `overlay.test.ts`)가 테마마다 이 기준을 확인하므로, 테마의 색을 바꾸면 기준에 미달하는 쌍이 바로 드러납니다. 기준에 미달하는 쌍은 실제로 함께 쓰이지 않는 쌍뿐입니다. 예를 들어 펴 보인 호출 블록의 띠 위에는 구문 강조가 없습니다(띠의 텍스트는 `peek.name` 한 색).

밝은 테마에서 기준에 미달하는 쌍:

| 쌍 | 대비율 | 쓰임 |
| --- | --- | --- |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#22702a;border:1px solid #8888;vertical-align:-0.1em"></span> `syntax.comment` / <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#ddd4ef;border:1px solid #8888;vertical-align:-0.1em"></span> `peek.band` | 4.31 | 쓰이지 않음 |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#8a5a00;border:1px solid #8888;vertical-align:-0.1em"></span> `syntax.literal` / <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#ddd4ef;border:1px solid #8888;vertical-align:-0.1em"></span> `peek.band` | 4.16 | 쓰이지 않음 |
| <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#5a6476;border:1px solid #8888;vertical-align:-0.1em"></span> `text.muted` / <span class="color-chip" style="display:inline-block;width:0.9em;height:0.9em;background:#ddd4ef;border:1px solid #8888;vertical-align:-0.1em"></span> `peek.band` | 4.19 | 글자로는 쓰이지 않음. 같은 색의 펼침 삼각형(`edit.toggle`)은 이 띠 위에 그리며, 도형이라 기준은 3:1 |

### 10.2 색각 이상과 흑백

> [!example] 같은 그림을 흑백 · 녹색맹 · 적색맹 · 청색맹으로 봄
> 네 그림 모두에서 블록 종류가 모양으로 구분됩니다(원칙 2).
>
> ![[visual-design-vision-grayscale.png|300]] ![[visual-design-vision-deuteranopia.png|300]]
> ![[visual-design-vision-protanopia.png|300]] ![[visual-design-vision-tritanopia.png|300]]

| 색이 가까워지는 쌍 | 보통 ΔE | 가장 가까울 때 | 그래도 구분되는 이유 |
| --- | --- | --- | --- |
| If 배경 / Event 배경 | 8.7 | 적색맹 1.1 | 빗금과 모자 |
| 반복 배경 / 호출 배경 | 5.2 | 적색맹 2.5 | 왼쪽 띠와 세로 이중선 |
| 주석 / 숫자 | 56 | 적색맹 9.2 | 주석은 `//`로 시작하고 줄 끝까지 감 |

### 10.3 키보드와 포커스

- 선택한 블록의 테두리가 키보드 포커스의 자리입니다. 선택한 것이 없을 때의 캔버스 포커스 테두리가 보이는 때는 7.1과 [[04-navigation-and-selection]]에 있습니다. 환경 설정으로 항상 보이게 하는 방식이 있어 WCAG 2.4.7(포커스가 보이는 방식이 하나는 있어야 함)을 채웁니다. 캔버스 포커스 테두리(`ui.accent`)는 종이가 아니라 종이 바깥의 배경(`ui.bg`) 위에 그립니다. 밝은 종이 위에서는 어두운 화면 색의 `ui.accent`가 2.3:1밖에 되지 않습니다 → [[ux-decisions#CF2. 캔버스의 포커스는 잠깐 보인다|CF2]]
- 편집 레이어의 모든 표시는 색과 함께 모양(테두리, 줄, 커서, 상태 표시줄의 텍스트)로도 알립니다.

## 11. 명세와 지금 코드가 다른 곳

지금은 명세와 코드가 다른 곳이 없습니다.

## 12. 미결정 사항

- 비례폭 글꼴(분기 라벨 등의 자리, 그리고 블록 텍스트를 문장으로 쓰는 문서). 아직 없다. 들인다면 블록 텍스트의 언어가 아닌 다른 문서 설정으로 고르게 한다. 그래야 이미 저장한 파일이 다시 배치되지 않는다 ([[0034-default-block-font|ADR-0034]], [[0042-text-kind-keeps-block-font|ADR-0042]])
- 화면의 나머지(툴바, 메뉴, 모달, 설정 화면, 아이콘)의 모습. 배포 대상마다 그 앱의 모습을 따를지, 공통 모습을 둘지. 웹의 배치는 [[10-screen-layout|화면 배치]]에서 정했고, 아이콘의 그림과 색이 남았습니다
- 어두운 화면 색에서 종이를 화면에서만 조금 어둡게 할지 (저장되는 색은 그대로)
- 화면에서만 그림을 고대비로 보는 "보기 전용" 선택(저장되는 그림과 다른 사람의 화면은 문서의 테마 그대로)을 둘지. 지금은 고대비가 필요하면 문서의 테마를 고대비로 바꾼다 → [[ux-decisions#TM5. 고대비는 화면 색과 테마로 나눈다|TM5]]
- 운영체제의 강제 색 모드(`forced-colors: active`, Windows의 대비 테마)에서 그림을 그대로 유지할지, 운영체제의 색으로 바꿀지. 지금은 따로 다루지 않는다(테스트하지 않음)
- 사용자가 테마를 더 만들 수 있게 할지(사용자 정의 테마)
