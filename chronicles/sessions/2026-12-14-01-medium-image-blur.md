---
title: Medium 글의 그림 글자 깨짐
tags:
  - plan
updated: 2026-12-14
---

# Medium 글의 그림 글자 깨짐

2026-12-14 회의실(Opus 5.5), 브랜치 `claude/medium-image-blur-3a2eb2`. 메인테이너가 Medium 글 "Same Logic, Half the Page"(2026-12-13 공개)의 플로 차트 그림을 확대하면 글자가 깨진다고 해 상황실이 연 회의실.

## 흐름

- 원본 PNG와 Medium이 serve하는 그림을 견줌. Medium에 올라간 것은 쌍 그림 넷(병합 정렬 · 다익스트라 · 자판기 · Raft)이고, 원본은 줄이지 않고 저장되지만 페이지의 `srcset`은 폭 1400px까지다. 확대 화면은 그림을 화면 높이에 맞춰 긴 그림은 더 작아진다. Raft 자리에는 `raft-pair.png`(6756×12794)가 아니라 `raft-pair-overview.png`(1400×2651)가 올라가 있었다 → [[medium-image-resolution]]
- 본문 글자(원래 13px): 병합 정렬 · 다익스트라 약 9.5px, 자판기 약 5px, Raft 약 2.6px(확대 상한 약 5px). 플로차트만의 문제가 아니라 쌍 그림 전체가 같은 축척으로 작아진다. 옆으로 붙인 쌍은 긴 플로차트 옆에 빈칸이 생겨 폭이 넓어진다.
- 고칠 길 둘(링크 + 자판기 나눔 / 링크만)을 보였고 메인테이너: "1번(링크+자판기 나눔)".
- 자판기 쌍 그림을 잘라 같은 축척 · 같은 폭(1931px)의 두 장을 만듦: `vending-machine-ns-medium.png`(1931×1543) · `vending-machine-flowchart-medium.png`(1931×3985). 원고 en · ko의 자판기 캡션을 "left/right"에서 "NS diagram/flowchart"로, Raft 캡션 뒤에 원래 크기 그림 링크(`raft-pair.png`의 raw 주소, 브라우저에서 6756×12794로 열림을 확인)를 더함(`ccc4c06`).
- 메인테이너: "vending-machine-flowchart.png 과 vending-machine-flowchart-medium.png 차이는?" → 그린 부분은 같고(1393×3894), `-medium`은 오른쪽 여백으로 폭을 NS 그림과 맞춘 것. Medium이 모든 그림을 본문 폭에 맞추므로 폭이 다르면 축척이 틀어진다.
- 메인테이너가 Medium을 고친 뒤 "제대로 했나 점검해주세요". 편집 화면을 읽기만 해 점검: 자판기 링크 문구에 "on the left"가 남음, Raft의 "Open the full-size image…" 문장이 캡션 앞에 있음, Raft 그림이 전체 폭으로 바뀌어 있음(원본 1400px라 넓은 화면에서 흐림). 메인테이너가 본문 폭으로 되돌리고 두 곳을 고침. 다시 확인한 뒤 메인테이너가 공개, 공개된 페이지에서 그림 다섯 · 문구 · 링크를 확인하고 promotion-log에 적음(`4ea6cf6`).

## 정한 것

- Medium의 자판기 그림은 같은 축척의 두 장을 위아래로, Raft는 한눈에 보는 그림 그대로 두고 원래 크기 그림의 링크를 단다(메인테이너).
- 병합 정렬 · 다익스트라의 쌍 그림은 본문에서도 읽혀 그대로 둔다.

## 발견한 위험

- Raft의 원래 크기 링크는 GitHub raw 주소라 `diary/assets/2026-12-13-medium-flowchart/`를 옮기면 끊긴다.
- 편집 화면을 두 곳(메인테이너의 Chrome, Claude의 브라우저 창)에서 함께 열어 두면 한쪽이 옛 판을 보여 준다. 점검 뒤 Claude의 창을 공개 페이지로 옮겨 둠.

## 배운 것

- 홍보 글의 그림은 본문 680px · 확대 상한 1400px에서 글자가 읽히는지 먼저 셈한다(원래 단위의 폭 1000px 이하) → [[medium-image-resolution]]

## 다음 할 일

- 없음. 블로그 한국어판(reddiana-blog)의 그림은 Medium의 제한과 상관없어 보지 않았다.
