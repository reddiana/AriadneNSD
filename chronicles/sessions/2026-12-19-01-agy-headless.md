---
title: Claude가 agy를 직접 돌리기
tags:
  - workflow
updated: 2026-12-19
---

# Claude가 agy를 직접 돌리기

2026-12-19 회의실(Opus 5.5), 브랜치 `claude/agy-direct-9c8fdb`. 임무: "Claude는 agy를 직접 돌리지 않는다"는 규칙을 지금의 Antigravity 약관에 맞게 바꾸고, Claude가 Gemini에게 검토를 맡기는 흐름을 정한다.

## 흐름

- 상황실이 약관(<https://antigravity.google/terms/>) 6조를 읽어 확인했다: 수정하지 않은 CLI의 헤드리스 사용, 다른 harness에서 부르기를 허용한다. 자격 증명을 런타임 밖에서 쓰기, raw model proxy, 런타임 수정 · 우회는 금지한다.
- `agy` 1.5.30에 `-p` · `--output-format json` · `--conversation` · `--model` · `--mode` · `acp`가 있음을 확인했다.
- 연결 방식을 고르는 창(Bash로 `agy -p` / 얇은 MCP / 지금처럼)을 보였더니, 메인테이너가 다른 안을 냈다: "지금처럼 파일에 쓰지만 핸드오프 시키는 거 이런 거를 agy -p 요렇게 하는 건 어때요? 그리고 그 결과는 어떻게 받지 그러면?"
- 답: 본문은 지금처럼 `response.md`, stdout JSON에서는 성공 여부와 `conversation_id`(되묻기용)만 본다. 메인테이너: "그렇게 정해요".
- 처음에 `agy models`가 auto mode에 막혔다(사용자 전역 `CLAUDE.md`가 아직 금지했으므로). 메인테이너의 허락으로 전역 문구를 고친 뒤 시험했다.
- 시험: 전역 `CLAUDE.md` 검토 한 건, `gemini-4-neon-low`, `--mode accept-edits`. 39초, `status: SUCCESS`, `response.md`가 지금 형식으로 나옴. 지적 셋 가운데 "Git Bash가 `"/handoff"`를 경로로 바꾼다"는 맞는 지적이라 skill에 PowerShell로 돌리라고 적었다. 나머지 둘(모델 · 되묻기 방법)은 skill에 이미 적을 내용이었다.

## 결정

- [[dr-0030-claude-runs-agy|DR-0030]]: 검토 · 질문 · 요약은 Claude가 `agy -p "/handoff"`로 직접 돌린다. merge 전 검토 · 사용자에게 보이는 글 · 큰 읽기에는 묻지 않고 부른다. 한 건에 두 번까지. 구현 묶음은 지금처럼 메인테이너가 띄운다.
- 고친 곳: skill `handoff`(저장소와 사용자 사본), 프로젝트 `CLAUDE.md`, [[how-we-work]](상황실과 회의실의 그림 설명 7번, 역할 표), DR 목록. 사용자 전역 `CLAUDE.md`(저장소 밖)는 메인테이너의 허락을 받고 고쳤다.

## 다음 할 일

- 구현 묶음도 `agy -p`로 넘길지는 검토 · 읽기를 몇 번 써 본 뒤 정한다.
- agy 쪽 skill(`~/.gemini/config/skills/handoff`)은 끝에 "Claude에게 '답 왔어'라고 말하세요"를 출력한다. 헤드리스에서는 쓸모가 없지만 해가 없어 그대로 두었다.
