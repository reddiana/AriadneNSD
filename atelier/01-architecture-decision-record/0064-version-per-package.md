---
title: "ADR-0064: core · editor · fonts는 저마다 자기 버전을 갖고, 셸은 번들하는 패키지의 버전을 따라 오른다"
tags:
  - adr
status: 제안됨
date: 2026-12-10
supersedes:
superseded-by:
---

# ADR-0064: core · editor · fonts는 저마다 자기 버전을 갖고, 셸은 번들하는 패키지의 버전을 따라 오른다

## 배경

[[0063-versions-per-shell-and-core|ADR-0063]]은 셸마다 자기 버전을 주고, 셸이 함께 쓰는 `core` · `editor` · `fonts`에는 "core 번호" 하나를 주었다(대안 C2). 그 대가로 skill은 editor를 번들하지 않는데도 editor만 바뀌면 core 번호가 오르고 skill 판도 오른다. ADR-0063은 이것을 감수하는 점으로 적었다.

아키텍처 4장의 "배포 단위와 패키지" 그림(`docs/03-architecture/assets/deploy-units-packages.svg`)이 생기면서 어느 셸이 어느 패키지를 번들하는지가 한눈에 보이게 됐다. 웹 · Obsidian은 core · editor · fonts를, skill은 core · fonts와 웹의 `share-link.ts`를 번들한다. 메인테이너가 이 그림을 버전업의 기준으로 삼기로 했다(2026-12-10): "core · editor · fonts가 버전 하나(core 버전)이었던 것도 실제 core의 버전을 core버전이라고 불러주세요."

지금(2026-12-10) 세 패키지와 웹은 `0.10.1`, skill은 `0.9.2`, Obsidian은 `0.1.0`이다.

## 결정 기준

ADR-0063의 기준을 그대로 쓰고, 하나를 더한다.

- 셸의 번호는 그 셸이 번들하는 것이 바뀔 때만 오른다. 번들하지 않는 패키지의 변경으로는 오르지 않는다.
- "core 버전"이라는 이름이 `packages/core`를 가리킨다.

## 검토한 대안

### P. 패키지의 번호

- **P1. 세 패키지가 번호 하나(ADR-0063의 C2, 지금):**
	- 장점: 올릴 번호가 하나다.
	- 단점: skill이 editor의 변경으로 오른다. "core 버전"이 core가 아닌 것까지 가리킨다.
- **P2. 패키지마다 번호 (고름):**
	- 장점: 셸이 오르는 까닭이 그림의 선과 같다. 이름이 가리키는 것과 번호가 같다.
	- 단점: 올릴 번호가 셋으로 는다(바뀐 패키지만 올리므로 한 번에 올리는 수는 대개 하나나 둘).

### D. 패키지끼리의 의존

editor는 core · fonts를 쓴다.

- **D1. 패키지 번호는 자기 소스가 바뀔 때만 오른다 (고름):**
	- 장점: 패키지는 단독으로 배포하지 않는다. 어느 core와 함께 나갔는지는 셸이 번들한 번호들이 말해 준다. 같은 사실을 두 번 적지 않는다.
	- 단점: editor 번호만 보고는 그 editor가 어느 core와 함께 빌드됐는지 알 수 없다(셸의 About에는 둘이 함께 보인다).
- **D2. core가 오르면 editor도 오른다:**
	- 단점: core만 고쳐도 번호 둘을 올린다. editor 번호가 오른 까닭이 editor의 변경인지 알 수 없다.

### S. 어디에 보이나

- **S1. 셸 · core · editor (고름):** 웹과 Obsidian이 같은 editor를 쓰므로 결함 보고만으로 editor의 판을 안다. fonts는 바뀌면 셸 번호가 오르므로 셸 번호로 안다.
- **S2. 셸 · core (지금):** 고칠 곳이 가장 적지만, editor의 판은 git을 찾아야 안다.

## 결정

메인테이너(2026-12-10)가 P2를 고르고, D1 · S1과 아래의 세부는 Claude의 추천대로 정했다.

### 1. 번호의 단위

| 번호 | 무엇을 가리키나 | 원본 | 지금 |
| --- | --- | --- | --- |
| core 버전 | `packages/core` | `packages/core/package.json` | `0.10.1` |
| editor 버전 | `packages/editor` | `packages/editor/package.json` | `0.10.1` |
| fonts 버전 | `packages/fonts` | `packages/fonts/package.json` | `0.10.1` |
| 셸 | ADR-0063 그대로 | ADR-0063 그대로 | 웹 `0.10.1`, skill `0.9.2`, Obsidian `0.1.0` |

- 세 패키지는 지금의 `0.10.1`에서 저마다 이어 간다. 번호를 되돌리지 않는다.
- SemVer와 y · z를 누가 정하는지는 ADR-0063 그대로다. 태그와 Release는 패키지에 없다.

### 2. 언제 오르나

```mermaid
flowchart TD
    A[바뀐 파일] --> B{"패키지의<br/>번들되는 소스인가"}
    B -- 예 --> C[그 패키지의 번호를 올린다]
    C --> D[그 패키지를 번들하는 셸이<br/>다음 배포 때 오른다]
    B -- 아니오 --> E{"셸의 번들되는 소스인가"}
    E -- 예 --> F[그 셸만 다음 배포 때 오른다]
    E -- 아니오 --> G["올리지 않는다<br/>(테스트 · 문서 · 스크립트)"]
```

| 셸 | 번들하는 패키지 |
| --- | --- |
| 웹 | core · editor · fonts |
| Obsidian | core · editor · fonts |
| Claude skill | core · fonts (웹의 `share-link.ts`는 skill의 범위에 든다) |

- 패키지의 번호는 자기 소스가 바뀔 때만 오른다(D1). editor는 core가 올라도 오르지 않는다.
- `src/scripts/versions.json`에서 셸마다 `bundles`에 번들하는 패키지를 적는다(ADR-0063의 `bundlesCore`를 대신함). `pnpm versions`는 셸의 번호를 마지막으로 바꾼 커밋 뒤에 `bundles`의 어느 패키지라도 번호가 바뀌었는데 셸의 번호가 그대로면 알린다(`--strict`면 실패). 그 밖의 검사 방식은 ADR-0063 그대로다.
- editor만 바뀌면 웹이 오르고, Obsidian은 다음 Release 때 오르며, skill은 오르지 않는다.

### 3. 어디에 보이나

- 셸의 About과 문제 알리기 보고서는 셸 · core · editor의 번호를 보인다(예: 웹 `0.10.2 · core 0.10.1 · editor 0.10.2`). fonts는 보이지 않는다.
- core는 `coreVersion`, editor는 `editorVersion`을 상수로 내보낸다. 테스트(T-0332)가 저마다의 `package.json`과 맞춘다. ADR-0063이 없앤 `editorVersion`은 셸의 번호가 아니라 editor 자신의 번호로 돌아온다.
- skill의 `nsd.mjs --version`은 지금처럼 skill과 core의 번호를 낸다(`ariadne-nsd 0.9.2 · core 0.10.1`).
- 셸의 Release 노트 첫 줄에는 바뀐 패키지의 번호를 적는다(예: `editor 0.10.1 → 0.10.2 · core 0.10.1`).

## 결과

- 좋아지는 점: skill이 editor의 변경으로 오르지 않는다. 셸이 오르는 까닭이 "배포 단위와 패키지" 그림의 선과 같다. "core 버전"이 core를 가리킨다. 결함 보고로 editor의 판도 안다.
- 감수하는 점: 올릴 수 있는 번호가 셋으로 는다. 세 패키지가 지금은 같은 번호라 한동안 같은 숫자가 여럿 보인다.
- 후속 작업:
	- 구현: `versions.json`의 세 패키지 단위와 `bundles`, `versions.mjs`와 그 테스트, `editorVersion`, About · 문제 알리기 보고서 · perf 페이지의 editor 번호, T-0332
	- 문서: `src/README.md` "판을 낼 때", [[01-architecture#4. 구성 요소]]의 그림 범례와 글머리, [[01-architecture#7. 배포 구성]]의 버전의 단위, [[07-claude-skill#7. 배포]]
	- [[0063-versions-per-shell-and-core|ADR-0063]]에 "이후 변경"(대안 C2 · 결정 1의 core 번호 · 결정 3의 About을 이 ADR이 바꿈)
