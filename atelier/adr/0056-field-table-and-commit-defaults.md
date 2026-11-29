---
title: "ADR-0056: 필드의 사실은 editor의 표 하나에, 명령 뒤의 선택과 실행 취소 묶음은 commit의 기본 규칙으로"
tags:
  - adr
status: 승인
date: 2026-11-29
supersedes:
superseded-by:
---

# ADR-0056: 필드의 사실은 editor의 표 하나에, 명령 뒤의 선택과 실행 취소 묶음은 commit의 기본 규칙으로

> [!NOTE] 이후 변경
> - 2026-11-29: 이해를 돕는 그림 셋(결정 전의 구조, `commit`이 다음 선택과 여는 필드를 정하는 규칙, 만든 직후의 입력을 한 실행 취소 단계로 합치는 흐름)을 배경과 결정 곁에, 견주어 볼 수 있게 같은 틀의 그림을 대안 A ~ D마다 더했다. 본문의 글은 그대로다(메인테이너가 정함).
> - 2026-11-29: 구현의 묶음 3-1 ~ 3-3을 마쳤고 설계 문서와 조작 규칙을 구현에 맞췄다(3-4의 문서). 동작이 바뀐 칸은 아래 D1 ~ D4 말고 둘이 더 있다. 하나는 풀고 나온 블록이 없을 때 다음 블록(없으면 앞 블록)을 선택하는 것이다 → [[ux-decisions#UW1. 풀고 나온 블록이 없으면 다음 블록을 선택한다|UW1]]. 다른 하나는 빈 분기와 비어 있지 않은 분기가 함께 있는 블록에서 빈 분기의 빈 블록을 선택하고 풀면, 예전에는 선택이 없어졌고 지금은 풀고 나온 블록을 선택하는 것이다. D4의 설명("그 줄의 하나뿐인 블록") 밖의 차이이고, 메인테이너가 "지금 동작 유지"로 정했다(T-2420) → [[2026-11-29-13-stage3-3-rest-commands]]. 두 칸 모두 조작 규칙의 풀기 절에 반영했다([[02-interaction-rules#감싸기 · 풀기]]).

## 배경

아키텍처는 조작 규칙의 개념 하나에 구성 요소 하나를 대응시킨다([[01-architecture#4.6 조작 규칙과 구성 요소의 대응]]). 1단계([[0054-command-target-resolution|ADR-0054]])와 2단계([[0055-block-kind-descriptor|ADR-0055]]) 뒤에 그 표에서 요소 하나가 아닌 줄은 둘이다: 텍스트 필드의 표("필드마다")와 C3 명령 후 선택("명령마다"). C4 실행 취소 단위는 요소가 세션 하나이지만 앞 단계에 합치는 경로가 둘이다. 이 셋이 [[interaction-abstraction-review#5.2 단계]]의 3단계다. 지금의 코드는 다음과 같다([[field-and-commit-spike#2. 기준선]]).

- **필드.** 인라인 에디터가 여는 필드(`EditField`, 여섯 종류)를 구분하는 코드가 세 파일의 10곳에 있고(`switch` 3, `if` 7), 선택에서 필드를 만드는 곳이 셋 더 있다. 새로 만든 직후 여는 필드와 커서 위치를 정하는 곳이 9곳이다(명령마다 `After.edit`을 만드는 함수). 헤더 이름이 중복되어 인라인 에디터를 다시 여는 코드가 둘이다.
- **C3.** `commit(result, after)`의 `after`가 필수 인자다. 호출 39곳(다음 선택을 정하는 곳은 42곳)이 공유 함수 다섯, 모듈 안의 함수 넷, 그 자리의 함수 약 17개를 전달한다. `core`의 명령이 `touched`를 반환하는 목적이 C3인데([[01-model#4. 편집 명령]]) "`touched`를 선택한다"가 기본 동작이 아니다. 같은 규칙의 사본이 서로 다르다: 삽입 뒤의 함수(`afterInsert`)는 텍스트가 없는 종류를 구분하고, 드롭 뒤의 함수(`afterDrop`)는 구분하지 않는다.
- **C4.** 앞 단계에 합치는 경로가 둘이다: `Editing.joinsLast`는 `commit`의 `isAmend`로, `Editing.extracted`(새 Method로 빼기의 이름)는 별도의 함수가 `apply`를 직접 호출한다. 합칠지를 `After.edit`을 만드는 곳마다 플래그로 전달한다(8곳). 합칠 대상이 실행 취소 스택의 맨 위라는 것은 가정이고 확인하지 않는다. 명령 안에서 `core` 명령 둘을 이어 한 단계로 만드는 코드가 네 곳에 서로 다른 모양으로 있다.

그림 1. 결정 전: 명령마다 다음 선택, 여는 필드, 합칠지를 직접 전달한다.

```mermaid
flowchart TB
  CMDS["명령: commit 호출 39곳<br/>after 함수: 공유 5 · 모듈 4<br/>그 자리의 함수 약 17"]
  AE["After.edit을 만드는 곳 9<br/>여는 필드 · 커서 위치<br/>합치기 플래그 8곳"]
  CM["commit(result, after)<br/>after는 필수"]
  J1["joinsLast<br/>→ isAmend"]
  J2["extracted<br/>→ apply 직접 호출"]
  CMDS --> AE
  AE --> CM
  CM --> J1
  CM --> J2
  classDef dup fill:#fde8e8,stroke:#b3261e,color:#1d2330
  classDef core fill:#e1e4e9,stroke:#5d6676,color:#1d2330
  class CMDS,AE,J1,J2 dup
  class CM core
```

범례: 붉은 상자는 C3(명령 후 선택) · C4(실행 취소 단위)의 같은 규칙을 저마다 기술하는 곳, 회색 상자는 그것을 받는 세션의 함수다. 합치는 경로가 둘이고, 합칠 대상이 실행 취소 스택의 맨 위인지는 확인하지 않는다.

관련 요구사항: [[01-requirements#^r-edit|R-EDIT-01]](텍스트 편집), [[01-requirements#^r-edit|R-EDIT-02]](실행 취소). 조작 규칙: [[02-interaction-rules#텍스트 필드]], [[02-interaction-rules#모든 명령의 규칙]]의 C3 · C4.

## 결정 기준

- 조작 규칙의 표나 규칙 하나에 코드의 요소 하나가 대응하고, 규칙을 하나 바꿀 때 수정하는 곳이 한 곳이다([[03-quality-attribute-scenarios#QA-22 조작 규칙의 변경 (제안)|QA-22]]).
- 지금의 동작을 바꾸지 않는다. 바뀌는 칸은 규칙으로 정해 기록한다.
- `core`는 화면의 개념에 의존하지 않는다([[01-architecture#4.3 의존 규칙]]). 선택, 인라인 에디터, 빈 default 칸은 `editor`의 개념이다([[interaction-abstraction-review#5.4 하지 않을 것]]).
- 유니온은 `switch`로 다루고 캐스트로 우회하지 않는다([[07-coding-guide#4. 데이터와 상태]], ADR-0055).
- 묶음마다 이전할 수 있고, 묶음마다 기존 구현과 결과를 견줄 수 있다.

## 검토한 대안

### 대안 A: 지금의 구조를 유지하고 테스트로 확인

필드의 `switch`, 필수 인자 `after`, 합치기 플래그를 그대로 둔다. 표 대조 테스트(T-1708 · T-1709)와 실행 취소 묶음의 테스트(T-1662 ~ T-1666)가 동작을 확인한다.

그림 A. 대안 A: 명령마다 다음 선택 · 여는 필드 · 합치기를 그대로 전달하고, 테스트가 확인한다.

```mermaid
flowchart TB
  CMD["명령마다<br/>after 함수 · After.edit<br/>합치기 플래그"]
  CM["commit(result, after)"]
  TEST["테스트 T-1708 · T-1709<br/>T-1662 ~ T-1666"]
  CMD --> CM
  TEST -.-> CMD
  class CMD bad
  class CM same
  class TEST aside
  classDef good fill:#e3f1e3,stroke:#3c7a45,color:#1d2330
  classDef bad fill:#fde8e8,stroke:#b3261e,color:#1d2330
  classDef same fill:#e1e4e9,stroke:#5d6676,color:#1d2330
  classDef aside fill:#ffffff,stroke:#5d6676,stroke-dasharray: 5 4,color:#1d2330
```

범례(이 절의 대안 그림 공통): 초록 상자는 규칙 하나에 코드의 요소 하나인 곳, 붉은 상자는 같은 규칙을 여러 곳에 두거나 결정 기준에 어긋나는 곳, 회색 상자는 지금 그대로인 곳, 흰 점선 상자는 코드가 아닌 확인 · 생성이다. 실선 화살표는 호출 · 읽기, 점선 화살표는 확인 · 생성이다.

- 장점: 수정이 없다. 지금의 동작은 테스트가 확인하고 있다.
- 단점: 규칙의 사본이 계속 생긴다. 새 명령마다 `after` 함수와 합치기 플래그를 다시 기술하고, 누락해도 컴파일된다([[ux-decisions#UN3. 만든 직후 입력한 텍스트는 만들기와 한 단계|UN3]]을 구현할 때 `After.edit`을 만드는 여덟 곳을 하나씩 수정했다). 아키텍처 4.6의 두 줄이 "필드마다 · 명령마다"로 남는다.

### 대안 B: `editor`의 필드의 표와 `commit`의 기본 규칙

`editor`의 `session/`에 모듈 둘을 둔다. 필드의 모듈은 값의 표와 `switch`를 가진 접근자다. 명령 뒤 처리의 모듈은 `After`의 타입과 기본 규칙이다: `commit(result)`는 `touched`를 선택하고, 명령은 규칙과 다를 때만 `After`를 전달한다. 명령이 연 인라인 에디터에 입력한 텍스트는 그 명령의 실행 취소 단계에 합친다.

그림 B. 대안 B: `editor`의 필드 표와 `commit`의 기본 규칙.

```mermaid
flowchart TB
  CMD["명령<br/>commit(result)<br/>다를 때만 After"]
  AF["session/after<br/>기본: touched를 선택"]
  FL["session/fields<br/>fieldRules · 접근자 다섯"]
  J["Editing.joins<br/>맨 위일 때만 합침"]
  CMD --> AF
  AF --> FL
  AF --> J
  class AF,FL,J good
  class CMD same
  classDef good fill:#e3f1e3,stroke:#3c7a45,color:#1d2330
  classDef bad fill:#fde8e8,stroke:#b3261e,color:#1d2330
  classDef same fill:#e1e4e9,stroke:#5d6676,color:#1d2330
  classDef aside fill:#ffffff,stroke:#5d6676,stroke-dasharray: 5 4,color:#1d2330
```

- 장점: 조작 규칙의 문장마다 코드의 요소가 하나다([[field-and-commit-spike#3. 표와 코드의 대응]]). 새로 만든 직후 여는 필드를 정하는 곳이 9곳에서 하나, 합치는 경로가 둘에서 하나가 되고, 합치기 플래그가 없어진다. `core`의 모델 · 명령 · 사유 코드는 바꾸지 않는다(`andThen`만 추가). 스파이크에서 실제 코드를 모두 변환해 기존 구현과 견줬고, 다른 결과는 아래의 네 칸뿐이다.
- 단점: `After`의 기본 규칙을 알아야 명령의 코드를 읽을 수 있다(인자가 없는 `commit(result)`가 무엇을 선택하는지). 다음 선택이 `touched`의 순서에 의존한다. 비웠을 때의 규칙은 `core`의 편집 명령에 남아, 필드의 표의 "비우면" 열은 값이 아니라 그 명령의 동작과 대응한다.

### 대안 C: `core`에 필드 기술자를 두고 편집 명령을 하나로

블록 종류의 기술자처럼 `core`의 `model/`에 필드의 표(읽기, 쓰기, 비웠을 때의 규칙, 한 줄 여부)를 두고, `editText` · `editHead` · `editCall` · `renameFold`를 명령 하나로 대체한다. `editor`는 그 표로 편집할 수 있는지를 판정한다.

그림 C. 대안 C: `core`에 필드 기술자를 두고 편집 명령을 하나로.

```mermaid
flowchart TB
  ED["editor<br/>인라인 에디터 · 새로 만든 직후"]
  ONE["core 편집 명령 하나<br/>editText · editHead<br/>editCall · renameFold를 대체"]
  FD["core 필드 기술자<br/>읽기 · 쓰기 · 한 줄 여부"]
  X["비웠을 때의 규칙<br/>필드마다 다른 함수"]
  ED --> ONE
  ONE --> FD
  FD --> X
  class ED same
  class ONE,FD good
  class X bad
  classDef good fill:#e3f1e3,stroke:#3c7a45,color:#1d2330
  classDef bad fill:#fde8e8,stroke:#b3261e,color:#1d2330
  classDef same fill:#e1e4e9,stroke:#5d6676,color:#1d2330
  classDef aside fill:#ffffff,stroke:#5d6676,stroke-dasharray: 5 4,color:#1d2330
```

- 장점: 표의 "편집"과 "비우면" 열이 값이 된다. 편집할 수 있는지의 판정이 한 벌이 된다(지금은 `editor`가 인라인 에디터를 열기 전에, `core`의 명령이 사전 조건으로 한 번씩 판정한다).
- 단점: 비웠을 때의 규칙은 값 하나로 표현되지 않는다. 분기 라벨은 If와 Case가 다르고, 호출 블록의 인자는 호출하는 Method가 받는 것이 있는지에, 이름은 이미 입력했는지에 따라 다르다. 표에 함수를 두게 되고, 그 함수는 지금의 명령과 같은 코드다. 헤더의 이름(중복 검사, 호출하는 블록의 인자 맞추기)과 호출 블록(필드 셋을 명령 하나로)은 그 요소의 고유 기능이라 명령으로 남는다. `core`의 공개 명령 넷과 사유 코드가 바뀐다. "새로 만든 직후"와 인라인 에디터의 위치는 화면의 개념이라 어느 쪽이든 `editor`에 남는다. 지금의 두 벌 판정은 `when`과 명령의 사전 조건이라는 계층의 중복이고, 둘 다 블록 종류의 기술자를 읽는다.

### 대안 D: 세션의 트랜잭션으로 묶음을 일반화

`session.transact(() => …)` 안의 `commit`을 모두 한 단계로 만든다. 만든 직후의 인라인 에디터는 닫힐 때까지 열려 있는 트랜잭션이다.

그림 D. 대안 D: 세션의 트랜잭션 안의 `commit`을 한 단계로.

```mermaid
flowchart TB
  T["session.transact(…)"]
  C1["commit"]
  C2["commit"]
  OPEN["열린 트랜잭션<br/>명령 사이에 남는 상태<br/>실행 취소 · 문서 교체가 닫아야 함"]
  T --> C1
  T --> C2
  T --> OPEN
  class T good
  class C1,C2 same
  class OPEN bad
  classDef good fill:#e3f1e3,stroke:#3c7a45,color:#1d2330
  classDef bad fill:#fde8e8,stroke:#b3261e,color:#1d2330
  classDef same fill:#e1e4e9,stroke:#5d6676,color:#1d2330
  classDef aside fill:#ffffff,stroke:#5d6676,stroke-dasharray: 5 4,color:#1d2330
```

- 장점: 명령 안의 합성, 내용과 뷰 상태, 만든 직후의 입력이 API 하나다.
- 단점: 명령 안의 합성은 지금 순수 함수의 합성이라 불변식 검사와 렌더링이 한 번이다. 트랜잭션은 `commit`마다 렌더링하거나 렌더링을 지연하는 장치가 필요하다. 열린 트랜잭션이 명령 사이에 유지되는 상태가 되어, 실행 취소 · 다른 명령 · 문서 교체가 그것을 닫아야 한다. 지금 필요한 묶음은 두 가지뿐이다.

### 대안 B 안에서 정한 것

| 물음 | 정한 것 | 까닭 |
| --- | --- | --- |
| 필드의 사실을 어느 패키지에 | `editor`의 `session/fields` | 인라인 에디터, "새로 만든 직후", 빈 default 칸은 화면의 개념이다. 비웠을 때의 규칙은 `core`의 편집 명령에 이미 있다 |
| 표의 형태 | 값의 표(`fieldRules`: 새로 만든 직후의 커서 위치, 빈 필드의 문구)와 접근자 다섯 | 문서를 보지 않고 정해지는 열이 하나다. 나머지 열은 문서를 읽거나 명령을 호출한다([[field-and-commit-spike#3.3 값이 되지 않는 열]]) |
| 텍스트의 역할 이름(텍스트 · 조건 · 위 띠의 텍스트) | 블록 종류의 기술자에 유지한다. 필드의 모듈은 블록의 텍스트를 필드 하나(`block`)로 다룬다 | 역할 이름을 읽는 제품 코드가 없다. ADR-0055의 미결정을 정한 것이다([[block-kind-descriptor-spike#11.2 텍스트의 역할 이름은 기술자에 둔다]]) |
| `commit`의 `after`를 생략했을 때 | `touched`를 선택한다 | C3의 첫 문장이고, `core`의 명령이 `touched`를 반환하는 목적이다 |
| `After`의 형태 | 속성마다 생략할 수 있는 객체. 자주 쓰는 둘은 상수(`created` · `keep`), 결과를 봐야 하면 함수 | 규칙과 다른 것만 전달한다. 1단계의 명령의 표의 값으로는 두지 않는다(한 명령에 `commit` 경로가 여럿이고, 결과에 의존하는 곳이 있다) |
| 삭제 뒤의 선택 | 명령 전의 문서에서 계산하는 함수 하나(`afterDelete`)를 명령이 전달한다 | 다음 요소는 명령 전에만 알 수 있고, 명령의 대상이 선택한 요소가 아닐 수 있다 |
| 선택을 유지하는 명령이 선택한 요소를 없애면 | `touched`를 선택한다(`keep`의 대체 규칙) | 텍스트의 확정(빈 default 칸)과 풀기에 같은 규칙이 필요하다. 선택이 없어지면 키보드 조작을 이어 갈 수 없다 |
| 만든 직후의 입력을 합치는 방법 | 세션이 인라인 에디터를 열 때 합칠 단계를 값으로 기억시키고(`Editing.joins`), 닫을 때 그 단계가 실행 취소 스택의 맨 위인지 확인한다. 여는 명령은 합칠지를 전달하지 않는다 | 플래그를 누락할 수 없고, 다른 명령의 단계에 합쳐지지 않는다 |
| 명령 안에서 `core` 명령을 잇는 방법 | `core`의 `andThen(first, next, touched)` | 순수 함수의 합성이라 불변식 검사와 렌더링이 한 번이다 |

## 결정

**대안 B로 간다.** 스파이크([[field-and-commit-spike]])로 확인한 설계다.

- `editor`의 `session/fields`에 필드의 사실을 둔다. 값의 표 `fieldRules`(필드의 이름마다 새로 만든 직후의 커서 위치와 빈 필드의 문구)와 접근자 다섯이다: 선택에서 필드를 구한다(`fieldOfSelection` · `blockField`), 새로 만든 요소의 필드를 구한다(`createdField`), 여는 텍스트나 거절 사유를 구한다(`fieldText`), 닫을 때 실행할 명령을 구한다(`writeField`). 필드의 종류로 분기하는 코드는 이 모듈과 인라인 에디터의 위치를 구하는 코드에만 둔다.
- 비웠을 때의 규칙은 `core`의 편집 명령에 유지한다. 블록의 종류와 분기의 규칙에 관한 판정은 블록 종류의 기술자를 읽는다([[0055-block-kind-descriptor|ADR-0055]]).
- `EditorSession.commit(result, after)`의 `after`를 생략할 수 있게 하고, 생략하면 `touched`를 선택한다. 명령은 규칙과 다를 때만 `After`를 전달한다: `created`(만든 요소를 선택하고 그 필드를 연다), `keep`(선택을 유지하고, 선택한 요소가 없어졌으면 `touched`), 삭제 뒤의 다음 요소(`afterDelete`), 뷰 상태(`{ view }`), 결과를 받는 함수.
- 명령이 연 인라인 에디터에 입력한 텍스트는 그 명령의 실행 취소 단계에 합친다. 세션이 인라인 에디터를 열 때 그 명령이 만든 단계를 `Editing.joins`에 기억시키고, 닫을 때 그 단계가 실행 취소 스택의 맨 위에 있을 때만 합친다. 명령이 내용을 바꾸지 않았으면 합칠 단계가 없다. 새 Method로 빼기의 이름도 같은 경로로 합친다.
- 명령 안에서 `core` 명령을 이어 한 단계로 만들 때는 `andThen`으로 합성해 `commit`을 한 번 호출한다.
- 이전의 순서: 세션과 텍스트 흐름(3-1) → 넣는 명령(3-2) → 삭제 · 풀기 · 접기 · Method의 명령(3-3) → 규칙의 테스트와 문서(3-4)([[field-and-commit-spike#9. 단계와 순서]]). 묶음마다 기존 구현을 기준으로 결과를 견준 뒤 기존 구현을 제거한다.

그림 2. `commit(result, after)`가 다음 선택과 여는 필드를 정하는 규칙(`session/after` · `EditorSession.resolve`). 명령은 규칙과 다를 때만 `after`를 전달한다.

```mermaid
flowchart TD
  START(["commit(result, after)"])
  SEL{"after.selection"}
  T["touched 선택"]
  K["선택 유지<br/>없으면 touched"]
  G["주어진 선택"]
  ED{"after.edit"}
  CR["createdField<br/>fieldRules의 커서"]
  OP["주어진 필드"]
  NO["열지 않음"]
  STEP(["한 단계로 적용"])
  START --> SEL
  SEL -- 생략 --> T
  SEL -- keep --> K
  SEL -- 선택 --> G
  T --> ED
  K --> ED
  G --> ED
  ED -- created --> CR
  ED -- Opening --> OP
  ED -- 생략 --> NO
  CR --> STEP
  OP --> STEP
  NO --> STEP
  classDef fact fill:#e3f1e3,stroke:#3c7a45,color:#1d2330
  classDef plain fill:#ffffff,stroke:#5d6676,color:#1d2330
  class T,NO fact
  class K,G,CR,OP plain
```

범례: 초록 상자는 `after`를 생략했을 때의 기본 규칙(C3의 첫 문장), 흰 상자는 명령이 규칙과 다르다고 전달했을 때다(주어진 선택의 예: 삭제 뒤의 `afterDelete`). 자주 쓰는 둘은 상수다: `keep`은 `{ selection: 'keep' }`, `created`는 `{ edit: 'created' }`이다. 여는 필드와 커서 위치는 필드의 표(`session/fields`의 `fieldRules`) 한 곳에서 나온다.

그림 3. 명령이 연 인라인 에디터의 입력을 그 명령의 실행 취소 단계에 합치는 흐름(C4). 예: 새 If 블록을 삽입하고 바로 조건을 입력.

```mermaid
---
config:
  sequence:
    width: 100
    actorMargin: 25
    noteMargin: 8
---
sequenceDiagram
  participant U as 사용자
  participant CMD as 명령
  participant S as 세션
  participant TE as 인라인 에디터
  U->>+CMD: If 블록 삽입
  CMD->>+S: commit(…, created)
  S->>S: 단계 ① 쌓음
  S->>+TE: 엶, joins=①
  S-->>-CMD: 완료
  CMD-->>-U: 선택 · 필드 열림
  U->>TE: 조건 입력
  TE->>+S: commit(writeField)
  alt 맨 위가 ①
    S->>S: ① 에 합침
  else 다른 단계가 위에 (D2)
    S->>S: 새 단계
  end
  S-->>-TE: 완료
  TE-->>-U: 에디터 닫힘
```

명령 안에서 core 명령 둘을 이을 때는 `andThen`으로 합성해 `commit`을 한 번 호출하므로 단계도 하나다. 명령은 합칠지를 전달하지 않는다. 세션이 인라인 에디터를 열 때 방금 쌓은 단계를 `Editing.joins`에 기억시키고, 닫을 때 그 단계가 맨 위일 때만 합친다. 새 Method로 빼기의 이름도 같은 경로다.

동작이 바뀌는 칸은 넷이다([[field-and-commit-spike#5.3 의도한 차이 넷]]). D1은 지금의 규칙을 바꾸고, D2 · D4는 기존 구현이 규칙의 문장과 달랐던 드문 경우이며, D3은 화면에서 생기지 않는 순서다.

| | 칸 | 지금 | 이 결정 뒤 |
| --- | --- | --- | --- |
| D1 | 있는 호출 블록의 대상을 "이름을 입력해 호출하기"로 바꾼 직후 입력한 이름 | 따로 한 단계. 실행 취소 한 번 뒤에 Method와의 연결이 끊긴 호출 블록이 남는다 | 대상 바꾸기와 한 단계. 실행 취소 한 번에 원래의 호출로 복원된다(메인테이너가 정함 → [[ux-decisions#UN4. 명령이 연 인라인 에디터의 입력은 그 명령과 한 단계\|UN4]]) |
| D2 | 인라인 에디터를 연 뒤 다른 실행 취소 단계가 생긴 다음에 확정한 텍스트 | 맨 위의 단계(다른 명령의 단계)에 합쳐진다 | 따로 한 단계 |
| D3 | 빈 default 칸의 인라인 에디터가 열린 채 선택을 옮기고 확정 | 새 default 분기의 블록을 선택한다 | 옮긴 선택을 유지한다 |
| D4 | 그 줄의 하나뿐인 블록이고 본문이 빈 제어 블록을, 안의 빈 블록을 선택한 채 풀기 | 선택이 없어진다 | 그 위치에 생긴 빈 블록을 선택한다 |

방향(규칙과 설계를 함께, 0 → 1 → 2 → 3)은 메인테이너가 정했다(2026-11-28). 이 ADR의 설계는 Claude가 정했다(메인테이너 위임: "각 단계를 알아서 진행해주세요."). 동작이 바뀌는 칸과 함께 메인테이너가 확인해 승인했다(2026-11-29). 스파이크 코드는 merge하지 않고 구현 때 묶음마다 정리해 옮긴다.

## 결과

- 좋아지는 점: [[01-architecture#4.6 조작 규칙과 구성 요소의 대응]]의 "텍스트 필드의 표"와 "C3 명령 후 선택"의 줄이 요소 하나가 된다. 새로 만든 직후 여는 필드와 커서 위치를 정하는 곳이 9곳에서 하나가 되고, 합치기 플래그와 두 번째 합치는 경로가 없어진다. 새 명령은 `commit(result)`나 `commit(result, created)`를 호출하면 C3 · C4를 따른다. 표의 값 하나나 규칙 하나를 바꾸면 그 칸의 경로가 모두 바뀐다([[field-and-commit-spike#5.4 한 곳을 바꾸는 실험 둘]]). 텍스트 흐름이 411줄에서 212줄이 되고, 제품 코드는 새 모듈 385줄을 포함해 706줄 추가 · 715줄 제거다.
- 감수하는 점: 인자가 없는 `commit(result)`가 무엇을 선택하는지는 `After`의 규칙을 알아야 읽을 수 있다. 다음 선택이 `touched`의 순서에 의존하므로 `core` 명령의 `touched`가 계약이 된다. 필드의 표의 "비우면" 열은 값이 아니라 `core` 명령의 동작과 대응한다. 위의 네 칸의 동작이 바뀐다. 리팩터링의 비용과 회귀 위험이 있다(임의의 조작이 실행하지 못한 조합).
- 후속 작업: 구현의 마지막 묶음(3-4)에서 조작 규칙의 C3 · C4와 6장의 문장, 필드의 표의 빈칸, 아키텍처 4.6의 두 줄, [[03-editor]] 3.4 · 3.5 · 6장, [[01-model#4. 편집 명령]](`touched`의 순서와 `andThen`), [[03-quality-attribute-scenarios#QA-22 조작 규칙의 변경 (제안)|QA-22]]의 응답 측정을 수정한다. 스파이크가 찾은 결함 후보(접힌 접기 영역 곁의 블록을 삭제한 뒤의 선택)는 `afterDelete`가 한 곳이 된 뒤에 따로 고치고, 풀고 나온 블록이 없을 때는 다음 블록을 선택하기로 정했고([[ux-decisions#UW1. 풀고 나온 블록이 없으면 다음 블록을 선택한다|UW1]]) 3-3에서 구현한다([[backlog#조작 규칙과 설계의 추상화]]).
