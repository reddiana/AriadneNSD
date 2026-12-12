---
title: Anthropic Directory용 가벼운 skill 판과 정책 검사
tags:
  - plan
updated: 2026-12-13
---

# Anthropic Directory용 가벼운 skill 판과 정책 검사

2026-12-13 회의실(Opus 5.5), 브랜치 `claude/skill-directory-lite-169140`. 상황실의 지시: Verified 요청(CASE-44465F27)이 2주 넘게 답이 없으니, 스크립트(`nsd.mjs`) 없는 skill 판을 따로 만들어 Anthropic Directory에 낸다. 전체 판은 우리 마켓플레이스에 그대로 둔다 → [[dr-0029-lite-skill-for-directory|DR-0029]].

## 한 것

- 메인테이너와 정한 것: 이름 `ariadne-nsd-lite`, 같은 패키지의 `lite/`, 글은 따로 쓰고 같은 부분은 테스트로 맞춤, `u` 링크는 코드로(못 돌리면 손으로) 만들고 `d`는 읽기만.
- 가벼운 판(29d244d ~ 71266ec, skill 0.9.3): `src/skills/ariadne-nsd/lite/`(SKILL.md, references 셋, README, LICENSE, 아이콘), 테스트 T-3088 ~ T-3090, [[07-claude-skill#8. 가벼운 판]], DR-0029, ADR-0050의 이후 변경. 써 보기: `claude -p --plugin-dir lite`로 이진 탐색을 손으로 인코딩하게 해 1,826자 링크를 얻었고 전체 판의 `check`가 OK.
- 포털: 브랜치에서 검증 7개 통과 → `main`에서 제출(자동 게시 켬, 데이터 처리 "아니요 / 아니요 / 보관 안 함", 18세 미만 사용자 "예": 메인테이너 "우리 사용자는 학생이 많을 것입니다"). 개인정보 · 사용법 링크(`privacyPolicyUrl` · `documentationUrl`)는 6단계를 다 본 뒤에 더함.
- 보안 스캔은 매번 통과, **정책 낱말 검사**("Files with commands or web addresses")가 판마다 거절:
	- 0.9.3: `model.md`(주소), SKILL.md(설치 안내), NOTICE → 0.9.4(dcefe93)에서 skill 파일의 웹 주소를 링크의 시작 하나로, 설치 안내는 README에만, NOTICE 뺌. T-3088이 이것을 지킴.
	- 0.9.4: SKILL.md(링크 시작), `model.md`("shell command, variable, or character code") → 0.9.5(dea338c)에서 예시의 코드 문장(`f = open(path)` · `f.read()`)을 말로, 한 블록의 `\n`을 두 블록으로. 메인테이너: "예시 다이어그램의 코드 글(f = open(path) 같은 것은 고쳐도 되지 않을까요?"
	- 0.9.5 → 0.9.6(a3332d2): `model.md`에서 open · read · run · print · key · settings file · 비밀번호를 뺌(예시는 평균 구하기 · 퀴즈 채점). 메인테이너: "한 번 더 고쳐 봐요"
	- 0.9.6도 같은 두 파일로 거절 → 메인테이너: "이의 신청 보내 주세요". **이의 신청 CASE-00418125**(까닭 "This isn't a violation" · "The check looked at the wrong thing", 증거 링크 lite 소스 폴더). 글은 SKILL.md의 링크 시작이 결과물이라 꼭 필요하고, `model.md`는 다이어그램에 그려지는 의사코드라는 것.
- 다른 작성자들의 기록(메인테이너: "우리처럼 고생하는 사람들이 있을 것 같아요"): GitHub에 같은 거절이 열 개 넘게. HYPD-AI는 점이 든 이름(`campaign.name`)이 "download, web address, or link"의 원인임을 시험으로 보였고, 걸릴 만한 것을 다 뺀 판은 사람 심사 없이 바로 게시됨. cloudgrid는 세 번 거절 뒤 12-11에 이의 신청(답 없음). 파일 목록은 다섯 개까지, 검사는 3분쯤.
- 홍보 기록의 확인 목록에 [Help and appeals](https://claude.ai/directory/manage/help)에서 답을 볼 것을 더함(293d83b). 공식 문서상 답은 사례 페이지에 오고 메일 이야기는 없음.

## 판단과 그 까닭

- 링크의 시작 `https://ariadnensd.com/#ns1.u.`은 skill의 결과물이라 뺄 수 없다. 주소를 바꿔 써서 검사를 피하는 것은 자동 심사를 속이는 일이라 하지 않고 이의 신청으로 사람에게 보인다.
- 이의 신청은 판마다 한 번이고 새 판을 내면 닫히므로, 피할 수 있는 것을 먼저 고치고 같은 이유로 거절된 판에 냈다.
- 이의 신청 글에는 다른 작성자들의 사례를 넣지 않고 우리 플러그인의 사정만 적었다.

## 발견한 위험

- 처음에 검증 단계만 보고 마무리를 제안했다가 메인테이너가 "인앱브라우저 보고 계신가요?"라고 짚음. 포털은 6단계를 모두 보고, 검증 · 보안 스캔 · 정책 낱말 검사는 따로 돈다.
- 이의 신청 중에 `main`의 skill 단위가 바뀌면 포털이 새 판을 잡아 이의 신청이 닫힌다(상황실에 알림).
- SKILL.md는 점이 든 이름(`json.dumps` · `urllib.parse.quote` · `max.ns.svg`) 때문에도 걸렸을 수 있다. `model.md`에서 무엇이 걸렸는지는 끝내 모른다(퀵소트 의사코드 `pivot = a[hi]`, `←`가 남음).

## 다음 할 일

- 이의 신청 CASE-00418125의 답 확인(→ `chronicles/promotion.md`의 확인 목록, `bureau/backlog.md`의 Directory 항목).
- 받아들여지지 않으면: SKILL.md의 점이 든 이름을 말로 풀어 다시 내 보기.
- 이미 있던 낡은 곳(backlog): `code-to-blocks.md`의 for-each가 없는 `for` 종류를 씀, `model.md`의 locale 목록에 `de`가 없음.
