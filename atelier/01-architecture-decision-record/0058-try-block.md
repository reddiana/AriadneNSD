---
title: "ADR-0058: 예외 처리(Try) 블록을 더하고 형식 버전을 3으로 올린다"
tags:
  - adr
status: 승인
date: 2026-12-05
supersedes:
superseded-by:
---

# ADR-0058: 예외 처리(Try) 블록을 더하고 형식 버전을 3으로 올린다

> [!NOTE] 이후 변경
> - 2026-12-06: 새로 삽입한 Try는 첫 catch 라벨의 인라인 에디터를 열지 않고 try 본문의 빈 블록을 선택한다. 감싼 Try도 첫 catch 라벨을 열지 않고 새 Try 블록을 선택한다 → [[ux-decisions#NB1. 텍스트가 없는 블록을 넣은 직후|NB1]]
> - 2026-12-05: 이 결정의 모델 · 파일 형식 · 모양 · 조작은 그대로다. 구현은 Try를 블록 종류 표([[0055-block-kind-descriptor|ADR-0055]])에 분기 블록으로 등록했고, 표가 표현하지 못한 것(본문과 분기를 함께 보유한다, 분기가 세로로 쌓인다, 마지막 분기인 finally를 삭제할 수 있다)은 블록 종류를 `'try'`와 비교하는 코드(로직 10개 파일 21곳)로 작성했다. 표가 이것들을 독립된 값으로 기술하게 하고, 비교는 finally 더하기의 두 파일에만 두었다(같은 날 구현) → [[0060-block-structure-facts|ADR-0060]], [[block-kind-addition-review]]

## 배경

Structorizer의 `.nsd` 파일을 가져오고 내보내는 일([[01-requirements#^r-exp|R-EXP-05]], [[0059-structorizer-nsd-import-export|ADR-0059]])에서 우리 블록 종류에 맞는 것이 없는 것이 하나 있었다. Structorizer의 Try 블록(try 본문 · catch · finally)이다. 시안 M108의 Q4에서 Claude는 표지 블록으로 펴서 가져오는 안을 추천했고, 메인테이너는 어느 안도 고르지 않고 "Try를 만듭시다."라고 답했다(2026-12-05).

Structorizer의 Try(소스 `Try.java`, 사용자 안내서)는 3.29-07에 생겼고, 안내서가 스스로 "NS 차트 표준(DIN 66261)에 없음, 실험적"이라고 적는다. catch는 하나뿐이고 블록의 글이 예외 변수다. finally는 비면 그리지 않는다. 던지기는 따로 블록이 없고 탈출 블록에 `throw`를 적는다.

모양과 규칙은 시안 M109에서 정했다 → https://claude.ai/artifact/JxnWy846Gyj1JZwhKk9Shc (사본 `diary/assets/2026-12-05-try-block-study.html`)

## 결정 기준

- Structorizer와 오갈 때 블록을 잃지 않는다.
- 있는 블록의 말투(머리 띠와 왼쪽 띠, 분기 라벨, 분기 명령)를 다시 써서 새로 배울 것을 줄인다.
- 코드의 예외 처리(Java `catch` 여럿, Python `except` 여럿)를 그대로 그릴 수 있다.
- 블록 종류의 사실은 블록 종류 표 하나에 둔다([[0055-block-kind-descriptor|ADR-0055]]).

## 검토한 대안

시안 M109의 물음마다 견준 안이다.

- **모양(Q1):** 1번 머리 띠 셋과 왼쪽 띠(반복 블록의 말투) · 2번 try 본문을 점선으로 감쌈(점선은 편집 표시와 뜻이 겹침) · 3번 가로 칸 셋(병렬 처리처럼 "나란히 돈다"로 읽힘). 1번일 때의 이음(Q1-가): 가 띠마다 선 · 나 구역마다 ㄱ자(Claude의 추천) · 다 왼쪽 띠 하나.
- **catch의 수(Q2):** 1번 하나(Structorizer와 같음, Claude의 추천) · 2번 여럿. 2번일 때 `.nsd`로 내보내는 법(Q2-가): 1번 겹친 Try · 2번 첫 catch만.
- **finally(Q3):** 1번 있어도 없어도(Case의 default처럼 분기, 더하고 지움) · 2번 늘 있음 · 3번 늘 있지만 비면 숨김(Structorizer).
- **키 · 툴바(Q4):** 1번 키와 메뉴 · 팔레트에만, 툴바에는 없음 · 2번 툴바에도 열째 아이콘.
- **형식 버전:** 그대로 2(옛 앱은 `"try"`를 모르는 값으로 보고 "손상"이라 알림) · 3으로 올림(옛 앱이 "앱 업데이트"를 안내함, [[0057-merge-for-into-while|ADR-0057]]과 같은 규칙).

## 결정

메인테이너, 2026-12-05: Q1 1번, Q1-가 다, Q2 2번, Q2-가 1번, Q3 1번, Q4 1번. 형식 버전은 3(시안의 확인 C5).

- **모델:** 블록 종류 `try`를 더한다. `{ id, kind: 'try', body: Seq, catches: Catch[], finally: Branch | null }`. `Catch`는 Case의 분기(`Arm`)와 같은 모양(`id` · `label` · `body`)이고 `label`이 예외 변수나 선언(`e`, `IOException e`, 비어도 됨)이다. 블록 자체에는 글(`text`)이 없다(무한 반복처럼). catch는 하나 이상(불변식), finally는 없거나 맨 끝에 하나다.
- **모양:** 왼쪽 띠가 try 띠의 위에서 블록의 아래까지 끊기지 않는다. 띠는 `try`, catch마다 `catch 라벨`, 있으면 `finally`이고, 띠와 왼쪽 띠 사이, 구역과 구역 사이의 왼쪽 띠 위에는 선이 없다(띠는 위아래 본문의 테두리로만 나뉜다). 낱말 `try` · `catch` · `finally`는 굵게, 그림 문구의 언어와 상관없이 영어다. 색은 테마마다 새 색 하나.
- **편집:** catch는 Case의 분기처럼 더하고 지우고 옮기고 라벨을 고친다. 마지막 catch는 지울 수 없다. finally는 따로 더하고, 분기 선택으로 지운다. 새 Try는 빈 try 본문과 빈 catch 하나(finally 없음)로 들어온다. 감싸면 선택한 블록이 try 본문이 된다.
- **키 · 메뉴:** 삽입 `a` `y` / `A` `y`, 감싸기 `s` `y`(`t`는 병렬 처리가 씀). 다이어그램 › 삽입, 감싸기 ▾, 컨텍스트 메뉴, 커맨드 팔레트, 드래그 감싸기 메뉴에 두고 툴바의 블록 아이콘에는 두지 않는다(툴바의 아홉은 NS 차트 표준의 블록과 호출).
- **던지기:** 따로 블록을 두지 않고 탈출 블록에 `throw x`로 적는다.
- **형식:** `currentFormatVersion = 3`. 마이그레이션 v2→v3은 바꿀 것이 없다. 공유 링크 · 클립보드 · 스킬 · `llms.txt`의 JSON도 버전 3이다.
- **`.nsd`:** catch가 하나면 Structorizer의 Try 하나로, 여럿이면 겹친 Try로 낸다(안쪽 Try에 try 본문과 첫 catch, 바깥 Try마다 다음 catch, finally는 맨 바깥). 다시 가져오면 겹친 Try 그대로 들어온다(일부러 겹친 Try와 구별할 수 없어 합치지 않음) → [[0059-structorizer-nsd-import-export|ADR-0059]]

## 결과

- 좋아지는 점: Structorizer의 과제 파일을 블록 하나 잃지 않고 오간다. 코드의 `try` 문을 그대로 그린다.
- 감수하는 점: NS 차트 표준에 없는 블록이 하나 늘었다(Event 헤더처럼 표준 밖의 표기). 이 결정 뒤의 앱이 쓴 파일 · 링크는 이전 판이 "앱 업데이트"로 거절한다. catch가 여럿인 Try는 Structorizer에서 겹친 Try로 보인다.
- 후속 작업: [[01-requirements#^r-blk|R-BLK-16]]. 모델 · 파일 형식 · 스키마 · UX(블록 규칙, 키 표, 시각 디자인) 문서와 스킬 · `llms.txt`를 맞춘다.
