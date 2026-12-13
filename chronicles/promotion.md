---
title: 홍보
tags:
  - plan
updated: 2026-12-13
draft: false
---

# 홍보

> [!abstract] 이 문서는
> 웹 베타를 알리는 글의 초안과 올릴 곳의 순서입니다. 글은 Claude가 쓰고, 올리는 것은 메인테이너가 자기 계정으로 직접 합니다. 올린 뒤에는 날짜와 주소를 "올린 기록"에 적습니다.
> 이 문서는 사이트에도 싣습니다(2026-11-29, 메인테이너: "홍보 문서 공개합시다"). 2026-11-22부터 이날까지는 싣지 않았습니다(속성 `draft: true`).

## 방향

- 대상: 알고리즘에 관심이 많은 프로그래머(2026-11-22 메인테이너).
- 첫 수: 알고리즘 갤러리 `https://ariadnensd.com/gallery/`(M70 G3, 22개)를 만들고 그 페이지를 앞세운 글 한 편. → [[project-memory#정한 것이 어디까지 갔나]]
- 갈고리 둘: ① 알고리즘을 구조로 읽기, ② 코드를 주면 그려 주는 Claude 스킬.
- 태그: 어디에 올리든 `#NassiShneiderman` · `#AriadneNSD` · `#Struktogramm` 셋은 꼭 넣는다. 영어 글에도 Struktogramm은 독일어 철자(mm) 그대로 쓰고, 영어 철자 `#Structogram`은 더할 수 있다. 그 밖의 태그(`#programming` · `#Informatik` · `#Flowchart` 등)는 Claude가 곳과 글에 맞게 판단해 더한다. 토픽 수가 정해진 곳(Medium은 다섯)은 이 셋을 먼저 채운다(2026-12-13, 메인테이너: "라시 슈나이더만, 아리아드네 NSD, 스트럭토그램, 이 세 개는 꼭 들어가야 돼요. 이거 외로 추가로 더 들어가면 좋겠다 싶으면은 그건 판단해서 넣으셔도 좋습니다.")
- LinkedIn 글은 영어를 위에, 한국어를 아래에 둔다. 1촌은 모두 한국인이지만 관심을 보인 사람은 1촌이 아닌 영어 사용자였다(2026-12-13 메인테이너: "논문 순서를 영어를 먼저 합시다"). 링크는 첫 댓글에.
- 정보처리기사 이야기는 쓰지 않는다. 알고리즘에 관심 많은 한국 개발자는 오히려 정보처리기사를 얕보는 경향이 있다(2026-11-22 메인테이너).
- 덧붙일 이야기: 백엔드 개발자가 Claude Code와 처음 만든 프론트엔드 앱이고, 설계 문서 · 결정 기록 · 세션 기록이 모두 공개되어 있음. Show HN에서는 이쪽이 더 끌릴 수도 있음.
- GeeksforGeeks는 올릴 곳에서 뺀다. 이야기를 나누는 곳이 아니라 검색해 들어와 튜토리얼을 읽는 곳이고, 기고는 편집부가 검토해 홍보 글을 받지 않는다. 그 독자층(알고리즘을 처음 배우는 사람)에게는 나중에 "NS 차트로 보는 KMP" 같은 글을 velog · dev.to에 써서 검색으로 찾아오게 한다(2026-11-22).
- Claude 스킬은 무료로만 배포하고 유료 스킬 마켓플레이스에는 올리지 않는다. 2026-11-22에 Agensi.io(AI 에이전트 스킬 마켓플레이스, 판매가의 70%를 받는 조건)에서 등록 제안 메일이 왔고, 메인테이너가 2026-11-24에 같은 까닭으로 거절했다. 비슷한 제안이 다시 오면 같은 답을 한다. 남이 Apache-2.0 조건(라이선스 · `NOTICE`를 함께 넣음)대로 우리 스킬을 다른 곳에 올리거나 팔아도 막지 않는다. 그렇게라도 퍼지는 것이 좋다(2026-11-29, 메인테이너: "그렇게라도 퍼지면 좋겠어요.").

## 확인할 것

날짜가 지나면 확인하고, 끝나면 체크하고 결과를 한 줄 적습니다. 확인한 뒤에는 결과에서 보이는 시사점과 홍보 전략에 대한 Claude의 의견을 메인테이너께 드립니다(2026-12-13, 메인테이너: "확인할 것 체크하면 시사점이나 전략에 대한 의견을 주세요.").

- [x] 2026-12-13 Bing Webmaster 확인 상태: 2026-12-12 Google Search Console에서 가져오기는 "성공"했으나, 먼저 수동으로 추가한 항목 때문에 `https://ariadnensd.com/`이 Not verified로 남음(화면에 그 항목을 지우는 버튼이 없음). 그대로면 Bing이 준 CNAME(이름은 Bing의 Add & verify site 화면에, 값 `verify.bing.com`)을 Cloudflare DNS에 DNS only로 넣고 Verify. 확인되면 Sitemaps에 `https://ariadnensd.com/sitemap.xml` 제출
	- 2026-12-13: 이미 확인됨(User management에 "You are a verified administrator", Verified by: Imported from GSC). 사이트 목록에는 `ariadnensd.com` 하나만 남아 DNS는 손대지 않음. 메인테이너 승인으로 sitemap을 제출해 "Submitted · Processing"
- [ ] 2026-12-16 Bing Webmaster Sitemaps: 2026-12-13에 제출한 `sitemap.xml`의 처리 결과(상태 · URLs discovered, 지금 sitemap의 주소는 520개)
- [ ] 2026-12-15 Google Search Console: 0.10.5의 새 sitemap(앱 /de/ · /ko/, 갤러리 페이지)이 읽혔는지
	- 2026-12-13: 아직 날짜 전. 마지막으로 읽은 날 2026-12-12, 발견된 페이지 385(지금 사이트의 sitemap은 520개라 새 판은 아직 다시 읽히지 않음)
- [x] 튜토리얼 배포 뒤 며칠: Search Console에서 `/tutorial/` · `/tutorial/de/` · `/tutorial/ko/`가 색인되었는지
	- 2026-12-13: URL 검사에서 셋 모두 "URL이 Google에 등록되어 있음"
- [ ] 수시로(답이 올 때까지) Anthropic Directory 포털의 [Help and appeals](https://claude.ai/directory/manage/help): 가벼운 판 0.9.6의 이의 신청 CASE-00418125(2026-12-13, 정책 낱말 검사 "Files with commands or web addresses")와 Verified 요청 CASE-44465F27의 답. 답이 메일로 온다는 말은 문서에 없음. 이의 신청 중에는 `main`의 skill 단위를 바꾸지 않음(새 판이 이의 신청을 닫음)
	- 2026-12-13: 둘 다 "열림", Anthropic의 답 없음(케이스 페이지에 우리 글만 있음)
- [ ] 수시로: [[#올린 기록]]의 곳마다 계정의 알림과 올린 글의 반응(댓글 · 답글 · 좋아요 · 승인 여부)을 보고, 그 표의 "상태 · 반응" 칸을 고치고 본 날짜를 적음. 물음 · 버그가 달렸으면 답할지 메인테이너께 여쭘(2026-12-13, 메인테이너: "'확인할 것'에 올린 곳 플랫폼 계정의 알림과 올린 게시물의 반응을 체크하는 것도 넣어주세요."). 곳: GeekNews, LinkedIn, 페이스북 그룹 셋(둘은 승인 대기), PS 마이너 갤러리, Reddit 댓글 넷, YouTube(@AriadneNSD · 댓글), Bluesky · X(@AriadneNSD), Medium, GitHub PR(jneug/awesome-informatik-tools), AlternativeTo
	- 2026-12-13: 물음 · 버그는 없음. 새 반응은 PS 마이너 갤러리(처음 확인: 조회 269 · 추천 2)와 YouTube Shorts 조회수뿐. 나머지는 2026-12-10과 같음. Gmail에 댓글 · 답글 알림 메일 없음. 페이스북 두 그룹의 글은 여전히 승인 대기(거절된 글 없음), 알림에 관련된 것 없음. X 알림은 한 계정의 팔로우 · 좋아요뿐(팔로워 1). 보지 못한 곳: Reddit(Claude의 브라우저에서 막힘). X는 Google이 아니라 가입 메일로 로그인해야 함(Google로 계속하면 새 계정 만들기로 넘어감). 곳마다의 숫자는 [[#올린 기록]]에
- [ ] 주마다(2026-12-20부터): Google Search Console 실적(검색결과)의 클릭 · 노출 · 평균 게재순위 추이, 인기 검색어, 페이지, 나라. NS 차트 · Struktogramm 같은 검색어로 노출되는지, 갤러리 · 튜토리얼 페이지가 노출되는지 봄(2026-12-13, 메인테이너: "Search Console 실적 칸도 확인할 것에 넣어주세요")
	- 2026-12-13: 데이터는 12-10 하루뿐. 클릭 0, 노출 8, 평균 게재순위 15.8. 검색어 셋(chronos legacies, 코드 주석 영어로, github crlf)은 모두 AriadneNSD와 상관없는 말로, 사이트의 다른 문서가 노출된 것으로 보임
- [ ] 주마다: YouTube 채널 @AriadneNSD의 Shorts 셋(조회수 · 좋아요 · 댓글), 구독자, YouTube 스튜디오 분석의 트래픽 소스(특히 YouTube 검색의 검색어). Shorts 설명의 링크는 눌리지 않아 사이트로 오는 길이 채널 머리 링크뿐이므로, 검색으로 찾아오는 조회가 느는지를 봄. 스튜디오는 개인 채널로 열리므로 `youtube.com/account`의 "모든 채널"에서 AriadneNSD를 골라 바꾼 뒤 봄(2026-12-13, 메인테이너: "유튜브도 체크할 것에 추가해주세요.")
	- 2026-12-13(스튜디오, 지난 28일): 조회 104(마우스 49 · 순서도 → NS 차트 41 · 키보드 14), 좋아요 5, 구독자 2, 댓글 0. 순서도 Shorts는 평균 조회율 52.8%. 찾아온 길은 Shorts 피드 53.8% · 채널 페이지 18.3% · YouTube 검색 14.4% · 기타 11.5% · 외부 1.9%. 검색어는 flowgorithm · algorithms and flowcharts · flowchart · nassi. 채널 머리 링크의 클릭 수는 스튜디오 분석에 따로 나오지 않고, Cloudflare의 들어온 곳에도 YouTube는 아직 없음
- [ ] 수시로: Cloudflare Web Analytics의 방문 추이(날마다의 방문 · 페이지 뷰, 나라, 들어온 곳(referer), 많이 본 페이지). 글을 올린 날 뒤에 방문이 늘었는지, 검색에서 오는 방문이 생겼는지 봄(2026-12-13, 메인테이너: "확인할 것에 클라우드플레어 웹분석 추이도 넣어주세요.")
	- 2026-12-13(Cloudflare API, 봇 포함, 표본 추출이라 값이 10 단위의 어림): 방문이 잡힌 날은 11-23부터 날마다 10~50, 가장 많은 날은 11-26(50 방문 · 페이지 뷰 90). 11-30~12-04 · 12-06 · 12-08 · 12-11~13은 0으로 나옴(비컨은 첫 화면 · 갤러리 · 튜토리얼에 있음, 방문이 적어 표본에 안 잡힌 것으로 봄). 12-06 뒤 한 주: 나라 KR 36 · US 14 · CN 13 · IE 4 · DE 3, 들어온 곳은 직접 52 · 페이스북 19 · Google 4 · GeekNews 1, 페이지는 `/` 65 · `/gallery/` 7. 글을 올린 날 뒤에 크게 는 날은 없고, 검색에서 오는 방문은 아직 Google 4뿐

## 올릴 곳과 순서

갤러리가 사이트에 올라간 뒤에 올립니다. 한 번에 한 곳씩, 반응(댓글의 물음 · 버그)을 받아 고친 다음 곳으로 갑니다.

| 순서    | 곳                                                      | 말        | 메모                                                                                                                                                                                                                        |
| ----- | ------------------------------------------------------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1     | GeekNews (news.hada.io) "Show GN"                      | 한국어      | 한국 개발자의 첫 반응. 만든 사람이 직접 소개하는 글은 Show GN으로                                                                                                                                                                                 |
| ~~2~~ | ~~Hacker News "Show HN"~~                              | 영어       | 뺌(2026-12-05, 메인테이너: "안할래요"). HN 가이드라인이 AI가 쓰거나 다듬은 글을 금지한다("Don't post generated text or AI-edited text."). 메인테이너가 영어로 직접 쓰지 않으면 올릴 수 없음 → [[2026-12-05-15-show-hn]]. 2026-12-10 muse가 20초 GIF(5분 투어의 While로 감싸기)와 함께 Show HN을 다시 제안했으나 다시 하지 않기로 함(메인테이너: "하지 않기")                                              |
| 3     | Reddit r/algorithms → r/coolgithubprojects → r/compsci | 영어       | 새 글은 올리지 않고 NS 차트를 묻는 글에 댓글 넷을 달고 멈춤(2026-12-06, NS 차트를 말하는 글이 거의 없음). 새 글을 올린다면 한 곳씩 며칠 띄워, r/computerscience는 뺌(광고 · AI가 쓴 글 금지). 규칙은 2026-12-05에 확인 → [[#3. Reddit (r/algorithms · r/coolgithubprojects · r/compsci)]] |
| ~~4~~ | ~~Reddit r/programming, Lobsters~~ | 영어 | 뺌(2026-12-12). r/programming은 AI가 쓴 글을 막거나 엄하게 보고, 도구 링크 글은 지워지기 쉬움. Lobsters는 초대가 있어야 하고 새 사용자는 자기 홍보 · `show` 태그를 못 씀 → [[#더 할 곳 (2026-12-12)]] |
| 따로    | LinkedIn                                               | 한국어 + 영어 | 순서와 상관없이. 보는 사람이 1촌(동료 · 지인)이라 다른 곳과 겹치지 않음. 제품이 아니라 "백엔드 개발자가 Claude Code와 처음 만든 프론트엔드 앱"을 앞세움(2026-11-22 메인테이너) → [[#초안 4: LinkedIn]]                                                                                   |
| 따로    | 페이스북 그룹                                                | 영어       | 순서와 상관없이. 알고리즘 그룹은 영어에만 있어 영어 그룹만(한국어 그룹은 뺌, 아래 "페이스북 그룹 후보"). 그룹 규칙을 먼저 읽고, 한 곳씩 며칠 띄워 올림(2026-11-22 메인테이너). 브랜드 페이스북 페이지는 만들지 않음: 한국어 독자가 페이스북에 없고, 새 페이지는 팔로워가 없어 퍼지지 않음(2026-12-02 메인테이너) → [[#초안 5: 페이스북 그룹]]        |
| 따로    | Anthropic Directory (Claude 플러그인 디렉터리)                 | 영어       | 순서와 상관없이. 등재되면 Claude 사용자에게 스킬이 보여 그 자체로 홍보가 되리라 기대함(2026-12-05 메인테이너). 스킬의 스크립트(`nsd.mjs`) 때문에 Verified 조직이어야 해서 막혀 있음 → [[2026-11-27-04-skill-directory]], 아래 [[#올린 기록]]                                                |
| 따로    | 목록 사이트: AlternativeTo, GitHub awesome 목록                  | 영어 · 독일어 | 순서와 상관없이. 글이 아니라 목록에 한 줄을 더하는 것이라 오래 남고 검색으로 찾아옴(2026-12-10 메인테이너: "준비해 주세요") → [[#초안 7: 목록 사이트]] |
| ★다음 1 | 검색 기본: 첫 화면의 제목 · 설명, 독일어 첫 화면, sitemap, Google Search Console | 독일어 · 영어 | 코드 일(새 회의실). 글을 올리는 대신 검색으로 찾아오게 함(2026-12-12 메인테이너가 추천대로 고름) → [[#더 할 곳 (2026-12-12)]] |
| ★다음 2 | 수업용 예제와 알고리즘마다 따로 있는 갤러리 페이지 | 독일어 · 영어 · 한국어 | 코드 일(새 회의실). "Struktogramm Bubblesort" 같은 검색에 걸리게 → [[#더 할 곳 (2026-12-12)]] |
| ★다음 3 | inf-schule.de "Rückmeldung geben" | 독일어 | 교사용 교재의 도구 목록을 만드는 사람에게 알리고 의견을 청함 → [[#초안 8: inf-schule 의견 양식]] |
| ~~다음 4~~ | Claude 스킬 목록: awesome-claude-code | 영어 | 미룸: 저장소의 별이 늘 때까지(2026-12-12 메인테이너: "별 늘 때까지 미룸"). 추천 글을 사람이 직접 써야 하고 "쓰는 사람이 생긴 뒤에" 내기를 바람. ComposioHQ · claudemarketplaces.com은 뺌(2026-12-12) → [[#더 할 곳 (2026-12-12)]] |
| 다음 5 | informatik-bg.de 운영자, Struktogramm 강의 YouTube 채널에 메일 | 독일어 | 짧게, 만든 사람임을 밝힘 → [[#더 할 곳 (2026-12-12)]] |
| 다음 6 | dev.to 교육 글 "NS 차트로 보는 알고리즘", 한국어판은 velog | 영어 · 한국어 | 광고가 아니라 교육 글로, AI로 쓴 것을 밝힘 → [[#더 할 곳 (2026-12-12)]] |
| 다음 7 | bildungsserver.de "Link vorschlagen" | 독일어 | 제안 길을 먼저 확인 → [[#더 할 곳 (2026-12-12)]] |
| 나중 | Obsidian 공식 플러그인 목록 → 포럼 Share & showcase, 독일어 위키백과 토론 페이지 | 영어 · 독일어 | 플러그인이 안정된 뒤, 다른 곳의 소개가 생긴 뒤 → [[#더 할 곳 (2026-12-12)]] |
| 그 뒤   | velog · 블로그, OKKY, X                                   | 한국어 · 영어 | 반응이 좋았던 그림과 이야기로                                                                                                                                                                                                          |

## 더 할 곳 (2026-12-12)

메인테이너: "AriadneNSD를 알리기 위해 많은 일을 했지만 아직 부족한 게 있을지도 모르겠어요. 뭘 더 할까요?"(2026-12-12). Claude가 올린 기록과 반응을 돌아보고, Sonnet 에이전트 둘이 각 곳의 규칙 페이지를 읽어 고른 것을 메인테이너가 추천대로 골랐습니다(메인테이너: "이대로 넣기"). 가입 · 게시 · 연락은 하지 않았습니다.

### 반응이 작았던 까닭 (Claude의 진단)

- 대상: "알고리즘에 관심 많은 프로그래머"는 NS 차트를 쓸 일이 없다. 한국 개발자는 관심이 없고 영미권은 쓰지 않는다([[#교사]]). NS 차트를 써야만 하는 사람은 독일어권의 학생 · 직업훈련생(Azubi) · 교사다.
- 채널: 그 사람들은 피드가 아니라 검색("Struktogramm online erstellen")과 교사용 목록에서 도구를 만난다. 지금까지는 거의 다 글 올리기였고, 팔로워가 없는 새 계정이라 퍼지지 않았다(X의 링크 답글은 걸러짐).
- 사이트(2026-12-12 실제 사이트에서 확인): 첫 화면의 `<title>`이 `AriadneNSD` 하나이고 설명은 영어뿐이라 "Struktogramm" · "Nassi-Shneiderman"이 없다. `sitemap.xml`의 주소 385개는 모두 문서 사이트(Quartz)의 것이고 앱 · 갤러리 · 사용법은 없다. `robots.txt`는 404. 갤러리는 한 페이지에 `#dijkstra` 같은 앵커뿐이라 알고리즘마다의 페이지가 없고, 예제는 Raft · 세그먼트 트리 같은 고급 알고리즘이라 학교의 예제(버블 정렬 · 최댓값 · 소수 판별)가 없다.
- 방문 통계(Cloudflare Web Analytics, 봇 제외, GraphQL `rumPageloadEventsAdaptiveGroups`로 2026-12-12 읽음. 날짜는 UTC): 지난 7일(12-05 ~ 12-11) 방문 91 · 페이지 보기 111, 계산을 시작한 11-23부터 258 · 330. 11-29까지는 10분의 1 표본이라 숫자가 10 단위이고, 11-30 ~ 12-03은 행이 없다(방문이 아주 적은 날의 표본 빠짐으로 보임). 대시보드의 30일 화면도 표본이라 몇 번뿐인 나라가 빠지므로, 나라를 볼 때는 7일 이하로 본다. 브라우저가 GPC · DNT를 보내면 세지 않고, GeekNews 첫날(11-22)은 계산 전이다.

| 지난 7일 | 숫자 |
| --- | --- |
| 나라 | 한국 48 · 미국 16 · 중국 13 · 아일랜드 4 · 독일 4 · 싱가포르 · 러시아 · 스웨덴 각 2 |
| 참조자 | 없음(직접 · 알 수 없음) 60 · 페이스북 19(m · www · lm, 미국 10 · 아일랜드 4 · 한국 3 · 스웨덴 2) · Bluesky 5(한국 4 · 독일 1) · Google 3(독일 2 · 한국 1) · GeekNews · Doubao · Bing · Reddit 각 1 |
| 경로 | `/` 81 · `/gallery/` 5 · `/about` 5 · `/manual/` 2 · `/gallery/de/` · `/manual/de/` 각 1 |

11-23부터 전체의 참조자는 GeekNews 21 · Google 13(스웨덴 10, 표본 1건) · Doubao(중국의 AI 비서) 11 · 페이스북 19 · Bluesky 5. 경로는 `/about` 68 · `/gallery/ko/` 41(GeekNews 무렵).

읽히는 것: ① 한국의 직접 방문(7일 39)은 메인테이너가 일한 날에 몰려 메인테이너 자신이 많이 섞였을 것이다(`?nocount` → [[06-web#5.2 방문 수]]). ② 사람을 데려온 곳은 GeekNews(첫 주) · 페이스북 그룹 · Google 검색 · Bluesky 정도다. 페이스북은 12-05 이후에만 잡혀, 승인을 기다리던 글이 이제 보이는지 확인할 만하다. ③ X · LinkedIn · YouTube · AlternativeTo · GitHub에서 온 방문은 한 건도 잡히지 않았다(참조자 없이 왔을 수는 있음). ④ 독일 4회 가운데 둘이 Google 검색이다. 검색으로 찾아오는 길이 이미 조금 열려 있다는 뜻이라 ★1 · ★2를 뒷받침한다. ⑤ 독일어 갤러리 · 사용법은 한 주에 한 번씩만 열렸다.

검색 "Struktogramm online erstellen" · "Struktogramm Generator Editor online"의 1쪽(2026-12-12, 에이전트의 검색은 미국에서라 독일과 다를 수 있음): GIGA의 Struktogramm 편집기 다운로드 글, studyflix의 설명 두 편, [zap-hosting의 무료 웹 편집기](https://zap-hosting.com/en/tools/developer-tools/structogram-editor)(DIN 66261, 의사코드 → 그림, 가입 없음), SourceForge Struktogrammer, heise의 Structorizer 다운로드, ZUM 학습지 등. Struktog · VisuStruct는 보이지 않았다. 우리와 가장 닮은 경쟁자는 zap-hosting이다.

### 할 일

| 차례 | 할 일 | 규칙 · 근거 | 누가 |
| --- | --- | --- | --- |
| ★1 | 검색 기본: 첫 화면 제목 · 설명에 Struktogramm · Nassi-Shneiderman, 독일어 첫 화면(`lang="de"`, 독일어 제목 · 설명), sitemap에 앱 · 갤러리 · 사용법(세 언어), Google Search Console(과 Bing Webmaster) 등록 | 위 진단. Google Search Console은 2026-12-12 메인테이너가 등록함: 도메인 속성 `ariadnensd.com`, 소유권은 Cloudflare의 자동 확인(Domain Connect, 일회성 권한)으로 DNS에 TXT 레코드 `google-site-verification=…`을 더해 확인(이 레코드를 지우면 확인이 풀림). `https://ariadnensd.com/sitemap.xml`을 제출해 "성공", 발견된 페이지 385(문서 사이트만). 검색어 숫자는 며칠 뒤부터 쌓임. Bing Webmaster는 2026-12-12 GSC에서 가져옴, 확인 상태는 [[#확인할 것]]. 둘째 판(2026-12-12): 첫 화면 소개 글 · JSON-LD · Structorizer 대안 페이지 → [[2026-12-12-08-search-front-intro]] | 코드는 새 회의실, 등록은 메인테이너 |
| ★2 | 수업용 예제(버블 정렬 · 선형 탐색 · 최댓값 · 소수 판별 같은 학교 예제)와 알고리즘마다 따로 있는 갤러리 페이지(세 언어) | 학생은 "Struktogramm Bubblesort"처럼 알고리즘 이름으로 찾는다. 지금 갤러리는 앵커뿐 | 새 회의실 |
| ★3 | [inf-schule.de](https://www.inf-schule.de/)의 "Rückmeldung geben"(의견 보내기) 양식으로 [Softwarewerkzeuge](https://www.inf-schule.de/infschule/softwarewerkzeuge)(소프트웨어 도구) 목록을 만드는 사람에게 알림 | 라인란트팔츠 주 교사 연수원(PL) · RPTU가 만드는 교사 · 학생용 정보 교재. 그 목록은 교재가 쓰는 도구의 소개이고 Struktogramm 도구는 Structorizer · Struktog 둘뿐(2026-12-12 Claude가 직접 확인). 양식은 Name · E-Mail · Seite · Rückmeldung → [[#초안 8: inf-schule 의견 양식]] | 초안 Claude, 보내기 메인테이너 |
| 4 (미룸) | Claude 스킬 목록: [awesome-claude-code](https://github.com/hesreallyhim/awesome-claude-code/blob/main/CONTRIBUTING.md) | 2026-12-12 Claude가 다시 읽음. 웹 이슈 양식으로만, 한 번에 하나, 첫 커밋에서 14일이 지나고 그 뒤로도 커밋이 이어진 것(우리는 2026-10-07부터라 됨) 또는 별 100 이상. "자원은 코딩 에이전트가 썼어도 되지만 **추천은 사람이 써야 한다**", 광고가 아닌 한 줄 설명(1 ~ 3문장, 독자에게 말 걸지 않음, 이모지 없음). 관리자는 "만들고 → 쓰는 사람을 얻고 → 그다음에 내라"고 적었고, 우리 저장소는 별 3이다. 갈래는 "Documentation, Knowledge & Learning > Data Visualization"(다이어그램 스킬 Archify가 있는 곳). Claude가 설명을 써 주면 규칙에 어긋나므로 별이 늘 때까지 미룬다(2026-12-12 메인테이너). 낼 때는 메인테이너가 영어로 직접 쓴다. 뺀 곳: [ComposioHQ/awesome-claude-skills](https://github.com/ComposioHQ/awesome-claude-skills)(마지막 merge 2026-05, 열린 PR 200개 넘음), [claudemarketplaces.com](https://claudemarketplaces.com/submit)(이제 일반 등록도 돈을 내야 함) | 메인테이너 |
| 5 | [informatik-bg.de](https://informatik-bg.de/programmieren/struktogramme) 운영자, Struktogramm 강의 YouTube 채널 몇 곳에 짧은 메일 | informatik-bg.de는 독일어 위키백과 문서의 Weblinks에 있는 교사 사이트로, Java 도구(hus Struktogrammer)와 Structorizer를 추천함. 설치 없이 태블릿 · 휴대폰에서도 도는 대안으로 말을 검. 연락처는 Impressum(아직 읽지 않음). 채널은 아직 고르지 않음 | 초안 Claude |
| 6 | dev.to 교육 글 "NS 차트로 보는 알고리즘"(갤러리 그림), Hashnode에 같은 글(canonical), 한국어판은 velog | [dev.to의 AI 글 지침](https://dev.to/guidelines-for-ai-assisted-articles-on-dev): AI로 쓴 글은 `#ABotWroteThis` 태그나 본문의 한 줄로 밝히면 받고, 자기 제품 · 강의를 알리는 글은 받지 않음. 그래서 광고가 아니라 교육 글로. 태그는 넷까지(`#showdev` · `#algorithms` · `#opensource`) | 초안 Claude |
| 7 | [bildungsserver.de 정보 과목](https://www.bildungsserver.de/Informatik-3727-de.html)의 "Link vorschlagen"(링크 제안) | 독일 전국 교사용 포털. 제안 길(`/eintragen.html`)은 에이전트가 보았으나 Claude가 다시 확인하지 못함. 올리기 전에 확인 | 확인부터 |
| 나중 | Obsidian [공식 플러그인 목록](https://docs.obsidian.md/community-directory/submission-requirements-for-plugins) → [포럼 Share & showcase](https://forum.obsidian.md/c/share-showcase/9) | README · LICENSE · main.js와 manifest.json이 든 Release, 250자 안의 설명(동사로 시작, 마침표로 끝, 이모지 없음), 자동 검토. 0.1.0 BRAT 베타(2026-12-10)가 안정된 뒤 | 그때 |
| 나중 | 독일어 위키백과 [Nassi-Shneiderman-Diagramm](https://de.wikipedia.org/wiki/Nassi-Shneiderman-Diagramm)의 "Freie Struktogramm-Editoren"(무료 편집기) 절 | 편집기 일곱(Struktog · sbide · Structorizer · Struktograf · Struktogrammer · whiledo · HaSE)이 올라 있음. 만든 사람이 문서를 직접 고치지 않고(이해충돌), 토론 페이지에 만든 사람임을 밝혀 청함. 다른 곳의 소개(독립 출처)가 생긴 뒤에 | 그때 |

뺀 곳(2026-12-12):

- Product Hunt: 독자가 스타트업 · AI 도구 쪽이라 맞지 않고, 출시일 하루를 한국 시간 밤에 지켜야 해 품이 큼.
- Reddit r/programming: AI가 쓴 글을 막거나 엄하게 보고(2026-04 한 달 금지 뒤 품질 규칙, 2차 출처), 깊이 없는 도구 링크 글은 지워짐.
- Lobsters: 초대가 있어야 하고, 새 사용자는 자기 홍보 · `show` 태그를 못 씀. 의미 있는 사람의 손길 없이 만든 글은 스팸으로 봄([about](https://lobste.rs/about)).
- Indie Hackers · Tildes · Padlet · TaskCards 모음: 대상이 맞지 않거나 개인 모음.

보류(규칙을 확인하지 못함, Reddit은 에이전트가 읽지 못함. 올리려면 메인테이너가 사이드바를 먼저 봄): r/InternetIsBeautiful("I made a website for …" 꼴, 갤러리 링크) · r/SideProject · r/webdev Showoff Saturday · r/ObsidianMD · r/ClaudeAI · r/ClaudeCode · r/fachinformatiker · OKKY 홍보 게시판 · disquiet.io. [fachinformatiker.de](https://www.fachinformatiker.de/guidelines/)는 웹사이트 홍보 글은 받지 않고(7번) 글의 주제에 맞는 링크는 괜찮다고 해서, 실제 Struktogramm 질문에 만든 사람임을 밝혀 답할 때만.

알아 둘 것: IHK 직업훈련(Fachinformatiker) 필기시험에는 요즘 의사코드가 주로 나오고 Struktogramm · PAP는 예전 시험에서 요구했다는 말이 있다(한 팟캐스트의 의견, 공식 규정은 확인 못 함). 시험 대비 책에는 Struktogramm 장이 있다. 그래서 "시험용 도구"가 아니라 "배우고 준비하는 도구"로 말한다.

## 처음 올리는 사람을 위한 단계별 안내

메인테이너는 세 곳 모두 처음 올립니다(2026-11-22). 규칙은 2026-11-22에 각 곳의 안내 페이지를 읽고 적은 것이라, 올리기 직전에 링크를 한 번 더 봅니다.

### 지금 바로: 계정을 미리 만들기

세 곳 모두 새 계정에는 제한이 있습니다. 글을 올릴 날보다 먼저 가입해 둡니다.

| 곳 | 새 계정의 제한 | 지금 할 것 |
| --- | --- | --- |
| GeekNews | 가입한 뒤 얼마 동안 글 등록이 막힘. 기간은 로그인 뒤 글등록 페이지(`/write`)에 나옴 | 가입하고 `/write`에서 기간을 확인 |
| Hacker News | 2주가 안 된 계정은 이름이 초록색으로 보임. 2026년 봄에 새 계정의 Show HN을 잠시 막은 일이 있음(공식 규칙 페이지에는 없음) | 가입하고 2주 동안 흥미로운 글에 댓글을 몇 개 닮 |
| Reddit | 서브레딧마다 계정 나이 · karma의 하한이 있을 수 있고 대개 숫자를 밝히지 않음. 자기 홍보는 활동의 10% 안팎으로 보는 곳이 많음 | 가입하고 r/algorithms · r/compsci에서 몇 주 동안 댓글로 참여. 각 서브레딧의 Rules(오른쪽 사이드바 · 고정 글)를 읽음 |

### 어디서나 지킬 것

- 아는 사람에게 추천(upvote)이나 댓글을 부탁하지 않는다. 세 곳 모두 금지이고, 걸리면 글이 묻히거나 계정이 막힌다. 링크를 퍼뜨리며 "추천 눌러 주세요"도 안 됨.
- 계정은 하나만. 같은 프로젝트를 짧은 사이에 다시 올리지 않는다(GeekNews는 큰 판을 내도 정해진 기간 안에는 다시 못 올림).
- 올린 뒤 2 ~ 3시간은 자리를 지키고 댓글에 답한다. 비판에는 고맙다고 하고 사실만 답한다. 버그 신고는 [[defects]]에 적고, 고치면 그 댓글에 알린다.
- 갤러리와 앱이 가입 없이 바로 열리는지 마지막으로 확인한다(두 곳 모두 "가입 · 이메일 없이 써 볼 수 있게"를 요구).

### 1. GeekNews (Show GN)

1. https://news.hada.io/signup 에서 가입한다. 새 계정 제한이 끝날 때까지 기다린다.
2. 상단의 "글등록"을 누른다.
3. 타입을 **Show**로 고른다(뉴스로 올리면 지워질 수 있음).
4. 제목: `AriadneNSD - 알고리즘을 NS 차트로 그리는 구조 편집기`. 형식은 "프로젝트 이름 - 핵심 기능"이고, 동기 · 이야기 · 홍보 문구는 제목에 넣지 않는다. `Show GN:`은 저절로 붙는다.
5. URL: `https://ariadnensd.com/gallery/` (단축 URL은 지워짐).
6. 본문: 아래 [[#초안 1: GeekNews (Show GN)]]의 본문을 붙인다. 무엇인지, 누가 어떻게 쓰는지, 기존 방식과 무엇이 다른지, 어떤 의견을 바라는지가 들어 있으면 된다.
7. 올린 뒤 같은 설명을 댓글로 다시 쓰지 않는다(본문에 이미 있음).

→ 규칙: [GeekNews 이용법](https://news.hada.io/guidelines), [Show GN 안내](https://news.hada.io/blog/show), [시작하기](https://news.hada.io/start)

### 2. Hacker News (Show HN)

> [!warning] 하지 않기로 함(2026-12-05)
> HN 가이드라인은 AI가 쓰거나 다듬은 글을 금지한다. 아래 안내와 [[#초안 2: Hacker News (Show HN)]]는 메인테이너가 영어로 직접 쓰게 되면 다시 본다.

1. https://news.ycombinator.com/login 에서 "Create Account"로 가입한다(아이디 · 비밀번호만). 2주쯤 댓글로 참여한다.
2. 올리는 때: 평일 미국 오전(한국 밤 10시 ~ 자정). 그 뒤 몇 시간 답할 수 있는 날로.
3. 상단의 "submit"을 누른다.
4. title: `Show HN: AriadneNSD – A structure editor for Nassi–Shneiderman diagrams`. 반드시 `Show HN:`으로 시작한다.
5. url: `https://ariadnensd.com/gallery/`. text 칸은 비워 둔다.
6. 올린 직후 자기 글에 [[#초안 2: Hacker News (Show HN)]]의 Text를 첫 댓글로 단다(Show HN에서 흔히 하는 방식).
7. 글이 안 보이면(새 계정 필터 등) 다시 올리지 말고 맨 아래 "Contact"의 메일(hn@ycombinator.com)로 사정을 묻는다.

→ 규칙: [Show HN 규칙](https://news.ycombinator.com/showhn.html), [HN 가이드라인](https://news.ycombinator.com/newsguidelines.html), [FAQ](https://news.ycombinator.com/newsfaq.html)

### 3. Reddit (r/algorithms · r/coolgithubprojects · r/compsci)

메인테이너의 계정은 만든 지 4년, karma 1(2026-12-05). karma가 낮으면 자동 필터에 걸릴 수 있지만, 댓글로 karma를 쌓지 않고 바로 올리기로 함(2026-12-05 메인테이너). 걸리면 모더레이터에게 묻는다.

> [!info] 먼저 댓글로(2026-12-05)
> r/algorithms의 글들을 보니 반응이 까칠해, 새 글보다 "nassi shneiderman" · "struktogramm"으로 Reddit을 검색해 NS 차트를 묻는 글에 댓글을 다는 것부터 하기로 함(메인테이너: "그냥 nassi shneiderman diagram으로 검색해서 댓글을 다는게 좋겠어요"). 도구를 찾거나 그리기 어렵다는 글에만, 글마다 맞춘 답으로, 만든 사람임을 밝힌다. 같은 글을 여러 곳에 붙이지 않는다(스팸 필터). 아래 표와 단계는 새 글을 올릴 때를 위해 남김.
>
> 댓글은 넷(r/pythontips · r/csharp · r/javahelp · r/informatik, [[#올린 기록]])을 달고 2026-12-06에 멈췄다. 메인테이너: "실망스럽게도 ns차트에 대한 언급이 거의 없네요". 답할 만한 글은 대개 1 ~ 2년 전의 것이었다.
>
> 댓글에는 그 글이 물은 것만 쓴다. 새로 만든 기능(Try 등)이나 가져오지 않는 것 · 못 하는 것은, 그 글이 묻지 않았으면 적지 않는다. 써 보면 알게 되고, 미리 적으면 좋아했을 사람이 써 보지도 않을 수 있다(2026-12-06 메인테이너).

각 서브레딧의 Rules(2026-12-05에 메인테이너가 old.reddit의 Rules 페이지를 복사해 옴. Claude의 브라우저 도구는 reddit.com에 들어가지 못함):

| 곳 | 자기 프로젝트 | AI가 쓴 글 | 판단 |
| --- | --- | --- | --- |
| r/algorithms | 2번: 알고리즘에 관한 글이면 "original work"를 환영 | 검증하지 않은 LLM 오류가 든 논문만 막음 | 1번째 |
| r/coolgithubprojects | 자기 GitHub 프로젝트를 올리는 곳 | Rules 목록이 비어 있음 | 2번째. 올리기 전에 사이드바를 봄 |
| r/compsci | 7번 "No Software Demos": 소프트웨어 글은 왜 이 커뮤니티에 흥미로운지 설명하는 글이 함께 있어야 함 | 6번 "No Slop": AI를 앞세운 글은 그만한 작업이 뒷받침해야 함 | 3번째. r/algorithms용 글이 아니라 NS 차트가 왜 흥미로운지(구조적 프로그래밍, 1973년 Nassi · Shneiderman) 설명하는 글을 새로 쓰고, Claude 스킬은 넣지 않음 |
| r/computerscience | 4번 "No advertising" | 11번: AI가 쓴 글은 지움 | 뺌 |

1. 서브레딧에 가입(Join)한다.
2. "Create Post"에서 **Images**를 고르고 레드블랙 트리 삽입 그림(갤러리의 `red-black-tree.en.ns.svg`를 PNG로 바꾼 것)을 올린다. 본문에 링크를 넣는다. 서브레딧이 그림 글을 막으면 Text로.
3. 제목 · 본문: [[#초안 3: Reddit (r/algorithms)]]. 본문의 "I made"로 만든 사람이 자기라는 것을 밝힌다.
4. 올린 뒤 로그아웃한 창(시크릿 창)에서 글이 보이는지 확인한다. 안 보이면 다시 올리지 않고 서브레딧의 "Message the mods"로 사정을 묻는다.
5. 2 ~ 3시간은 댓글에 답한다. 다음 서브레딧은 며칠 띄워 반응을 본 뒤에.

→ 규칙: 각 서브레딧의 Rules(`https://old.reddit.com/r/<이름>/about/rules`), [Reddit 자기 홍보의 일반 관례](https://vadimkravcenko.com/qa/self-promotion-on-reddit-the-right-way/)

## 초안 1: GeekNews (Show GN)

**제목:** AriadneNSD - 알고리즘을 NS 차트로 그리는 구조 편집기 (타입을 Show로 고르면 앞에 `Show GN:`이 저절로 붙으므로 적지 않음)

**링크:** https://ariadnensd.com/about

**본문:**

(GeekNews 글의 형식을 따름: 글머리표만, 명사형 끝맺음, 핵심 말만 굵게, 들여쓰기 한 단계. 본 글 https://news.hada.io/topic?id=33664)

- 알고리즘을 **NS 차트**(Nassi–Shneiderman Diagram)로 그리는 웹 편집기, 베타로 공개
- 다른 NS 차트 도구와 다른 점: **저장한 파일이 곧 그림**이고, **설치 없이 브라우저**에서 그림
	- Structorizer는 Java 데스크톱 앱이고, 저장 파일(.nsd)은 XML이라 그림은 따로 내보내야 함
	- PPT · draw.io는 상자를 손으로 그려서 블록 하나 넣으면 아래를 다시 맞춰야 함. 여기서는 블록을 골라 for · if로 감싸면 레이아웃이 자동
- NS 차트는 플로우차트와 동일하게 로직을 표현하면서 **지면은 훨씬 적게** 차지하지만, 손으로는 줄 맞추고 지우기를 반복해야 해서 복잡한 로직은 그리기 어려웠음
- 저장 형식 `.ns.svg`는 NS 차트의 **다이어그램 구조를 메타에 포함**하고있는 **.svg** 파일
	- README 등 Markdown 문서에 삽입하면 그림으로 보임
	- AriadneNSD 편집기에서 열면 다이어그램 편집 가능
- **Claude 스킬** 제공: "이 함수 NS 차트로 그려 줘"라고 하면 .svg 파일과 AriadneNSD에서 바로 편집 가능한 공유 링크를 만듦
- 아키텍처 문서와 세션 기록 등 개발 여정까지 모두 공개
- 앱: https://ariadnensd.com/ 
- 소개: https://ariadnensd.com/about
- 알고리즘 갤러리: https://ariadnensd.com/gallery/
- GitHub: https://github.com/reddiana/AriadneNSD 
- 아직 베타입니다. 버그레포팅 · 의견 환영합니다.

**실제로 올린 본문**: (달님이 다른 도구들과의 비교를 보완해준 부분을 못 보고 올렸음)
- 알고리즘을 **NS 차트**(Nassi–Shneiderman Diagram)로 그리는 웹 편집기, 베타로 공개
- NS 차트는 플로우차트와 동일하게 로직을 표현하면서 **지면은 훨씬 적게** 차지하지만, 손으로는 줄 맞추고 지우기를 반복해야 해서 복잡한 로직은 그리기 어려웠음
- 저장 형식 `.ns.svg`는 NS 차트의 **다이어그램 구조를 메타에 포함**하고있는 **.svg** 파일
    - README 등 Markdown 문서에 삽입하면 그림으로 보임
    - AriadenNSD 편집기에서 열면 다이어그램 편집 가능
- **Claude 스킬** 제공: "이 함수 NS 차트로 그려 줘"라고 하면 .svg 파일과 AriadenNSD에서 바로 편집 가능한 공유 링크를 만듦
- 아키텍처 문서와 세션 기록 등 개발 여정까지 모두 공개
- 앱: [https://ariadnensd.com/](https://ariadnensd.com/)
- 소개: [https://ariadnensd.com/about](https://ariadnensd.com/about)
- 알고리즘 갤러리: [https://ariadnensd.com/gallery/](https://ariadnensd.com/gallery/)
- GitHub: [https://github.com/reddiana/AriadneNSD](https://github.com/reddiana/AriadneNSD)
- 아직 베타입니다. 버그레포팅 · 의견 환영합니다.

## 초안 2: Hacker News (Show HN)

(Claude가 쓴 영어라 HN 가이드라인("Don't post generated text or AI-edited text.")에 걸려 그대로는 올리지 않는다. 숫자는 2026-11-22 기준이고, 갤러리는 2026-12-05에 23개)

**Title:** Show HN: AriadneNSD – A structure editor for Nassi–Shneiderman diagrams

> [!note]- 한국어 번역
> Show HN: AriadneNSD – Nassi–Shneiderman 다이어그램을 위한 구조 편집기
>
> (참고: "Show HN:"은 만든 사람이 자기 작품을 직접 보여 줄 때 붙이는 HN의 정해진 말머리)

**URL:** https://ariadnensd.com/gallery/

**Text (첫 댓글로 올림):**

Hi HN, I built a web editor for Nassi–Shneiderman diagrams (structograms), the box-in-box flowcharts from the 70s that many of us met in school.

Anything an NS chart shows, a flowchart can show too, but a flowchart takes up a lot of space. NS charts are compact, but drawing one by hand meant a pencil and an eraser: you rarely get it right the first time, so you keep erasing and redrawing to line things up. Without a tool, complex logic was hard to draw at all.

You don't draw boxes. You select blocks and wrap them in loops or branches, and the layout follows. It works from the keyboard. The saved file is an `.ns.svg`: a plain SVG that renders anywhere (GitHub READMEs included) and also carries the diagram, so the editor can open it again. It runs in the browser with no install and no server; files stay on your disk, and a share link carries the whole diagram in the URL.

The gallery has 22 algorithms drawn with it, from KMP and union-find to red-black tree insertion, A*, Edmonds–Karp and N-Queens. Each one opens in the editor. I'm curious whether reading an algorithm as nested structure helps you the way it helps me.

There is also a Claude skill: ask "draw this function as an NS chart" and you get the file and a link.

Some background: I'm a backend developer and this is my first frontend app, built with Claude Code. The requirements, design docs, decision records and session logs are public (in Korean): https://ariadnensd.com/about

It's a beta, so the file format may still change before 1.0. Code: https://github.com/reddiana/AriadneNSD (Apache-2.0). Feedback and bug reports are very welcome.

> [!note]- 한국어 번역
> 안녕하세요 HN, Nassi–Shneiderman 다이어그램(structogram)을 그리는 웹 편집기를 만들었습니다. 70년대에 나온, 상자 안에 상자를 넣는 플로우차트로, 많은 분이 학교에서 만나 보셨을 겁니다.
>
> NS 차트가 보여 주는 것은 무엇이든 플로우차트로도 보여 줄 수 있지만, 플로우차트는 자리를 많이 차지합니다. NS 차트는 작게 들어가지만, 손으로 그리려면 연필과 지우개가 있어야 했습니다. 한 번에 맞게 그리는 일은 드물어서, 줄을 맞추려고 지우고 다시 그리기를 되풀이하게 됩니다. 도구 없이는 복잡한 로직을 그리는 것 자체가 어려웠습니다.
>
> 상자를 그리지 않습니다. 블록을 골라 반복문이나 분기로 감싸면 레이아웃이 따라옵니다. 키보드로 다 됩니다. 저장 파일은 `.ns.svg`입니다. 어디서나(GitHub README 포함) 그려지는 평범한 SVG이면서 다이어그램도 담고 있어서, 편집기가 다시 열 수 있습니다. 설치도 서버도 없이 브라우저에서 돌고, 파일은 내 디스크에 남으며, 공유 링크는 다이어그램 전체를 URL에 담아 전합니다.
>
> 갤러리에는 이것으로 그린 알고리즘 22개가 있습니다. KMP와 union-find부터 레드블랙 트리 삽입, A*, Edmonds–Karp, N-Queens까지요. 하나하나 편집기에서 열립니다. 알고리즘을 중첩된 구조로 읽는 것이 저에게 도움이 되듯 여러분께도 도움이 되는지 궁금합니다.
>
> Claude 스킬도 있습니다. "이 함수를 NS 차트로 그려 줘"라고 하면 파일과 링크를 받습니다.
>
> 배경을 조금 말씀드리면, 저는 백엔드 개발자이고 이것은 Claude Code로 만든 저의 첫 프론트엔드 앱입니다. 요구사항, 설계 문서, 결정 기록, 세션 기록이 공개되어 있습니다(한국어): https://ariadnensd.com/about
>
> 베타라서 1.0 전에 파일 형식이 아직 바뀔 수 있습니다. 코드: https://github.com/reddiana/AriadneNSD (Apache-2.0). 피드백과 버그 리포트를 정말 환영합니다.
>
> (참고: "Hi HN"은 Show HN 첫 댓글의 흔한 첫인사. "many of us met in school"은 독자와 같은 기억을 꺼내는 가벼운 말투이고, 끝에 궁금한 점을 묻는 것은 토론을 청하는 Show HN의 관례)

## 초안 3: Reddit (r/algorithms)

(2026-12-05에 다듬음: 아직 없는 기능(한 단계씩 실행, R-CODE-04)으로 읽히던 "trace it step by step"을 빼고, 제목의 예에 Raft를 더함. r/coolgithubprojects · r/compsci의 글은 r/algorithms의 반응을 본 뒤에 씀)

**Title:** I drew 23 classic algorithms as Nassi–Shneiderman diagrams (KMP, red-black insert, A*, max flow, Raft…)

> [!note]- 한국어 번역
> 고전 알고리즘 23개를 Nassi–Shneiderman 다이어그램으로 그려 봤습니다 (KMP, 레드블랙 트리 삽입, A*, 최대 유량, Raft…)
>
> (참고: Reddit에서는 "I drew …"처럼 자기가 한 일을 1인칭으로 말하는 제목이 흔하고, 제품 이름을 앞세우지 않아 광고로 덜 보임)

**Body:**

Nassi–Shneiderman diagrams show control flow as nested boxes, so loops and branches read as shapes instead of indentation. I made a small editor for them and used it to draw a gallery of algorithms: https://ariadnensd.com/gallery/

Every diagram opens in the editor, so you can change it or use it as a starting point for your own. Which algorithm would you like to see drawn next? And is there one you think this notation makes clearer, or worse?

(Editor: https://ariadnensd.com/, open source under Apache-2.0: https://github.com/reddiana/AriadneNSD)

> [!note]- 한국어 번역
> Nassi–Shneiderman 다이어그램은 제어 흐름을 중첩된 상자로 보여 줘서, 반복문과 분기가 들여쓰기가 아니라 모양으로 읽힙니다. 이 다이어그램을 그리는 작은 편집기를 만들었고, 그것으로 알고리즘 갤러리를 그렸습니다: https://ariadnensd.com/gallery/
>
> 모든 다이어그램은 편집기에서 열리니, 고쳐 보거나 직접 그릴 때 출발점으로 쓰실 수 있습니다. 다음에는 어떤 알고리즘이 그려진 것을 보고 싶으세요? 그리고 이 표기법 덕분에 더 알기 쉬워진다고, 또는 오히려 더 나빠진다고 생각하는 알고리즘이 있나요?
>
> (편집기: https://ariadnensd.com/, Apache-2.0 오픈 소스: https://github.com/reddiana/AriadneNSD)
>
> (참고: 끝의 질문은 댓글을 청하는 Reddit의 흔한 마무리. "or worse"를 넣어 비판도 반긴다는 겸손한 어조를 보임)

## 초안 9: Reddit (r/compsci, Medium 글)

(2026-12-13. Medium 글 "Same Logic, Half the Page"를 알리는 글. r/compsci의 7번 "No Software Demos"에 맞춰 도구가 아니라 "NS 다이어그램이 왜 흥미로운가"를 본문에 직접 쓰고, 링크는 끝에 덧붙임. 6번 "No Slop"에 맞춰 만든 사람임과 AI 번역을 밝힘. LinkedIn처럼 "A4 네 장"은 넣지 않음. 글 종류는 Text. 올리는 것은 메인테이너가 손으로 → [[#3. Reddit (r/algorithms · r/coolgithubprojects · r/compsci)]])

**Title:** Same logic, half the page: Nassi–Shneiderman diagrams vs. flowcharts at the same scale

> [!note]- 한국어 번역
> 같은 로직, 절반의 지면: 같은 축척으로 본 Nassi–Shneiderman 다이어그램과 플로차트

**Body:**

Nassi and Shneiderman proposed their diagrams in 1973 ("Flowchart techniques for structured programming") as a notation for structured programming: sequence, selection and iteration drawn as nested boxes, with no arrows and no goto. Today they are mostly remembered as a teaching aid. I'd like to argue for a more practical property that gets less attention: size.

Leave goto aside and the two notations are equally expressive; anything one can show, the other can too. What differs is how much page they need. I drew the same algorithms both ways at the same scale, and the NS diagram typically needs a third to half of the flowchart's space:

- Merge sort and Dijkstra's shortest path: the flowchart sprawls once every loop needs a back edge and every if needs a merge point.
- A small vending machine (two event handlers and one method): 0 arrows in the NS diagrams, 41 in the flowchart.
- Raft consensus, as ten procedures: 0 arrows against 116.

Why does this matter outside the classroom? Twenty-odd years ago I inherited the nightly batch jobs of a pension system; the largest was close to 8,000 lines with very deep nesting. A flowchart of it would never have fit into one view. Drawn as an NS diagram and printed out, it let me see the whole program at once for the first time, and with it the places where the nesting could be untangled. Even if you would rather rewrite code like that, you have to understand it first.

Full write-up with the side-by-side images: https://medium.com/@reddiana/same-logic-half-the-page-d1394c9e1ee0

Disclosure: I made AriadneNSD, the free, open-source (Apache-2.0) browser editor I used to draw the NS diagrams; each one in the article opens in it. I wrote the article in Korean, and AI helped me translate it into English.

Does anyone here still use them? They are common in German CS courses as Struktogramme. And do you think the size argument holds up for real code?

> [!note]- 한국어 번역
> Nassi와 Shneiderman은 1973년 이 다이어그램을 구조적 프로그래밍의 표기법으로 내놓았습니다("Flowchart techniques for structured programming"). 순차 · 선택 · 반복을 중첩된 상자로 그리고, 화살표도 goto도 없습니다. 지금은 주로 교육용 도구로 기억됩니다. 저는 덜 주목받는, 더 실용적인 성질을 말하고 싶습니다. 바로 크기입니다.
>
> goto를 빼면 두 표기법의 표현력은 같습니다. 한쪽이 보여 줄 수 있는 것은 다른 쪽도 보여 줄 수 있습니다. 다른 것은 필요한 지면입니다. 같은 알고리즘을 같은 축척으로 두 가지로 그려 보니, NS 다이어그램은 대개 플로차트 공간의 3분의 1에서 절반이면 됐습니다.
>
> - 병합 정렬과 다익스트라 최단 경로: 반복마다 되돌아가는 선, if마다 합쳐지는 점이 필요해지면 플로차트가 넓게 퍼집니다.
> - 작은 자판기(이벤트 핸들러 둘과 메서드 하나): NS 다이어그램의 화살표 0개, 플로차트 41개.
> - Raft 합의 알고리즘, 프로시저 열 개: 화살표 0개 대 116개.
>
> 이것이 교실 밖에서 왜 중요할까요? 20여 년 전 저는 퇴직연금 시스템의 야간 배치를 넘겨받았습니다. 가장 큰 것은 8,000줄 가까이 됐고 중첩이 아주 깊었습니다. 플로차트로는 결코 한눈에 들어오지 않았을 겁니다. NS 다이어그램으로 그려 뽑아 보니 처음으로 프로그램 전체를 한 번에 볼 수 있었고, 중첩을 풀 수 있는 곳도 함께 보였습니다. 그런 코드를 차라리 재작성하겠다 해도, 먼저 이해해야 합니다.
>
> 나란히 놓은 그림이 든 글 전체: (Medium 주소)
>
> 밝혀 둘 것: 저는 NS 다이어그램을 그리는 데 쓴 무료 오픈 소스(Apache-2.0) 브라우저 편집기 AriadneNSD를 만든 사람입니다. 글의 NS 다이어그램은 모두 그 편집기에서 열립니다. 글은 한국어로 썼고, 영어 번역에 AI의 도움을 받았습니다.
>
> 여기 아직 쓰시는 분이 있나요? 독일의 컴퓨터 과학 수업에서는 Struktogramm이라는 이름으로 흔히 씁니다. 그리고 크기 논거가 실제 코드에서도 통한다고 보시나요?
>
> (참고: 끝의 질문은 댓글을 청하는 Reddit의 흔한 마무리. 독일 이야기는 NS 다이어그램이 아직 쓰인다는 근거이자 이야깃거리)

**올리는 순서:** ① `https://old.reddit.com/r/compsci/about/rules`에서 규칙이 2026-12-05와 같은지 봄 ② Create Post → **Text**, 위 제목 · 본문을 붙임(flair를 요구하면 가장 가까운 것) ③ 로그아웃한 창(시크릿 창)에서 글이 보이는지 확인. 안 보이면 다시 올리지 않고 "Message the mods" ④ 2 ~ 3시간은 댓글에 답함. 다른 서브레딧은 며칠 띄워서

## 초안 4: LinkedIn

(만든 과정을 앞세움, 한국어 위 · 영어 아래. 3,000자 안. 숫자는 2026-11-22 기준. "해 보며 배운 것"은 Claude가 기록에서 고른 것이라 메인테이너의 말로 고쳐 쓰기)

**붙일 동영상:** 빈 문서에서 힙 정렬을 키보드로 만드는 49초짜리 동영상(반복문을 먼저 만들고, 같은 로직을 새 Method로 뺌. 복사 · 붙여넣기 · 감싸기 없음) `diary/assets/2026-11-22-linkedin-heap-sort.mp4`(1080×1080, MP4, 누른 키를 오른쪽 아래에 보임, 접기 영역 없음). 미리보기 그림이 필요하면 완성 화면 `diary/assets/2026-11-22-linkedin-heap-sort-final.png`. 다시 뽑기: `src/apps/web/promo/record.mjs`

**붙여넣을 때:** LinkedIn은 붙여넣은 글의 빈 줄을 지운다. 빈 줄마다 보이지 않는 글자 `U+2800`(⠀)을 하나 넣은 본문을 붙인다(2026-11-22에 이렇게 고침). 그래도 사라지면 `Ctrl`+`Shift`+`V`나 수정 창에서 `Enter`를 직접

**본문:**

AriadneNSD: 알고리즘을 NS 차트(Nassi–Shneiderman Diagram)로 그리는 웹 편집기입니다. NS 차트는 플로우차트와 같은 로직을 훨씬 적은 지면에 담지만, 손으로 그리려면 줄을 맞추고 지우기를 되풀이해야 해서 복잡한 로직은 그리기 어려웠습니다. AriadneNSD에서는 복잡한 알고리즘도 화면에 보이는 그대로(WYSIWYG) NS 차트로 쉽게 그릴 수 있습니다.  
⠀  
저장 형식인 .ns.svg는 다이어그램 구조를 메타데이터로 담은 SVG 파일입니다. README 같은 Markdown 문서에 넣으면 그림으로 보이고, AriadneNSD 편집기로 열면 다시 편집할 수 있습니다.  
⠀  
빈 저장소에서 시작해 6주 반 동안 58번의 세션을 거쳤습니다.  
• 코드보다 먼저 요구사항과 아키텍처를 정의했습니다  
• 결정은 ADR(아키텍처) 40건 · DR(그 밖) 22건으로 기록했습니다  
• Claude의 말로만 판단하기 어려운 것은 시안을 그리도록 하였습니다(70여 개)  
• 테스트는 단위 · 통합 1,685개, E2E 83개입니다  
⠀  
해 보며 배운 것  
• Claude에게 많이 맡길수록 문서가 더 중요해졌습니다. 세션 사이에 기억이 없는 Claude가 어제 하던 일을 이어 갈 수 있었던 것은 문서 덕분이었습니다.  
• 저는 무엇을 왜 만들지를 정하고, 구현과 검사는 Claude 에이전트들이 병렬로 맡았습니다.  
• Claude와의 협업은 예전에 인도 GDC(Global Delivery Center)와 함께 프로젝트를 성공적으로 이끌었던 경험과 닮았습니다. 지금까지 저의 결론은, GDC와 협업하는 것과 AI를 활용하는 것은 근본적으로 같은 원리라는 것입니다.  
⠀  
요구사항, 설계 문서, 결정 기록, 세션 기록까지 모두 공개되어 있습니다. AI와 함께 제품을 만드는 과정이 궁금한 분께 참고가 되면 좋겠습니다. 링크는 첫 댓글에 있습니다.  
⠀  
―  
⠀  
AriadneNSD is a web editor for Nassi–Shneiderman diagrams (structograms). An NS chart shows the same logic as a flowchart in far less space, but drawing one by hand meant lining things up and erasing again and again, so complex logic was hard to draw. With AriadneNSD you can easily draw NS charts of even complex algorithms, WYSIWYG.  
⠀  
The saved .ns.svg file is an SVG that carries the diagram structure as metadata. It shows up as a picture in any Markdown document such as a README, and the editor can open it again for editing.  
⠀  
It took six and a half weeks and 58 sessions, starting from an empty repository.  
• I defined the requirements and architecture before writing code  
• Decisions are recorded as 40 ADRs (architecture) and 22 DRs (everything else)  
• When Claude's words alone weren't enough to judge, I had it draw a mockup (about 70 of them)  
• 1,685 unit and integration tests, 83 end-to-end tests  
⠀  
What I learned  
• The more I handed to Claude, the more the documents mattered. Claude has no memory between sessions; the docs are what let it pick up yesterday's work.  
• I decided what to build and why; Claude agents did the implementation and checks in parallel.  
• Working with Claude felt much like a project I once led successfully with a Global Delivery Center (GDC) in India. My conclusion so far: working with a GDC and working with AI rest on the same principles.  
⠀  
The requirements, design docs, decision records and session logs are all public (in Korean). I hope it helps anyone curious about building a product together with AI. Links in the first comment.  
⠀  
#NassiShneiderman #NSDiagram #Structogram #NS차트 #Algorithms #ClaudeCode #SoftwareArchitecture #SideProject

> [!note]- 한국어 번역
> AriadneNSD는 Nassi–Shneiderman 다이어그램(structogram)을 그리는 웹 편집기입니다. NS 차트는 플로우차트와 같은 로직을 훨씬 적은 지면에 보여 주지만, 손으로 그리려면 줄을 맞추고 지우기를 되풀이해야 해서 복잡한 로직은 그리기 어려웠습니다. AriadneNSD로는 복잡한 알고리즘도 NS 차트로 WYSIWYG하게 쉽게 그릴 수 있습니다.
>
> 저장한 .ns.svg 파일은 다이어그램 구조를 메타데이터로 담은 SVG입니다. README 같은 어느 Markdown 문서에서나 그림으로 보이고, 편집기로 다시 열어 편집할 수 있습니다.
>
> 빈 저장소에서 시작해 6주 반, 58번의 세션이 걸렸습니다.
> - 코드를 쓰기 전에 요구사항과 아키텍처를 정의했습니다
> - 결정은 ADR(아키텍처) 40건 · DR(그 밖) 22건으로 기록되어 있습니다
> - Claude의 말만으로 판단하기 어려울 때는 시안을 그리게 했습니다(70개쯤)
> - 단위 · 통합 테스트 1,685개, E2E 테스트 83개
>
> 배운 것
> - Claude에게 많이 맡길수록 문서가 더 중요해졌습니다. Claude는 세션 사이에 기억이 없고, 어제 하던 일을 이어 가게 해 주는 것은 문서입니다.
> - 저는 무엇을 왜 만들지 정했고, 구현과 검사는 Claude 에이전트들이 병렬로 했습니다.
> - Claude와의 협업은 예전에 인도의 Global Delivery Center(GDC)와 함께 성공적으로 이끌었던 프로젝트와 많이 닮았습니다. 지금까지의 결론: GDC와 일하는 것과 AI와 일하는 것은 같은 원리 위에 있습니다.
>
> 요구사항, 설계 문서, 결정 기록, 세션 기록이 모두 공개되어 있습니다(한국어). AI와 함께 제품을 만드는 일이 궁금한 분께 도움이 되면 좋겠습니다. 링크는 첫 댓글에.
>
> #NassiShneiderman #NSDiagram #Structogram #NS차트 #Algorithms #ClaudeCode #SoftwareArchitecture #SideProject
>
> (참고: 위 한국어 본문을 영어로 옮긴 것이라 뜻은 같음. "Links in the first comment"는 LinkedIn이 링크 든 글의 노출을 줄여 링크를 첫 댓글에 두는 관례)

**첫 댓글:**

- GitHub: https://github.com/reddiana/AriadneNSD
- 앱 · App: https://ariadnensd.com/
- 알고리즘 갤러리 · Algorithm gallery: https://ariadnensd.com/gallery/
- 소개와 만든 과정 · About (Korean): https://ariadnensd.com/about

## 초안 7: 목록 사이트

글을 올려 사람을 모으는 대신, 사람들이 도구를 찾을 때 보는 목록에 한 줄을 더합니다. 하루 만에 몰려오지는 않지만 몇 달 · 몇 년 동안 검색으로 찾아옵니다. 2026-12-10 Claude가 각 곳의 규칙과 최근 활동을 읽고 골랐습니다(가입 · 등록 · PR은 하지 않음).

지킬 것(비난받지 않으려면):

- 한 곳에 한 번. 관련 없는 목록 여러 곳에 같은 PR을 뿌리지 않는다.
- 만든 사람이라고 밝힌다. 좋아요 · 추천을 부탁하거나 대가를 걸지 않는다.
- 경쟁 도구(Structorizer, Struktog, VisuStruct)를 깎아내리지 않는다. 과장("최고의 …")하지 않는다.
- 거절되거나 답이 없으면 그대로 둔다. 다시 조르지 않는다.

### AlternativeTo

"이 프로그램 대신 쓸 만한 것"을 모은 사이트. [Structorizer 페이지](https://alternativeto.net/software/structorizer/)의 대안은 VisuStruct 하나뿐이다. VisuStruct(MIT, 브라우저)는 2026-05에 만든 사람(Holger Sebastiao)이 직접 등록하고 자기 앱을 Structorizer · Flowgorithm · RAPTOR의 대안으로 이었다. 우리도 같은 길로 간다.

규칙(2026-12-10 [FAQ](https://alternativeto.net/faq/) · [Developers](https://alternativeto.net/developers/)를 에이전트가 읽음):

- 만든 사람이 직접 올려도 됨("You can add it yourself"). 가입하고 메일을 확인해야 등록할 수 있음.
- 등록하면 관리자 검토 대기열로 감. 대기열이 수천 개라 언제 볼지 약속하지 않고, 많이 거절함. 돈을 내면 순서만 앞당김(승인은 아님). 우리는 내지 않는다.
- 설명은 영어만. 설명 안에 링크 · 메일 주소를 넣지 않음(링크는 따로 칸이 있음).
- 거절되는 것: 출시 전 · 초대제 베타, "단순한 온라인 도구"(PDF 변환기 · 계산기 같은 것), LLM을 감싼 것, 프로필로 광고하는 것.
- 대안 잇기: 앱 페이지의 "Contribute to this page › Suggest Alternatives". 관리자가 승인하고, 사용자가 "Good Alternative?"에 투표한다.
- 개발자 권한(검토 없이 고침)은 앱이 승인된 뒤, 앱 도메인의 메일(`…@ariadnensd.com`)로 신청. 지금은 필요 없음.

할 일:

1. 가입하고 메일 확인. 계정은 git에서 빠진 `bureau/private/accounts.md`에 적는다.
2. 오른쪽 위 메뉴의 "Suggest new application"으로 아래 내용을 넣어 등록.
3. 승인되면 Structorizer · VisuStruct · Flowgorithm 페이지에서 "Suggest Alternatives"로 AriadneNSD를 잇는다. 아래 "올린 기록"에 한 줄.

**등록 양식에 넣을 것**

| 칸 | 넣을 것 |
| --- | --- |
| Name | AriadneNSD |
| Official website | https://ariadnensd.com/ |
| Source code | https://github.com/reddiana/AriadneNSD |
| Platforms | Online (Web). Obsidian 플러그인은 아직 BRAT 베타라 넣지 않음 |
| License | Free, Open Source (Apache-2.0) |
| Categories | Education & Reference, Development |
| Tags | nassi-shneiderman-diagram, structogram-editor, diagram-editor, algorithm, educational-tool, flowchart |
| Icon | 로고(정사각 SVG 또는 280×280 이상 PNG, 배경 투명) |
| Screenshots | 편집기에서 Dijkstra를 연 화면, 갤러리 화면 |
| Alternative to | Structorizer, VisuStruct, Flowgorithm |

**짧은 설명** (한 줄)

> Free, open-source Nassi–Shneiderman diagram (structogram) editor that runs in the browser, with no installation and no sign-up.

**설명**

> AriadneNSD is an editor for Nassi–Shneiderman diagrams (NS diagrams, structograms, DIN 66261). You draw by structural editing: select blocks and wrap them in a loop or a branch, and the layout adjusts itself.
>
> - Runs in the browser with no installation and no account. Diagrams are saved as files on your own computer, not uploaded.
> - The saved file (.ns.svg) is a plain SVG, so it shows as a picture anywhere and opens again in the editor.
> - Opens Structorizer files (.nsd) and exports to them.
> - Exports PNG and PDF, and makes share links that open the diagram in view mode.
> - English, Korean and German interface.
> - An algorithm gallery with 23 well-known algorithms drawn as NS diagrams, each opening in the editor.
> - A free Claude skill that draws a diagram from code.
>
> The web version is in beta. An Obsidian plugin is in beta as well.

(한국어 대역: 브라우저에서 설치 · 가입 없이 쓰는 무료 오픈 소스 NS 차트 편집기. 블록을 골라 반복 · 분기로 감싸면 배치가 저절로 맞음. 파일은 내 컴퓨터에 저장, 올리지 않음. `.ns.svg`는 어디서나 그림으로 보이고 편집기에서 다시 열림. Structorizer 파일을 열고 내보냄. PNG · PDF · 공유 링크. 영어 · 한국어 · 독일어 화면. 알고리즘 23개 갤러리. 코드를 그려 주는 무료 Claude 스킬. 웹은 베타, Obsidian 플러그인도 베타.)

### GitHub awesome 목록

GitHub의 "awesome-○○" 저장소는 한 주제의 좋은 자료를 사람이 골라 README 한 장에 모은 목록이다. PR로 한 줄을 더하고 관리자가 받거나 거절한다.

한국 개발자는 NS 차트에 관심이 없다(2026-12-10 메인테이너). 그래서 한국어권 목록은 보지 않고, NS 차트를 실제로 쓰는 독일어권 교사의 목록을 고른다.

2026-12-10에 본 후보:

| 목록 | 별 | 활동 | 판단 |
| --- | --- | --- | --- |
| [jneug/awesome-informatik-tools](https://github.com/jneug/awesome-informatik-tools) | 17 | 마지막 PR 반영 2022, 관리자의 커밋 2025-07. 바깥 PR 둘(2026)은 열린 채 | **고름.** 독일 정보 수업 도구 목록이고, "Algorithmen" 절에 Structorizer · Struktog가 이미 있음. 관리자 Jonas Neugebauer는 정보 교사로 보임(확인 못 함). 별이 적어 그 자체로 오는 사람은 적지만, 관리자에게 알려지는 것이 더 큼 |
| [shubhamgrg04/awesome-diagramming](https://github.com/shubhamgrg04/awesome-diagramming) | 3,291 | 마지막 반영 2024-08. 2026-11 ~ 12의 PR이 쌓여만 있음 | 뺌. 관리자가 쉬고 있어 PR이 보이지 않음 |
| [tayllan/awesome-algorithms](https://github.com/tayllan/awesome-algorithms) | 25,683 | 고친 링크만 받고 추가 PR은 닫힘 | 뺌 |
| [gaerae/awesome-algorithms-education](https://github.com/gaerae/awesome-algorithms-education) | 917 | 2026-10 관리자가 정리. 바깥 PR은 대부분 열린 채 | 뺌. 독자가 주로 한국 개발자 |
| [zamansky/awesome-cs-education](https://github.com/zamansky/awesome-cs-education) | 126 | 2021년에 멈춤 | 뺌 |

jneug의 기여 안내([Beitragen.md](https://github.com/jneug/awesome-informatik-tools/blob/master/Beitragen.md)): PR, 또는 GitHub 계정이 없으면 정해진 양식의 메일. 형식은 목록의 다른 줄처럼 `- **[Name](URL)** - Beschreibung.` 자리는 "Algorithmen" 절의 Struktog 다음.

PR을 고른다(관리자가 메일보다 공개된 PR을 보기 쉽고, 우리 저장소 주소가 남음). 2026년 바깥 PR 둘이 답 없이 열려 있어 받아 줄지는 알 수 없다.

**README.md에 더할 줄**

```markdown
- **[AriadneNSD](https://ariadnensd.com/)** - Kostenloser Struktogrammeditor im Browser (angelehnt an DIN 66261), ohne Installation und ohne Anmeldung. Struktogramme bleiben als Dateien auf dem eigenen Rechner, Export als PNG und PDF, Freigabelinks für die Klasse, öffnet und speichert Structorizer-Dateien (.nsd). Deutsche Oberfläche und eine [Galerie](https://ariadnensd.com/gallery/de/) mit bekannten Algorithmen. Freie Software: https://github.com/reddiana/AriadneNSD
```

(한국어 대역: 브라우저에서 쓰는 무료 Struktogramm 편집기(DIN 66261을 따름), 설치 · 가입 없음. 파일은 내 컴퓨터에, PNG · PDF 내보내기, 반에 보낼 공유 링크, Structorizer 파일을 열고 저장. 독일어 화면과 알려진 알고리즘의 갤러리. 자유 소프트웨어: 저장소 주소. 끝의 "Freie Software: …"는 Struktog 줄과 같은 꼴.)

**PR 제목:** AriadneNSD unter Algorithmen ergänzen (Algorithmen 절에 AriadneNSD를 더함)

**PR 본문**

> Hallo,
>
> dieser PR ergänzt AriadneNSD unter „Algorithmen“, direkt nach Struktog. AriadneNSD ist ein kostenloser Open-Source-Struktogrammeditor (Apache-2.0), der ohne Installation und Anmeldung im Browser läuft und Structorizer-Dateien öffnen und speichern kann. Die Oberfläche gibt es auf Deutsch.
>
> Offenlegung: Ich habe AriadneNSD selbst entwickelt. Die deutschen Texte wurden mit einer KI übersetzt. Wenn der Eintrag nicht in die Liste passt, schließen Sie den PR gerne.
>
> Viele Grüße

(한국어 대역: 안녕하세요. 이 PR은 "Algorithmen"의 Struktog 바로 다음에 AriadneNSD를 더합니다. 설치 · 가입 없이 브라우저에서 도는 무료 오픈 소스(Apache-2.0) Struktogramm 편집기이고, Structorizer 파일을 열고 저장합니다. 독일어 화면이 있습니다. 밝힘: 제가 만들었고, 독일어는 AI로 옮겼습니다. 목록에 맞지 않으면 닫아 주세요. 존칭 Sie는 [[#메일: 메일링 리스트 운영자 · GI 주별 모임 · ZUM]]과 같게.)

PR은 메인테이너의 GitHub 계정으로 저장소를 fork해 README.md를 고치고 연다. 원하면 Claude가 fork · 커밋 · PR 만들기까지 `gh`로 하고, 열기 전에 메인테이너가 확인한다.

## 초안 8: inf-schule 의견 양식

[inf-schule.de](https://www.inf-schule.de/)는 라인란트팔츠 주 교사 연수원(PL)과 RPTU가 만드는 정보 교재(교사 · 학생용)다. [Software-Werkzeuge](https://www.inf-schule.de/infschule/softwarewerkzeuge)(소프트웨어 도구) 페이지는 "여기 교재에서 쓰는 도구"를 소개하는 목록이고, Struktogramm 도구는 Structorizer · Struktog 둘이다(2026-12-12 Claude가 페이지를 읽어 확인). 교재가 쓰는 도구의 목록이라 바로 더해 주리라 기대하지 않고, 교재를 만드는 사람에게 알리고 의견을 청하는 글로 쓴다.

보내는 곳: 그 페이지 아래의 "Rückmeldung geben"(의견 보내기). 칸은 Name · E-Mail · Seite · Rückmeldung 넷이고 모두 채워야 한다(Seite에는 `infschule/softwarewerkzeuge`가 미리 들어 있음). 존칭 Sie는 [[#메일: 메일링 리스트 운영자 · GI 주별 모임 · ZUM]]과 같게. 학교 컴퓨터 · 설치 금지는 사용법 꼭지 안 [[#사용법 꼭지 안: 수업에서 쓰기 (Im Unterricht)]]과 같은 말이고, 태블릿에서 되는지는 확인하지 않아 넣지 않았다.

| 칸 | 넣을 것 |
| --- | --- |
| Name | Seil Suh |
| E-Mail | report@ariadnensd.com |
| Seite | `infschule/softwarewerkzeuge` (그대로) |

**Rückmeldung**

| 보낼 글 | 한국어 대역 |
| --- | --- |
| Guten Tag, | 안녕하십니까. |
| auf dieser Seite stellen Sie Structorizer und Struktog als Werkzeuge für Struktogramme vor. Ich möchte Ihnen ein weiteres kostenloses Werkzeug vorstellen, das ich selbst entwickelt habe: AriadneNSD (https://ariadnensd.com/), ein Struktogrammeditor angelehnt an DIN 66261. | 이 페이지는 Struktogramm 도구로 Structorizer와 Struktog를 소개합니다. 제가 직접 만든 무료 도구 하나를 더 알려 드리고 싶습니다. DIN 66261을 참고한 Struktogramm 편집기 AriadneNSD입니다. |
| – läuft im Browser ohne Installation und ohne Anmeldung, also auch auf Schulrechnern, auf denen nichts installiert werden darf<br>– die Diagramme bleiben auf dem eigenen Rechner (kein Upload)<br>– öffnet Structorizer-Dateien (.nsd) und speichert sie wieder als .nsd, vorhandenes Material bleibt also nutzbar<br>– Export als PNG und PDF für Arbeitsblätter, Freigabelinks für Schülerinnen und Schüler<br>– deutsche Oberfläche und Anleitung: https://ariadnensd.com/manual/de/<br>– Open Source (Apache-2.0): https://github.com/reddiana/AriadneNSD | – 설치 · 가입 없이 브라우저에서 돌아, 아무것도 설치할 수 없는 학교 컴퓨터에서도 씀<br>– 다이어그램은 자기 컴퓨터에 남음(업로드 없음)<br>– Structorizer 파일(.nsd)을 열고 다시 .nsd로 저장하므로, 있던 자료를 그대로 씀<br>– 학습지용 PNG · PDF 내보내기, 학생에게 보낼 공유 링크<br>– 독일어 화면과 사용법<br>– 오픈 소스(Apache-2.0) |
| Falls es zu Ihren Materialien passt, freue ich mich über eine Erwähnung – ebenso über jede Rückmeldung aus dem Unterricht. Die deutschen Texte wurden mit einer KI übersetzt; für Hinweise auf Fehler bin ich dankbar. | 교재에 맞는다면 소개해 주시면 기쁘겠고, 수업에서 써 보신 의견도 똑같이 반갑습니다. 독일어 문구는 AI로 옮겼기 때문에, 틀린 곳을 알려 주시면 감사하겠습니다. |
| Mit freundlichen Grüßen<br>Seil Suh | 감사합니다. 서세일 |

보낸 뒤 "올린 기록"에 한 줄. 답이 없으면 다시 보내지 않는다.

## 교사

메인테이너: "AriadneNSD가 교사들이 좋아할 것 같아요."(2026-11-27). 웹 검색으로 찾은 것이고, 채널에 가입 · 게시는 하지 않았습니다.

### 어디의 교사가 NS 차트를 쓰나

| 지역 | 수업에서 NS 차트 | 근거 |
| --- | --- | --- |
| 독일 · 오스트리아 · 스위스 | 쓴다. Struktogramm(DIN 66261)은 김나지움 정보 수업의 표준 도구 | 학교 학습지와 주(州)의 Abitur 자료([바이에른 2024](https://www.isb.bayern.de/fileadmin/user_upload/Gymnasium/Leistungserhebungen/Abiturpruefung/Informatik/Informatik_2024_A.pdf), [베를린의 학교 자료](https://www.siemens-gymnasium-berlin.de/sites/default/files/Artikel_oeffentlich/10_nur-stuktogramme-v26.pdf)), 대학 정보교육과의 수업용 편집기([TU Dresden Stuktog](https://tu-dresden.de/ing/informatik/smt/ddi/die-professur/news/neues-release-des-stuktog-struktogrammeditors)), 브라우저 편집기([ZAP, DIN 66261](https://zap-hosting.com/en/tools/developer-tools/structogram-editor)) |
| 한국 | 알고리즘 표현은 가르친다. NS 차트가 교과서에 얼마나 나오는지는 확인하지 못함 | 2022 개정 정보과의 "알고리즘과 프로그래밍" 영역([연구](https://koreascience.or.kr/article/JAKO202415036521152.pdf)). 순서도 · 의사코드 연구는 많음 |
| 영미권 | 거의 쓰지 않는다. 순서도 · 의사코드 중심 | 영국 GCSE · [NCCE 연수](https://teachcomputing.org/courses/cp420). 비슷한 도구는 Flowgorithm · Think2Code |

독일어권이 가장 맞습니다. 다만 화면과 그림 글자가 독일어여야 하고 DIN 66261 표기와 맞는지 봐야 합니다(지금 화면은 영어 · 한국어).

### 채널 후보

- 한국 중등 정보 교사: 시 · 도 교육청의 SW · AI 교육 연구회, 정보 교사 페이스북 그룹, 에듀넷 · 쌤동네 같은 자료 공유, 한국정보교육학회(KAIE) · 한국컴퓨터교육학회(KACE) 학술대회의 데모 · 포스터. 정보 교과 교사만의 커뮤니티는 검색으로 확인하지 못해 교사에게 물어봐야 함
- 한국 초등 교사: [인디스쿨](https://ko.wikipedia.org/wiki/%EC%9D%B8%EB%94%94%EC%8A%A4%EC%BF%A8)이 가장 크지만 초등 교사 인증이 필요하고, 초등은 블록 코딩 중심이라 맞지 않음
- 독일어권: ZUM(Zentrale für Unterrichtsmedien)의 위키 · 포럼 · [학습지](https://unterrichten.zum.de/images/f/fc/Aufgabenblatt_Basic_Struktogramm.pdf), 대학 정보교육과의 수업 도구 목록([Duisburg-Essen DDI](https://ddi.informatik.uni-due.de/en/schools-practice/links/media-for-the-informatics-classroom)), GI의 학교 정보교육 분과(IBBS), 학회 INFOS
- 영미권: [CSTA 커뮤니티](https://csteachers.org/), [Code.org 교사 포럼](https://forum.code.org/). NS 차트를 쓰지 않아 뒤로

### 차례 (Claude의 추천)

1. ~~한국 정보 교사 한두 명에게 먼저 써 보게 한다~~ → 메인테이너 주변에 써 봐 줄 정보 교사가 없다(2026-12-04, outbox의 답). 그래서 아는 교사를 거치지 않고 아래 2번의 꼭지부터 만들어 채널에 바로 올린다. 학습지 그림, 학생에게 보낼 링크, 시험 문제 만들기 가운데 무엇을 원하는지는 올린 글의 반응에서 듣는다
2. 사용법에 "수업에서 쓰기" 꼭지: PNG · PDF로 학습지, 공유 링크 · 보기 모드로 학생에게, 갤러리의 예제 22개. 가입 · 설치 없이 무료라는 것을 앞세움 → 안: [[#사용법 꼭지 안: 수업에서 쓰기 (Im Unterricht)]]
3. 그 꼭지를 들고 한국 채널(연구회 · 페이스북 그룹 · 학회)로
4. 독일어권: 독일어 화면 · 그림 글자 · 사용법 · 갤러리가 들어감(2026-11-28) → [[01-requirements#^r-nfr|R-NFR-04]]. 채널마다 올리는 법과 순서는 아래 [[#독일어권: 채널마다 올리는 법]]

### 독일어권: 채널마다 올리는 법

2026-11-29에 Sonnet 에이전트 둘이 웹 검색과 각 곳의 안내 페이지를 읽어 적었습니다(가입 · 게시 · 연락은 하지 않음). "확인 못 함"은 페이지를 열지 못했거나 근거를 찾지 못한 것이라 올리기 전에 직접 봅니다.

| 곳 | 계정 · 가입 | 홍보 글 | 말 · 알맞은 형식 | 메모 |
| --- | --- | --- | --- | --- |
| Mastodon [bildung.social](https://bildung.social/about) + `#FediLZ` | 가입은 관리자 승인제이고 가입 사유를 꼭 적어야 함(사용자 약 3,400명, 독일어. 2026-11-29 서버 API로 확인). 사유는 [[#초안 6: 독일어권 교사]]의 Mastodon 절. 승인까지 걸리는 시간은 확인 못 함. 다른 서버(mastodon.social 등)의 계정으로도 `#FediLZ`를 달 수 있음 | 서버 규칙 6개(민감 미디어 표시, 차별 · 폭력 · 괴롭힘 · 불법 · 허위 정보 금지)에 자기 홍보 금지는 없음 | 독일어, 500자. 새 사람은 `#neuhier`로 자기소개하고 프로필을 채운 뒤 다른 교사를 팔로우하며 대화함([안내](https://alwaysbeta.de/2024/12/15/online-vernetzung-fuer-lehrkraefte/)). 그림에는 대체 텍스트 | `#FediLZ`(Fediverse-Lehrerzimmer)는 교사가 도구 팁 · 자료를 나누는 해시태그([bpb](https://www.bpb.de/lernen/digitale-bildung/werkstatt/576352/das-fediverse-als-raum-politischer-bildung/)). 교사 계정 61개의 [스타터팩 "Bildung"](https://fedidevs.com/s/MTIw/)(만든 사람 @ralfa@bildung.social)에 정보 교사 계정이 여럿 있음. Struktogramm 편집기 struktog를 만든 @openpatch도 `#FediLZ #informatik`로 글을 씀 |
| Bluesky `#blueLZ` | 가입 자유. 로그아웃 상태에서는 검색이 막힘 | 규칙 없음 | 독일어, 300자 | 2026-12-06 로그인해 봄: `#twlz`(Twitter 시절의 "Twitterlehrerzimmer")는 물리 실험 계정 하나만 쓰고, 교사들은 `#blueLZ`에 날마다 씀. 수업 도구 소개(ZUM, schnipp, 미디어센터의 웹앱)도 반응을 받음. `#Informatikunterricht`에는 GI · 정보 교사 몇 명, 몇 주에 한 글. "NS 차트가 아직 쓰이나" 묻는 글(2025-11, @stiefkind.bsky.social, [Struktogramm 검색](https://bsky.app/search?q=Struktogramm))이 있음 |
| 대학 정보교육과의 메일링 리스트: [FAU Erlangen](https://www.ddi.tf.fau.de/schule/mailingliste-fuer-informatiklehrkraefte) · [RWTH Aachen Lehrerforum](https://lists.rwth-aachen.de/mailman3/lists/lehrerforum.lists.rwth-aachen.de) · TUM(바이에른, [ILTB](https://www.edu.sot.tum.de/fileadmin/w00bed/ddi/ILTB24/DDI-TUM_ILTB.pdf)) | 구독은 열려 있음. 누가 글을 쓸 수 있는지는 확인 못 함(FAU 페이지는 봇 차단) | 대개 대학이 연수 · 자료 소식을 보내는 뉴스레터. 바깥 도구의 소개는 운영자에게 먼저 물음 | 독일어 메일, 존칭(Sie). 짧게 | 직접 올리지 않고 운영자에게 "한 줄 소개해 줄 수 있나"를 묻는 메일 → [[#초안 6: 독일어권 교사]] |
| GI의 학교 정보교육 분과 [FA IBS](https://fa-ibs.gi.de/)와 [주별 모임](https://fa-ibs.gi.de/fachausschuss/landesfachgruppen) | 회원이 아니어도 [연락 양식](https://fa-ibs.gi.de/kontakt) · 각 모임의 대표 메일 | 받는지 확인 못 함. PDF 뉴스레터를 내는 모임이 있음(예: [작센 IBiSax](https://fg-ibisax.gi.de/fileadmin/FG/IBISATH/user_upload/News_25November.pdf)) | 독일어 메일, 존칭 | 바이에른 BIL(fg-bil.de, Abitur에 Struktogramm이 나옴) · 바덴뷔르템베르크 ILL-BW(ill-bw.de) · NRW IBN(fg-ibn.gi.de)부터. 뉴스레터에 한 줄을 부탁 |
| [INFOS 2027](https://infos.gi.de/2027/)(GI의 "정보와 학교" 학회) | 투고는 ConfTool | 형식 가운데 "Tool-Demonstration"(수업용 도구 시연, 2 ~ 3쪽)이 따로 있음 | 독일어, LNI 템플릿, 익명 심사, CC BY-SA 4.0 | 2027-09-29 ~ 10-01 기센(Justus-Liebig-Universität). 제목 · 초록 등록 2027-03-05, 원고 2027-03-12, 결과 2027-05-21. **저자 한 명이 현장에 가야 함.** 2026-11-29 메인테이너가 뺌. 문의 Matthias Wendlandt(mw@ifig.de) → [공모](https://infos.gi.de/2027/beitragsaufruf.html) |
| ZUM | [ZUM-Unterrichten 위키](https://unterrichten.zum.de/wiki/Kategorie:Informatik)는 가입하면 누구나 씀(CC BY-SA 4.0). 링크 디렉터리 [ZUM-Link](https://www.zum.de/link/)는 [연락](https://www.zum.de/portal/kontakt/)으로 제안 | 광고 규정은 확인 못 함. ZUM e.V.는 자원봉사 · 비영리 · 광고 없는 도구를 지향해 무료 · DSGVO와 맞음 | 독일어 | Struktogramm 도구 목록 페이지는 없음. [Algorithmus](https://unterrichten.zum.de/wiki/Algorithmus) 페이지는 편집이 보호됨. 우리가 위키에 도구 소개를 직접 쓰면 자기 홍보로 보일 수 있어, ZUM-Link 제안을 먼저 |
| 대학의 수업 도구 목록 | — | — | — | 앞서 적은 [Duisburg-Essen DDI](https://www.uni-due.de/informatik/ddi/digitale-angebote)의 목록은 새 주소로 옮기며 비어 있음("Informationen folgen…"). RWTH의 [Tools for Computer Science Classes](https://schuelerlabor.informatik.rwth-aachen.de/en/node/232)는 내용을 읽지 못함. 사용 사례가 쌓인 뒤 제안 |
| Discord [Limitless Learning Lounge](https://discord.com/servers/limitless-learning-lounge-1190809438064488498) | Discord 계정 | 확인 못 함 | 독일어 | 수학 · 정보 교사 약 2,000명. 활동량은 확인 못 함. 보조 |

알아 둘 것:

- 앱은 브라우저 언어가 독일어면 독일어 화면으로 열림(아니면 Datei › Einstellungen). 그래서 글의 링크는 `https://ariadnensd.com/` 하나로 되고, 사용법 · 갤러리는 `/manual/de/` · `/gallery/de/`.
- 오스트리아 · 스위스의 교사 채널(스위스 SVIA 등), Landesbildungsserver · inf-schule.de · LOG IN은 이번에 확인하지 못함.

### 독일어권 차례

메인테이너가 Claude의 추천대로 고름: Mastodon 먼저, 글은 반말 ihr/du(메일 · 사용법은 존칭 Sie), INFOS 2027은 하지 않음(현장에 갈 수 없음)(2026-11-29).

1. 지금: bildung.social 계정을 신청해 둔다(승인제). 프로필을 채우고 스타터팩 "Bildung"의 정보 교사 몇 명을 팔로우한다. 독일어 문구의 검증(본체가 agy에 맡김)이 끝나기를 기다린다.
2. Mastodon `#FediLZ`에 피드백 요청 글. 같은 날 Bluesky `#blueLZ`에 짧은 글(2026-12-06: Mastodon 승인을 기다리는 동안 Bluesky를 먼저). 받은 지적을 고친다 → [[#초안 6: 독일어권 교사]]
3. 고친 뒤 메일: FAU · RWTH · TUM 메일링 리스트의 운영자, GI 주별 모임(BIL · ILL-BW · IBN)에 "한 줄 소개"를 부탁. ZUM-Link에 제안.
4. 쓰는 교사가 생긴 뒤 대학의 도구 목록 · Landesbildungsserver.

### 경쟁 도구가 알려진 길

- [Structorizer](https://structorizer.fisch.lu)(Java 데스크톱, GPL-3.0, SourceForge 2009 → GitHub): 다운로드 포털([heise](https://www.heise.de/download/product/structorizer-57868), [GIGA](https://www.giga.de/downloads/artikel/struktogramm-editor-passendes-tool/)), LaTeX 패키지 struktex의 문서, 책([Springer](https://rd.springer.com/chapter/10.1007/978-3-030-11434-3_8))으로 알려짐. 교육청 서버 · 교과서의 추천은 찾지 못함. 오래 있었던 것이 가장 큰 힘으로 보임.
- [Stuktog](http://dditools.inf.tu-dresden.de/struktog/)(TU Dresden 정보교육과, 웹, 쿠키 · 추적 없음): 학과 뉴스([2023-05 v1.3.0](https://tu-dresden.de/ing/informatik/smt/ddi/die-professur/news/neues-release-des-stuktog-struktogrammeditors))로 알려짐. 우리와 내세우는 점(무료 · 웹 · 추적 없음)이 같아, 비교 질문에 답을 준비해 둔다.
- [openpatch/struktog](https://github.com/openpatch/struktog)(MIT): 만든 사람이 Mastodon `#FediLZ`에 직접 알림.
- 교훈: 다운로드 포털은 웹 앱에 맞지 않는다. 교사는 동료의 글(Fediverse)과 대학 정보교육과의 소식으로 도구를 만난다.

## 페이스북 그룹 후보

대상은 알고리즘에 관심 많은 사람이고, AI · Claude 스킬 쪽 그룹은 뺍니다(2026-11-22 메인테이너). 2026-11-22에 메인테이너의 Chrome으로 페이스북 그룹 검색과 각 그룹의 "정보" 탭을 읽어 적었습니다(가입 · 게시는 하지 않음).

- 한국어: "알고리즘", "백준", "코딩테스트", "자료구조", "프로그래밍 대회"로 찾아도 알고리즘 · PS 그룹은 나오지 않았습니다. 한국의 PS 사람들은 페이스북 밖에 있습니다(아래 표). 페이스북에서는 코딩을 배우는 사람이 많은 큰 그룹을 고릅니다.
- 영어: 알고리즘 · 경쟁 프로그래밍 그룹이 많지만 회원 수에 비해 조용한 곳이 많습니다. 지난달 글 수로 살아 있는지를 봅니다. 회원은 남아시아(방글라데시 · 인도) 학생이 많아 보입니다.

| 추천 | 그룹 | 말 | 회원 | 지난달 글 | 홍보 규칙 |
| --- | --- | --- | --- | --- | --- |
|  | [생활코딩](https://www.facebook.com/groups/codingeverybody/) | 한국어 | 11.7만 | 32 | 뺌: 게시글을 보면 알고리즘에 관심이 없어 보임(2026-12-02 메인테이너). 상업 홍보만 막음(유료 강의 · 도서 · 상업 앱). 메인테이너는 이미 가입함 |
|  | [[스터디 그룹] 혼자 공부하는 프로그래밍](https://www.facebook.com/groups/hongong/) | 한국어 | 6.1천 | 확인 못 함 | 확인 못 함 |
| ★ | [Data Structures and Algorithms](https://www.facebook.com/groups/190802016227153/) | 영어 | 1.4만 | 519 | 규칙 칸 없음. "개발자와 자료구조 · 알고리즘을 나누고 설명하는 곳". 가장 활발함 |
| ★ | [Competitive Programming-Problem Solving and Contest](https://www.facebook.com/groups/192542874718174/) | 영어 | 1.8만 | 332 | 친절 · 사생활 · 혐오 금지 등 일반 규칙(끝까지는 못 읽음) |
|  | [Competitive Programming Problems & Solutions](https://www.facebook.com/groups/985986314866721/) | 영어 | 6.3만 | 10 | 상업 광고 · 자기 홍보 금지. 올리려면 갤러리의 알고리즘 하나를 문제 풀이처럼 보여 주는 글로, 링크는 덧붙이는 정도 |
|  | [Leetcode Problem Solving Group](https://www.facebook.com/groups/913783172475942/) | 영어 | 1.3만 | 8 | 규칙 칸 없음 |
|  | [Algorithms & Data Structures](https://www.facebook.com/groups/algoandds/) | 영어 | 2.2천 | 0 | 활동이 없어 추천하지 않음. 2026-11-22에 올린 글이 관리자 승인을 기다림 → [[#올린 기록]] |
|  | Data Structures and Algorithms + LeetCode Problems for Beginners | 영어 | 확인 못 함 | 확인 못 함 | 후보 조사 뒤 메인테이너가 찾아 2026-11-22에 올림 → [[#올린 기록]] |
|  | Coding Questions | 영어 | 확인 못 함 | 확인 못 함 | 후보 조사 뒤 메인테이너가 찾아 2026-11-22에 올림. 관리자 승인을 기다림 → [[#올린 기록]] |

뺀 곳: [Data Structures and Algorithms Discussion](https://www.facebook.com/groups/datastructuresdiscussion/)(5.5만, 비공개, 지난달 글 0), 같은 이름의 작은 그룹들(글 0).

### 페이스북 밖의 PS · 알고리즘 독자

| 곳 | 말 | 메모 |
| --- | --- | --- |
| ~~[Codeforces 블로그](https://codeforces.com/recent-actions)~~ | 영어 | 뺌(2026-12-06, 메인테이너: "Codeforces는 뺍시다"). 새 계정은 블로그 글을 쓸 수 없고, rated 대회에 한 번 참가하거나 trusted user여야 함(가입 뒤 나온 안내). 글 하나를 위해 대회를 치르기에는 품이 많이 듦. 그 전에 적은 것: 누구나 블로그 글을 씀. 한국 PS 고수도 많음. 광고로 보이면 비추천(downvote)이 쌓이므로 "22개 알고리즘을 NS 차트로 그려 봄"처럼 그림을 앞세움. `codeforces.com/blog`는 이제 404이고, 글은 `/blog/entry/<번호>`, 새 글 목록은 첫 화면과 [Recent actions](https://codeforces.com/recent-actions)에 보임(2026-12-06 확인). 도구를 알리는 짧은 글도 좋은 반응을 받음: [Algillion 소개](https://codeforces.com/blog/entry/158900) +154 · 댓글 30(2026-12-06) |
| [PS 마이너 갤러리](https://gall.dcinside.com/mgallery/board/lists/?id=ps) | 한국어 | 익명이라 반응이 거침. 그림 몇 장을 보여 주고 의견을 묻는 글로 |
| Reddit r/algorithms · r/coolgithubprojects · r/compsci · r/leetcode · r/competitiveprogramming | 영어 | 앞의 셋은 순서를 정함, r/computerscience는 뺌 → [[#3. Reddit (r/algorithms · r/coolgithubprojects · r/compsci)]] |
| velog · 블로그 "NS 차트로 보는 KMP" 같은 글 | 한국어 | 검색으로 찾아오게 → [[#방향]] |

출처: [JihunDev/awesome-developer-community-in-korea](https://github.com/JihunDev/awesome-developer-community-in-korea), [bartkim0426/korea-dev-community](https://github.com/bartkim0426/korea-dev-community)(2018), [Codeforces: Facebook Group](https://codeforces.com/blog/entry/12999), [Codeforces: Competitive programming (mini)group](https://codeforces.com/blog/entry/11369), [daily.dev: Best Competitive Programming Communities](https://daily.dev/blog/best-competitive-programming-communities/)

## 초안 5: 페이스북 그룹

(메인테이너가 [[#초안 4: LinkedIn]]의 한국어 본문에서 발췌해 씀)

**올린 그룹:** 2026-11-22 밤에 영어판으로 세 곳(Algorithms & Data Structures · Data Structures and Algorithms + LeetCode Problems for Beginners · Coding Questions). 국문판은 올리지 않음. 때와 주소는 [[#올린 기록]]. 2026-12-13에 Medium 글 알림으로 세 곳(Data Structures and Algorithms + LeetCode Problems for Beginners · ★ Data Structures and Algorithms · ★ Competitive Programming-Problem Solving and Contest)에 올림. ★ 두 곳은 이때 가입함(공개 그룹이라 바로 가입되고 글도 승인 없이 공개됨). LeetCode Problems for Beginners도 가입이 풀려 있어 다시 가입함

**붙인 것:** 힙 정렬 동영상([[#초안 4: LinkedIn]]과 같은 것). Data Structures and Algorithms + LeetCode Problems for Beginners의 글에서 확인함. 승인 대기인 두 곳의 글은 열리지 않아 확인하지 못함

2026-12-12 확인(메인테이너 로그인, Claude의 브라우저): Algorithms & Data Structures · Coding Questions 두 곳의 글은 20일째 "대기 중"(내 대기 콘텐츠에 있음, Coding Questions의 처음 pending 주소는 이제 "이용할 수 없음"으로 열림). Data Structures and Algorithms + LeetCode의 글은 공감 1 · 댓글 0으로 그대로.

**본문:**
  - 영문:
AriadneNSD is a web editor for Nassi–Shneiderman diagrams (structograms). An NS diagram shows the same logic as a flowchart in far less space, but drawing one by hand meant lining things up and erasing again and again, so complex logic was hard to draw. With AriadneNSD you can easily draw NS charts of even complex algorithms, WYSIWYG.
⠀
The saved .ns.svg file is an SVG that carries the diagram structure as metadata. It shows up as a picture in any Markdown document such as a README, and the editor can open it again for editing.

App: https://ariadnensd.com/
Algorithm gallery: https://ariadnensd.com/gallery/

#NassiShneiderman #NSDiagram #Structogram 

> [!note]- 한국어 번역
> AriadneNSD는 Nassi–Shneiderman 다이어그램(structogram)을 그리는 웹 편집기입니다. NS 다이어그램은 플로우차트와 같은 로직을 훨씬 적은 지면에 보여 주지만, 손으로 그리려면 줄을 맞추고 지우기를 되풀이해야 해서 복잡한 로직은 그리기 어려웠습니다. AriadneNSD로는 복잡한 알고리즘도 NS 차트로 WYSIWYG하게 쉽게 그릴 수 있습니다.
>
> 저장한 .ns.svg 파일은 다이어그램 구조를 메타데이터로 담은 SVG입니다. README 같은 어느 Markdown 문서에서나 그림으로 보이고, 편집기로 다시 열어 편집할 수 있습니다.
>
> 앱: https://ariadnensd.com/
> 알고리즘 갤러리: https://ariadnensd.com/gallery/
>
> #NassiShneiderman #NSDiagram #Structogram

- 국문:
AriadneNSD: 알고리즘을 NS 차트(Nassi–Shneiderman Diagram)로 그리는 웹 편집기입니다. NS 차트는 플로우차트와 같은 로직을 훨씬 적은 지면에 담지만, 손으로 그리려면 줄을 맞추고 지우기를 되풀이해야 해서 복잡한 로직은 그리기 어려웠습니다. AriadneNSD에서는 복잡한 알고리즘도 화면에 보이는 그대로(WYSIWYG) NS 차트로 쉽게 그릴 수 있습니다.  
⠀  
저장 형식인 .ns.svg는 다이어그램 구조를 메타데이터로 담은 SVG 파일입니다. README 같은 Markdown 문서에 넣으면 그림으로 보이고, AriadneNSD 편집기로 열면 다시 편집할 수 있습니다.  

App: https://ariadnensd.com/
Algorithm gallery: https://ariadnensd.com/gallery/

#NassiShneiderman #NSDiagram #Structogram

## 초안 6: 독일어권 교사

(2026-11-29 Claude가 씀. 형식은 피드백 요청: "한국 개발자가 만들었고 독일어는 AI로 옮겼으니 틀린 곳을 알려 달라". 내세울 것은 설치 · 가입 없음, 데이터가 서버로 가지 않음(DSGVO), 무료, Claude 스킬. 독일어 문구는 올리기 전에 본체가 맡긴 독일어 검증을 한 번 더 거친다. 왼쪽이 올릴 글, 오른쪽이 한국어 대역)

### Mastodon (bildung.social, `#FediLZ`)

2026-12-06: bildung.social 신청은 메일이 하나도 오지 않아(비밀번호 재설정 메일도) 거절돼 지워진 것으로 보고, mastodon.social에 `@ariadnensd`로 다시 가입함(가입 사유 칸 없음, 메일 확인 뒤 스태프 검사 대기). `#FediLZ`는 서버와 상관없이 bildung.social 교사들에게도 닿는다. 아래 가입 사유는 bildung.social용으로 남겨 둔다.

2026-12-12: 메인테이너가 로그인해 봄. 로그인은 되지만 계정 설정 화면에 "가입 신청이 스태프의 검사를 위해 대기 중"(6일째). 승인 메일도 없음. 공개 API로는 계정이 조회되나(글 0, 소개 빈칸) 대기 중인 계정도 그렇게 보이므로 승인의 증거가 아니다. 다른 서버로 옮기지 않고 12-20까지 기다리기로 함(메인테이너). `#FediLZ`는 서버와 상관없이 닿으니 서두를 이득이 적다.

글 두 개를 스레드로 잇는다. 첫 글은 그림 없이 짧게, 둘째 글(첫 글에 답글)에 그림 한 장. 서버의 글자 제한은 500자(링크는 길이와 상관없이 23자로 셈)이고, 첫 글 454자 · 둘째 글 470자(문단 사이 빈 줄 포함, 2026-12-06 `.nsd`를 더해 다시 셈). 자기소개는 성이 드러나는 직업 이름(Softwareentwickler · -in) 대신 동사로 씀(2026-11-29, 메인테이너가 고름).

**가입 사유** (가입 양식의 사유 칸)

| 적을 글 | 한국어 대역 |
| --- | --- |
| Ich entwickle Software in Korea und habe einen kostenlosen, quelloffenen Struktogramm-Editor für den Informatikunterricht gebaut. Ich möchte mich mit Informatiklehrkräften austauschen und Rückmeldungen dazu sammeln. | 저는 한국에서 소프트웨어를 만들고, 정보 수업에 쓸 무료 오픈 소스 Struktogramm 편집기를 만들었습니다. 정보 교사들과 이야기를 나누고 의견을 받고 싶습니다. |

**프로필** (2026-12-06 Claude가 씀. 승인 뒤 Profil bearbeiten에서 넣음)

| 칸 | 넣을 글 | 한국어 대역 |
| --- | --- | --- |
| Biografie(소개) | Ich entwickle Software in Korea und baue gerade AriadneNSD, einen kostenlosen Open-Source-Struktogramm-Editor für den Browser – ohne Installation, ohne Anmeldung. Rückmeldungen aus dem Informatikunterricht sind sehr willkommen, gern auch zu meinem Deutsch. | 한국에서 소프트웨어를 만들고, 지금은 브라우저에서 쓰는 무료 오픈 소스 Struktogramm 편집기 AriadneNSD를 만들고 있습니다. 설치도 가입도 없습니다. 정보 수업에서 나온 의견을 무척 반깁니다. 제 독일어에 대한 지적도 좋습니다. |
| Zusatzfelder(추가 칸) 1 | Web · https://ariadnensd.com/ | |
| Zusatzfelder(추가 칸) 2 | Code · https://github.com/reddiana/AriadneNSD | |
| Hervorgehobene Hashtags(내세우는 해시태그) | #Informatik · #Struktogramm | |

**첫 글** (454자)

| 올릴 글 | 한국어 대역 |
| --- | --- |
| Hallo #FediLZ, ich bin #neuhier. Ich entwickle Software in Korea und habe AriadneNSD gebaut: einen kostenlosen Open-Source-Struktogramm-Editor für den Browser. Ohne Installation und Anmeldung – die Diagramme bleiben lokal und werden nicht hochgeladen. | 안녕하세요 #FediLZ, 처음 왔습니다(#neuhier). 저는 한국에서 소프트웨어를 만들고, AriadneNSD를 만들었습니다. 브라우저에서 쓰는 무료 오픈 소스 Struktogramm 편집기입니다. 설치도 가입도 없고, 다이어그램은 로컬에 남아 업로드되지 않습니다. |
| https://ariadnensd.com/ | |
| Die deutschen Texte hat eine KI übersetzt. Was klingt falsch oder ungewohnt? Und könntet ihr so etwas im Unterricht gebrauchen? | 독일어 문구는 AI가 옮겼습니다. 틀리거나 어색한 곳이 있나요? 그리고 수업에 쓸모가 있을까요? |
| #Informatik #Struktogramm #InformatikUnterricht | |

**둘째 글** (답글, 그림 한 장)

| 올릴 글 | 한국어 대역 |
| --- | --- |
| Was schon geht: Structorizer-Dateien (.nsd) öffnen und wieder als .nsd exportieren · Blöcke per Tastatur oder Maus einfügen und umschließen · Export als PNG, SVG oder PDF (auch für den Schwarzweißdruck) · Freigabelinks mit reinem Ansichtsmodus. | 지금 되는 것: Structorizer 파일(.nsd)을 열고 다시 .nsd로 내보내기, 키보드나 마우스로 블록을 넣고 감싸기, PNG · SVG · PDF로 내보내기(흑백 인쇄용도), 보기 전용 모드의 공유 링크. |
| Beispiele vom euklidischen Algorithmus bis Dijkstra: https://ariadnensd.com/gallery/de/ | 유클리드 호제법부터 다익스트라까지의 예제 |
| Optional erzeugt ein Claude-Skill aus Code ein Struktogramm. | 선택 기능으로, Claude 스킬이 코드를 Struktogramm으로 그려 줍니다. |
| Anleitung: https://ariadnensd.com/manual/de/ · Quelltext (Apache-2.0): https://github.com/reddiana/AriadneNSD | 사용법 · 소스 코드 |

**그림:** 갤러리의 "Euklidischer Algorithmus"를 PNG로(독일어 그림 글자). **대체 텍스트:** `Struktogramm des euklidischen Algorithmus (ggT), gezeichnet mit AriadneNSD` (AriadneNSD로 그린 유클리드 호제법(최대공약수)의 Struktogramm). 그림을 고르면 그 그림대로 고친다.

### Bluesky (`#blueLZ`)

계정 `@ariadnensd.com`(2026-12-06 가입, 가입 메일 report@ariadnensd.com, 핸들은 DNS `_atproto` TXT로 도메인에 묶음). 팔로우: GI(@informatik.eurosky.social) · Tilman Michaeli(TUM 정보교육) · ZUM(@zumev.bsky.social) · Roland Schulz(정보 · STEM 교사, @mintteacher.bsky.social) · Benjamin Schlegel(@benjaminschlegel.ch) · BwInf(연방 정보 경시대회, @bwinf.bsky.social). 핸들은 등록부(PLC) · 핸들 조회에서는 바로 바뀌었으나 프로필 화면(AppView)은 예전 `ariadnensd.bsky.social`을 보임. 첫 글은 새 핸들이 보인 뒤에 올림.

**프로필** (소개는 256자 안, 254자. Bluesky에는 추가 칸이 없어 주소를 소개에 넣음)

| 칸 | 넣을 글 | 한국어 대역 |
| --- | --- | --- |
| 표시 이름 | AriadneNSD | |
| 소개 | Kostenloser Open-Source-Struktogramm-Editor im Browser – ohne Installation und Anmeldung. Ich entwickle ihn in Korea. Rückmeldungen aus dem Informatikunterricht sind willkommen, gern auch zu meinem Deutsch.<br>ariadnensd.com · github.com/reddiana/AriadneNSD | 브라우저에서 쓰는 무료 오픈 소스 Struktogramm 편집기입니다. 설치도 가입도 없습니다. 한국에서 제가 만들고 있습니다. 정보 수업에서 나온 의견을 반깁니다. 제 독일어에 대한 지적도 좋습니다. |

**글** (300자 안, 297자(`ariadnensd.com` 줄 포함). Mastodon 첫 글을 줄임. 처음 초안의 `#twlz`는 2026-12-06에 보니 물리 실험 계정 하나만 쓰고 있어 `#blueLZ`로 바꿈. `#Informatikunterricht`는 300자를 넘어 뺌)

| 올릴 글 | 한국어 대역 |
| --- | --- |
| Ich habe einen kostenlosen Open-Source-Struktogramm-Editor für den Browser gebaut: ohne Installation, ohne Anmeldung, Diagramme bleiben lokal, öffnet auch Structorizer-Dateien (.nsd). Die deutschen Texte hat eine KI übersetzt – was klingt falsch oder ungewohnt? #blueLZ #Informatik | 브라우저에서 쓰는 무료 오픈 소스 Struktogramm 편집기를 만들었습니다. 설치 · 가입이 없고, 다이어그램은 로컬에 남고, Structorizer 파일(.nsd)도 엽니다. 독일어 문구는 AI가 옮겼습니다. 틀리거나 어색한 곳이 있나요? |
| ariadnensd.com | |

**글을 올린 뒤** (2026-12-06)

- 해시태그 검색은 처음에 "인기" 탭으로 열려 반응이 없는 새 글은 보이지 않는다. "최신" 탭에서 우리 글이 맨 위에 보임.
- 정보 수업 글에 좋아요(2주 안의 글만): BwInf의 2. Advent · 어드벤트 캘린더, GI의 어드벤트 캘린더 추천, LehrerIT의 "HTML · CSS · PHP 가르치는 분?" 질문. 하루 한두 번, 몇 개만. 링크를 단 답글은 달지 않음.
- 하지 않은 것: @bopterror의 "레시피 표가 NS 차트 같다"는 글(영어)에 그 레시피의 NS 차트로 답하기. 그 표(Cooking for Engineers식)는 차례가 아니라 재료가 합쳐지는 트리라, NS 차트로 펴면 원래 표보다 못하다(메인테이너의 지적).
- 첫 반응(2026-12-06 15:44 한국 시간): JAN H4R7W16(@hartificial.de, 바덴뷔르템베르크의 역사 · 사회 · 윤리 교사, 미디어 센터 지역 상담 교사, #BlueLZ · #LernenmitKI, 팔로워 687)이 첫 글에 좋아요. LLM으로 수업용 동영상을 만드는 글을 자주 씀. 우리도 팔로우하고 그의 글 두 개(LLM이 코드로 만든 철도 · 산업화 동영상 등)에 좋아요. 답글은 달지 않음. 같은 날 저녁까지 두 글 모두 답글 0, 팔로워는 메인테이너 개인 계정과 맞팔로우를 바라는 일본 게임 채널뿐.
- 다음: 첫 글의 답글에 답하기(독일 오전, 한국 시간 오후 4시쯤부터), 3~4일 뒤 둘째 글.

**셋째 글: 학습지의 빈칸 채우기** (2026-12-10 Claude가 씀, 메인테이너가 두 안 가운데 고름. 297자: 메인테이너가 태그를 더하자고 해, 맨 끝에 붙이면 300자를 넘어 본문의 "Struktogramm"을 `#Struktogramm`으로 바꿈(`#NSD`는 독일 교사가 쓰지 않고 뜻이 여럿이라 뺌). Bluesky는 글 속 링크를 `ariadnensd.com/#ns1.d.…`처럼 30자 안으로 줄여 셈. 처음 안은 `ariadnensd.com`만 달았으나 메인테이너가 "교사가 보면 어쩌라는 거지 할 것"이라 짚어, 그림의 문제를 바로 여는 공유 링크로 바꿈. 기능 목록 대신 교사가 바로 해 볼 쓰임새를 그림으로 보이고, 끝의 질문으로 답글을 청한다. 내용은 [[#사용법 꼭지 안: 수업에서 쓰기 (Im Unterricht)]]의 "Arbeitsblätter"와 같아, 그 꼭지를 만들 때의 반응 조사도 겸함. 글 언어를 Deutsch로 고를 것: 앞의 두 글은 `ko`로 잡힘)

> [!note] 글 언어의 기본값 (2026-12-10)
> 글쓰기 창의 글 언어는 설정 › Sprachen의 **Primäre Sprache**(주 언어, 피드 번역의 목표 언어도 겸함)를 따른다. App-Sprache(화면 언어)는 이미 Deutsch였지만 Primäre Sprache가 Koreanisch여서 글이 `ko`로 잡혔다. 글쓰기 창에서 고른 언어는 다음 글에 이어지지 않는다. 메인테이너의 Chrome에서 Primäre Sprache를 Deutsch로 바꾸고, 새 글쓰기 창의 기본값이 Deutsch인 것을 확인했다. 이 설정은 기기(브라우저 · 앱)마다 따로일 수 있으니, 다른 기기에서 올릴 때는 글 언어를 확인한다.

| 올릴 글 | 한국어 대역 |
| --- | --- |
| Idee fürs Arbeitsblatt: #Struktogramm zeichnen, in die Blöcke für die Klasse nur „……“ schreiben, als PNG oder PDF exportieren. | 학습지 아이디어: Struktogramm을 그리고, 학생이 채울 블록에는 „……“만 적고, PNG나 PDF로 내보내기. |
| Die Aufgabe aus dem Bild zum Öffnen und Anpassen (kostenlos, ohne Anmeldung): (아래 그림의 공유 링크) | 그림의 문제를 열어 고쳐 쓰기(무료, 가입 없음) |
| Was fehlt euch noch für den Unterricht? #blueLZ #Informatik | 수업에 쓰려면 무엇이 더 필요한가요? |

**그림:** `ggT(a, b)`의 While 하나(조건과 `b ← ……`를 비움, 독일어 그림 글자, Claude 스킬로 그림). [공유 링크](https://ariadnensd.com/#ns1.d.fdFNasMwEAXgq5i3akEppD8bXaFdNd2FLMbWxBaRpSDJSUMwZJV1TpFTdNeb-CSt7AQXCtkJ8b55ErOHpZohUZYfk7eGixVbapYl5fxgw0PYlBConWIDucfS-ZoiJMhrUpYnNigIbNgH7SzkVCBwjNqWIcUjf8ZXbRUk1oa0hUCsuK9TvKTGRAhUTGoWdybdRh0NQ8C4gswQQyugNJWe6gA530OncWp6kalmNVTUHCuXnpNqhx_dkcjy-zQid2o38jzxC9tWuu-8qOAM2ZKz7nDuDmf8k4-jXHtXcAij9Vl3PGWU1U5lOVpxNU83DPXmb_r5Rjrv05e3tYsRvdxA799fxSptNKNkFgIbzdthn0axgpwvBNya7fWck1UBMvqGBTyHxsTZrs6d-a3qjie0bfsD)에서 편집하기 › 파일 › 내보내기 ▸ PNG. **대체 텍스트:** `Struktogramm ggT(a, b) als Lückenaufgabe: solange …… / r ← a mod b / a ← b / b ← …… / Rückgabe a. Gezeichnet mit AriadneNSD.` (빈칸 채우기로 만든 ggT(a, b)의 Struktogramm, AriadneNSD로 그림)

### X

계정 `@AriadneNSD`(2026-12-06 가입, 가입 메일 report@ariadnensd.com). 표시 이름 AriadneNSD, 위치 South Korea, 웹사이트 ariadnensd.com, 소개 `Free, open-source Nassi–Shneiderman (Struktogramm) editor in the browser. No install, no sign-up. Solo project – feedback welcome.`(영어: X는 한국어 · 영어 독자도 보므로).

팔로우(2026-12-06): Retrojournal_de(옛 컴퓨터 잡지 보관소) · Computeum(독일 컴퓨터 박물관) · CompSciFact(John D. Cook의 CS 상식). 독일 정보 교육 쪽 계정(GI @informatikradar · @_BWINF · @TilmanMichaeli · @JungeGi)은 2024~2025년 초에 X에서 멈추고 Bluesky · Mastodon으로 옮겨 팔로우하지 않음. 새 계정이 짧은 사이에 많이 팔로우하지 않도록 처음에는 셋만. 2026-12-10에 보니 freeCodeCamp · geeksforgeeks · andreasklinger · mikebarkmin(Struktogramm 편집기 struktog를 만든 openpatch)도 팔로우해 열 계정. 2026-12-10 저녁에 남은 neetcode1 · atcoder · TLE_Eliminators를 팔로우해 열세 계정(메인테이너의 Chrome, @AriadneNSD로 로그인 확인).

- 웹의 글쓰기 창에서는 동영상에 ALT를 넣을 곳이 없음(Edit media가 열리지 않고, 자막 .srt만 있음, 2026-12-06).
- 새 계정이 링크를 단 답글부터 달면 "스팸일 수 있음"으로 숨겨짐. 링크 없는 글 · 답글로 계정의 이력을 먼저 쌓고, 지우고 다시 올리지 않음.
- 홍보 답글을 달 만한 글이 드묾: "Struktogramm" · "Nassi-Shneiderman" · "Structorizer" 최신 글이 최근 1년에 열 개 남짓(2026-12-06 검색). 며칠은 링크를 단 답글을 달지 않고 좋아요로 계정 이력을 쌓음.

### 메일: 메일링 리스트 운영자 · GI 주별 모임 · ZUM

(존칭 Sie. 받는 곳에 따라 마지막 문단의 "in Ihrer Liste"를 "in Ihrem Newsletter"(3격) · "auf Ihrer ZUM-Seite"로 바꿈. 받는 곳은 [[#독일어권: 채널마다 올리는 법]]의 표)

**제목:** Kostenloser Open-Source-Struktogramm-Editor für den Unterricht – Bitte um Rückmeldung (수업용 무료 오픈 소스 Struktogramm 편집기, 의견을 청합니다)

| 보낼 글 | 한국어 대역 |
| --- | --- |
| Sehr geehrte Damen und Herren, | 안녕하십니까. |
| ich arbeite in Korea in der Softwareentwicklung und habe AriadneNSD entwickelt, einen kostenlosen Open-Source-Struktogramm-Editor (angelehnt an DIN 66261), der vollständig im Browser läuft: https://ariadnensd.com/ | 저는 한국에서 소프트웨어 개발 일을 하고, 브라우저에서만 도는 무료 오픈 소스 Struktogramm 편집기(DIN 66261을 참고) AriadneNSD를 만들었습니다. |
| – keine Installation und keine Anmeldung<br>– die Diagramme bleiben auf dem eigenen Rechner (kein Upload)<br>– Structorizer-Dateien (.nsd) öffnen und wieder als .nsd exportieren<br>– Export als PNG und PDF für Arbeitsblätter, Freigabelinks für Schülerinnen und Schüler<br>– Open Source (Apache-2.0) | – 설치 · 가입 없음<br>– 다이어그램은 자기 컴퓨터에 남음(업로드 없음)<br>– Structorizer 파일(.nsd)을 열고 다시 .nsd로 내보내기<br>– 학습지용 PNG · PDF 내보내기, 학생에게 보낼 공유 링크<br>– 오픈 소스(Apache-2.0) |
| Wäre ein kurzer Hinweis in Ihrer Liste möglich, verbunden mit der Bitte um Rückmeldung? Die deutschen Texte wurden mit einer KI übersetzt; für Hinweise auf Fehler wäre ich besonders dankbar. | 귀 리스트에 의견 요청을 곁들인 짧은 소개를 실어 주실 수 있을까요? 독일어 문구는 AI로 옮겼기 때문에, 틀린 곳을 알려 주시면 특히 감사하겠습니다. |
| Mit freundlichen Grüßen<br>(이름) | 감사합니다. (이름) |

## 사용법 꼭지 안: 수업에서 쓰기 (Im Unterricht)

(2026-11-29 Claude가 씀. 지금 기능으로 되는 것만 넣었다(확인한 곳: 사용법 독일어판 `src/apps/manual/pages/ref-de.html`의 "Dateien" · "Design, hoher Kontrast", 예제 `src/packages/editor/src/examples/examples.ts`, 갤러리 `src/packages/editor/src/gallery/gallery.ts`). 2026-11-29 메인테이너가 승인함. 새 세션이 사용법 세 언어(영어 · 한국어 · 독일어)에 같은 꼭지로 넣는다. 자리는 Referenz의 "Claude-Skill" 뒤 · "Befehlspalette" 앞을 추천. 메뉴 이름은 넣을 때 화면 문구(`messages.de.ts`)와 맞춤)

| 사용법에 넣을 글 | 한국어 대역 |
| --- | --- |
| **Im Unterricht** | **수업에서 쓰기** |
| AriadneNSD ist kostenlos und läuft ohne Installation und ohne Anmeldung im Browser, also auch auf Schulrechnern, auf denen Sie nichts installieren dürfen. Diagramme werden nicht hochgeladen – sie bleiben in Dateien auf dem Computer oder in diesem Browser. Ist der Browser auf Deutsch eingestellt, erscheint die App auf Deutsch; sonst stellen Sie die Sprache unter Datei › Einstellungen… › Sprache der Oberfläche um. | AriadneNSD는 무료이고 설치 · 가입 없이 브라우저에서 돕니다. 그래서 프로그램을 설치할 수 없는 학교 컴퓨터에서도 씁니다. 다이어그램은 업로드되지 않고 컴퓨터의 파일이나 이 브라우저에 남습니다. 브라우저가 독일어면 앱도 독일어로 열리고, 아니면 파일 › 환경 설정… › 화면 언어에서 바꿉니다. |
| **Arbeitsblätter:** Mit Datei › Exportieren ▸ PNG erhalten Sie ein Bild für Textverarbeitungen und Präsentationen; PDF teilt große Diagramme auf A4-Seiten auf. Für Kopien in Schwarzweiß wählen Sie Diagramm › Dokumenteinstellungen › Design › Schwarzweißdruck. Für eine Lückenaufgabe schreiben Sie in die Blöcke, die die Klasse ausfüllen soll, nur „……“. | **학습지:** 파일 › 내보내기 ▸ PNG로 워드 · 발표 자료에 넣을 그림을 얻고, PDF는 큰 다이어그램을 A4 쪽으로 나눕니다. 흑백 복사용은 다이어그램 › 문서 설정 › 테마 › 흑백 인쇄. 빈칸 채우기 문제는 학생이 채울 블록에 "……"만 적습니다. |
| **An die Klasse weitergeben:** Wählen Sie Datei › Freigabelink kopieren und stellen Sie den Link in die Lernplattform oder den Klassenchat. Wer ihn öffnet, sieht das Diagramm im Ansichtsmodus; „Bearbeiten“ macht daraus ein eigenes Dokument, Ihr Original bleibt unverändert. Das Diagramm steckt im Link selbst, kein Diagramm wird hochgeladen. | **학생에게 보내기:** 파일 › 공유 링크 복사 뒤 링크를 학습 플랫폼이나 반 채팅방에 올립니다. 연 사람은 보기 모드로 보고, "편집"을 누르면 자기 문서가 되어 원본은 바뀌지 않습니다. 다이어그램이 링크 안에 있어 다이어그램은 업로드되지 않습니다. |
| **Abgaben:** Schülerinnen und Schüler speichern ihr Diagramm als `.ns.svg` und geben die Datei ab. Sie ist ein Bild, das jeder Browser anzeigt; in AriadneNSD geöffnet, lässt sie sich weiterbearbeiten. Alternativ genügt die Abgabe per Freigabelink. | **과제 받기:** 학생은 다이어그램을 `.ns.svg`로 저장해 그 파일을 냅니다. 어느 브라우저에서나 그림으로 보이고, AriadneNSD로 열면 다시 편집됩니다. 대신 공유 링크로 내도 충분합니다. |
| **Beispiele:** Über „Beispiele“ in der Symbolleiste stehen zehn Vorlagen bereit, darunter Mergesort, Binäre Suche, Quicksort, Kürzester Weg nach Dijkstra und Getränkeautomat. In der Algorithmengalerie finden Sie unter anderem den euklidischen Algorithmus, Türme von Hanoi, Heapsort, Breiten- und Tiefensuche und Conways Spiel des Lebens. Alle Beispiele öffnen sich als neues Dokument, das Sie für Ihren Unterricht anpassen können. | **예제:** 툴바의 "예제"에 열 개의 틀(병합 정렬, 이진 탐색, 퀵소트, 다익스트라 최단 경로, 자판기 등). 알고리즘 갤러리에는 유클리드 호제법, 하노이의 탑, 힙 정렬, 너비 · 깊이 우선 탐색, 콘웨이의 생명 게임 등. 모든 예제는 새 문서로 열려 수업에 맞게 고칠 수 있습니다. |
| **Aus Code ein Struktogramm:** Eine KI wie ChatGPT, Gemini oder Claude zeichnet ein Struktogramm aus Ihrem Code (→ Von einer KI zeichnen lassen); das Ergebnis öffnen und korrigieren Sie hier, etwa für eine Musterlösung. Unter Diagramm › Dokumenteinstellungen › Sprache des Blocktexts sorgt die Auswahl von z. B. Python oder Java für farbige Syntaxhervorhebung. | **코드에서 Struktogramm으로:** ChatGPT · Gemini · Claude 같은 AI가 코드로 Struktogramm을 그립니다(→ AI에게 그려 달라고 하기). 결과를 여기서 열어 고쳐 모범 답안으로 씁니다. 다이어그램 › 문서 설정 › 블록 텍스트의 언어에서 Python · Java를 고르면 블록이 코드처럼 색칠됩니다. |
| AriadneNSD hat Version 1.0 noch nicht erreicht. Bewahren Sie Arbeitsblätter daher zusätzlich als PNG oder PDF auf. | AriadneNSD는 아직 1.0 전입니다. 학습지는 PNG · PDF로도 따로 보관하세요. |

## 소재 후보: 웃긴 순서도

순서도 농담을 NS 차트로 옮긴 그림은 반응이 좋은 갈고리다(→ 올린 기록의 2026-12-06 "NO PROBLEM either way"). 같은 틀로 쓸 후보를 2026-12-07에 웹 검색으로 모았다. **글 본문은 읽지 않았고 제목 · 소개만 본 것**이라, 옮기기 전에 원본을 열어 본다(2026-12-07 메인테이너: "정리하고 보관해주세요").

| 후보 | 왜 어울리나 |
| --- | --- |
| [xkcd 518 Flow Charts](https://explainxkcd.com/518) | 순서도로 순서도를 설명하는 자기 참조 농담 |
| [xkcd 1488 Flowcharts](https://explainxkcd.com/1488) | 자기 자신으로 돌아오는 순서도라 반복 구조를 보여 줄 수 있음 |
| [xkcd 844 Good Code](https://explainxkcd.com/844) | 순서도를 의사코드로 바꾼 해설이 있어 NS 차트와 비교하기 좋음 |
| [Datamation 1963 "Programmer's Primer and Coloring Book"](https://homes.luddy.indiana.edu/nensmeng/files/Ensmenger2016.pdf) | 순서도 풍자의 원조 격(1963). 논문에 다룬 글 |
| [Mental Floss](https://mentalfloss.com/article/24686/10-funny-flowcharts) · [Creately](https://creately.com/blog/culture/5-funny-flowcharts/) · [Edraw](https://edrawsoft.com/fun-flowchart.php) 모음 | 점심 메뉴 · 이름 까먹었을 때 같은 일상 소재 |

- "Does the Darn Thing Work?"(원래 이름 "Did you f\*\*\* with it?")는 이미 올렸다. 출처는 [Boing Boing](https://www.boingboing.net/2007/08/20/flowchart-is-it-fcke.html)(1986년에 이미 흔한 농담). 원작자를 몰라 그림을 베끼지 않고 구조만 따서 새로 그렸다.
- 욕설이 든 제목은 순화해서 쓴다. 원작자가 있는 그림(xkcd 등)은 구조만 따도 라이선스를 먼저 본다(xkcd는 CC BY-NC 2.5로 알고 있으나 확인 못 함).

## GitHub 저장소 About

저장소 첫 화면 오른쪽의 About(설명 · Website · topics)이다. 저장소 파일이 아니라 GitHub 설정이라 git에 남지 않으므로 지금 값을 여기에 적는다. 바꿀 때는 메인테이너의 승인 뒤에 `gh repo edit`으로 하고 이 절을 고친다.

- **Description:** `Free, open-source editor for Nassi–Shneiderman diagrams (NS diagrams) in the browser. Draw by structural editing — select blocks and wrap them. Files are .ns.svg: picture and source in one. Obsidian plugin and Claude skill in beta.`
- **Website:** https://ariadnensd.com
- **Topics(10):** algorithm-visualization · claude-skill · diagram-editor · nassi-shneiderman · nassi-shneiderman-diagrams · ns-diagram · obsidian-plugin · open-source · structogram · struktogramm

경위(2026-12-11):

- muse(다른 AI)가 메인테이너와 몇 마디 나눈 뒤 브라우저에서 직접 About을 고쳤다(14:38Z, 14:41Z 두 번). 그 전의 값은 기록에 없다.
- Claude가 README · [[dr-0027-pricing-policy|DR-0027]]과 대 보고 두 곳을 고쳤다. README에서 Claude skill도 베타인데 "beta"가 Obsidian에만 붙어 있던 것, 우리 용어 "NS diagram"이 없던 것(Obsidian manifest · skill plugin.json의 `Nassi–Shneiderman diagrams (NS diagrams)`에 맞춤). 독일어권 교사에게 알리고 있어 topic `struktogramm`을 더했다. 메인테이너: "제안대로 고치기"(14:42Z).
- 2026-12-13: 저장소가 https://github.com/topics/nassi-shneiderman-diagrams 에 나오지 않아, 메인테이너의 허락으로 topic `nassi-shneiderman-diagrams`를 더했다.

## 올리기 전에 확인할 것

- [ ] 갤러리가 사이트에 있고, 23개 모두 "편집기에서 열기"가 열림
- [ ] 글의 숫자(2026-12-05에 23개)와 이름이 갤러리와 같음
- [ ] 갤러리 주소로 공유했을 때의 미리보기 그림(OG 이미지). 2026-12-05에 본 `src/apps/gallery/pages/og-image.png`는 아직 "22 algorithms"라 23과 다름
- [ ] 휴대폰에서 갤러리와 앱이 열림

## 올린 기록

올릴 때마다 한 줄을 더합니다. 반응을 다시 보면 "상태 · 반응" 칸을 고치고 본 날짜를 적습니다.

| 때                 | 곳                                                                                  | 말        | 글                                                                                                                                                                                                                       | 내용 · 붙인 것                                                                                                                                                                                                                                                                                                                                                                      | 상태 · 반응                                                                                                                                                               |
| ----------------- | ---------------------------------------------------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-11-22 02:56  | GeekNews (Show GN)                                                                 | 한국어      | [AriadneNSD - 알고리즘을 NS 차트로 그리는 구조 편집기](https://news.hada.io/topic?id=37589)                                                                                                                                             | [[#초안 1: GeekNews (Show GN)]]의 "실제로 올린 본문"                                                                                                                                                                                                                                                                                                                                     | 공개. 2포인트, 댓글 0(2026-12-13)                                                                                                                                                                    |
| 2026-11-22 13시 무렵 | LinkedIn                                                                           | 한국어 + 영어 | `https://lnkd.in/p/gb2ezD8B`                                                                                                                                                                                            | 백엔드 개발자가 Claude Code와 처음 만든 프론트엔드 앱. 힙 정렬 동영상                                                                                                                                                                                                                                                                                                                                  | 같은 날 지움: 동영상이 반복문을 모두 감싸기로 만들어 어색했음                                                                                                                                   |
| 2026-11-22        | LinkedIn                                                                           | 한국어 + 영어 | [다시 올린 글](https://www.linkedin.com/feed/update/urn:li:activity:7530170940547289088/)                                                                                                                                    | [[#초안 4: LinkedIn]]. 첫 줄을 숫자로, 동영상은 반복문을 먼저 만들고 같은 로직을 새 Method로 뺌                                                                                                                                                                                                                                                                                                             | 공개. 반응 3, 댓글은 글쓴이의 링크 댓글 하나뿐, 노출 962(2026-12-13) |
| 2026-11-22 18:53  | YouTube 채널 ICBM (우리가 올리지 않음)                                                       | 한국어      | [AriadneNSD: NS 차트의 현대화](https://www.youtube.com/watch?v=miIJxhm-2AA)                                                                                                                                                   | GeekNews 글을 출처로 AI가 자동으로 만든 것으로 보이는 5분 18초 해설 영상(채널이 새 글마다 같은 틀의 설명을 닮). 화살표 없는 중첩 블록, 순서도와의 비교, `.ns.svg`, Claude 통합을 Show GN 글대로 옮기고, "시각적 다이어그램이 프로그래밍의 새 표준 언어가 될지도"라는 물음으로 끝냄. 메인테이너는 반가웠고 대사가 마음에 들었다고 함                                                                                                                                                                 | 조회 4(2026-12-06에 처음 봄)                                                                                                                                                |
| 2026-11-22 23:13  | 페이스북 그룹 Algorithms & Data Structures                                               | 영어       | [글](https://www.facebook.com/groups/677418783112190/pending_posts/2351133592407359/)                                                                                                                                    | [[#초안 5: 페이스북 그룹]]의 영문                                                                                                                                                                                                                                                                                                                                                         | 관리자 승인 대기(2026-12-13 다시 봄) |
| 2026-11-22 23:22  | 페이스북 그룹 Data Structures and Algorithms + LeetCode Problems for Beginners           | 영어       | [글](https://www.facebook.com/groups/1000327331852071/permalink/1424020066149460/)                                                                                                                                       | [[#초안 5: 페이스북 그룹]]의 영문. 힙 정렬 동영상                                                                                                                                                                                                                                                                                                                                               | 공개. 반응 1, 댓글 0(2026-12-13) |
| 2026-11-22 23:32  | 페이스북 그룹 Coding Questions                                                           | 영어       | [글](https://www.facebook.com/groups/321090721625587/pending_posts/2932215477179752/)                                                                                                                                    | [[#초안 5: 페이스북 그룹]]의 영문                                                                                                                                                                                                                                                                                                                                                         | 관리자 승인 대기(2026-12-13 다시 봄) |
| 2026-11-23 00:19  | PS 마이너 갤러리                                                                         | 한국어      | [(홍보) AriadneNSD - 알고리즘 그리는데 짱 좋은 NS차트 편집기](https://gall.dcinside.com/mgallery/board/view/?id=ps&no=58028)                                                                                                              | 확인 못 함                                                                                                                                                                                                                                                                                                                                                                         | 공개. 조회 269, 추천 2, 댓글 0(2026-12-13). 제목은 "알고리즘 시각화 짱 좋은 NS차트 편집기"로 보임 |
| 2026-11-27        | Anthropic Directory                                                                | 영어       | [CASE-44465F27](https://claude.ai/directory/manage/cases/44465f27-a5d9-5343-845c-3f1f2b0969dc)(Verified 요청)                                                                                                             | 제출 양식 `src/skills/ariadne-nsd/plugin`. 검증에서 "스크립트는 Verified 조직만"으로 막혀 도메인 `ariadnensd.com`을 증명하고 Verified를 요청함                                                                                                                                                                                                                                                                 | 열림, Anthropic의 답 없음(2026-12-13 케이스 페이지에서 확인. 2026-12-09에 우리가 다시 물은 글이 마지막). 페이지는 Verified를 "실제 회사(real company)임을 아는 것"으로 설명하는데 요청 글은 개인 메인테이너의 프로젝트라고 밝혀, 오래 걸리거나 받아들여지지 않을 수 있음(추측) |
| 2026-12-05        | Reddit r/pythontips (댓글)                                                           | 영어       | [Does anyone have experience with Python and program representations in Structorizer or Nassi-Shneiderman diagrams?](https://www.reddit.com/r/pythontips/comments/1hwuhis/does_anyone_have_experience_with_python_and/) | 2년 된 질문 글에 단 댓글. 만든 사람임을 밝히고, AI에게 그려 달라고 하기(`/manual/#ai`) · Claude 스킬 · 블록 텍스트의 언어 Python을 알림. 검색으로 들어올 사람을 위한 것                                                                                                                                                                                                                                                             | 공개                                                                                                                                                                    |
| 2026-12-05        | Reddit r/csharp (댓글)                                                               | 영어       | [Does anyone use Nassi Schneiderman diagrams](https://www.reddit.com/r/csharp/comments/1gonuel/does_anyone_use_nassi_schneiderman_diagrams/)                                                                            | Structorizer 대신 쓸 것을 찾는 글. 만든 사람임을 밝히고, Structorizer처럼 차트를 실행하지는 못한다고 적음. 2026-12-13 댓글을 고쳐 끝에 "Edit (Dec 2026)" 한 줄을 더함: 이제 Structorizer 파일(.nsd)을 끌어다 놓아 열고 다시 .nsd로 내보낼 수 있음(같은 글에 새 댓글을 달지 않고)                                                                                                                                                                                                                                                                                                       | 공개. 2026-12-13 점수 0, 답글 없음                                                                                                                                                                    |
| 2026-12-05        | Reddit r/javahelp (댓글)                                                             | 영어       | [Is my nassi shneiderman diagramm correct?](https://www.reddit.com/r/javahelp/comments/1m8e64r/is_my_nassi_shneiderman_diagramm_correct/)                                                                               | 학생의 손그림(숫자 맞히기) 두 장에 대한 세 질문에 답함. 반복문 안에서 다시 입력받지 않아 끝나지 않는 점을 짚고, 고친 차트와 손그림을 옮긴 차트의 공유 링크 셋을 붙임(Claude 스킬로 그림)                                                                                                                                                                                                                                                               | 공개                                                                                                                                                                    |
| 2026-12-06        | Reddit r/informatik (댓글)                                                           | 독일어      | [Problem mit Structorizer](https://www.reddit.com/r/informatik/comments/1gbqvqo/problem_mit_structorizer/)                                                                                                              | 맥에서 Structorizer를 설치하지 못하고, 교수가 과제를 `.nsd`로 준다는 대학생의 글(2년 전). 브라우저에서 `.nsd`를 열고 다시 `.nsd`로 내보낼 수 있다고만 적음. **사이트(0.8.2)에 `.nsd` 가져오기가 올라가기 전에 단 댓글**                                                                                                                                                                                                                            | 공개. 2026-12-10 사이트에서 Structorizer 파일(For · If가 든 .nsd)을 끌어다 놓아 열리는 것과 .nsd 내보내기 메뉴가 있는 것을 확인해, 댓글의 말이 이제 맞음. 답글은 확인 못 함(Reddit은 Claude의 브라우저에서 막힘) |
| 2026-12-06        | YouTube 댓글 (Dr. Benjamin Schlegel, 취리히 대학 박사후연구원, 구독 750)                          | 독일어      | [Algorithmen modellieren - Nassi-Shneiderman Diagramm Tutorial](https://www.youtube.com/watch?v=EsgWiNl6MM8)(2025-02, 조회 889, Structorizer로 STV 선거 알고리즘을 그림)                                                            | 메인테이너가 Bluesky에서 찾음. 영상의 STV Struktogramm을 그대로 옮긴 공유 링크(Claude 스킬로 그림)와 함께 "Structorizer 파일(.nsd)도 연다", "독일어는 일부 AI가 옮김"                                                                                                                                                                                                                                                       | 단 뒤 새로 고치면 사라짐. 로그아웃 상태에서 댓글 0개: 링크 때문에 YouTube가 걸러 낸 것으로 보임(채널 주인의 검토 대기에 있는지는 모름). 링크 없이 다시 달지는 않기로 함(메인테이너: "이대로 둡시다")                                             |
| 2026-12-06 07:33  | Bluesky `#blueLZ`                                                                  | 독일어      | [글](https://bsky.app/profile/ariadnensd.com/post/3n3xeeuqzxk2k)                                                                                                                                                         | [[#Bluesky (`#blueLZ`)]]의 글(297자)에 사용법의 독일어 마우스 동영상(`src/apps/manual/video/de/heap-sort-mouse.mp4`, 힙 정렬, 72초)과 그 ALT. 프로필에 고정. 2분 전에 올린 첫 글은 언어가 `ko`(앱 화면 언어가 기본값)로 잡히고 ALT가 비어 지우고 다시 올림                                                                                                                                                                                    | 공개. 좋아요 3(@hartificial.de, @mac-guffin.bsky.social(NRW의 Hauptschule 수학 · 사회 교사), 메인테이너 개인 계정), 재게시 1(@bitou.bsky.social), 답글 0. 계정 팔로워 3(2026-12-10, 2026-12-13에도 같음) |
| 2026-12-06 08:29  | Bluesky 답글 (Benjamin Schlegel의 2025-02 STV 튜토리얼 글)                                 | 독일어      | [답글](https://bsky.app/profile/ariadnensd.com/post/3n4ckr3nu722p)                                                                                                                                                        | 걸러진 YouTube 댓글 대신. 영상의 STV Struktogramm 공유 링크, ".nsd도 연다", 가르치는 분의 의견을 청함(Sie). 계정은 10개월째 새 글 없음. 2026-12-10 앱이 같은 답글을 둘로 보여 메인테이너가 하나를 지우자 하나뿐이던 답글이 지워져, 같은 글로 다시 답함(18:27, `de`, 처음 주소 `3n3xhi5m2tc26`)                                                                                                                                                                                                                                                                               | 공개. 반응 0(2026-12-13) |
| 2026-12-06 18:27 | X 글 (@AriadneNSD) | 영어 | [글](https://x.com/AriadneNSD/status/2129508011215651289) | 소개 글: 무료 오픈 소스 NS 차트(Struktogramm) 편집기, 설치 · 가입 없음, 다이어그램은 기기에 남음, Structorizer 파일(.nsd)을 엶. 프로필에 고정 | 공개. 좋아요 1, 조회 63(2026-12-13) |
| 2026-12-06        | X 답글 (@Retrojournal_de의 "Programmieren anno 1986!" 글, 2026-10-27, 조회 4.7천 · 답글 27) | 독일어      | [답글](https://x.com/AriadneNSD/status/2129510733910343877)                                                                                                                                                               | 원글은 잡지 PASCAL-International 1986년 11월호의 Struktogramm 네 개(Beispiel · Einlesen · LiesZeichen · Berechne) 사진. 네 개를 메서드 네 개로 옮긴 공유 링크(Claude 스킬로 그림)와 "기억할 뿐 아니라 편집기를 만들었다, 써 주면 기쁘겠다"(du · ihr). 옮기다 찾은 잡지의 실수 둘(Berechne의 ergebnis := ergebnis * ergebnis는 거듭제곱이 아니라 제곱을 거듭함, Einlesen의 LiesZeichen이 반복 밖에 있음)은 글자 수 때문에 적지 않고 원본대로 옮김. 처음에 LiesZeichen을 반복 안에 넣었다가 메인테이너가 짚어 고침 | "스팸일 수 있음" 칸으로 내려감: 몇 분 전 만든 빈 계정(팔로워 0)이 첫 활동으로 긴 링크를 단 답글을 단 데다, 한 번 지우고 다시 올림(추측). 2026-12-13: 좋아요 1, 조회 17 |
| 2026-12-08 21:09 | Bluesky 글 (`@ariadnensd.com`)                                                      | 독일어      | [글](https://bsky.app/profile/ariadnensd.com/post/3n4cl252uqc2o)                                                                                                                                                         | X 글의 독일어 판: "NO PROBLEM – egal ob ASCII-Flussdiagramm oder Struktogramm"과 같은 두 그림(그림마다 독일어 ALT). 처음 글(`3n45svotek22q`)은 글 언어가 `ko`로 올라가 2026-12-10 18:32에 같은 글 · 그림 · ALT로 `de`로 다시 올리고 지움                                                                                                                                                                                                                                                       | 공개, 글 언어 `de` 확인(2026-12-10). 반응 0(2026-12-13) |
| 2026-12-08 21:14 | X 글 (@AriadneNSD)                                                                  | 영어       | [글](https://x.com/AriadneNSD/status/2130274875092963332)                                                                                                                                                                | "NO PROBLEM either way": 인터넷의 오래된 아스키아트 순서도 "Does the Darn Thing work?"와 같은 로직을 NS 차트로 옮긴 그림을 나란히 붙인 이미지(Claude 스킬로 그림)와 "화살표가 필요 없다", 공유 링크(타임라인에는 `ariadnensd.com/#ns1.d.lZRNb9M…`로 줄어 보임). 순서도의 "탓을 돌릴 수 있나?"가 NO일 때 되돌아가는 화살표는 Do-While로, 모든 길이 NO PROBLEM으로 모이는 것은 맨 아래 블록으로 옮김. 타임라인에서는 NS 차트의 글자가 작아 이미지를 눌러야 읽힘                                                        | 공개. 조회 26, 반응 0(2026-12-13) |
| 2026-12-08 21:43 | X 답글 (@J_no_7의 2023-02 글, 조회 912 · 좋아요 28) | 영어 | [답글](https://x.com/AriadneNSD/status/2130282041589809553)([원글](https://x.com/J_no_7/status/1624705567594774530)) | "비주얼 코딩은 그냥 코딩이고, 프로그래머는 처음부터 NS 다이어그램 같은 시각화를 써 왔다"는 글의 NS 다이어그램 사진을 편집할 수 있는 공유 링크로 옮겨 "블록을 하나 바꿔 보세요"(Claude 스킬로 그림). 2026-12-06 Retrojournal 답글이 내려간 뒤 처음 다시 단 링크 답글 | 조회 3(2026-12-13): 다시 "스팸일 수 있음"에 들어갔을 수 있음(추측) |
| 2026-12-10        | Medium 답글 (Oliver Fries의 "Nassi–Shneiderman Diagrams: A 1970s Tool That Still Teaches Better Than Most IDEs", 2026-02-24, 박수 4) | 영어       | [답글](https://medium.com/@reddiana/i-learned-with-structograms-too-and-they-stuck-with-me-9c3e24a1a1ae)([원글](https://fries-dotnet-legacy.medium.com/nassi-shneiderman-diagrams-a-1970s-tool-that-still-teaches-better-than-most-ides-6e3670bb47eb)) | 원글은 NS 차트를 초심자의 학습 도구로 높이 사면서도, 동시성 · 메시지 · 예외 처리는 그릴 수 없고 도구는 사실상 Structorizer 하나뿐이라 함. 개인 계정으로, 구조도로 배웠고 편집기를 만들었다고 밝히고, 병렬 블록 · Event 헤더 · Try 블록으로 그 한계에 답함(뒤의 둘은 원래 표기법에 없고 Scratch · Structorizer에서 빌렸다고 밝힘). 링크는 갤러리 하나(Raft · 생산자–소비자). Medium 답글에는 그림을 넣을 수 없음 | 공개. 박수 0, 답글 0(2026-12-13) |
| 2026-12-10 17:52 | Bluesky `#blueLZ` | 독일어 | [글](https://bsky.app/profile/ariadnensd.com/post/3n4citx2cuc2y) | [[#Bluesky (`#blueLZ`)]]의 셋째 글(학습지의 빈칸 채우기, 297자)에 빈칸 유클리드 호제법 PNG(독일어 그림 글자, 머리 "Methode")와 ALT, 그 문제를 여는 공유 링크. 2분 전에 올린 판은 글 언어가 `ko`로 잡혀 지우고 Deutsch로 다시 올림 | 공개, 글 언어 `de` 확인(2026-12-10). 반응 0(2026-12-13) |
| 2026-12-10 22:10 | GitHub PR (jneug/awesome-informatik-tools, 독일 정보 수업 도구 목록) | 독일어 | [PR #6](https://github.com/jneug/awesome-informatik-tools/pull/6) | "Algorithmen" 절의 Struktog 다음에 AriadneNSD 한 줄. 만든 사람이고 독일어는 AI로 옮겼다고 밝힘 → [[#GitHub awesome 목록]] | 열림, 댓글 · 리뷰 없음(2026-12-13) |
| 2026-12-10 23:00 무렵 | AlternativeTo 앱 등록 (계정 AriadneNSD) | 영어 | [AriadneNSD](https://alternativeto.net/software/ariadnensd/) | [[#AlternativeTo]]의 설명 · 태그 6개 · 1024px 아이콘 · 스크린숏 2장(편집기의 Dijkstra, 갤러리) · X · Bluesky. 출시일 2026-11-22. 대안으로 VisuStruct · Structorizer · Flowgorithm을 이음. 유료 검토($25 · $35)는 하지 않음 | 무료 검토 대기열. 2026-12-11 "AriadneNSD is waiting in a long review queue" 메일, 2026-12-13 앱 페이지는 아직 404 |
| 2026-12-10 23:40 무렵 | YouTube 채널 AriadneNSD (@AriadneNSD, 새로 만듦) | 영어 | [키보드](https://youtube.com/shorts/3GU7OnKvWCo) · [마우스](https://youtube.com/shorts/5xz39CizJhE) | 사용법의 힙 정렬 동영상 영어판 둘(44초 · 1분 13초)을 Shorts로 올림. 설명에 사이트 · 소스 주소(Shorts 설명 · 댓글의 링크는 2023-08-31부터 인증과 상관없이 눌리지 않음. 처음엔 "인증 전이라"로 적었으나 틀림, 2026-12-12 바로잡음). AlternativeTo가 승인되면 앱 페이지에 동영상으로 더할 것 | 공개. 조회 키보드 14 · 마우스 49(2026-12-13) |
| 2026-12-11 00:00 무렵 | YouTube Shorts (@AriadneNSD) | 영어 | [순서도 → NS 차트](https://youtube.com/shorts/1ayU9sVtmKw) | 오래된 아스키아트 순서도 "Does the Darn Thing work?"(원본 그대로)를 위에, 아래 편집기에서 같은 로직을 키보드로 NS 차트로 옮김(43초, 세로). 블록마다 순서도의 상자가 켜지고, 끝에 둘을 나란히 보이며 "Same logic. No arrows needed." · ariadnensd.com. 음악 Kevin MacLeod "Amazing Plan"(CC BY 4.0, 설명에 출처), 끝 효과음 오디오 보관함 "Magic Chime". 검색용으로 제목에 Flowchart · Nassi-Shneiderman Diagram · Structogram, 설명에 공유 링크 · Struktogramm(DIN 66261) · 해시태그 8개, 태그 15개. 저작권 검사 문제 없음. 녹화 `src/apps/web/promo/darn-thing.mjs` | 공개. 조회 41(2026-12-13) |
| 2026-12-11 00:10 무렵 | X 글 (@AriadneNSD) | 영어 | [글](https://x.com/AriadneNSD/status/2131045234893279669) | 같은 Shorts 동영상(소리 넣은 판)을 직접 붙임: "Arrows everywhere → no arrows needed.", 아스키 순서도를 키보드만으로 NS 차트로, 이 그림의 공유 링크(편집기에서 열림), #NassiShneiderman #Flowchart #programming | 공개. 좋아요 1, 조회 11(2026-12-13) |
| 2026-12-11 00:10 무렵 | Bluesky 글 (`@ariadnensd.com`) | 독일어 | [글](https://bsky.app/profile/ariadnensd.com/post/3n4d6e572kc2k) | X 글의 독일어 판("Pfeile überall → keine Pfeile nötig.", Struktogramm, 공유 링크, #Struktogramm #Informatik #blueLZ)에 같은 동영상과 독일어 ALT(740자). 글 언어 `de` 확인. 동영상은 파일 선택 창 대신 붙여넣기로 붙임. 처음 올린 X · Bluesky 글은 공유 링크가 빠져 몇 분 만에 지우고 다시 올림 | 공개 |
| 2026-12-12 | YouTube 채널 AriadneNSD (@AriadneNSD) | 영어 | [채널](https://www.youtube.com/@AriadneNSD) | 메인테이너가 휴대폰 인증(중급 기능)을 하고 채널 링크 둘(`https://ariadnensd.com/` · GitHub 저장소)을 넣음. Shorts 설명 · 댓글의 링크는 2023-08-31부터 인증과 상관없이 눌리지 않으므로(YouTube 도움말 "Sharing links with your audiences"), Shorts에서 사이트로 오는 길은 채널 머리의 링크 · 동영상 끝의 주소 · 이름 검색 | 로그아웃 상태에서 확인: 채널 머리에 `ariadnensd.com` 링크가 눌림(YouTube redirect). Shorts 설명의 공유 링크는 글자일 뿐 눌리지 않음 |
| 2026-12-13 15:20 무렵 | Medium 글 (개인 계정 @reddiana) | 영어 | [Same Logic, Half the Page](https://medium.com/@reddiana/same-logic-half-the-page-d1394c9e1ee0) | 메인테이너가 한국어로 쓰고 Claude가 영어로 옮겨 다듬은 글(원고 `diary/assets/2026-12-13-medium-flowchart/article.en.md` · `article.ko.md`). NS 다이어그램이 같은 로직의 플로차트보다 지면을 3분의 1에서 절반만 차지한다는 주장과, 20여 년 전 퇴직연금 야간 배치(가장 큰 것 8,000줄 가까이)를 easyCODE로 그린 NS 다이어그램 덕에 이해한 이야기, 재작성 반론에 대한 답, AriadneNSD 소개. 그림은 같은 축척의 NS · 플로차트 쌍 PNG 넷(병합 정렬 · 다익스트라 · 자판기 · Raft, M72의 그림), 그림마다 바로 밑에 NS 다이어그램을 여는 공유 링크와 `.ns.svg` 받기 링크. 첫 문단에 AI의 도움으로 옮겼다고 밝힘(Medium 규칙). 토픽 Programming · Software Engineering · Nassi Shneiderman · AriadneNSD · Struktogramm([[#방향]]의 태그 규칙에 맞춰 공개 뒤 두 번 바꿈. 처음은 Algorithms · Open Source · Software Development였음. AriadneNSD · Struktogramm은 새로 생긴 토픽이고, Medium이 AriadneNSD를 "Ariadnensd"로 보여 줌). 그림은 메인테이너가 끌어다 놓음 | 공개. 그림 넷 · 공유 링크 넷이 원고와 같은 것을 확인(2026-12-13) |
| 2026-12-13 15:36 | X 글 (@AriadneNSD) | 영어 | [글](https://x.com/AriadneNSD/status/2132001578186105238) | Medium 글 "Same Logic, Half the Page"를 알림: "NS diagrams aren't just a teaching aid. In real work they beat flowcharts …"(메인테이너: "단순히 교육용이 아니다 … 실무에서 오히려 플로차트보다 훨씬 더 유용하다"), Medium 주소(링크 카드), #NassiShneiderman #AriadneNSD #Struktogramm #programming. 4분 전에 올린 판은 태그가 #NassiShneiderman #programming뿐이라 메인테이너의 말로 지우고 다시 올림 | 공개, 링크 카드 확인 |
| 2026-12-13 15:37 | Bluesky 글 (`@ariadnensd.com`) | 독일어 | [글](https://bsky.app/profile/ariadnensd.com/post/3n4jsnk7vtc2i) | 같은 Medium 글을 독일어로 알림: "Struktogramme sind nicht nur für den Unterricht. In der Praxis sind sie nützlicher als Programmablaufpläne …", "Mein Artikel auf Medium (Englisch)", 링크 카드, #NassiShneiderman #AriadneNSD #Struktogramm #Informatik. 300자에 맞추려고 8,000줄 문장은 뺌 | 공개, 글 언어 `de` 확인 |
| 2026-12-13 16:00 무렵 | LinkedIn (메인테이너 개인 계정) | 영어 + 한국어 | [글](https://www.linkedin.com/feed/update/urn:li:activity:7537772072316534784/) | Medium 글 "Same Logic, Half the Page"를 알림: 교육용에 그치지 않고 실무에서 플로차트보다 쓸모 있다, 20여 년 전 8,000줄 배치를 NS 다이어그램으로 이해한 이야기, 네 예의 그림과 편집기에서 열리는 링크. 영어를 먼저(처음 LinkedIn 글은 한국어가 먼저였음), 빈 줄마다 ⠀. #NassiShneiderman #AriadneNSD #Struktogramm #SoftwareEngineering #LegacyCode. Medium 주소는 첫 댓글에(링크 카드) | 공개(전체공개), 첫 댓글 확인 |
| 2026-12-13 16:02 | 페이스북 그룹 Data Structures and Algorithms + LeetCode Problems for Beginners | 영어 | [글](https://www.facebook.com/groups/1000327331852071/posts/1444935814057885/) | 같은 Medium 글을 알림(영어): 병합 정렬 · 다익스트라 · Raft를 같은 축척으로 그린 NS 다이어그램과 플로차트, NS는 3분의 1에서 절반의 지면, 편집기에서 열려 고칠 수 있음, 8,000줄 배치 이야기. 본문에 Medium 주소(링크 카드). #NassiShneiderman #AriadneNSD #Struktogramm #algorithms. 메인테이너 개인 계정 | 공개(승인 없이) |
| 2026-12-13 16:03 | 페이스북 그룹 Data Structures and Algorithms | 영어 | [글](https://www.facebook.com/groups/190802016227153/posts/1527107689263239/) | 같은 Medium 글을 알림(영어): 병합 정렬 · 다익스트라 · Raft를 같은 축척으로 그린 NS 다이어그램과 플로차트, NS는 3분의 1에서 절반의 지면, 편집기에서 열려 고칠 수 있음, 8,000줄 배치 이야기. 본문에 Medium 주소(링크 카드). #NassiShneiderman #AriadneNSD #Struktogramm #algorithms. 메인테이너 개인 계정 | 공개(승인 없이) |
| 2026-12-13 16:04 | 페이스북 그룹 Competitive Programming-Problem Solving and Contest | 영어 | [글](https://www.facebook.com/groups/192542874718174/posts/2154260068546435/) | 같은 Medium 글을 알림(영어): 병합 정렬 · 다익스트라 · Raft를 같은 축척으로 그린 NS 다이어그램과 플로차트, NS는 3분의 1에서 절반의 지면, 편집기에서 열려 고칠 수 있음, 8,000줄 배치 이야기. 본문에 Medium 주소(링크 카드). #NassiShneiderman #AriadneNSD #Struktogramm #algorithms. 메인테이너 개인 계정 | 공개(승인 없이) |
