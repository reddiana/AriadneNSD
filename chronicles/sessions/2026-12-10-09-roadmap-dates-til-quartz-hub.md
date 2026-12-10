---
title: 로드맵 날짜, til 분류와 Quartz v5 두 회의실의 merge
tags:
  - plan
updated: 2026-12-10
---

# 로드맵 날짜, til 분류와 Quartz v5 두 회의실의 merge

2026-12-10 상황실(Opus 5.5). 앞 기록 [[2026-12-10-06-arch-figure-and-versions-hub]] 뒤의 일이다.

## 메인테이너의 요청

> Roadmap에서 이미 지난 버전이라든지 from으로 표현된 버전은 (날짜)를 넣읍시다.

> 회의실 열어주세요. til 분류를 재검토해주세요.

> 디렉토리를 재정비해서 문서의 위치가 바뀌면, 사이트에서 그 문서의 URL이 바뀌잖아요? 안 바뀌게 하는 방법이 있나요?

> Quartz가 4.x 버전 지원을 계속 할까요? 5.x으로 언젠가 이동해야할까요?

## 흐름

- **로드맵 날짜:** `README.md` · `README.ko.md`의 로드맵에서 지난 판(0.1 · 0.2)과 "부터"로 적은 판(웹 0.3, skill 0.4, Obsidian 0.1)에 git 태그의 날짜를 넣었다. 표 아래의 "날짜는 정하지 않았다"는 "적힌 날짜는 그 판을 낸 날, 앞으로의 단계는 날짜를 정하지 않았다"로 고쳤다(`5b0e2fd`).
- **회의실 til-classify(Opus, medium):** til 목차를 열 묶음으로 다시 나눴다. 파일은 `til/` 바로 아래 그대로라 사이트 주소는 바뀌지 않았다. merge `78b8388`, 기록 [[2026-12-10-07-til-classify]].
- **사이트 주소 지키기:** 상황실이 조사해 답했다. 사이트 설정에는 이미 `AliasRedirects`가 켜져 있고, Quartz v4.5.2(2025-09-21)가 v4의 마지막 판이며 최신은 v5.5.0이다. 메인테이너가 v5 이전 검토와 주소 지키기를 한 회의실에서 다루기로 했다.
- **회의실 quartz-v5(Opus, medium):**
	- v5 이전을 스파이크했고 v4.5.2에 머물기로 했다(메인테이너) → [[quartz-v5-spike]]
	- 문서를 옮기면 `permalink: <옛 주소>`를 다는 규칙을 `.claude/rules/docs-writing.md` · how-we-work에 넣었다. [[dr-0028-keep-site-url-with-permalink|DR-0028]]은 제안됨이다.
	- merge `fafe5f6` · `66ca7a3`, 기록 [[2026-12-10-08-quartz-v5-and-site-urls]]

## 발견한 것

- **회의실과 상황실이 서로를 기다렸다:** til 회의실이 "merge 하세요"를 보냈을 때 상황실은 merge만 하고 "merge했습니다" 회신을 바로 보내지 않았다. 회의실은 회신을, 상황실은 회의실의 보관을 기다리는 모양이 되었고, 메인테이너가 물어 알았다. 규칙(how-we-work "회의실이 지킬 것" 9번)대로 merge한 그 턴에 회신해야 한다.
- **`doc-check.py`를 파일 이름과 함께 부르면 멈춘다:** `--all`이 없으면 훅용으로 stdin의 JSON을 기다린다. 손으로 돌릴 때는 `--all`만 쓴다.

## 다음 할 일

- 메인테이너: [[dr-0028-keep-site-url-with-permalink|DR-0028]] 승인 → [[outbox#정해 주세요]]
- 상황실: merge한 두 회의실(til-classify · quartz-v5)의 worktree · 로컬 브랜치 뒷정리
