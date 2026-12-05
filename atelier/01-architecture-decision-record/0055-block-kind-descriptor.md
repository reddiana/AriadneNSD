---
title: "ADR-0055: 블록 종류의 사실은 core의 기술자 표 하나에 둔다"
tags:
  - adr
status: 승인
date: 2026-11-29
supersedes:
superseded-by:
---

# ADR-0055: 블록 종류의 사실은 core의 기술자 표 하나에 둔다

> [!NOTE] 이후 변경
> - 2026-12-05: Try 블록([[0058-try-block|ADR-0058]])을 추가한 결과가 QA-12의 응답 측정(정해진 곳 밖의 `core` · `editor` 파일의 변경 0개)과 달랐다. 정해진 곳 밖의 로직 18개 파일을 수정했고, 블록 종류를 `'try'`와 비교하는 코드가 로직 10개 파일에 21곳 있다. 새 동작(finally 더하기 명령, 세로로 쌓인 본문의 방향키)을 제외한 원인은 표의 분류(`group`) 하나가 독립된 사실 셋(본문을 직접 보유하는가, 분기 목록이 있는가, 분기의 배치)을 겸한 것이다. 분류를 표에서 제거해 본문의 유무(`hasBody`)와 분기의 규칙에서 파생하고, 분기의 규칙에 배치와 마지막 분기의 규칙을 추가하고, lint 규칙이 종류마다 허용하는 파일을 제한하게 하기로 했다(구현 전). QA-12의 응답도 그때 수정한다 → [[0060-block-structure-facts|ADR-0060]], [[block-kind-addition-review]]
> - 2026-11-29: 이해를 돕는 그림 셋(결정 전에 흩어진 사실, 기술자의 표와 읽는 곳, 새 종류를 추가할 때 고치는 곳)을 배경 · 결정 · 결과 곁에, 견주어 볼 수 있게 같은 틀의 그림을 대안 A ~ D마다 더했다. 본문의 글은 그대로다(메인테이너가 정함).
> - 2026-11-29: 이전의 core(2-1)와 `editor`의 구조 순회(2-2)를 구현했다. 표는 `core`의 `model/block-kinds`에 있고, 표와 기술자의 대조(T-2204 ~ T-2207)와 종류의 목록에서 생성하는 테스트(T-2200 ~ T-2203, T-0171)가 있다. 분기 삭제의 거절 사유 코드는 종류별 키로 바꾸기(2-4) 전이라 `lastArm` · `lastParallelBranches` 그대로이고, 표에서 파생한 종류를 키로 하는 `Record`로 고른다. `editor`의 사실 조회 · 키와 툴바의 표 · 문구 키 · 규칙 검사(2-3 ~ 2-5)는 남았다 → [[2026-11-29-05-stage2-impl-2-1-2]]
> - 2026-11-29: 아래 "미결정" 넷을 정했다(Claude가 정함, 메인테이너 위임, 확인받지 않음). 조작 규칙의 표 아래에 파생되는 열의 문단을 추가한다. 텍스트의 역할 이름은 이 기술자에 둔다(3단계는 블록의 텍스트를 필드 하나로 다룬다). 호출 블록의 키 글자는 `editor`의 키 · 툴바 표에 넣지 않는다. 경계의 검사는 타입 정보를 쓰는 lint 규칙으로 한다(프로토타입으로 확인: 모양의 모듈을 포함하고 지금의 위반은 0건). 근거와 규칙의 정의 → [[block-kind-descriptor-spike#11. 미결정 넷의 결정]]
> - 2026-12-05: 블록 종류 표에서 `for` 행을 뺐다(For를 While에 합침) → [[0057-merge-for-into-while|ADR-0057]]
> - 2026-11-29: 3단계(텍스트 필드의 표, 명령 뒤의 선택, 실행 취소 묶음)의 구조를 [[0056-field-table-and-commit-defaults|ADR-0056]](승인)으로 정했다. 필드의 사실은 `editor`의 모듈에 두고, 블록의 텍스트에 관해서는 이 기술자의 `hasText`만 읽는다

## 배경

조작 규칙은 블록 종류마다 다른 것을 표 하나로 모았다([[02-interaction-rules#블록 종류]], [[ux-decisions#CR2. 공통 규칙에 컨테이너 · 블록 종류 · 필드 · 받는 대상 · 삽입 위치의 표|CR2]]). 아키텍처는 조작 규칙의 개념 하나에 구성 요소 하나를 대응시키는 것을 방침으로 하고, 그 표에서 "블록 종류의 표"는 아직 "`core`와 `editor`의 종류별 분기, 종류마다"로 남아 있다([[01-architecture#4.6 조작 규칙과 구성 요소의 대응]]).

블록 종류는 판별 유니온(`kind`)이고, 새 종류를 추가할 때 수정할 곳은 TypeScript의 완전성 검사가 검출한다는 것이 지금까지의 설계였다([[0003-typescript|ADR-0003]], [[03-quality-attribute-scenarios#QA-12 블록 종류 추가|QA-12]]). 2026-11-28에 무한 반복 · 탈출 · 병렬 처리를 추가한 결과는 이 설계의 응답("바뀌는 곳은 `core`의 그 블록에 대한 부분과 키 표뿐이다")과 달랐다([[block-kind-descriptor-spike#2. 기준선: 블록 셋을 추가할 때 수정한 곳]]).

- 수정한 파일이 42개(테스트 제외)이고 그 가운데 25개가 명령과 `editor`의 로직이다. 종류를 구분하는 비교는 260줄에서 359줄이 되었다.
- 같은 사실을 여러 번 기술한다: "이 종류의 블록 안에는 어떤 줄이 있는가"를 `switch`로 기술한 함수가 core에 11개, `editor`에 4개다. 1단계의 컨테이너 트리([[0054-command-target-resolution|ADR-0054]])도 사본을 둘 추가했다.
- 완전성 검사는 `switch`만 확인한다. 종류를 분류하는 `if`(감쌀 수 없는 종류, 분기 블록, 가운데 정렬하는 종류)가 로직 파일 24개에 123줄 있고, 새 종류가 생겨도 그대로 컴파일된다.
- 손으로 기술한 종류의 목록이 다섯 곳에 있고, 그 하나(무작위 명령열 테스트의 종류 목록)는 블록 셋을 추가할 때 빠졌다.

그림 1. 결정 전: 블록 종류 하나의 사실(분류, 텍스트, 분기의 규칙, 안의 시퀀스)이 여러 곳에 따로 기술되어 있다.

```mermaid
flowchart LR
  K(["블록 종류 하나"])
  S1["core의 switch 함수 11개"]
  S2["editor의 switch 함수 4개"]
  S3["컨테이너 트리의 사본 2개"]
  I["로직 파일 24개의 if 123줄"]
  L["손으로 쓴 종류 목록 5곳"]
  K --> S1
  K --> S2
  K --> S3
  K --> I
  K --> L
  classDef checked fill:#e1e4e9,stroke:#5d6676,color:#1d2330
  classDef unchecked fill:#fde8e8,stroke:#b3261e,stroke-dasharray: 5 4,color:#1d2330
  class S1,S2,S3 checked
  class I,L unchecked
```

범례: 회색 상자는 새 종류를 빠뜨리면 TypeScript의 완전성 검사가 검출하는 곳, 붉은 점선 상자는 빠뜨려도 그대로 컴파일되는 곳이다. 블록 셋을 추가할 때 실제로 빠진 것(무작위 명령열 테스트의 종류 목록)이 붉은 쪽에 있었다.

관련 요구사항: [[01-requirements#^r-blk|R-BLK-12]], [[01-requirements#^r-blk|R-BLK-13]], [[01-requirements#^r-blk|R-BLK-15]](추가한 블록), [[01-requirements#^r-core|R-CORE-02]](편집 명령은 유효한 구조만 만든다).

## 결정 기준

- 조작 규칙의 "블록 종류" 표의 사실이 코드의 한 곳에 있고, 표의 열이 그 요소의 속성에 대응한다.
- 새 종류를 추가할 때 명령과 `editor`의 로직 파일을 수정하지 않는다. 수정할 곳은 컴파일러나 검사가 모두 검출한다(QA-12).
- `core`는 화면의 개념(키, 툴바, 화면 언어의 문구)에 의존하지 않는다([[01-architecture#4.3 의존 규칙]]).
- 지금의 동작과 파일 형식을 바꾸지 않고, 묶음마다 이전할 수 있다.
- 편집 반응 시간을 해치지 않는다([[03-quality-attribute-scenarios#QA-07 편집 반응 시간|QA-07]]).
- 타입으로 확인한다: 캐스트로 우회하지 않고, 표와 모델 타입이 다르면 컴파일되지 않는다.

## 검토한 대안

### 대안 A: 종류마다의 `switch`를 유지하고 검사를 추가

지금의 구조에 "로직 파일에서 종류를 분류하는 `if`를 금지한다"는 검사만 추가한다.

그림 A. 대안 A: 종류마다의 `switch`를 그대로 두고, 로직의 `if`를 검사로 막는다.

```mermaid
flowchart TB
  K(["새 블록 종류"])
  SW["switch 15곳 (core 11 · editor 4)<br/>로직 파일 20여 개"]
  CHK["검사: 로직의 if 금지"]
  K --> SW
  CHK -.-> SW
  class SW bad
  class CHK aside
  classDef good fill:#e3f1e3,stroke:#3c7a45,color:#1d2330
  classDef bad fill:#fde8e8,stroke:#b3261e,color:#1d2330
  classDef same fill:#e1e4e9,stroke:#5d6676,color:#1d2330
  classDef aside fill:#ffffff,stroke:#5d6676,stroke-dasharray: 5 4,color:#1d2330
```

범례(이 절의 대안 그림 공통): 초록 상자는 사실 하나가 한 곳에 있는 곳, 붉은 상자는 같은 규칙을 여러 곳에 두거나 결정 기준에 어긋나는 곳, 회색 상자는 지금 그대로인 곳, 흰 점선 상자는 코드가 아닌 확인 · 생성이다. 실선 화살표는 호출 · 읽기, 점선 화살표는 확인 · 생성이다.

- 장점: 구조를 바꾸지 않는다. 컴파일러와 검사가 수정할 곳을 모두 검출한다.
- 단점: 수정할 곳의 수는 그대로다. 같은 사실을 15곳에 기술하고, 새 종류마다 로직 파일 20여 개를 수정한다. 조작 규칙의 표와 대응하는 요소가 없다.

### 대안 B: 기술자의 표와 구조 접근자

`core`의 `model/`에 종류를 키로 하는 표(기술자)를 두고, 그 옆에 모델 타입의 줄을 읽고 교체하는 함수 한 쌍을 둔다. 명령과 `editor`의 로직은 종류를 구분하지 않고 이것을 읽는다. 종류마다 절차가 다른 표현(모양, 파일 형식, 텍스트 형식)은 모듈마다 완전성 검사를 받는 `switch` 하나로 둔다.

그림 B. 대안 B: 사실은 기술자의 표 한 줄, 표현은 모듈마다 `switch` 하나.

```mermaid
flowchart TB
  K(["새 블록 종류"])
  T["기술자의 표 한 줄<br/>접근자 childSeqs · withChildSeqs"]
  R["모양 · 파일 형식 · 텍스트 형식<br/>모듈마다 switch 하나"]
  L["명령 · editor의 로직<br/>표를 읽음, 고치지 않음"]
  K --> T
  K --> R
  L --> T
  class T good
  class R same
  class L same
  classDef good fill:#e3f1e3,stroke:#3c7a45,color:#1d2330
  classDef bad fill:#fde8e8,stroke:#b3261e,color:#1d2330
  classDef same fill:#e1e4e9,stroke:#5d6676,color:#1d2330
  classDef aside fill:#ffffff,stroke:#5d6676,stroke-dasharray: 5 4,color:#1d2330
```

- 장점: 표의 열과 기술자의 속성이 대응한다. 블록 셋을 다시 추가한다고 할 때 수정할 파일이 48개에서 23개가 되고 로직 파일은 0개다. 변환한 코드에 새 종류 하나를 실제로 추가했을 때 수정한 소스 파일은 16개였고 로직 파일은 없었다. 종류의 목록과 유니온 타입이 표에서 파생되어 손으로 기술한 목록이 없어진다. 스파이크에서 기존 구현과 결과가 같음을 확인했다.
- 단점: 리팩터링이다(새 코드 약 590줄, 제거 약 1,030줄). 표의 타입 선언이 `switch`보다 읽기 어렵다. 지금의 속성으로 표현되지 않는 새 변형은 속성과 그것을 읽는 코드를 함께 추가해야 한다. 읽기만 하는 순회가 1.2 ~ 1.6배 느려진다(명령 하나에 약 0.05ms, 블록 500개).

### 대안 C: 종류마다 모듈 하나

종류마다 폴더 하나에 모델 · 규칙 · 모양 · 형식을 두고 레지스트리에 등록한다(플러그인 방식).

그림 C. 대안 C: 종류마다 폴더 하나를 레지스트리에 등록한다.

```mermaid
flowchart TB
  K(["새 블록 종류"])
  M["종류의 폴더 하나<br/>모델 · 규칙 · 모양 · 형식"]
  REG["레지스트리"]
  X["모든 종류에 걸친 변경<br/>여백 · 접힘 · 테두리"]
  K --> M
  M --> REG
  X --> M
  class M good
  class REG same
  class X bad
  classDef good fill:#e3f1e3,stroke:#3c7a45,color:#1d2330
  classDef bad fill:#fde8e8,stroke:#b3261e,color:#1d2330
  classDef same fill:#e1e4e9,stroke:#5d6676,color:#1d2330
  classDef aside fill:#ffffff,stroke:#5d6676,stroke-dasharray: 5 4,color:#1d2330
```

- 장점: 새 종류가 폴더 하나다.
- 단점: `core`가 기능의 층(`model` · `commands` · `layout` · `render` · `format`)으로 나뉜 구조와 직교한다. 레이아웃은 두 단계의 순수 함수이고 종류들이 측정 · 배치의 도우미를 공유하므로([[0037-two-pass-full-layout|ADR-0037]]), 모든 종류에 적용되는 변경(여백, 접힘, 테두리)이 종류의 수만큼의 파일을 수정하게 된다. 지금까지의 변경은 종류의 추가(한 번, 셋)보다 그런 변경이 훨씬 많았다. 종류는 열 개의 닫힌 집합이고 실행 중에 추가하지 않는다.

### 대안 D: 종류의 스키마에서 타입 · 형식 · 순회를 생성

종류마다 필드의 스키마를 선언하고, 모델 타입 · JSON의 쓰기와 읽기 · 순회를 거기서 만든다.

그림 D. 대안 D: 종류의 스키마에서 타입 · 형식 · 순회를 생성한다.

```mermaid
flowchart TB
  S["종류마다 필드의 스키마"]
  GEN["생성"]
  OUT["모델 타입 (매핑 타입)<br/>JSON 쓰기 · 읽기 · 순회"]
  F["파일 형식: 공개한 약속<br/>종류마다 다른 검증 · 오류 문구"]
  S -.-> GEN
  GEN -.-> OUT
  F --> OUT
  class S good
  class GEN aside
  class OUT,F bad
  classDef good fill:#e3f1e3,stroke:#3c7a45,color:#1d2330
  classDef bad fill:#fde8e8,stroke:#b3261e,color:#1d2330
  classDef same fill:#e1e4e9,stroke:#5d6676,color:#1d2330
  classDef aside fill:#ffffff,stroke:#5d6676,stroke-dasharray: 5 4,color:#1d2330
```

- 장점: 파일 형식까지 선언 하나로 줄어든다.
- 단점: 파일 형식은 공개한 약속이고([[01-file-format]]), 읽기의 검증과 오류 문구는 종류마다 다르며 사용자와 AI에게 그대로 보인다. 모델 타입이 매핑 타입이 되어 읽기 어렵고 필드의 주석을 잃는다. 지금의 문제(명령과 `editor`의 종류별 분기)보다 큰 변경이다.

### 대안 B 안에서 정한 것

| 정할 것 | 고른 것 | 견준 것 |
| --- | --- | --- |
| 표에 두는 속성 | 조작 규칙의 표에서 독립된 사실인 분류 · 텍스트 · 분기의 규칙과, 새 블록의 처음 모양(`create`) | 표의 여섯 열을 모두 속성으로: 감싸기 · 삽입 직후 · 풀기는 분류와 텍스트에서 나오므로 종류마다 두면 같은 값을 반복한다 |
| 구조 접근자의 선언 | `switch`를 가진 함수 둘(`childSeqs` · `withChildSeqs`) | 종류마다의 함수를 표에 두기: 블록을 인자로 받는 함수는 종류마다 타입이 달라, 호출하는 곳에서 캐스트가 필요하다 |
| 분기의 규칙 | 표의 값(라벨의 유무, 고정 여부, 최소 수, default)과 분기 목록의 접근자. 분기 삽입 · 삭제 · 이동을 한 번만 구현 | 명령마다 종류별 분기를 유지: `editor`가 라벨의 유무를 여섯 곳에서 읽으므로 값이 필요하고, Case와 병렬 처리의 코드가 중복된다 |
| 종류의 이름이 든 문구 | 카탈로그의 종류별 키(`notice.unwrapped.<종류>`). 키의 타입이 표에서 파생 | 이름의 표와 자리표시 `{kind}`: 언어마다 문장이 달라("If 블록을" · "무한 반복을") 전용 키와 `if`가 다시 생긴다 |
| 키 글자 · 툴바 | `editor`의 표 하나(`block-kind-ui`) | core의 기술자에: core가 화면의 개념에 의존한다 |
| 텍스트 칸의 위치와 정렬 | 레이아웃의 함수(`blockTextPlace`) | `editor`가 종류로 계산: 모양의 사실이 두 패키지에 있게 된다 |
| 한 종류의 고유 기능 | 그 종류와만 견주는 코드로 유지(호출 블록, If ↔ Case, 빈 default 칸, 빈 블록) | 기술자에 `opens` · `converts` 같은 속성으로: 한 종류만 참인 속성은 표가 아니라 그 종류의 기능이다 |

## 결정

**대안 B로 간다.** 스파이크([[block-kind-descriptor-spike]])로 확인한 설계다.

- `core`의 `model/block-kinds`에 블록 종류의 표를 둔다. 한 줄이 조작 규칙의 표의 한 종류이고, 속성은 분류(`group`: 안에 블록이 없음 · 반복 블록 · 분기 블록), 텍스트(`text`), 분기의 규칙(`branches`), 새 블록을 만드는 법(`create`)이다. 표의 감싸기 · 삽입 직후 · 풀기의 열은 분류와 텍스트에서 나오므로 속성으로 두지 않는다.
- 같은 모듈의 `childSeqs` · `withChildSeqs`(와 분기 목록의 `withBranchList`)만 종류마다의 타입이 줄을 어떻게 보유하는지를 기술한다. 문서를 순회하거나 복사하는 코드는 이 둘을 쓴다.
- 종류의 목록과 유니온 타입(`NewBlockKind` · `WrapKind` · 분기 블록의 종류 …)은 표에서 파생한다. 표와 모델 타입이 다르면 컴파일되지 않게 한다.
- 명령과 `editor`의 로직은 블록의 종류를 분류하지 않는다. 기술자의 값을 읽는 함수(`isControlKind` · `isBranching` · `hasText` · `hasUnlabeledBranches` · `branchRuleOf`)를 쓴다. 한 종류와만 견주어 그 종류의 필드를 쓰는 코드(호출 블록, If ↔ Case 변환, Case의 빈 default 칸, 빈 블록)는 그 종류의 고유 기능으로 유지한다.
- 종류마다 절차가 다른 표현은 모듈마다 `switch` 하나로 둔다: 모양(`layout` · `render` · `export`), 파일 형식(`format`), 텍스트 형식(`clip-format`). 모양에서 나오는 값은 레이아웃이 제공하고 `editor`가 종류로 계산하지 않는다.
- 키 글자 · 툴바 아이콘의 유무 · 순서는 `editor`의 표 하나에 둔다.
- 종류마다 다른 문구와 거절 사유 코드는 종류별 키로 둔다. 화면의 문장은 바꾸지 않는다.
- 위의 경계는 검사 하나로 지킨다: 기술자 · 모양 · 형식 · 키 표 · 카탈로그 밖의 코드는 블록의 종류를 고유 기능이 있는 종류(`call` · `if` · `case` · `process`) 하나와만 견준다. 구현할 때 `pnpm check`의 단계로 추가한다. 모양과 형식의 모듈에서도 종류의 비교는 완전성 검사를 받는 `switch`나 `Record`로 둔다(스파이크의 실험에서 레이아웃 안의 `if` 비교 둘이 새 종류의 모양을 틀리게 했고 도구가 검출하지 못했다).
- 컴파일러가 확인하지 못하는 표현은 종류의 목록에서 생성하는 테스트로 확인한다: 종류마다 새 블록의 불변식, 파일 형식의 왕복, 레이아웃과 렌더링, 무작위 명령열, 등록된 명령의 제목.
- [[07-coding-guide#4. 데이터와 상태]]의 "유니온은 `switch`로 다루고 `default`를 두지 않는다"는 다른 유니온(선택, 레이아웃 노드, 편집 필드)에 그대로 적용하고, 블록 종류에는 "기술자의 표와 접근자로 다루고, `switch`는 기술자와 모양 · 형식의 모듈에만 둔다"를 추가한다.
- 이전의 순서: core(2-1) → `editor`의 구조 순회(2-2) → `editor`의 사실 조회와 키 · 툴바 표(2-3) → 문구와 사유 코드(2-4) → 검사와 문서(2-5). core(2-1)와 `editor`의 구조 순회(2-2)는 1단계의 남은 묶음(1-6 · 1-7)과 나란히 할 수 있고, 나머지는 1단계가 끝난 뒤에 한다([[block-kind-descriptor-spike#9. 단계와 순서]]). 묶음마다 기존 구현을 기준으로 결과를 견준 뒤 기존 구현을 제거한다.

그림 2. 기술자의 표와 그것을 읽는 곳. 사실은 가운데 `model/block-kinds` 한 곳에 있고, 나머지는 그것을 읽거나 그것에서 파생한다.

```mermaid
flowchart LR
  LOGIC["core의 명령<br/>editor의 로직"]
  WALK["문서의 순회 · 복사"]
  TEST["생성하는 테스트"]
  SHAPE["모양 · 형식<br/>layout · render · export<br/>format · clip-format"]
  UI["editor block-kind-ui<br/>키 글자 · 툴바"]
  MSG["화면 언어의 카탈로그<br/>종류별 키"]
  subgraph BK["core model/block-kinds"]
    direction TB
    T["blockDescriptors<br/>종류마다 한 줄<br/>group · text<br/>branches · create"]
    DV["파생: 타입 · 목록<br/>조회 함수"]
    AC["구조 접근자<br/>childSeqs<br/>withChildSeqs"]
    T --> DV
    DV ~~~ AC
  end
  LOGIC --> BK
  WALK --> BK
  TEST --> BK
  SHAPE --> BK
  UI --> BK
  MSG --> BK
  classDef fact fill:#e3f1e3,stroke:#3c7a45,color:#1d2330
  classDef plain fill:#ffffff,stroke:#5d6676,color:#1d2330
  classDef perkind fill:#e1e4e9,stroke:#5d6676,color:#1d2330
  class T,DV,AC fact
  class LOGIC,WALK,TEST plain
  class SHAPE,UI,MSG perkind
```

범례: 초록 상자는 블록 종류의 사실과 그것에서 바로 나오는 것(파생 타입 `BlockKind` · `NewBlockKind` · `WrapKind` …, 목록 `blockKinds`, 조회 함수 `isControlKind` · `isBranching` · `hasText` · `hasUnlabeledBranches` · `branchRuleOf`), 흰 상자는 종류를 구분하지 않고 조회 함수와 구조 접근자를 읽기만 하는 곳, 회색 상자는 종류마다 절차나 문구가 달라 종류를 키로 하는 `switch` · `Record`를 두는 곳(완전성 검사를 받음)이다. 화살표는 "읽는다 · 그 타입을 쓴다"이다. 키 · 툴바와 문구는 `editor`에 있고 core는 그것에 의존하지 않는다.

방향(규칙과 설계를 함께, 0 → 1 → 2 → 3)은 메인테이너가 정했다(2026-11-28). 이 ADR의 결정은 Claude가 정했다(메인테이너 위임: "각 단계를 알아서 진행해주세요.", 확인받지 않음). 승인도 본체(Claude)가 위임으로 대신했고(2026-11-29), 메인테이너가 확인해 승인했다(2026-11-29). 스파이크 코드는 merge하지 않고 구현 때 묶음마다 정리해 옮긴다.

> [!question] 미결정
> - 조작 규칙의 표 아래에 "감싸기 · 새로 삽입한 직후 · 풀기의 열은 분류와 텍스트에서 나온다"는 문장을 추가할지. UX 설계 문서의 수정이라 2단계의 정리 때 정한다.
> - 텍스트의 역할 이름(텍스트 · 조건 · 위 띠의 텍스트)을 블록 종류의 기술자에 둘지, 3단계의 필드 기술자로 옮길지. 지금은 표의 "텍스트" 열과 대응시키려고 기술자에 두었고, 코드는 "있는가"만 읽는다.
> - 호출 블록의 키 글자(`c`)를 `editor`의 키 · 툴바 표에 넣을지. 호출 블록의 삽입은 대상을 고르는 별도의 명령이라 지금은 표 밖에 있다.
> - 경계의 검사를 이름으로 세는 스크립트로 둘지, 타입 정보를 쓰는 lint 규칙으로 만들지. 스크립트는 레이아웃 노드의 종류와 블록의 종류를 구분하지 못해 모양의 모듈을 대상에서 뺀다. 구현의 마지막 묶음(2-5)에서 정한다.

## 결과

- 좋아지는 점: 조작 규칙의 "블록 종류" 표와 코드의 요소가 대응한다. 새 종류를 추가할 때 수정하는 곳이 모델 타입, 기술자의 한 줄, 모양, 파일 형식, 텍스트 형식, 키 · 아이콘, 문구이고, 명령과 `editor`의 로직은 수정하지 않는다. 컴파일러가 확인하지 못하던 `if` 비교와 손으로 기술한 목록이 없어지고, 남은 경계는 검사가 지킨다. 무작위 명령열 테스트와 종류마다의 왕복 테스트가 종류의 목록에서 생성되어 새 종류를 자동으로 포함한다.
- 감수하는 점: 리팩터링의 비용과 회귀 위험(1단계의 남은 묶음과 같은 파일을 수정한다). 메시지 키와 사유 코드의 이름이 바뀐다(화면의 문장은 같다). 기술자의 타입 선언을 읽으려면 TypeScript의 매핑 타입을 알아야 한다. 새 변형은 여전히 속성과 그것을 읽는 코드를 함께 추가한다. 문서를 순회하는 함수가 블록마다 줄의 목록을 만들어 조금 느려진다([[block-kind-descriptor-spike#6.2 새 종류를 실제로 추가하기]]의 성능 표). 표현의 모듈(모양 · 파일 읽기 · 명령 제목의 문구)에는 컴파일러가 검출하지 못하는 곳이 남고, 테스트와 검사로 확인한다.
- 후속 작업: [[03-quality-attribute-scenarios#QA-12 블록 종류 추가|QA-12]]의 응답과 응답 측정을 이 결정에 맞춰 다시 기술(제안으로 반영함). 구현하면 [[01-architecture#4.6 조작 규칙과 구성 요소의 대응]]의 "블록 종류의 표" 줄, [[01-model]] 1.4 · 4장(`ReasonCode`), [[03-editor]] 3.5, [[07-coding-guide]] 4장을 수정하고, 영향받는 승인 ADR에 "이후 변경"을 추가한다([[0003-typescript|ADR-0003]]의 완전성 검사와 QA-12, [[0052-endless-exit-parallel-blocks|ADR-0052]]의 "바뀌는 곳이 `core`와 키 표에 머문다"). 필드의 기술자([[interaction-abstraction-review#5.2 단계]]의 3단계)는 정하면 별도의 ADR로 기록한다.

그림 3. 새 종류 하나를 추가할 때 고치는 곳과 고치지 않는 곳.

```mermaid
flowchart LR
  NEW(["새 블록 종류"])
  EDIT["고치는 곳<br/>모델 타입<br/>기술자의 한 줄<br/>모양: layout · render · export<br/>파일 형식 · 텍스트 형식<br/>키 글자 · 아이콘<br/>화면 언어의 문구"]
  KEEP["고치지 않는 곳<br/>core의 편집 명령<br/>editor의 명령 · 세션<br/>컨테이너 트리<br/>테스트의 종류 목록"]
  NEW --> EDIT
  NEW -. 기술자를 읽음 .-> KEEP
  classDef fact fill:#e3f1e3,stroke:#3c7a45,color:#1d2330
  classDef keep fill:#e1e4e9,stroke:#5d6676,stroke-dasharray: 5 4,color:#1d2330
  class EDIT fact
  class KEEP keep
```

범례: 초록 상자는 새 종류마다 고치는 곳, 회색 점선 상자는 고치지 않고 기술자를 읽어 새 종류를 다루는 곳이다. 스파이크에서 변환한 코드에 새 종류 하나를 실제로 추가했을 때 고친 소스 파일은 16개였고 로직 파일은 없었다.
