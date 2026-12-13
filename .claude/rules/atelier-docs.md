---
paths:
  - "atelier/**"
  - "bureau/**"
  - "chronicles/**"
---

# 문서 작성 규칙: `atelier/` · `bureau/` · `chronicles/`

일하는 기록의 문서마다 무엇을 적는지다. 공통 규칙은 `docs-writing.md`, 까닭과 경위는 [[how-we-work#2. 세션의 리듬]] · [[atelier/README#구성|아뜰리에의 구성]].

- `atelier/` 문서는 질문 하나에 문서 하나. **한 항목은 한 곳에만** 적고 다른 곳은 링크.
- `bureau/daedalus-memory.md`: 바로 가기, 지금 단계, **정한 것이 어디까지 갔나**(결정마다 결정 · 구현 중 · 로컬 앱에 있음 · 사이트에 있음. 결정하거나 에이전트가 커밋할 때마다 바로 고침. 사이트에 올라가 메인테이너가 확인한 줄은 마무리 때 지움), 이번과 다음 세션에 할 것, 긴 작업 대기열. 한 화면을 넘기지 않고, 지나온 일은 적지 않는다.
- `bureau/backlog.md`: 아직 하지 않은 일 전체(미룬 일 포함).
- `bureau/outbox.md`: 메인테이너의 답을 기다리는 것만. "정해 주세요"(결정 요청), "확인해 주세요"(Claude가 정해 놓고 확인받지 못한 것), "알아만 두세요"(답이 필요 없는 보고 가운데 둘 자리가 없는 것).
- `bureau/inbox.md`: 1레벨 제목은 지우지 않으며 `1. 일하는 방식` · `2. 배포 대상` · `3. 기능` · `4. 나의 결정` · `5. 질문/요청` · `6. 결함` · `7. 기타`로 고정(번호 포함). 2 · 3레벨 제목은 메인테이너가 계속 쓸 것 같으면 남기고 아니면 지운다. 항목은 번호 없이 글머리표(`- …`)나 `## 짧은 제목`. `5. 질문/요청`은 Claude에게 하는 모든 질문과 요청. 다루는 순서는 skill `session-start` · `wrap-up`.
- 함께 고치는 파일(`bureau/daedalus-memory.md` · `bureau/outbox.md` · `chronicles/sessions/README.md` · `chronicles/sessions/usage.md` · `diary/timeline.md`)은 상황실만 쓴다. 회의실은 반영할 것을 상황실에 보낸다.
- `chronicles/fossils/prototype.md`: 프로토타입의 판, 리뷰 순서, 넣지 못한 것, 알려진 구멍, 시험한 곳과 못 한 곳, 시안 페이지의 확인 정도.
- `atelier/` 맨 위에는 `README.md` · `how-we-work.md`만 둔다. 늘 여는 문서는 저장소 맨 위 `bureau/`, 지나온 기록은 `chronicles/`, 할 일을 다 한 문서는 `chronicles/fossils/`로 옮긴다. `04-spikes/`에는 스파이크의 글과, 스파이크를 낳거나 스파이크로 정한 설계를 다시 본 검토의 글만. 스파이크와 상관없는 조사(특허 검색 등)는 두지 않는다. 결과 글은 끝나도 그 자리에.
- `atelier/03-sketchbook/README.md`(스케치북): 시안 · 스파이크 · 프로토타입 페이지 목록(ID, 주소, 저장소의 사본, 정한 것). ID `M01`, `M02` …(한 번호 줄, 새 페이지는 다음 번호)를 페이지의 `<title>`과 첫 제목에도 적고, 문서에서도 ID로 가리킨다("M11의 T1"). `daedalus-memory.md`의 바로 가기에는 프로토타입과 답을 기다리는 페이지만.
- 고른 과정은 시안 페이지(HTML)에만 두고, md에는 결과와 그 페이지의 링크(claude.ai 주소와 저장소의 사본).
- 답이 필요 없는 보고는 그 대상의 문서에(예: 로고는 `logo-source`의 "남은 확인").
- 제품에 대한 열린 질문은 `docs/`의 미결정 절이 원본. `atelier/`에 다시 풀어 적지 않는다.
