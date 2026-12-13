---
title: "2026-11-29 분신: 아뜰리에 폴더 구성"
tags:
  - session
---

# 2026-11-29 분신: 아뜰리에 폴더 구성

본체가 연 분신의 기록. 브랜치 `claude/atelier-tidy-3e4be8`. 문서의 자리만 옮겼다.

## 과제

메인테이너: "아뜰리에 정리하고 싶어요. prototype.md는 따로 나와있는게 생뚱 맞아요. reuirements-xxx 문서도 어딘가에 정리가 필요합니다."

## 흐름과 결정

- 시안 M94(`journal/assets/2026-11-29-atelier-layout-study.html`)에 세 안을 올리고 물었다. 메인테이너: "requirements-rework.md  처럼 끝난 문서는 따로 두고 싶은데 말이죠"
- `archive/`를 넣은 4 · 5안을 더해 물었고, **4안**으로 정했다
- 4안을 묻는 때에 페이지에는 4 · 5안이 없었다. 페이지를 고치는 스크립트가 실패했는데 Claude가 확인하지 않고 게시한 뒤 "더했다"고 말했다. 폴더 구성은 질문 창의 미리보기로 보였다. 답을 받은 뒤 알리고 페이지를 고쳤다

## 한 것

- `atelier/records/`: [[requirement-changes]] · [[defects]] · [[test-coverage]] · [[promotion]]
- `atelier/archive/`: [[requirements-rework]]
- `atelier/spikes/`: [[prototype]]
- 파일 이름은 그대로라 위키링크는 고치지 않았다. 경로를 적은 `CLAUDE.md`, [[inbox]]의 안내 주석, `src/scripts/test-list.mjs`의 `defects.md` 경로 두 곳을 고쳤다
- `CLAUDE.md`, [[atelier/README|atelier의 첫 페이지]], [[how-we-work]]에 구성과 "맨 위에 두는 문서" 규칙을 적었다. 첫 페이지의 "검토 문서" 절은 `archive/` 줄에 합쳤다
- [[atelier/03-sketchbook/README|스케치북]]에 M94

## 확인한 정도

- `python .claude/hooks/doc-check.py --all` 통과, `node scripts/test-list.mjs --check` 통과
- `node site/prepare-content.mjs`로 옮긴 문서가 사이트의 content에 복사되는 것을 확인. Quartz 빌드는 하지 않았다
- [[daedalus-memory|project-memory]]는 고칠 줄이 없다(링크가 파일 이름만이라 그대로)

## 남은 것

- 옮긴 문서의 사이트 주소가 `/atelier/records/…` · `/atelier/archive/…` · `/atelier/spikes/prototype`으로 바뀐다. 옛 주소는 열리지 않는다
- M94 페이지는 링크가 있는 사람에게 공유된 상태다
