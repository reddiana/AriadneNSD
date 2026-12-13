---
title: 2026-12-14 상황실 — Medium 그림 · daedalus-memory · README 라이선스 회의실
tags:
  - session
---

# 2026-12-14 상황실 — Medium 그림 · daedalus-memory · README 라이선스 회의실

(← [[chronicles/sessions/README|세션 기록]])

## 흐름

1. 메인테이너: "미디움에 올린 글에 첨부된 그 플로우 차트가 확대하니까 글자가 다 깨져요. 왜 이런 일이 발생했죠? 회의실 열어서 확인을 좀 하고 싶습니다." → 회의실 "Medium 플로우 차트 그림의 글자 깨짐 확인"(Opus · high). 원인은 Medium이 그림을 폭 1400px까지만 보내는 것과 Raft 자리에 작은 overview 판이 올라간 것. 자판기 그림을 두 장으로 나누고 Raft 캡션에 원본 링크, 메인테이너가 다시 공개 → [[2026-12-14-01-medium-image-blur]]. merge `87f7875`. 회의실은 merge 회신 전에 보관되어 회신은 닿지 않음.
2. 메인테이너: "@bureau/project-memory.md 를 Daedalus-momory.md로 바꿔주세요." · "대문 README의 라이선스에 크로니클이 빠져있습니다. 혹시 또 다른게 빠져있는지 점검해주세요." → 이름은 여쭈어 `daedalus-memory.md`(소문자 kebab-case)로. 회의실 둘(Opus · medium).
	- 이름 바꾸기: 97개 파일, permalink `bureau/project-memory`, 지나온 기록은 링크만 → [[2026-12-14-02-rename-daedalus-memory]]. merge `7eea5fe`.
	- README 라이선스: 저장소 전체(문서 · 그림 · 동영상, 글꼴 OFL, 서드파티 출처)를 덮도록 → [[2026-12-14-03-readme-license]](회의실이 02로 적은 것을 03으로 바꿈). merge.
3. README 브랜치가 skill 폴더의 NOTICE 사본까지 고쳐, Directory 이의 신청(CASE-00418125)의 답이 올 때까지 `src/skills/ariadne-nsd/**`를 바꾸지 않는다는 규칙과 부딪힘. 상황실이 merge를 멈추고 여쭘 → 회의실이 NOTICE 두 곳을 되돌린 뒤 merge.
4. 메인테이너: "이의신청에 영향이 없다는 것을 다시 한번 확인해주세요." → `11bdc7f`(0.9.6)와 `main`의 `src/skills/` · `NOTICE` · `LICENSE*` · `src/packages/core` · `src/packages/fonts`가 같음을 확인.
5. 메인테이너: "그럼 skill은 나중에 잊지않고 NOTICE와 LICENSE를 고치실 것이지요?" → 고칠 것은 NOTICE의 D2Coding 문장 하나(LICENSE는 점검에서 나오지 않음). backlog 한 줄과 daedalus-memory의 Directory 줄에 이어 둠(`78f4d25`).

## 발견한 위험

- 문서만 고치는 회의실도 skill 폴더의 사본(NOTICE, T-1475의 바이트 사본)을 건드릴 수 있다. 동결 규칙이 있는 동안 merge 전에 `git diff --stat main...<브랜치> -- src/skills NOTICE`를 본다.
- Python으로 문서를 고칠 때 텍스트 모드로 쓰면 Windows에서 CRLF가 되어 다음 고침의 문자열 찾기가 어긋났다. `newline=''`로 읽고 쓴다.
- 회의실이 merge 회신 전에 보관되거나(메인테이너가 보관), auto mode가 회의실의 스스로 보관을 막는 일이 있었다.

## 다음 할 일

- 사이트에 올라간 뒤 `bureau/project-memory` 옛 주소가 열리는지 확인 → [[daedalus-memory]]
- Directory 이의 신청의 답이 오면 NOTICE 문장 고침 → [[backlog]]
