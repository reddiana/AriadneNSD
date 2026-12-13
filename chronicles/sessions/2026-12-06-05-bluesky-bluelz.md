---
title: "2026-12-06 Codeforces를 빼고 Bluesky #blueLZ에 첫 글"
tags:
  - session
date: 2026-12-06
---

# 2026-12-06 Codeforces를 빼고 Bluesky #blueLZ에 첫 글

상황실이 연 홍보 회의실. "다음에 어디에 무엇을 올릴지 정하고, 초안을 쓰고, 올린 기록을 남긴다"로 시작했다. 올리기는 메인테이너가 하고, Claude는 초안 · 확인 · 기록을 맡았다.

## 논의 흐름

1. **Codeforces.** 블로그 주소(`/blog`)가 404여서 고쳤고, 가입해 보니 새 계정은 rated 대회에 한 번 나가야 블로그 글을 쓸 수 있었다. 메인테이너: "Codeforces는 뺍시다" → [[promotion]]의 채널 표에서 뺌.
2. **독일어권 초안.** Mastodon(bildung.social) 가입 승인을 기다리는 동안 초안을 다듬었다. Mastodon · Bluesky 첫 글과 메일 초안에 Structorizer 파일(`.nsd`) 열기 · 내보내기를 더했고, Mastodon 프로필(소개, 추가 칸, 해시태그)을 썼다.
3. **Bluesky를 먼저.** 메인테이너: "Mastodon 승인이 언제 올지는 모르겠네요. … 어디 홍보할데가 있나요?" → "Bluesky #twlz 같이 합시다."
	- 로그인해 보니 `#twlz`는 물리 실험 계정 하나만 쓰고 있었다. 독일 교사들은 `#blueLZ`에 날마다 글을 쓴다. 그래서 해시태그를 `#blueLZ`로 바꿨다.
	- 계정 `@ariadnensd.com`: report@로 가입했다. 핸들은 Cloudflare DNS의 `_atproto` TXT로 도메인에 묶었다. 앱은 "변경 실패"를 띄웠지만 등록부(PLC)에서는 바뀌어 있었고, 프로필 화면에는 늦게 반영되었다.
	- 표시 이름 `AriadneNSD`(메인테이너가 "Ariadne"로 바꿀지 물음 → 검색 · 핸들과 맞춰 그대로)와 소개를 정했다. GI · Tilman Michaeli · ZUM · Roland Schulz · Benjamin Schlegel을 팔로우했다.
4. **YouTube 댓글.** 메인테이너가 Bluesky에서 Structorizer로 STV 선거 알고리즘을 그리는 튜토리얼 영상(Benjamin Schlegel)을 찾았다. 영상 속 Struktogramm을 ariadne-nsd 스킬로 옮긴 공유 링크를 넣어 댓글을 달았다. 새로 고치면 댓글이 사라졌다. 링크 때문에 걸러진 것으로 보이며, 메인테이너: "이대로 둡시다".
5. **첫 글.** 메인테이너: "첫 글에 도움말에 있는 마우스 컨트롤 동영상을 첨부하는 것은 어떨까요?" → 독일어 힙 정렬 마우스 동영상(72초)과 ALT를 붙였다.
	- 처음 올린 글은 언어가 `ko`로 잡히고 ALT가 비어 있어서, 지우고 다시 올렸다.
	- 다시 올린 글은 프로필에 고정했다. [글](https://bsky.app/profile/ariadnensd.com/post/3n3xeeuqzxk2k)
6. **올린 뒤.** "레시피 표가 NS 차트 같다"는 영어 글에 레시피의 NS 차트로 답하려고 그려 보았다. 메인테이너: "작성자가 의도한 것은 순서가 아니에요. 무엇이 계속 첨가되고 그 때 무엇을 한다를 표현한 거세요." → 답하지 않음. 대신 정보 수업 글 넷에 좋아요를 누르고 BwInf를 팔로우했다(메인테이너: "같이 해 봐요").

## 결정

- Codeforces는 올릴 곳에서 뺀다 → [[promotion]]
- 독일어권 Bluesky는 `#blueLZ`(`#twlz` 아님). Mastodon 승인을 기다리지 않고 Bluesky를 먼저 → [[promotion-teachers#Bluesky (`#blueLZ`)]]
- YouTube 댓글은 링크 없이 다시 달지 않는다.
- 생김새만 NS 차트와 닮은 글에는 NS 차트로 답하지 않는다(원래 그림보다 못하면 홍보로만 보임).

## 발견한 위험

- Bluesky 글의 언어는 앱 화면 언어(ko)가 기본값이다. 독일어 · 영어 글은 올릴 때마다 언어를 바꿔야 한다.
- 해시태그 검색은 "인기" 탭으로 열려서 반응 없는 새 글이 보이지 않는다. 그래서 메인테이너가 우리 글이 없다고 여겼다. "최신" 탭에서 보인다.
- 채팅의 링크는 Chrome에서 열린다. 로그인한 계정이 다를 수 있으니 계정으로 하는 일은 내장 브라우저에서 연다. 이번에는 Claude가 너무 일찍 확인해서 "개인 계정으로 눌렸다"고 잘못 알렸다.

## 다음 할 일

- 첫 Bluesky 글에 오는 답글(독일어 지적)에 답하기. 독일 오전인 한국 시간 오후 4시쯤부터 → [[promotion-teachers#Bluesky (`#blueLZ`)]]
- bildung.social이 승인되면 프로필을 넣고, Bluesky에서 받은 지적을 반영해 첫 글을 올린다. 그 뒤 메일(대학 메일링 리스트, GI 주별 모임, ZUM).
- 3~4일 뒤 Bluesky 둘째 글.
