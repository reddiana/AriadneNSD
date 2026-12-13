---
title: 0.9.0과 테스트 정리
tags:
  - plan
updated: 2026-12-06
---

# 0.9.0과 테스트 정리

2026-12-05 밤 ~ 2026-12-06 상황실(Sonnet 5.5). 회의실 셋을 merge하고 0.9.0을 냈다. 테스트 정리 회의실을 열어 merge했고, 남이 만든 AriadneNSD 소개 영상을 처음 만났다.

## 정한 것

- 0.9.0: 메인테이너 "네, 0.9.0으로". .nsd 가져오기 · 내보내기, Try 블록, 빈 블록 선택(NB1), 파일 형식 v3, 첫 내려받기 약 231 KB(ADR-0061)를 묶어 냈다(`843e898`, 태그 `v0.9.0`, 영어 GitHub Release).
- 회의실의 입력 요청은 상황실로 옮기지 않는다. 메인테이너: "회의실에서 제게 입력을 요청한 것을 상황실로 전파할 필요는 없습니다. 이 얘기 우리 많이 했어요. 앞으로 주의해주세요." 규칙은 이미 [[how-we-work#상황실과 회의실]]에 있었고, 상황실이 지키지 못했다.
- 대화는 한국어로. 상황실이 영어로 답한 일이 몇 번 있어 메인테이너가 짚었다: "저는 한국어 사용자에요".
- 테스트 검토: 메인테이너 "우리한테 테스트코드가 굉장히 많은데, 불필요하거나 불합리하거나 중복된 테스트가 있는지 걱정됩니다. 검토해봅시다." Opus · high 회의실을 열었다 → [[2026-12-06-03-test-review]].
- 회의실 뒷정리에 vault 등록 빼기를 넣었다. 메인테이너: "회의실 뒷정리에는 vault 삭제도 넣어주세요." → [[how-we-work#상황실과 회의실]]의 "회의실 뒷정리" 줄(`ecd1dff`).
- 다 쓴 원격 브랜치 `claude/arch-review-block-kinds-87f47e` · `claude/bundle-budget-88ea3b`를 메인테이너의 허락으로 지웠다(draft PR #5 · #6도 함께 닫힘).

## 회의실

- [[2026-12-06-01-bundle-budget]]: 첫 내려받기 줄이기(ADR-0061)와 NB1. draft PR #6의 CI에서 E2E T-2875가 옛 기대값으로 실패해 회의실이 고침.
- [[2026-12-06-02-reddit-promo]]: Reddit 댓글 넷으로 멈춤.
- [[2026-12-06-03-test-review]]: Gemini(agy)가 191개 파일에서 후보를 내고 Sonnet 에이전트 넷이 코드로 확인(맞음 70 · 일부 47 · 틀림 3). 테스트 29개를 지우고 거짓 통과 · 이름과 단언 불일치 · 흔들림을 고침. draft PR #7의 CI 통과 뒤 merge(`e74e790`).
- [[2026-12-06-05-bluesky-bluelz]]: 마무리 직후 메인테이너가 다시 연 홍보 회의실(Opus · high). Codeforces를 빼고 Bluesky `#blueLZ`에 첫 글. merge 때 `promotion.md`가 메인테이너의 커밋하지 않은 표 정렬(Obsidian)과 겹쳐, merge한 내용을 두고 표 정렬은 stash에 남김.
- [[2026-12-06-06-gmail-connector]]: 홍보 회의실이 청해 연 회의실(Sonnet · medium). 커넥터는 개인 Gmail 하나, ariadnensd Gmail은 자동 전달. 이 회의실은 다른 회의실의 메시지로 시작한 턴이라 앱이 바로 열지 못해 제안 카드로 냈고, 메인테이너가 눌러 열었다.

## 물음과 답

- 메인테이너: "달님이 pr을 올려도 github 계정은 제꺼니까 결국 제가 올리고 제가 승인하는 셈인데 왜 pr을 올렸지요?" 답: draft PR은 리뷰가 아니라 회의실 브랜치의 E2E를 CI로 돌리는 방아쇠이고([[dr-0026-cloud-for-settled-work|DR-0026]]), merge는 로컬 `main`에서 한다. PR 없이 브랜치 push로 CI를 돌리게 바꾸는 길도 말씀드렸고, 메인테이너는 고르지 않았다.

## 바깥의 소개

- YouTube 채널 ICBM의 [AriadneNSD: NS 차트의 현대화](https://www.youtube.com/watch?v=miIJxhm-2AA)(2026-11-22). GeekNews 글을 출처로 AI가 자동으로 만든 것으로 보이는 해설 영상. 메인테이너: "저 사람이 왜 이런걸 만들었는지는 모르겠지만, 어쨌든 저는 반가웠어요. 대사도 마음에 들었어요. AriadneNSD가 우리가 생각하는 것 보다 더 대단한 것 같다는 느낌이 들었어요." 상황실은 영상을 볼 수 없어 내장 브라우저로 자동 자막을 읽었다 → [[promotion-log#올린 기록]](`b902472`).

## 발견

- `git worktree remove`가 긴 경로("Filename too long")나 "Permission denied"로 실패하면 `cmd /c rmdir /s /q "\\?\<경로>"`로 지운다. 남아 있던 빈 폴더 `show-hn-5a6c18`도 지웠다.
- CI를 볼 때 새 실행의 id를 확인하지 않아 지난 실행을 지켜본 일이 있었다.

## 확인하지 못한 것

- 테스트 목록의 한국어 140개는 에이전트가 옮겼고 사람이 읽지 않았다.
- 0.9.0의 독일어 `whatsNew`를 지시 없이 고쳤다 → [[outbox]].
- r/informatik 댓글에서 약속한 사이트의 .nsd 열기를 아직 열어 보지 않았다 → [[daedalus-memory|project-memory]].

## 다음

- 테스트 정리에서 하지 않은 것(`it.each`로 합치기, 죽은 코드 `pngFileName`, 퍼징의 빠진 try) → [[2026-12-06-03-test-review]]의 "다음".
- push한 뒤 원격 브랜치 `claude/test-review-b70ff9`를 지운다(PR #7이 merged로 바뀐 뒤).
