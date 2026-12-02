---
title: README의 폴더 구성을 bureau · chronicles에 맞춤
tags:
  - plan
updated: 2026-12-02
---

# README의 폴더 구성을 bureau · chronicles에 맞춤

회의실 세션. 상황실이 맡긴 주제: 디렉토리 구조 변경(`bureau/` · `chronicles/`)에 따른 README 수정.

## 한 일

- `atelier/` 아래 옛 경로 언급을 찾았더니 세션 기록에만 남아 있어(그때의 기록) 고치지 않음.
- `README.md` · `README.ko.md`의 폴더 표: `atelier/` 줄을 새 역할로 바꾸고 `bureau/` · `chronicles/` 줄을 더함.
- `atelier/README.md`의 소개와 "`docs/`와의 차이" 표, `atelier/how-we-work.md`의 시퀀스 다이어그램 참여자를 새 배치에 맞춤.
- `bureau/README.md` · `chronicles/README.md`의 뒤로 가기 링크를 없애고(맨 위 폴더), `fossils/` · `sessions/`의 README는 `[[chronicles/README]]`로 돌림. `bureau/README.md` 오타 수정.
- `CONTRIBUTING.md` · `docs/README.md` · `src/README.md`는 경로가 맞아 그대로.
- `doc-check.py --all` 통과. 커밋 `c5fd253`.

## 다음 할 일

없음.
