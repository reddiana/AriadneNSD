---
title: "회의실: outbox 정리"
tags:
  - plan
updated: 2026-12-04
---

# 회의실: outbox 정리

2026-12-04 회의실 `outbox-cleanup`(Sonnet). 상황실이 열어 맡김.

## 메인테이너의 요청

inbox "1. 일하는 방식"(커밋 `6fd8087`)의 세 항목, 원문:

- 상황실 시작하면 [[outbox]] 체크한 것을 보고, 적절한 회의실 열어서 반영할 것 있으면 코드와 문서에 반영해주세요.
- [[outbox]]에 시안을 확인할 것들은 시안 링크도 걸어주세요.
- [[outbox]] 정리해주세요. 이미 해결된 것들도 있을거에요.

## 한 것

- **JP2 (더함):** 안내서 `src/apps/web/guide/llms.txt`에 `AriadneNSD could not open the pasted text`로 시작하는 텍스트를 받으면 모델 JSON을 고쳐 다시 주라는 한 줄을 더함. [[ux-decisions#JP2. 알아본 뒤의 동작|JP2]]에 결정 한 줄, [[06-web#3.1 LLM · 에이전트를 위한 안내서]]의 표에 반영. `apps/web`의 `src/files` 테스트(doc-examples 포함) 112개 통과.
- **교사 홍보 (없음):** [[promotion-teachers#차례 (Claude의 추천)]]의 1번을 "주변에 교사가 없어 꼭지부터 만들어 채널에 바로 올림"으로 고침.
- **의견 수용에 체크된 항목:** 모두 받아들여진 것으로 보고 outbox에서 지움(원문은 아래).
- **이미 해결된 항목:** AT-05(답 받음), `lost`의 `file?` 필드(ADR-0049로 `lost` 자체가 읽을 때 `named`가 됨). 메인테이너께 하나씩 여쭤 지움: CLAUDE.md 축약 훑어보기, `pnpm check` 실패한 채 push, 단계 진행 위임(셋 다 "지움").
- **시안 링크:** 남은 항목에 M12 · M57 · M79 · M85 · M87 · M91의 claude.ai 주소와 사본을 걸음(M54 · M55는 이미 있었음).

## outbox에서 지운 항목의 원문

줄 번호는 정리 전 `bureau/outbox.md`의 것.

```text
29: ### 문서 · 저장소 · 일하는 방식
30: 
31: - 깨진 모델 JSON을 붙였을 때의 오류 글(`AriadneNSD could not open the pasted text (…)`)도 안내서 `llms.txt`에 한 줄 더할까? 지금은 공유 링크의 오류 글만 말함 → [[ux-decisions]] JP2
32: 	- [x] 더함(추천: AI가 오류를 보고 고쳐 다시 붙이게)
33: 	- [ ] 더하지 않음
34: 
35: ### 홍보
36: 
37: - 교사 홍보: 써 봐 줄 정보 교사가 주변에 있는지(독일어 화면은 2026-11-28에 넣기로 함) → [[promotion-teachers#교사]]
38: 	- [ ] 있음(누구인지 · 어떻게 닿을지 아래에)
39: 	- [x] 없음(교사 홍보는 다른 길로)
54: - 2-5에서 agy가 정하지 못한 둘: `withBranchList`의 라벨 겹침은 지금 그렇게 부르는 곳이 없어 backlog, `doc-index`의 `branches` 순서는 계약을 두지 않음 → [[2026-11-29-10-stage2-5-review]]
55: 	- [x] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
70: - 단계 진행을 상황실에 맡기심("각 단계를 알아서 진행해주세요. … 분신에게 필요하면 최고 등급의 최고 노력을 부여하세요.") → 2단계 스파이크(Fable · max)를 1단계와 나란히 시작(브랜치에서만, 문서만 merge), ADR 승인은 상황실이 위임으로 대신
71: 	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
72: - 0.6.5 push를 스파이크 · 설계 문서 정리 회의실이 끝난 뒤로 미룸, 1단계 묶음 1-1 ~ 1-3을 Sonnet 회의실로 시작, 회의실의 merge 승인을 상황실이 대신함
73: 	- [x] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
89: ### 2026-11-28 세션 06 · 07에 Claude(에이전트)가 정한 것
90: 
91: - 접기 영역 곁의 드롭(M86)에서 에이전트가 정한 것: 접기 영역 끝의 드롭 줄은 바깥 3px · 안쪽 끝 6px, 감싼 접기 영역은 그대로 받아들임, 접기 영역이 겹치면 가장 안쪽이 안쪽 끝인지 밖인지를 정함, T-1586의 감싸기 확인 위치를 아래로 9px → [[ux-decisions]] DF1, `905a08d`
92: 	- [x] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
93: - 시간 테스트: 환경 변수 이름 `SKIP_TIMING`, T-0171의 시간 제한 60초 → `1b7b814`
94: 	- [x] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
95: - 상황실을 넘길 때(마무리 10번)는 새 세션을 맨 위로 떼어(detach) 새 상황실로 삼고 지금 상황실은 보관 → [[dr-0023-hub-and-side-sessions|DR-0023]]
96: 	- [x] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
97: 
107: - 독일어에서 에이전트가 정한 것: 용어 Struktogramm · Anweisung · Verzweigung · Fallauswahl · Endlosschleife · Aussprung · Parallelverarbeitung · Methode · Ereignis · Faltbereich, 메뉴 Datei · Bearbeiten · Diagramm · Ansicht · Hilfe, 삽입은 "Block darunter/darüber einfügen"(붙여넣기 "Darunter einfügen"과 겹치지 않게), 키 이름 `Ctrl` · `Shift`는 영어 그대로(툴팁만 Strg · Umschalt), 소개(`/about`) 링크는 "(Englisch)". 사용법 번역은 독일어를 아는 사람이 한 번 읽으면 좋음 → `188da36` `85071c4` `5cd33cf`
108: 	- [x] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
109: - 동영상(폭 864px)에서 영어 · 독일어는 툴바가 두 줄로 접혀 "Examples" · "Beispiele"가 아랫줄로 감(한국어는 한 줄). 앱의 반응형 그대로 녹화 → `787fafd`
110: 	- [x] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
120: - 독일어 그림 글자: If 갈래 "ja · nein"(de.wikipedia의 DIN 그림), Case의 default "sonst" → [[ux-decisions]]
121: 	- [x] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
122: - 탈출 블록은 위치를 검사하지 않고(반복 밖에도 넣을 수 있음), `continue`도 같은 블록에 적는다 → M80 X2
123: 	- [x] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
124: - 병렬 처리의 갈래 조작은 Case를 따른다(더하기 · 지우기 · 옮기기, 최소 둘, 라벨 없음, 새로 넣으면 빈 갈래 둘) → M81 P2
125: 	- [x] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
137: - 시간을 재는 T-0007(AT-05)은 커버리지를 기록할 때만 건너뜀 → [[02-test-architecture#5. 도구와 CI]]
138: 	- [x] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
187: - AT-05를 고칠 길: "바뀐 블록만 DOM에 반영"을 할지(구조를 바꾸는 일) → 2026-11-27 함(M77 Q4), [[backlog#리팩토링]] (답 받음, 마무리 때 옮김)
207: - 호출 블록 `lost`의 `file?` 필드가 필요한지 → [[01-model]]
208: 	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
215: - `pnpm check`가 실패하는 채로 push함(T-0171 · T-1126은 나란히 돌 때만 실패, CI · Pages는 성공) → [[2026-11-18-01-docs-language-audit#마지막 검사 (2026-11-19 새벽, 커밋 aa2c710)]]
216: 	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
230: - 토큰 절약으로 CLAUDE.md · outbox · status를 줄임(`5bd7010` `2eabe73` `c7bfcd6`): 빠진 것이 없는지 한 번 훑어보기. CLAUDE.md는 18KB에서 멈춤(긴 절차를 how-we-work로 옮기면 2 ~ 3KB 더 줄지만 그때마다 따로 읽어야 함) → [[2026-11-21-02-clear-and-tokens]]
231: 	- [ ] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
253: - 갤러리로 가는 링크에서 에이전트가 정한 것: 앱 도움말 메뉴에 구분선 · 단축키 없음, 아래 항목은 한 칸씩 내려감, 영어 이름 "Algorithm gallery" → [[ux-decisions#GL2. 갤러리로 가는 링크|GL2]]
254: 	- [x] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
265: ### 2026-11-27 세션에 Claude(에이전트)가 정한 것
266: 
267: - 확대 · 축소 묶음: 100%에서도 가운데 칸은 흐리지 않음, 문구 "100%로" · 묶음 이름 "확대 · 축소", 휠은 50px마다 한 단계(줄 단위 16px, 방향을 바꾸면 새로 셈) → [[2026-11-27-01-zoom-buttons]]
268: 	- [x] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
269: - 매듭에서 push를 빼면서 전체 검사(`test-list:strict` · `check` · `e2e`)도 마무리로 옮김. 매듭 때도 검사를 원하시면 알려 주세요 → [[2026-11-27-02-knot-without-push]]
270: 	- [x] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
271: 
272: ### 2026-11-27 세션 03에 Claude(에이전트)가 정한 것
273: 
274: - 리팩토링: 웹 셸은 `ShellContext` 하나를 부분들이 함께 씀, 편집 명령은 묶음 파일이 명령 객체를 돌려주고 예전 차례로 이음, 세션 · 캔버스는 도우미 클래스가 좁은 host 타입을 받음(타입 import도 순환으로 세는 depcruise 때문) → [[2026-11-27-03-refactoring]]
275: 	- [x] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
276: - 영어 `/about`: Quartz의 화면 글자(탐색기 · 툴바)는 한국어로 남음, 문서 페이지의 사이트 이름은 한국어 소개(`/about/ko`)로 감, 앱 정보 창의 "문서"는 화면 언어를 따름 → http://localhost:8080/about (push 뒤 https://ariadnensd.com/about)
277: 	- [x] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
278: - 문서 현행화: README 로드맵의 "Claude 스킬 베타 (지금)" 줄과 웹 1.0 줄의 문구 → [README](https://github.com/reddiana/AriadneNSD#roadmap)
279: 	- [x] [[name-story#함께 일하는 Claude의 이름: 달|다이달로스]] 의견 수용
280: 
```

## 다음 할 일

- outbox에 남은 "확인해 주세요"는 여전히 많음(2026-11-03 ~ 11-29). 메인테이너가 체크하면 같은 방식으로 정리.
