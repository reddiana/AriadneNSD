---
title: "2026-11-29 분신: ADR-0054 ~ 0056의 그림"
tags:
  - session
---

# 2026-11-29 분신: ADR-0054 ~ 0056의 그림

본체가 연 분신의 기록. 브랜치 `claude/adr-diagrams-fea550`. ADR 셋에 그림을 더했고 다른 글은 고치지 않았다.

## 과제

메인테이너: "adr-0054~56 문서에 이해를 돕기위한  다이어그램이나 svg를 적절하게 삽입해주세요."

## 흐름과 결정

- 세 ADR은 승인 상태라 "승인된 ADR은 본문을 고치지 않는다"에 걸린다. 그림의 자리를 고르는 창으로 여쭈었고(본문 곁 · ADR 끝의 부록 · `docs/`에 두고 링크), 메인테이너가 **본문의 해당 절 곁**을 골랐다. 그래서 그림과 범례만 더하고, 기존 문장은 고치지 않았으며, 각 ADR의 "이후 변경"에 한 줄을 달았다.
- 그림은 코드(`editor`의 `model/container-tree` · `model/tree-targets` · `model/tree-place` · `commands/command-table` · `commands/drop-command` · `session/after` · `session/fields` · `session/session` · `session/text-editing`, `core`의 `model/block-kinds` · `commands/common`의 `andThen`)를 읽고 구현을 마친 지금의 이름으로 그렸다.
- 모두 Mermaid다. SVG가 필요한 그림은 없었다. 색은 저장소의 관례(`01-architecture`의 classDef: 밝은 채움 + 어두운 글자)를 따라 다크 · 라이트에서 모두 읽히게 했다. 목록 안에 들여 쓴 Mermaid는 사이트에서 깨질 수 있어 ADR-0055의 결과 그림은 목록 뒤에 두었다.

## 한 것

| ADR | 그림 | 자리 |
| --- | --- | --- |
| [[0054-command-target-resolution\|ADR-0054]] | 1. 결정 전의 구조(진입점마다의 구현, core가 안 · 밖을 받는 방법 다섯) | 배경 |
| | 2. 컨테이너 트리의 예(보이지 않는 접기 영역, 펴 보인 호출 블록 포함) | 결정 |
| | 3. 명령이 대상(`chainOf` · `takenBy`)과 위치(`spotOf`)를 정하는 sequence diagram | 결정 |
| [[0055-block-kind-descriptor\|ADR-0055]] | 1. 결정 전에 흩어진 종류의 사실(완전성 검사를 받는 곳 · 받지 않는 곳) | 배경 |
| | 2. 기술자의 표와 그것을 읽는 곳 | 결정 |
| | 3. 새 종류를 추가할 때 고치는 곳 · 고치지 않는 곳 | 결과 |
| [[0056-field-table-and-commit-defaults\|ADR-0056]] | 1. 결정 전의 구조(`after` 필수, 합치는 경로 둘) | 배경 |
| | 2. `commit`이 다음 선택과 여는 필드를 정하는 규칙 | 결정 |
| | 3. 만든 직후의 입력을 한 실행 취소 단계로 합치는 sequence diagram(C4) | 결정 |

## 확인

- `python .claude/hooks/doc-check.py --all` 통과. Mermaid 안에 `%%` 없음, 줄 끝 LF.
- 로컬에 mermaid가 없고 브라우저 창에서도 CDN을 받지 못해, 그림이 그려지는지는 사이트 빌드(`SKIP_APP=1 bash site/build.sh`)에서 본다. 본체에 긴 작업으로 요청했다.

## 다음 할 일

- 사이트 빌드에서 그림 아홉 개가 그려지는지 확인하고, 틀린 문법이 있으면 고친다.
