---
title: "2026-11-29 독일어 문구의 오역과 용어 고침"
tags:
  - session
---

# 2026-11-29 독일어 문구의 오역과 용어 고침

분신 세션(Sonnet 5.5)의 기록. agy(Gemini)가 원어민 정보 교사의 눈으로 한 독일어 검토 12건을 반영했다. 브랜치 `claude/de-wording-fix-1a6d5c`, 11-30에 걸쳐 끝남.

## 흐름

1. 본체의 지시: 검토 1, 3~9, 11, 12를 넣고, 10은 사용법의 반복 표에 학교 표준어를 병기. 2번(머리글 라벨)은 홍월님께 물어 정함. 검토가 읽지 못한 갤러리 · 예제의 독일어도 읽음.
2. 문구를 고침(`08a9e62`). 반대로 안내하던 "이 탭을 닫으세요", Parallelblock과 Parallelverarbeitung의 섞임, `Aufrufe rufen … auf` 같은 직역. 사용법의 `Delete`는 세 언어 모두 키 표와 같은 `Del`로.
3. 블록이 하나일 때의 그림 문구를 따로 둠(`b135290`). 검토가 확인하지 못한 `1 Blöcke`는 실제로 나오는 경우였고, 영어도 `1 blocks`였음.
4. 2번은 시안 M96을 앱의 렌더러로 그려 물음. 홍월님이 1번(라벨과 새 헤더의 기본 이름 모두 독일어)을 고름(`60e0d33`).
5. 갤러리 · 예제의 독일어 그림 안 글을 영어 원문과 나란히 읽고 몇 곳을 고침(`88bc05f`): 힙 정렬 · 하노이의 설명, 명사가 빠진 "das größte · das breiteste", Raft의 commit index 문장.
6. 본체가 effort를 high로 올려 첫 턴을 다시 확인함. 번역 · 코드는 고칠 것이 없었고, `test-ids.json`의 다음 번호를 올리지 않아 `test-list:check`가 실패하던 것을 고침(`b818e1e`).
7. 본체의 허락 뒤 `manual-shots` → 전체 `pnpm check`(테스트 2549개 통과) → `pnpm e2e` 87/87 통과. E2E 전 점검이 "불충분"(메모리 여유 3.4/15.7GB)이라 홍월님이 워커 1을 고름. 실행과 분석은 Sonnet 에이전트.
8. 홍월님이 merge를 승인함. 정리(설계 문서, [[ux-decisions#DL3. 독일어의 머리글 라벨과 새 헤더의 기본 이름|DL3]], [[0041-drawing-locale-in-document|ADR-0041]]의 "이후 변경")를 함께 함.

## 결정 (2026-11-29, 메인테이너)

- 머리글 라벨과 새 헤더의 기본 이름: M96의 1번 → [[ux-decisions#DL3. 독일어의 머리글 라벨과 새 헤더의 기본 이름|DL3]].
- E2E 워커 1.
- `main`에 merge.

## 검토안과 다르게 한 것 (Claude가 정함, 메인테이너의 확인을 받지 않음)

- 12번의 `Hut · Bogen`은 설정 이름이 이미 "Form des Kopfes"라 그대로 둠.
- 앱 안의 `Strg+S`는 툴바 도움말의 `Strg` · `Umschalt`와 같아([[ux-decisions#DL2. 독일어 화면의 용어|DL2]]) 그대로 둠. 사용법의 `Umschalt+↑` 한 곳만 `Shift+↑`로.
- 단추 아래의 "다시 묻지 않음"은 `Danach wird nicht mehr gefragt`.
- `auf derselben Ebene`는 영어의 "같은 부모 아래"보다 조금 넓지만, 사용법과 같은 말이라 씀.

## 발견한 것

- 묶음을 나눠 커밋하려고 hunk를 걸러 `git apply --cached --unidiff-zero`로 올렸더니 줄 위치가 어긋나 중간 커밋의 파일이 깨짐. push 전이라 다시 커밋했고 마지막 트리가 같은 것을 확인함. 한 파일을 나눠 올릴 때는 중간 모습의 내용을 만들어 index에 넣는 것이 안전함.
- 배정받은 테스트 ID를 손으로 적으면 `src/scripts/test-ids.json`의 `next`도 올려야 함.
- `manual-shots`가 세 언어의 낡은 컨텍스트 메뉴 캡처를 함께 갱신함(`df6b91d`). 앞서 메뉴가 바뀐 뒤 다시 찍지 않았던 것.
- 범위 밖에서 본 것(고치지 않음): 영어 `notice.openedAgain`이 "2th" · "3th"가 됨. 웹 셸의 영어 알림은 1개일 때 "1 documents".

## 다음 할 일

- 본체: merge. 마무리 때 `pnpm test-list:strict`로 T-2440 ~ T-2443 등의 한국어 번역.
- `backlog`: 위의 영어 알림 둘.
- 독일어를 아는 사람의 확인은 아직 받지 않음(AI 검토만).
