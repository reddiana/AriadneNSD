---
title: GitHub 저장소 About 검토
tags:
  - promotion
updated: 2026-12-11
---

# GitHub 저장소 About 검토

2026-12-11 밤 회의실(Opus 5.5), 브랜치 `claude/relaxed-leavitt-a2155e`. 상황실의 지시: muse(다른 AI)가 고친 저장소 About(설명 · Website · topics)을 메인테이너와 검토해 그대로 둘지 고칠지 정한다. 결과는 [[promotion-listings#GitHub 저장소 About]].

## 흐름

1. **지금 값:** `gh repo view`로 봄. 14:38Z에 바뀐 설명을 보는 사이에 메인테이너: "지금 또 고친 것 같아요" → 14:41Z에 마지막 문장이 `Obsidian plugin beta available.`에서 `Obsidian plugin beta and Claude skill available.`로 바뀌어 있었다. topics 8개와 Website는 그대로.
2. **옛 값:** promotion.md · 세션 기록 · git 어디에도 About의 옛 값이 없었다. muse의 말에도 없다.
3. **검토:** README · [[dr-0027-pricing-policy|DR-0027]]과 대 봄. "Free"(웹은 1.0 뒤에도 무료), "open-source"(코드 Apache 2.0), 구조 편집 · `.ns.svg` 설명, Website는 맞음. 어긋난 곳 둘: README에서는 Claude skill도 베타인데 "beta"가 Obsidian에만 붙음, 우리 용어 "NS diagram"이 없음(Obsidian manifest · skill plugin.json은 `Nassi–Shneiderman diagrams (NS diagrams)`). topic은 독일어권 교사를 위해 `struktogramm`을 더하자고 제안.
4. **고침:** 메인테이너: "제안대로 고치기" → 직전에 값이 그대로인 것을 다시 확인하고 `gh repo edit`(14:42Z). 다시 읽어 확인.
5. **muse가 전한 말:** 메인테이너가 붙여 줌. 브라우저에서 직접 바꿨고 파일은 건드리지 않았다, Obsidian 커뮤니티 플러그인 디렉터리에는 아직 제출하지 않았다, 0.1.1 패치 릴리스는 접기로 했다. 0.1.1은 저장소에 계획이 없어 이 회의실에서 할 일은 없었다(판은 상황실 몫).
6. **재발 방지:** Claude가 "다른 AI는 공개 설정을 직접 바꾸지 않고 안을 내는 데까지만"을 함께 일하는 습관에 더하자고 제안. 메인테이너: "이대로 끝내기" → 규칙은 정하지 않음.

## 결정

- About 설명을 `Free, open-source editor for Nassi–Shneiderman diagrams (NS diagrams) in the browser. Draw by structural editing — select blocks and wrap them. Files are .ns.svg: picture and source in one. Obsidian plugin and Claude skill in beta.`로, topic `struktogramm`을 더함(9개).
- About은 git에 남지 않으므로 지금 값을 [[promotion-listings#GitHub 저장소 About]]에 적어 두고, 바꿀 때 함께 고친다.

## 발견한 위험

- 다른 AI가 공개 설정을 바꾸면 git에 흔적이 없어 옛 값을 되살릴 수 없다. 이번에는 옛 값을 모른다.
