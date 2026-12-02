---
title: "2026-12-03 journal 폴더를 diary로"
tags:
  - session
---

# 2026-12-03 journal 폴더를 diary로

회의실 `spike-container-tree-ca300b`(Sonnet 5.5)의 기록. `journal/`이 `chronicles/`와 뜻이 겹쳐 보여 메인테이너가 `diary/`로 바꾸기로 했다(유럽어 이름 줄 bureau · atelier · chronicles와 달리 영어지만 뜻이 바로 보여서 고름).

## 한 일

- `git mv journal diary`, 경로 참조 `journal/` → `diary/`를 CLAUDE.md · 사이트 · 훅 · 스크립트 · `src/` · `docs/` · `atelier/` · `bureau/` · `til/`에서 고침. `doc-check.py`의 DIRS, 사이트 `prepare-content.mjs`의 정규식, 위키링크 검사 스크립트의 기본 폴더도 맞춤.
- 문서 속성 태그 `journal` → `diary`. 조사(은/는, 과/와)를 새 이름에 맞춤.
- 고치지 않음: 세션 기록, `chronicles/fossils/`, `timeline.md` 본문, 메인테이너의 인용 속 "journal 폴더", 세션 이름 예시.

## 확인

- `python .claude/hooks/doc-check.py --all` 통과. 사이트 빌드는 하지 않음(설정만 확인).

## 다음

- 상황실: 메모리 파일 안의 `journal` 언급, `sessions/README.md` 목록, `project-memory` 반영.
