---
title: Medium 기사에 단 두 번째 답글 ("from the seventies")
tags:
  - promotion
updated: 2026-12-14
---

# Medium 기사에 단 두 번째 답글 ("from the seventies")

2026-12-14 회의실(Opus 5.5), 브랜치 `claude/promo-medium-reply-seventies-a48165`. 상황실의 지시: 메인테이너가 inbox에 적어 둔 Oliver Fries의 Medium 기사에, NS 다이어그램은 교육용 이상이라는 영어 답글을 함께 다듬는다. 올리는 것은 메인테이너. 결과는 [[promotion-log#올린 기록]]의 2026-12-14 줄. 답글은 https://medium.com/@reddiana/thanks-for-this-piece-7da0f67cfc8f

## 흐름

1. **기사.** Oliver Fries, "Nassi–Shneiderman diagram: Is something from the seventies still useful today?"(2022-11-03, 박수 1 · 답글 2). NS 차트는 처음 배우는 사람에게 좋다고 하면서, "실무에서도 쓸모 있나?"에는 "아마 아닐 것"이라 답함. 까닭은 도구가 적고(무료 · 오픈 소스는 Structorizer 정도), 학습 말고는 관리하기 어렵다는 것. 상용 도구로 EasyCode를 듦. 12-10에 답글을 단 기사와 같은 저자.
2. **메인테이너의 방향.** "NSD가 교육용 이상이다라는 댓글", 우리 Medium 글 "Same Logic, Half the Page"를 링크, 실무 사례. 그리고 "NSD가 유용하지 않다는 전제는 도구가 불완전하다는 것이네요. 하지만 이제는 AriadneNSD가 있죠."
3. **초안.** 사례는 우리 Medium 글에 적은 것만 씀: 퇴직연금 야간 배치(가장 큰 것 8,000줄 가까이)를 easyCODE로 그려 A4 네 장에 인쇄해 이해함. 원글이 든 EasyCode가 바로 그 도구라 연결함. 이어 goto를 빼면 표현력이 같으니 NSD가 실무에서 쓸모없다면 플로차트도 마찬가지라는 것, 지면 3분의 1에서 절반, 진짜 문제는 도구였다는 진단에 동의하며 AriadneNSD(`.ns.svg`는 다시 열어 고칠 수 있는 그림 → "difficult to maintain"에 답함). 12-10 답글의 병렬 · Event · Try는 되풀이하지 않음. 링크는 Medium 글 하나. 메인테이너: "이대로 좋아요".
4. **올림.** 메인테이너: "같이 해요". 내장 브라우저는 저자의 커스텀 도메인(`fries-dotnet-legacy.medium.com`)에서 로그인되어 있지 않아, `medium.com/p/<id>/responses/show`로 열고 메인테이너가 로그인함. 답글 칸에 HTML 붙여넣기 이벤트로 넣어 링크가 그대로 걸림. Respond는 메인테이너가 누름. 쿠키 없이 받은 답글 페이지에 본문 · 링크가 있는 것을 확인함.
5. **다른 답글의 도구.** 기존 답글 하나(Raghava Ch, 2025-03-20)가 소스 코드에서 NS 다이어그램을 만드는 도구를 소개함. 메인테이너: "우리 경쟁자 아니에요?" 확인해 보니 RigVe: Java · C(전처리기 없이 제한적) 코드에서 NS 다이어그램(Java는 Control Flow Diagram도)을 만드는 Windows · macOS 데스크톱 앱, Gumroad에서 원하는 값을 내고 받음(₩0+), 257.5MB ZIP, 개발은 잠시 멈췄다고 적혀 있음. 같은 영역의 경쟁 도구이지만, RigVe는 코드에서 만들어 보여 주는 쪽이고 AriadneNSD는 그리고 고치는 편집기(코드에서 그리는 것은 Claude 스킬)라 겹치는 곳이 일부.

## 결정

- 같은 저자의 다른 기사에도 개인 계정(@reddiana)으로, 만든 사람임을 밝히고 링크는 하나.

## 알게 된 것

- Medium 답글 칸도 `text/html` 붙여넣기 이벤트를 받아, 링크를 Ctrl+K로 다시 걸 필요가 없다(12-10에는 손으로 붙여 넣어 링크가 안 됐음).
- 저자가 커스텀 도메인을 쓰면 medium.com의 로그인이 그 도메인에 이어지지 않는다. `medium.com/p/<글 id>`로 열면 로그인된 채 보인다.

## inbox 원문

`bureau/inbox.md` "7. 기타"에서 옮김(2026-12-14).

- [Nassi–Shneiderman 도표: 70년대의 것이 오늘날에도 여전히 유용한가? | 올리버 프라이즈 지음 | 매체](https://fries-dotnet-legacy.medium.com/nassi-shneiderman-diagram-is-something-from-the-seventies-still-useful-today-524b2e9cb6d1)
	- NSD가 교육용 이상이다라는 댓글을 달거에요. 미디엄에 올린 우리의 기사([Same Logic, Half the Page](https://medium.com/@reddiana/same-logic-half-the-page-d1394c9e1ee0))를 링크합시다. 실무에서 얼마나 유용했는지 사례를 알려줍시다.
	- NSD가 유용하지 않다는 전제는 도구가 불완전하다는 것이네요. 하지만 이제는 AriadneNSD가 있죠.

## 다음 할 일

- [[promotion-log#올린 기록]]의 "상태 · 반응"을 반응을 볼 때 고친다.
