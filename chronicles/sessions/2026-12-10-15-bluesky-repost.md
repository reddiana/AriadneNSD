---
title: 지워진 Bluesky 답글을 다시 올림
tags:
  - promotion
updated: 2026-12-10
---

# 지워진 Bluesky 답글을 다시 올림

2026-12-10 회의실(Opus 5.5), 브랜치 `claude/bsky-repost-b632c8`. 상황실의 지시: 메인테이너가 "bsky에 똑같은 글이 두개 올라와서 하나를 삭제했더니 모두 삭제됐어요."라고 함. 무엇이 지워졌는지 확인하고 다시 올린다. 결과는 [[promotion-log#올린 기록]].

## 흐름

1. **무엇이 지워졌나:** 계정의 PDS(`com.atproto.repo.listRecords`)로 남은 글을 보니 학습지 글(12-10) · 첫 글 · NO PROBLEM은 그대로이고, 12-06의 Benjamin Schlegel 글에 단 답글(`3n3xhi5m2tc26`)이 없었다. 같은 답글이 실제로 둘이었다면 하나를 지운 뒤 하나가 남아야 하므로, 저장소에는 하나뿐이었고 앱이 같은 글을 둘로 보여 준 것으로 봄.
2. **원문 되찾기:** 답글 원문(288자)과 STV 공유 링크 전체(834자)는 `promotion.md`에 없었다. 12-05의 홍보 세션 transcript(`~/.claude/projects/…/16b9876b-….jsonl`)에서 올린 글을 API로 확인한 출력과 초안을 찾아 맞춰 봄.
3. **다시 올림:** 메인테이너가 Claude in Chrome으로 올리라고 함. 같은 글로 답글(`3n4ckr3nu722p`, 18:27, `de`). 링크 카드는 처음 글처럼 뺌.
4. **함께 찾은 것:** `promotion.md`의 학습지 글 링크(`3n4cirmf2sk2y`)는 먼저 지운 `ko` 판이었다 → 살아 있는 `3n4citx2cuc2y`(17:52)로 고침. NO PROBLEM 글(12-08)은 글 언어가 `ko`였다.
5. **NO PROBLEM 다시 올림:** 메인테이너: "Deutsch로 다시 올리기". 반응이 0이라 잃을 것이 없음. 같은 글 · 그림 두 장(PDS의 blob을 그대로 받아 붙여넣기) · ALT 두 개로 `de` 글을 올리고(`3n4cl252uqc2o`, 18:32) 확인한 뒤 예전 글을 지움. 이제 계정의 글 넷이 모두 `de`.

## 배운 것

- Bluesky 앱의 그림 버튼은 숨은 `input[type=file]`을 그때 만들어 파일 창을 연다. Chrome 확장의 `file_upload`로 잡을 수 없어, 페이지에서 `fetch`로 받은 `File`을 편집기에 `paste` 이벤트로 넣었다. 이 이벤트는 두 번 처리되어 그림이 네 장이 되므로 뒤의 둘을 지운다. `cdn.bsky.app`은 CORS로 막히고 PDS의 `getBlob`은 된다.
- 올린 글의 원문 · 긴 링크는 `promotion.md`에 남기지 않아 transcript에서 찾았다. 다시 올릴 일이 생길 수 있으니 기록에는 글 주소를 꼭 적는다.

## 다음 할 일

- 없음.
