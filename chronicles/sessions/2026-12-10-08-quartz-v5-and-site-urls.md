---
title: Quartz v5 이전 스파이크와 사이트 주소 지키기
tags:
  - plan
updated: 2026-12-10
---

# Quartz v5 이전 스파이크와 사이트 주소 지키기

2026-12-10 회의실(Opus 5.5), 브랜치 `claude/quartz-v5-cc691c`.

## 메인테이너의 요청

상황실을 거쳐 받은 요청: Quartz v5로 옮길지 스파이크하고, 디렉토리를 다시 정리해 문서 위치가 바뀌어도 사이트 URL이 바뀌지 않게 하는 방법을 정한다.

## 흐름

1. Quartz v5.5.0을 scratchpad에 받아 이 저장소의 문서로 빌드했다(369개 문서, 35초, 패치 없이). 같은 날의 v4.5.2 결과와 페이지 경로 · 제목 앵커 · `<br>` · 링크 · 외부 요청을 비교했다. 결과와 표는 [[quartz-v5-spike]].
2. 중간에 메인테이너가 물었다: "우리가 v4 쓰면서 뭔가 커스터마이징이나 스크립트를 제법 많이 만들었던 것 같아요. v5로 마이그하는데 문제 없나요?" Claude의 답: 패치 11개 가운데 4개는 필요 없어지고 2개는 그대로 들어가지만, 5개(사이트 이름 링크, breadcrumb Home, `about` 폴더 페이지, 왼쪽 목록의 앱 링크, README 폴더의 목록 숨김)는 npm 패키지의 `dist/`를 고치거나 fork해야 한다. 그 밖에 설정 YAML, 그래프의 jsDelivr(d3 · pixi.js), 주소가 바뀌는 `a/a.md` 문서 3개, 소개 페이지 링크. 회의실 하루쯤.
3. `permalink`와 `aliases`를 v4.5.2와 v5 두 버전으로 시험 빌드했다. 둘 다 옛 주소로 들어오면 문서가 열린다. v4는 옛 주소가 새 주소로 넘겨 주고, v5는 문서가 옛 주소에 있다. `aliases`는 Obsidian에서 문서의 다른 이름이 되어 쓰지 않기로 하고, 규칙을 `.claude/rules/docs-writing.md`와 [[how-we-work#3. 문서]]에 넣었다 → [[dr-0028-keep-site-url-with-permalink|DR-0028]](제안됨). 커밋 `79363f4`.
4. 메인테이너: "문서를 여러번 옮기면 permalink: til/old-place 방식은 마지막 주소만 유지되겠네요". Claude의 답: 지켜지는 것은 처음 주소(이미 있으면 그대로 두므로)이고, 사라지는 것은 중간 주소다. 모두 지키려면 `redirect-from` 목록을 두고 `prepare-content.mjs`가 복사본의 `aliases`로 넣는 방법이 있다고 제안했다.
5. 메인테이너: "아무것도 하지 않겠습니다. 회의를 마무리해주세요". v5로 옮기지 않고(v4.5.2에 머묾), `redirect-from`도 만들지 않는다.
6. 메인테이너: "언젠가 이 논의를 다시 할지도 모르니 잘 기록해놓으면 좋겠어요." 스파이크 글에 "6. 정한 것"과 "7. 다시 논의할 때"(다시 열 때, 먼저 볼 것, 다시 해 보는 법, 확인하지 못한 것, 하지 않은 생각)를 더하고, 실험 스크립트를 `diary/assets/2026-12-10-quartz-v5-config.mjs` · `2026-12-10-quartz-v5-compare.py`로 저장소에 두었다. `bureau/backlog.md`의 "저장소 손질"에 보류 두 줄(v5 이전, `redirect-from`).

## 결정

- 사이트는 Quartz v4.5.2에 머문다. 옮길 때의 할 일 목록은 [[quartz-v5-spike]]의 2 · 3절.
- 문서를 옮기면 `permalink`로 옛 주소를 지키는 규칙을 넣었다. DR-0028은 메인테이너의 승인을 받지 못해 "제안됨"으로 둔다.

## 발견한 위험

- 여러 번 옮긴 문서의 중간 주소는 404가 된다(v4 · v5 모두).
- v5로 옮기면 `docs/01-requirements/01-requirements` · `docs/06-glossary/06-glossary` · `docs/07-coding-guide/07-coding-guide`의 주소가 폴더 주소로 바뀌고 옛 주소는 넘겨 주지 않는다.

## 다음 할 일

- DR-0028 승인 여부를 메인테이너께 확인(outbox).
