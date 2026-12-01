---
title: "2026-12-02 문서 사이트의 폴더 이름"
tags:
  - session
---

# 2026-12-02 문서 사이트의 폴더 이름

회의실 `gallery-line-width-c35c3b`(Sonnet 5.5, 브랜치 `claude/hopeful-wilbur-c4bb0f`)의 기록. 상황실이 문서 사이트 탐색기의 "문서"라는 이름을 다루도록 열었다(메인테이너: "\"문서\"라는 디렉토리명이 뭔가 좀 부족합니다. Specitifcation이 좋을까요 Design이 좋을까요?").

## 흐름

1. 탐색기의 이름은 폴더의 `README.md` 속성 `title`에서 온다(`site/prepare-content.mjs`가 `index.md`로 옮김). 폴더 이름 `docs/`까지 바꾸면 2026-12-02의 `main` 기준으로 `docs/`를 적은 파일 171개, 707줄과 `ariadnensd.com/docs/…` 주소가 바뀐다
2. 시안 M97(https://claude.ai/artifact/AJ8KJACTpDo2G5dEBmnheV): 1번 요구사항과 설계(추천), 2번 Design, 3번 Specification, 4번 애플리케이션 문서
3. 메인테이너가 고름: **2번 Design**. 보이는 이름만 바꾸고 폴더 이름은 그대로. `docs/README.md`의 `title`과 `# 제목`
4. 메인테이너: "아뜰리에도 한글로 하지 말고 불어로 합시다." → `atelier/README.md`의 `title`과 `# 제목`을 `Atelier`로. 본문에서 말하는 "아뜰리에"는 그대로
5. `SKIP_APP=1 bash site/build.sh`와 `doc-check.py --all`이 통과. 빌드한 두 페이지의 제목과 탐색기 데이터에서 `Design` · `Atelier`를 확인

## 남은 것

- 사이트 탐색기에서 `docs/`의 하위 폴더는 첫 페이지가 없어 `01-requirements`처럼 폴더 이름 그대로 보인다. 이번에는 다루지 않았다
