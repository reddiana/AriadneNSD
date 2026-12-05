---
paths:
  - "docs/**"
  - "atelier/**"
---

# 문서 작성 규칙: `docs/`와 결정 기록

`docs/`(요구사항 · 설계)와 `atelier/`(ADR · DR · UX 결정)를 쓰거나 고칠 때의 규칙이다. 공통 규칙은 `docs-writing.md`, 까닭과 경위는 [[how-we-work#3. 문서]].

## `docs/`의 구성

- `docs/` 아래는 색인 `docs/README.md`를 빼고 모두 폴더이며, 읽는 순서대로 두 자리 번호. 문서 하나짜리도 같은 이름의 폴더로 감싼다(`06-glossary/06-glossary.md`). 문서가 여럿인 폴더는 안에서 다시 번호(`01-requirements/02-use-cases.md`). ADR은 `0001-…`, DR은 `dr-0001-…`. 새 문서는 다음 번호. 상세 설계의 테스트 목록은 늘 맨 끝이라 `99-test-list.md`(다음 번호에서 뺀다).
- `docs/`와 `atelier/`의 경계:
	- `docs/`에는 애플리케이션에 대응하는 것만 둔다. 일하는 방식 · 작업 기준은 `atelier/`. 디자인과 설계 문서는 애플리케이션을 빠짐없이 표현해야 한다.
	- `docs/`는 요구사항과 설계의 최종 결과이며 이력이 아니다. 개발된 애플리케이션과 동치이고 다른 문서 없이 읽혀야 한다. `atelier/`로 가는 링크는 부연일 뿐.
	- 미완성은 `> [!info] 미완성: …`, 정하지 않은 물음은 `> [!question] 미결정` 콜아웃이나 문서 끝의 "미결정 사항" 절. `[!todo]`는 쓰지 않는다.
	- "남은 일"(확인 · 써 보기 · 고칠 것)은 `docs/`에 두지 않고 `atelier/`(대개 `backlog.md`)로.
	- `atelier/`는 결정 기록, 현재 상태, 남은 일, 협업(inbox: 메인테이너 → Claude, outbox: Claude → 메인테이너). 다음 세션의 Claude가 이어 갈 수 있게 적는다.

## 요구사항과 설계

- 공학의 순서: 요구사항(`01-requirements`) → UX 설계(`02-ux-design`)와 아키텍처(`03-architecture`) → 상세 설계(`04-design`). 검토하다 나온 "앞 문서를 고칠 것"은 `atelier/`의 작업 목록에.
- 요구사항에는 "무엇을"만, 하나에 한두 줄. 세부 규칙은 UX 설계(`docs/02-ux-design/`: 개요와 제품 정의 `01-ux-overview`, 조작의 디자인 원칙 · 공통 규칙 `02-interaction-rules`, 기능별 조작 규칙 `03-block-rules` · `04-navigation-and-selection` · `05-editing-commands` · `06-folding` · `07-drag-and-drop`, 키 표 `08-keymap`, 색 · 선 · 글자 · 치수 `09-visual-design`, 화면 배치 `10-screen-layout`, 물음은 각 문서의 미결정 절)에 쓰고 요구사항에서 "→ 상세"로 링크. 근거는 ADR(`atelier/01-architecture-decision-record/`, 템플릿 `0000-template.md`) · DR로 링크.
- 요구사항 ID(`R-WEB-02`: `R-`, 영역, 두 자리 번호)는 절마다의 표(`| ID | 요구사항 | 우선순위 |`) 첫 칸. 표마다 뒤에 블록 ID(`^r-web`). 다른 문서에서는 `[[01-requirements#^r-web|R-WEB-02]]`(표 안에서는 `\|`)로, 보이는 글자는 언제나 ID. 글 속의 요구사항 ID는 언제나 이 링크로(형식 설명의 예시만 코드 표기) → [[dr-0016-requirement-ids|DR-0016]].
- 요구사항 ID는 불변. 새 것은 그 영역의 다음 번호. 철회하면 `01-requirements`에서 지우고 `chronicles/requirement-changes.md`에 원문 · 날짜 · 까닭과 함께 옮긴다. 번호는 다시 쓰지 않고, 철회한 ID로 가는 링크는 변경 기록으로 돌린다.
- 우선순위 `P0`~`P3`은 표의 "우선순위" 칸에 그냥 글자로. Obsidian 태그(`#P0`)로 달지 않는다. 글 속에서는 코드 표기(`` `P2`로 올림 ``).

## 결정 기록

- 결정 기록(→ [[dr-0001-split-decision-records|DR-0001]]): 코드 구조 · 모델 · 파일 형식 · 기술 선택은 **ADR**(`atelier/01-architecture-decision-record/`), 그 밖(일하는 순서, 조작과 모습, 이름 · 로고 · 라이선스)은 **DR**(`atelier/02-decision-record/`, 템플릿 `dr-0000-template.md`). 둘에 걸치면 구조를 정한 쪽이 중심이면 ADR. 아래 "ADR" 규칙은 DR에도 듣는다. `docs/`의 규칙에는 날짜 대신 결정으로 가는 링크(→ [[dr-0012-decisions-in-atelier|DR-0012]]).
- 작은 조작 · 화면 결정은 파일을 따로 만들지 않고 `atelier/02-decision-record/ux-decisions.md`에 한 항목과 설계 문서 한 줄로 끝낸다. ADR과 "이후 변경" 콜아웃은 코드 구조 · 모델 · 파일 형식 · 기술 선택이 바뀔 때만.
- 제안됨 ADR은 자유롭게 고친다. 승인된 ADR은 본문을 고치지 않는다(가리키는 이름이 바뀌어 링크 주소만 고치는 것, 결정을 바꾸지 않는 설명 그림 · 범례를 더하는 것은 예외. 그림을 더하면 "이후 변경"에 한 줄). 결정이 바뀌면 새 ADR을 쓰고 `supersedes`/`superseded-by`로 잇는다. ADR · DR을 더하면 목록(`atelier/01-architecture-decision-record/README.md`, `atelier/02-decision-record/README.md`)도 갱신.
- 승인된 ADR과 관련된 것이 뒤에 바뀌면 그 ADR 제목 바로 아래의 `> [!NOTE] 이후 변경` 콜아웃에 날짜 · 한 줄 설명 · 링크를 더한다(본문은 그대로). 그 ADR만 읽고 "쓸 때는 이랬고 지금은 이래서 다르다"를 알 수 있게. 요구사항이나 다른 ADR을 바꿀 때마다 영향받는 승인 ADR을 찾아 단다.
