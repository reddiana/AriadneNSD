---
title: "홍보: 개발자에게 알리는 글"
tags:
  - plan
updated: 2026-12-13
draft: false
---

# 홍보: 개발자에게 알리는 글

> [!abstract] 이 문서는
> GeekNews · Hacker News · Reddit · LinkedIn · 페이스북 그룹에 올릴 글의 초안과 페이스북 그룹 후보, 소재 후보입니다. 초안 번호는 쓴 차례라 건너뜁니다(목록 사이트는 [[promotion-listings]], 교사용은 [[promotion-teachers]]). 방향과 올릴 곳의 순서는 [[promotion]].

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

(2026-12-13. Medium 글 "Same Logic, Half the Page"를 알리는 글. r/compsci의 7번 "No Software Demos"에 맞춰 도구가 아니라 "NS 다이어그램이 왜 흥미로운가"를 본문에 직접 쓰고, 링크는 끝에 덧붙임. 6번 "No Slop"에 맞춰 만든 사람임과 AI 번역을 밝힘. LinkedIn처럼 "A4 네 장"은 넣지 않음. 글 종류는 Text. 올리는 것은 메인테이너가 손으로 → [[promotion-howto#3. Reddit (r/algorithms · r/coolgithubprojects · r/compsci)]])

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
|  | [Algorithms & Data Structures](https://www.facebook.com/groups/algoandds/) | 영어 | 2.2천 | 0 | 활동이 없어 추천하지 않음. 2026-11-22에 올린 글이 관리자 승인을 기다림 → [[promotion-log#올린 기록]] |
|  | Data Structures and Algorithms + LeetCode Problems for Beginners | 영어 | 확인 못 함 | 확인 못 함 | 후보 조사 뒤 메인테이너가 찾아 2026-11-22에 올림 → [[promotion-log#올린 기록]] |
|  | Coding Questions | 영어 | 확인 못 함 | 확인 못 함 | 후보 조사 뒤 메인테이너가 찾아 2026-11-22에 올림. 관리자 승인을 기다림 → [[promotion-log#올린 기록]] |

뺀 곳: [Data Structures and Algorithms Discussion](https://www.facebook.com/groups/datastructuresdiscussion/)(5.5만, 비공개, 지난달 글 0), 같은 이름의 작은 그룹들(글 0).

### 페이스북 밖의 PS · 알고리즘 독자

| 곳 | 말 | 메모 |
| --- | --- | --- |
| ~~[Codeforces 블로그](https://codeforces.com/recent-actions)~~ | 영어 | 뺌(2026-12-06, 메인테이너: "Codeforces는 뺍시다"). 새 계정은 블로그 글을 쓸 수 없고, rated 대회에 한 번 참가하거나 trusted user여야 함(가입 뒤 나온 안내). 글 하나를 위해 대회를 치르기에는 품이 많이 듦. 그 전에 적은 것: 누구나 블로그 글을 씀. 한국 PS 고수도 많음. 광고로 보이면 비추천(downvote)이 쌓이므로 "22개 알고리즘을 NS 차트로 그려 봄"처럼 그림을 앞세움. `codeforces.com/blog`는 이제 404이고, 글은 `/blog/entry/<번호>`, 새 글 목록은 첫 화면과 [Recent actions](https://codeforces.com/recent-actions)에 보임(2026-12-06 확인). 도구를 알리는 짧은 글도 좋은 반응을 받음: [Algillion 소개](https://codeforces.com/blog/entry/158900) +154 · 댓글 30(2026-12-06) |
| [PS 마이너 갤러리](https://gall.dcinside.com/mgallery/board/lists/?id=ps) | 한국어 | 익명이라 반응이 거침. 그림 몇 장을 보여 주고 의견을 묻는 글로 |
| Reddit r/algorithms · r/coolgithubprojects · r/compsci · r/leetcode · r/competitiveprogramming | 영어 | 앞의 셋은 순서를 정함, r/computerscience는 뺌 → [[promotion-howto#3. Reddit (r/algorithms · r/coolgithubprojects · r/compsci)]] |
| velog · 블로그 "NS 차트로 보는 KMP" 같은 글 | 한국어 | 검색으로 찾아오게 → [[promotion#방향]] |

출처: [JihunDev/awesome-developer-community-in-korea](https://github.com/JihunDev/awesome-developer-community-in-korea), [bartkim0426/korea-dev-community](https://github.com/bartkim0426/korea-dev-community)(2018), [Codeforces: Facebook Group](https://codeforces.com/blog/entry/12999), [Codeforces: Competitive programming (mini)group](https://codeforces.com/blog/entry/11369), [daily.dev: Best Competitive Programming Communities](https://daily.dev/blog/best-competitive-programming-communities/)

## 초안 5: 페이스북 그룹

(메인테이너가 [[#초안 4: LinkedIn]]의 한국어 본문에서 발췌해 씀)

**올린 그룹:** 2026-11-22 밤에 영어판으로 세 곳(Algorithms & Data Structures · Data Structures and Algorithms + LeetCode Problems for Beginners · Coding Questions). 국문판은 올리지 않음. 때와 주소는 [[promotion-log#올린 기록]]. 2026-12-13에 Medium 글 알림으로 세 곳(Data Structures and Algorithms + LeetCode Problems for Beginners · ★ Data Structures and Algorithms · ★ Competitive Programming-Problem Solving and Contest)에 올림. ★ 두 곳은 이때 가입함(공개 그룹이라 바로 가입되고 글도 승인 없이 공개됨). LeetCode Problems for Beginners도 가입이 풀려 있어 다시 가입함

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
