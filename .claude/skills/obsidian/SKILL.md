---
name: obsidian
description: 회의실(서브 세션)의 worktree를 Obsidian 보관함으로 등록해 열거나, 등록을 뺀다. 메인테이너가 "/obsidian <회의실 이름 일부>", "○○ 회의실 옵시디언으로 열어 줘", "보관함으로 열어", "/obsidian 닫기"라고 할 때, 그리고 회의실의 브랜치를 merge하거나 회의실을 보관한 뒤에 쓴다. 상황실(메인테이너가 직접 연 세션)용.
---

# obsidian

Obsidian은 점(.)으로 시작하는 폴더를 보여 주지 않아, 회의실이 `.claude/worktrees/<폴더>/`에서 고친 md를 보관함에서 볼 수 없다. 스크립트 `.claude/scripts/open-worktree-vault.ps1`이 worktree를 보관함으로 등록한다. 이 스킬은 상황실이 그 스크립트를 대신 부르는 절차다.

스크립트는 `%APPDATA%\obsidian\obsidian.json`을 고친다. 앱 안 셸에서 고치면 앱만 보는 사본이 바뀔 수 있으니, 터미널 탭(`run_in_terminal`)에서 실행하고 결과를 거기서 확인한다.

## 열기

"/obsidian <회의실 이름 일부>", "○○ 회의실 옵시디언으로 열어 줘", "보관함으로 열어" 등의 요청에 쓴다.

1. `mcp__ccd_session_mgmt__list_sessions`에 `{"linked": true}`를 주어 회의실의 이름 · 제목 · 폴더를 얻는다(지연 로드면 ToolSearch로 먼저 불러온다).
2. 이름이 맞는 회의실의 worktree 폴더 이름을 찾는다. 이름이 없거나 여럿이 맞으면 목록을 보여 주고 고르게 한다. 회의실이 하나뿐이면 그것을 쓴다.
3. 저장소 루트에서 실행한다: `pwsh -NoProfile -File .claude/scripts/open-worktree-vault.ps1 <폴더 이름>`
4. 결과를 한두 줄로 알린다. 예: "경로를 클립보드에 넣었습니다. Obsidian의 보관함 전환기 → Open folder as vault에 붙여넣으세요." 이미 등록되어 열린 적이 있으면 보관함 전환기에서 그 이름을 고르라고 안내한다.

Obsidian이 켜져 있으면 URI로 바로 열 수 없다(없는 보관함이라는 오류 창이 뜸). 스크립트가 이를 알아서 처리해 경로만 클립보드에 넣는다.

## 닫기

상황실이 회의실의 브랜치를 merge하거나 회의실이 보관되면, 묻지 않고 `pwsh -NoProfile -File .claude/scripts/open-worktree-vault.ps1 -Remove <폴더 이름>`을 실행한다. 폴더가 이미 지워졌으면 인자 없는 `-Remove`로 사라진 등록을 모두 정리한다. 메인테이너가 "/obsidian 닫기"라고 해도 같다.
