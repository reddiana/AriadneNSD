---
title: Structorizer .nsd 가져오기 · 내보내기와 Try 블록
tags:
  - plan
updated: 2026-12-05
---

# Structorizer .nsd 가져오기 · 내보내기와 Try 블록

2026-12-05 회의실(Opus 5.5), 브랜치 `claude/nsd-import-export-a54ce6`. 상황실의 지시: Reddit 홍보를 준비하다 찾은 사용자 사례(독일어권 교수가 과제를 Structorizer의 `.nsd`로 나눠 줌, r/informatik)로 [[01-requirements#^r-exp|R-EXP-05]](`P2`)를 다시 보고, `.nsd` 가져오기 · 내보내기를 정해 만든다.

## 흐름

- `.nsd` 형식은 Structorizer 3.32의 소스(`XmlGenerator.java` · `NSDParser.java`)로 확인했다. 공개 XSD는 낡아 쓰지 않는다.
- 메인테이너가 "시안으로 먼저 보기", "하나씩 물어봐주세요"라고 해서 시안 M108(대응표, Q1 ~ Q5)을 만들고 물음을 하나씩 물었다. Q1 `P1`로 올림, Q2 새 문서로 가져오고 `.nsd`는 내보내기로, Q3 program · sub · includable 모두 Method, Q5 다이어그램 하나. Q4(Try)에는 Claude가 표지 블록으로 펴는 안을 추천했으나 메인테이너가 "Try를 만듭시다."라고 답했다.
- Try 블록의 시안 M109: 모양 1번(머리 띠와 왼쪽 띠), 이음은 "다 왼쪽 띠 하나", catch는 "2번 여럿", `.nsd`로는 "1번 Try를 겹쳐", finally는 "1번 있어도 없어도", 툴바에는 넣지 않음. 구현하며 나온 색(라벤더가 호출 블록의 lilac과 겹침)은 Q5로 다시 물어 "라 새 색(장미빛)".
- 메인테이너: "계속 진행해 주세요. 다음에는 물음에서 정했더라도 대규모 일이라고 예상되면 상황실과 상의해주세요." Try는 물음에서 정해진 큰 일이었는데 상황실과 상의하지 않고 시작했다(습관은 상황실이 main `ad58791`에 반영).
- 결정 기록: 요구사항 R-BLK-16 · R-EXP-05 `P1`, [[0058-try-block|ADR-0058]](Try, 형식 버전 3), [[0059-structorizer-nsd-import-export|ADR-0059]].
- 구현은 Sonnet · Opus 에이전트가 테스트 ID 범위를 나눠 나란히 했다: core의 `.nsd` 읽기 · 쓰기(작은 XML 읽기 포함, 의존 없음), 웹의 열기 · 내보내기, core의 Try와 형식 버전 3, 편집기의 Try(선택 · 탐색 · catch 편집 · finally 더하기), 설계 문서 정리, catch를 `Alt`+`↑`/`↓`로 옮기기.
- Claude가 검토하며 고친 것: 영어 · 독일어 알림의 문구, 끌어 놓기 안내에 `.nsd`, 블록 종류 표의 Try 줄과 그 테스트, catch에서는 분기 삽입 명령이 "아래에 · 위에 catch 삽입", finally에서 `o`의 알림(Case의 말투였음), 스키마의 제목 · 설명의 버전 숫자.
- 메인테이너가 "에이전트나 회의실을 늘려 더 빨리"를 물어, 회의실은 늘리지 않고 E2E를 미리 청하고 catch 옮기기를 에이전트 하나로 나란히 돌렸다.

## 검사

- 패키지마다 테스트(core 651 · editor 1747 · web 318 · skill 19), typecheck, lint, format: 통과.
- 상황실의 `pnpm check`(547e0cb): `schema-doc:check`에서 멈춤 → 스키마의 버전 숫자를 고쳐 `2121faa`. 그 뒤의 전체 `pnpm check`는 다시 돌리지 않았다.
- 상황실의 E2E(547e0cb): 88 통과, 1 실패. T-0287(느린 휴대폰에서 편집기가 3초 안에)이 3025ms(앞선 실행 3414ms). `.nsd` 읽기 · 쓰기와 Try 코드가 첫 화면의 번들에 들어가 시간이 늘었을 수 있다. main에서의 시간과 견주지 못했다.

## 남은 일

- T-0287: main과 견주어 이 브랜치 때문이면 `.nsd` 코드를 지연 로드로 뺀다(core의 서브패스 export가 필요).
- `pnpm test-list:strict`로 새 테스트의 한국어 번역 채우기(마무리 때).
- 브라우저 문서의 "파일에서 가져오기…"는 `.nsd`를 받지 않는다(ADR-0059의 감수하는 점).
- 갤러리의 생성 파일은 버전 2 그대로(마이그레이션으로 열림).
- 판: 새 블록 종류와 새 형식이라 `0.y.z`의 `y`를 올릴지는 상황실 · 메인테이너가 정한다.
