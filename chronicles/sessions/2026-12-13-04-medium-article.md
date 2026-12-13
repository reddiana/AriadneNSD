---
title: Medium에 올린 글 "Same Logic, Half the Page"
tags:
  - promotion
updated: 2026-12-13
---

# Medium에 올린 글 "Same Logic, Half the Page"

2026-12-13 회의실(Opus 5.5), 브랜치 `claude/medium-post-8ece84`. 상황실의 지시: AriadneNSD에 관한 Medium 글 한 편의 주제 · 독자 · 말 · 계정을 메인테이너와 정하고, 초안을 확인받아 올리고, 올린 기록에 적는다. 결과는 [[promotion-log#올린 기록]]의 2026-12-13 줄, 글은 https://medium.com/@reddiana/same-logic-half-the-page-d1394c9e1ee0

## 흐름

1. **주제.** 메인테이너: "예전의 시안으로 플로차트보다 NS 다이어그램이 지면을 작게 차지한다 … 그 내용으로 미디엄에 글을 하나 올리면서 우리 아리아드네 NSD 공유 링크를 집어넣고 캡처도 집어넣고". 그 시안은 M72(앱 예제 열 개의 NS · 플로차트 비교). 영어로, 개인 계정 @reddiana로.
2. **원고.** "내가 쓰고 번역": 메인테이너가 한국어로 쓰고(퇴직연금 야간 배치, 가장 큰 것 8,000줄 가까이, 깊은 중첩, 자연어 의사코드 같은 사양서와 코드의 구체화 수준 차이, easyCODE로 그려 A4 네 장에 인쇄), Claude가 다듬고 영어로 옮김. 원고는 `diary/assets/2026-12-13-medium-flowchart/`의 `article.en.md`(문단마다 접힌 대역) · `article.ko.md`. 메인테이너가 Obsidian에서 직접 고친 것을 두 원고에 맞춤.
3. **영어가 원문.** 메인테이너: "이제는 원문이 영어예요. 고등 교육을 받은 사람의 문장으로 … 친절한 말투면 더 좋습니다." 영어에 맞춰 어순 · 문단 순서를 바꾸고 한국어 원고를 영어에 맞춤. 맺음말(아리아드네의 실), TL;DR(A4 네 장은 "크잖아"로 들릴 수 있어 뺌), 댓글 청하는 줄을 더하고 저자 소개는 넣지 않음. 올리기 직전에 재작성 반론에 답하는 문단을 더함(메인테이너: "최신 아키텍처나 프로그래밍 기법으로 재작성 해야 되지 않겠느냐 … 그 8,000라인을 먼저 분석해야만").
4. **그림.** NS 다이어그램은 `.ns.svg` 그대로(메인테이너: "우리 장점이잖아요"), 플로차트는 M72 스크립트의 PNG를 같은 축척으로. 예는 병합 정렬 · 다익스트라 · 자판기, 덧붙임에 Raft. Medium은 SVG를 받지 않아 같은 축척의 쌍 PNG를 올림. 공유 링크가 플로차트 밑에 있으면 플로차트를 여는 링크로 보여, NS 다이어그램 바로 밑으로 옮기고 링크 글을 "Open the NS diagram on the left …"로 함(메인테이너 지적).
5. **플로차트의 계단.** 다익스트라 플로차트에서 for의 False 선이 쓸데없이 두 번 꺾임(메인테이너: "일부러 플로우 차트 나쁘게 보이려고 만드는 것 같잖아"). 반복의 몸통이 옆에서 끝나면 되돌아가는 선이 내려가지 않게 `example-flowcharts.script.ts`를 고침(다익스트라만 바뀜, 높이 1018 → 1002). If 합류점의 꺾임은 그대로(메인테이너). M72 아티팩트도 새 판으로.
6. **올림.** 내장 브라우저에서 메인테이너가 로그인, 원고 HTML을 붙여넣기 이벤트로 초안에 넣고(OS 클립보드의 Ctrl+V는 들어가지 않음), 그림 넷은 메인테이너가 끌어다 놓음(내장 브라우저는 파일을 올릴 수 없음). 토픽 다섯을 달고 공개. 공개 뒤 그림 넷 · 공유 링크 넷이 원고와 같은 것을 확인.
7. **알림.** X(@AriadneNSD, 영어)와 Bluesky(@ariadnensd.com, 독일어)에 글을 알림. 메인테이너가 첫머리를 "교육용에 그치지 않고 실무에서 플로차트보다 훨씬 쓸모 있다"로 정함. X의 첫 판은 태그 규칙이 정해지기 전에 올라가 지우고 다시 올림. 두 곳 모두 내장 브라우저에 로그인이 안 되어 있어 메인테이너가 로그인함(Bluesky 가입 메일은 report@). 이어 LinkedIn(메인테이너 개인 계정)에도 알림. 1촌이 아닌 영어 사용자가 관심을 보였기에 영어를 위에, 한국어를 아래에 둠(메인테이너가 정함). 본문은 붙여넣기 이벤트로 넣고 빈 줄마다 ⠀, 링크는 첫 댓글. 마지막으로 페이스북 그룹 세 곳(Data Structures and Algorithms + LeetCode Problems for Beginners · Data Structures and Algorithms · Competitive Programming-Problem Solving and Contest)에 메인테이너 개인 계정으로 올림. AriadneNSD용 페이스북 계정이 없고, 1인칭 이야기라 개인 계정으로(메인테이너가 정함). 세 곳 모두 바로 가입되고 승인 없이 공개됨. 이어 promotion.md를 여섯 문서로 나눠 `chronicles/promotion/`에 모음(메인테이너 요청). 마지막으로 r/compsci에 메인테이너와 함께 올림(Claude는 Reddit에 들어갈 수 없어, 메인테이너가 붙이고 Claude가 단계마다 글과 판단을 맡음). 올리자마자 Reddit 필터로 제거되어(karma 1), 다시 올리지 않고 모더레이터에게 승인을 청하려 했으나 메시지도 "You can't message that user"로 막힘(새 Reddit · old.reddit 모두). 메인테이너가 r/compsci에 가입하지 않은 것을 짚어 가입하고 사이드바의 "Message Mods"로 다시 보냈으나 또 막힘. 시크릿 창에서 프로필을 열어 보니 계정이 Reddit 전체에서 정지되어 있었음(shadowban). 메인테이너가 Reddit에 이의 신청(250자 제한이라 짧게 줄임). 정지가 풀리기 전에는 Reddit에 올리지 않음. 교훈은 [[promotion-howto]]의 Reddit 단계에 "올리기 전에 정지 여부를 본다"로 적음.

## 결정

- 글은 영어가 원문, 한국어 원고는 그 한국어판. 첫 문단에 "AI의 도움으로 옮겼다"를 밝힘(Medium의 AI 규칙: AI 도움은 처음 두 문단 안에 밝혀야 함. 밝히지 않은 AI 글은 배포가 줄고, 홍보 글은 Boost가 덜 됨).
- 토픽: Programming · Software Engineering · Nassi Shneiderman · AriadneNSD · Struktogramm. 처음엔 Algorithms · Open Source · Software Development를 달았다가 공개 뒤 두 번 바꿈(메인테이너: "태그에 나시 슈나이더만 다이어그램 뭐 이런 거 넣어야 되지 않을까요?", "스트럭토그램"). Nassi Shneiderman 토픽은 글 0개로 있었고 AriadneNSD · Struktogramm은 새로 생김(Medium이 "Ariadnensd"로 보여 줌).
- 홍보 글의 태그 규칙: 어디에 올리든 #NassiShneiderman · #AriadneNSD · #Struktogramm을 넣고 그 밖은 Claude가 판단(메인테이너: "이 세 개는 꼭 들어가야 돼요"). [[promotion#방향]]에 적음.
- LinkedIn 글은 영어를 위에, 한국어를 아래에(메인테이너: "관심을 가지는 사람들은 일촌이 아닌 영어 사용자들이었어요"). 페이스북 그룹은 메인테이너 개인 계정으로(AriadneNSD용 페이스북 계정이 없고 1인칭 이야기라서). 둘 다 [[promotion#방향]] · [[promotion-drafts#초안 5: 페이스북 그룹]]에.
- 홍보 문서를 여섯으로 나눠 `chronicles/promotion/`에 모음(메인테이너: "promotion.md 너무 큰데 적절하게 분할하고 구조화해주세요", "이정도면 promotion 디렉토리를 만들법도 한데요?"). 파일 이름은 그대로 두어 위키링크가 깨지지 않게, 허브의 옛 주소는 `permalink`로.
- Reddit은 계정 정지가 풀리기 전에는 아무것도 올리지 않음.
- easyCODE는 자세히 쓰지 않고 "상용 도구도 있지만 이제 무료 오픈 소스 AriadneNSD도 있다"로.

## 알게 된 것

- Medium 편집기는 `text/html`을 담은 합성 `paste` 이벤트를 받는다. 처음의 h1 · h2는 제목과 큰 머리글이 되고, 부제는 선택해 작은 T(h4)로 바꾸면 부제로 잡힌다. 붙여 넣은 HTML의 링크는 그대로 링크가 된다(답글 때의 Ctrl+K가 필요 없음).
- Medium은 SVG 그림을 받지 않는다(JPG · PNG · GIF).
- 공개 뒤 토픽은 편집 화면의 `···` → Change topics에서 바꾼다. 글이 0개인 토픽은 제안 목록에 안 나오지만, 키 입력으로 치고 Enter를 누르면 들어간다(내장 브라우저의 type 입력이나 `shift+` 키 조합은 이 칸에서 듣지 않음, 대문자는 `N`처럼 키 이름으로).

- LinkedIn · 페이스북 편집기도 합성 `paste` 이벤트를 받는다. LinkedIn은 빈 줄마다 ⠀를 넣은 `<p>`로, 페이스북은 `text/plain`으로 넣으면 링크 카드까지 잡힌다. 페이스북의 공개 그룹 셋은 가입이 바로 되고 글도 승인 없이 공개됐다.
- Reddit은 계정을 전체에서 정지해도 본인에게 알리지 않는다(shadowban). 글이 "Reddit 필터로 제거"되고 모더레이터에게도 "You can't message that user"로 메시지를 못 보내면, 시크릿 창에서 프로필을 열어 "이용 정지"인지 본다. old.reddit의 메시지 주소는 새 화면으로 넘어가 소용이 없고, 이의 신청은 250자 제한. Claude의 브라우저는 Reddit에 들어가지 못해 메인테이너가 화면을 맡고 Claude가 단계마다 글을 클립보드에 넣었다(→ [[promotion-howto#3. Reddit (r/algorithms · r/coolgithubprojects · r/compsci)]]).
- 문서 검사 훅은 `site/.quartz/content`의 옛 사본 제목까지 읽어, 문서를 나눈 뒤 깨진 링크를 잡지 못했다. 상황실이 고침.
- Bluesky 편집기에 여러 줄 글을 한 번에 치면 첫 줄바꿈에서 멈춘다. 줄마다 치고 Return을 따로 누른다. 글 언어는 편집기 아래의 언어 단추로 바꾼다.

## 다음 할 일

- [[promotion-log#올린 기록]]의 "상태 · 반응"을 반응을 볼 때 고친다.
- Reddit 이의 신청(2026-12-13)의 답을 기다린다. 풀리면 2026-12-05 ~ 06의 댓글 넷이 보이는지부터 보고, 댓글로 karma를 쌓은 뒤에 r/compsci 글을 다시 생각한다(같은 글을 바로 다시 올리지 않음).
- 자판기의 `.ns.svg`는 갤러리에 없어 글에는 공유 링크만 달았다.
