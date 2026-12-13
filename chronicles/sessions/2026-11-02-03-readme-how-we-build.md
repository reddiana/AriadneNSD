---
title: "2026-11-02 README: '어떻게 만들고 있나'를 MVP까지"
tags:
  - session
date: 2026-11-02
---

# 2026-11-02 README: '어떻게 만들고 있나'를 MVP까지

메인테이너: "inbox만 봐주세요."

## inbox: README의 "시안과 프로토타입"

원문(6. 기타):

> - 현재 MVP 상태이니 대문 README에 "시안과 프로토타입"을 굳이 한 꼭지로 둘 필요는 없어 보입니다. "어떻게 만들고 있나"와 합치고 MVP 내용을 더해서 현행화 합시다. 내용이 너무 길지 않게 조절해주세요.

한 일(`README.md`):

- "시안과 프로토타입" 절을 없애고 "어떻게 만들고 있나"에 합침. 소개 문단 하나와, 설계 → 시안과 프로토타입 → MVP의 세 단계 목록, 그리고 journal 두 문서로 가는 한 줄
- MVP 단계에는 `src/`와 [Release v0.1.0](https://github.com/reddiana/AriadneNSD/releases/tag/v0.1.0) 링크, "지금은 MVP를 써 보며 다듬고 있습니다"(→ [[daedalus-memory#지금 단계|project-memory#지금 단계]])
- 뺀 것: 프로토타입(M01)의 직접 링크(sketchbook과 status에 남음), 시안 · 프로토타입의 라이선스 줄(아래 라이선스 표와 겹침), `journal/assets/` 안내
- 이 절의 앵커를 가리키는 링크는 없었음
- 문구는 Claude가 정함 → [[outbox#확인해 주세요]]

## 매듭 뒤: GitHub에서 그림이 위아래로

메인테이너: "대문 readme에 폭이 좁은 화면에서 중앙정렬이 잘 됩니다. 그런데 github에서 예전에는 좌우로 보이던 화면 사이즈에서 지금 상하로 보이네요. 물론 화면 사이즈가 충분하면 좌우로 보입니다."

- 원인: GitHub은 `style`(flex · gap)을 지우므로, 그림 폭과 여백의 합이 한 줄에 들어가느냐가 전부임. 예전(`&nbsp;` 두 칸)은 약 604px, 지난 세션에 넣은 `hspace="8"`은 약 622px가 필요했음
- `hspace="4"`로 줄임(약 606px). 양옆이 같은 여백이라 좁은 화면의 가운데 맞춤은 그대로
- 메인테이너가 GitHub과 좁은 화면에서 확인함: "잘 적용됐습니다. 마음에 듭니다." 그래서 [[outbox]]의 "README 첫 화면의 그림을 MVP 예제의 `.ns.svg`로 바꾼 것"(휴대폰에서 가운데로 오는지 봐 주기)을 지움

## 다음 할 일

- [[daedalus-memory|project-memory]]의 "이번과 다음 세션에 할 것" 그대로
