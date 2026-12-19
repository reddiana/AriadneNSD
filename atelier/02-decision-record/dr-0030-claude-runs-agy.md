---
title: "DR-0030: 검토와 큰 읽기는 Claude가 agy를 직접 돌려 Gemini에게 맡긴다"
tags:
  - dr
status: 승인
date: 2026-12-19
supersedes:
superseded-by:
---

# DR-0030: 검토와 큰 읽기는 Claude가 agy를 직접 돌려 Gemini에게 맡긴다

## 배경

메인테이너는 Google AI Pro 요금제로 Antigravity CLI(`agy`)를 쓴다. 지금까지는 "Google 약관상 개인 요금제에서는 다른 도구가 agy를 돌리면 안 된다"고 보고, Claude는 skill `handoff`로 `~/ai-handoff`에 요청 파일만 썼다. 그러면 메인테이너가 agy를 띄우고 `/model`로 모델을 고른 뒤 `/handoff`를 치고 "답 왔어"라고 알려야 했다. merge 전 검토 한 번에도 메인테이너의 손이 세 번 들었다.

2026-12-19에 상황실이 Antigravity 약관(<https://antigravity.google/terms/>)을 다시 읽었다. 6조는 수정하지 않은 CLI를 헤드리스 모드로 쓰는 것, 다른 harness에서 도구 · 서브에이전트로 부르는 것, ACP · MCP 연결을 명시적으로 허용한다. 금지하는 것은 다음이다.

- OAuth 토큰 같은 자격 증명을 공식 런타임 밖에서 쓰기
- raw model proxy로 쓰기
- 런타임을 수정하거나 우회하기
- 개인 권한을 나누거나 되팔기

위반하면 Antigravity만 정지되고 Google 계정은 영향을 받지 않는다. 한계: 그 페이지에는 날짜와 "AI Pro" 문구가 없고, 함께 적용되는 Google ToS 본문은 읽지 않았다.

메인테이너가 바라는 흐름: Claude가 쓴 초안 · 결과를 agy(Gemini)가 검토해 의견을 돌려주는 것.

## 결정 기준

- 약관이 허용하는 범위 안(수정하지 않은 CLI, 자격 증명에 손대지 않음)
- 메인테이너의 손을 덜 듦
- 지금의 파일 형식과 agy 쪽 skill을 그대로 씀
- 쿼타를 과하게 쓰는 자동 반복이 없음

## 검토한 대안

### 대안 A: 파일 형식은 그대로, `/handoff`만 Claude가 `agy -p`로 실행 (고름)

- 장점: 새로 만들 것이 없다. 요청 · 답 파일과 보관, 인용 확인이 그대로다. `--model`로 모델을, `agy usage`로 쿼타를 Claude가 직접 본다. stdout JSON의 `conversation_id`로 한 번 되물을 수 있다.
- 단점: print 모드에서는 확인 창을 누를 사람이 없어 `--mode accept-edits`로 쓰기를 열어야 한다(프로젝트를 읽기만 하는 것은 agy 쪽 skill의 규칙에 기댄다).

### 대안 B: agy를 감싼 얇은 MCP 도구(또는 `agy acp`)

- 장점: 도구 호출이 깔끔하다.
- 단점: 서버를 만들고 유지해야 한다. 지금 필요한 것보다 크다.

### 대안 C: 지금처럼 메인테이너가 띄움

- 장점: 바꿀 것이 없다.
- 단점: 약관이 막지 않는데도 검토마다 메인테이너의 손이 든다.

## 결정

대안 A. 메인테이너가 2026-12-19에 정했다("지금처럼 파일에 쓰지만 핸드오프 시키는 거 이런 거를 agy -p 요렇게 하는 건 어때요?", "그렇게 정해요").

- **Claude가 묻지 않고 부르는 때:** merge 전 검토, 사용자에게 보이는 글의 초안 검토, 큰 읽기(코드베이스 · 긴 로그 · 많은 파일 · 큰 diff).
- **실행:** `agy -p "/handoff" --model <Gemini 모델> --mode accept-edits --output-format json`. 답의 본문은 `response.md`이고, stdout JSON에서는 성공 여부와 `conversation_id`만 본다. Git Bash는 `"/handoff"`를 경로로 바꾸므로 PowerShell로 돌린다. 자세한 것은 skill `handoff`.
- **상한:** 한 건에 두 번(요청 하나와 `--conversation`으로 되묻기 하나)까지. 고친 뒤 다시 검토받거나 세 번째를 부르거나 한 세션에서 다섯 번을 넘기려면 메인테이너께 묻는다. 반복 루프 · 예약 작업 · watcher로 돌리지 않는다.
- **받은 지적:** 그대로 따르지 않는다. 인용이 실제 파일에 있는지 확인하고, 남은 것을 Claude가 판단한다(지금의 skill 규칙 그대로).
- **하지 않는 것:** 자격 증명을 읽거나 꺼내 쓰기, agy를 수정 · 우회하기, `--dangerously-skip-permissions`. 로그인이 필요하면 메인테이너가 `agy login`을 한다.
- **구현 묶음(`mode: implement`)은 지금처럼** 메인테이너가 `/model`로 고르고 `/handoff`를 친다. 몇 시간 걸리고 쿼타가 크기 때문이다. 검토 · 읽기가 잘 돌아가는 것을 본 뒤 다시 정한다.

## 결과

- 좋아지는 점: merge 전 검토와 글 검토에 메인테이너의 손이 들지 않는다. 시험한 작은 검토(파일 하나, Gemini 4 Neon low)는 약 40초였고 `response.md`가 지금과 같은 형식으로 나왔다.
- 감수하는 점: Gemini 쿼타를 Claude가 쓴다(부르기 전에 `agy usage`로 보고 상한을 둔다). 사용자 전역 `CLAUDE.md`와 사용자 skill 사본도 함께 고쳐야 한다(저장소 밖).
- 후속 작업: 구현 묶음도 `agy -p`로 넘길지는 몇 번 써 본 뒤 정한다.
