---
title: 경쟁 도구의 평판
tags:
  - promotion
updated: 2026-12-15
---

# 경쟁 도구의 평판

[[competitors|경쟁 도구]]가 사용자 · 교사 사이에서 무엇으로 칭찬받고 무엇으로 불평을 듣는지 모은 것과, 그 가운데 AriadneNSD가 들일 만한 것의 후보입니다. 메인테이너: "경쟁 제품들이 어떤 부분에서 회자가 되고 있는지 그런 것들을 좀 찾아봐 주세요. 그 중에서 정말로 괜찮은 것들은 도입을 진지하게 검토하겠습니다."(2026-12-15)

2026-12-15에 Sonnet 에이전트 여섯이 웹을 읽어 요약한 것입니다. 도구의 자기 소개가 아니라 사용자가 말한 곳(리뷰 · 이슈 · 포럼 · 블로그)을 찾았습니다.

> [!warning] 사용자의 목소리는 아주 적다
> Reddit과 gutefrage.net은 자동으로 읽으면 403으로 막혀 읽지 못했고, lehrerforen.de · ZUM · bildung.social(Mastodon)은 검색에 거의 걸리지 않거나 로그인이 필요했습니다. 읽은 것은 GitHub · GitLab 이슈, SourceForge · AlternativeTo 리뷰 몇 건, 오래된 독일 포럼 글 몇 개, 도구를 모아 소개한 블로그입니다. 그래서 아래의 "여러 곳"은 많아야 대여섯 곳이고, 이슈는 반응(👍)이 거의 없어 댓글 수로만 무게를 봤습니다.

## 1. 무엇이 회자되나

### 도구를 고르는 기준

- **설치 없음 · 학교 PC · 태블릿:** 가장 자주 나온다. Java가 필요한 도구(Structorizer · whiledo · hus)가 학교 PC와 iPad에 맞지 않는다는 말이 까닭으로 붙는다. [weswegen.de](https://weswegen.de/struktogramm-erstellen-website/), [GIGA](https://www.giga.de/downloads/artikel/struktogramm-editor-passendes-tool/). logsi는 태블릿 터치와 로그인 없음을 내세우고([nassi-designer.de](https://nassi-designer.de/)), Struktog에는 Safari에서 끌어 놓을 자리가 보이지 않는다는 이슈가 있었다([GitLab #11](https://gitlab.com/dev-ddi/cs-school-tools/struktog/-/issues/11)).
- **무료:** 추천되는 도구는 모두 무료다.
- **시험의 표기:** 포럼에서는 "선생님이 기대하는 형식과 도구를 먼저 물어보라"는 답이 나온다([vb-paradise](https://www.vb-paradise.de/index.php/Thread/122855-Struktogramm-machen/)). logsi는 바덴뷔르템베르크 Abitur의 표기를, ZAP-Hosting은 DIN 66261을 내세운다. diagrams.net에는 DIN 도형이 없어 전용 편집기를 쓴다는 말도 있다(weswegen.de). StruktoLab에는 If의 빗금이 칸 중간에서 끝나는데 위키백과 그림처럼 아래 끝까지 가는 고전 모양을 달라는 교사의 이슈가 열려 있다([#20](https://github.com/openpatch/struktolab/issues/20)).
- **코드 생성:** 포럼에서 Structorizer를 추천하는 첫 까닭이다. 구조를 먼저 그려 논리 오류를 찾은 뒤 코드로 옮긴다([bascomforum](https://bascomforum.de/index.php?thread%2F13-tool-zum-erstellen-von-struktogrammen-nassi-shneiderman-diagrammen%2F=), [supernature-forum](https://www.supernature-forum.de/threads/hilfe-struktorgramm.102614/)). Flowgorithm을 쓰는 교사도 그림을 여러 언어의 코드로 바꿔 보는 것이 절차적 사고와 진짜 코드를 잇는다고 했다([HN](https://news.ycombinator.com/item?id=42467741)). Struktog에도 C · C++ · C# 요청이 있었다([#24](https://gitlab.com/dev-ddi/cs-school-tools/struktog/-/issues/24)).
- **독일어 화면:** Structorizer의 장점으로 꼽힌다. 반대로 Structorizer의 제어 구조 라벨이 기본값으로 프랑스어라 설정에서 바꿔야 했다는 불평도 있다(supernature-forum).

### 칭찬받는 점

| 무엇 | 어느 도구 | 근거 | 얼마나 |
| --- | --- | --- | --- |
| 빨리 시작하고 쉽게 고치고 옮긴다 | hus Struktogrammer, Structorizer | [hus 리뷰](https://sourceforge.net/projects/struktogrammer/reviews/), [Structorizer 리뷰](https://sourceforge.net/projects/structorizer/reviews) | 리뷰 셋 |
| 작고 가볍다, 그리기만 한다(USB에서 실행) | hus | weswegen.de(소개 글쓴이의 견해) | 한 곳 |
| 단계별 실행, 초기화하지 않은 변수 경고, 거북이 그래픽 | Structorizer, Flowgorithm | [informatikzentrale.de](https://www.informatikzentrale.de/struktogramme.html), [Flowgorithm 리뷰](https://alternativeto.net/software/flowgorithm/about/) | 두 곳 |
| 그림을 여러 언어의 코드로 | Structorizer, Flowgorithm | 위 포럼 · HN | 여러 곳 |
| 수업 · 시험 준비에 맞고 설치가 없다 | Struktog | weswegen.de, [inf-schule](https://inf-schule.de/infschule/softwarewerkzeuge/struktog)(추천 목록, 까닭 없음) | 두 곳 |
| 고정된 구조가 초보에게 맞다 | Flowgorithm | HN | 한 곳 |

### 불평 · 요청

| 무엇 | 어느 도구 | 근거 |
| --- | --- | --- |
| 내보낸 그림이 잘리거나, 배경이 없거나, 항목이 빠지거나, 편집 아이콘이 찍힘 | whiledo, Struktog | [whiledo #5](https://github.com/kekru/struktogrammeditor/issues/5), Struktog #12 · #21 · #25 · #26 · #29 · #32 |
| 인쇄가 안 됨, 그림 하나에 블록 하나만 내보내짐 | hus | hus 리뷰 |
| 칠하지 않은 흑백 그림, 흐린 그림(SVG를 달라), PDF | StruktoLab | [#12](https://github.com/openpatch/struktolab/issues/12) · #2 · #3(댓글 6) |
| 넓거나 깊은 그림이 읽기 어렵고, 분기 폭이 50%로 고정돼 글자가 넘침, 한쪽이 빈 If가 자리를 버림 | Struktog, StruktoLab | Struktog #15 · #35, StruktoLab #4 · #6 |
| 그린 뒤 고쳐 보기가 어렵다 | Structorizer | 오펜부르크 대학 학사 논문(검색 요약으로만 봄) |
| 처음 쓰는 사람을 위한 둘러보기가 없고, 블록에 적는 문법 안내가 없고, 툴바의 추가 버튼이 너무 많다 | Structorizer | [#459](https://github.com/fesch/Structorizer.Desktop/issues/459)(댓글 23), [#510](https://github.com/fesch/Structorizer.Desktop/issues/510)(25), Structorizer 리뷰 |
| Java · macOS 설치 문제, 설치 파일 · 자동 업데이트 요청 | Structorizer | [#912](https://github.com/fesch/Structorizer.Desktop/issues/912)(45), #537(31), #871 · #676 |
| 실행기의 버그(Case, `=` 비교, 변수 형) | Structorizer | #39(17) · #49 · #408 |
| 코드 가져오기의 한계(C의 구조체 · 증감 연산자, COBOL) | Structorizer | [#354](https://github.com/fesch/Structorizer.Desktop/issues/354)(213), #1081 · #1087 |
| 다른 웹 페이지에 임베드(URL에서 불러와 iframe으로) | Struktog | [#22](https://gitlab.com/dev-ddi/cs-school-tools/struktog/-/issues/22) |
| 함수, 여러 catch의 try, break, 실행 취소, 단축키, 다국어, 오프라인 | Struktog | #13 · #14 · #31 · #18 · #7 · #19 · #33 · #16 |
| 작은 프로그램을 넘기 어렵다 | Flowgorithm | HN |
| 잦은 충돌 | StruktEd, whiledo | supernature-forum, whiledo #8 |

구조도 자체에 대한 말도 있었습니다. 처음 설계는 순서도보다 다섯 배쯤 오래 걸리고 세부 수준을 고르기 어렵지만, 그리는 동안 오류가 보이고 프로그램은 2 ~ 3배 빨리 끝난다는 글([Computerwoche](https://www.computerwoche.de/article/2862706/wie-ich-lernte-struktogramme-zu-lieben.html)), 숙제로 그리기가 지루하고 헷갈렸다는 댓글, `goto` · 예외를 그리지 못한다는 댓글([HN 검색](https://hn.algolia.com/api/v1/search?query=nassi-shneiderman&tags=comment))입니다.

한국에서는 정보처리기사 이론으로만 나오고([itwiki](https://itwiki.kr/w/N-S_%EC%B0%A8%ED%8A%B8)), 그릴 도구를 묻거나 추천하는 글은 찾지 못했습니다.

사용자 목소리를 거의 찾지 못한 도구: VisuStruct(AlternativeTo 좋아요 2, 리뷰 0), ZAP-Hosting, Struktograf, sbide, strukto.io, logsi, EasyCODE, Specman, RigVe, rombik. 함부르크 응용과학대학 학사 논문(Strothmann 2014, [PDF](https://reposit.haw-hamburg.de/bitstream/20.500.12738/6604/1/BA_Strothmann.pdf))은 VHDL 코드 생성을 위해 EasyCODE와 Structorizer를 비교한 것이라 학교의 요구는 없습니다. 그 논문은 Structorizer를 고르지 않은 까닭으로, 블록에 자유 글을 적는 방식이 코드 생성에는 너무 느슨하다는 점을 들었습니다.

## 2. 도입 후보

"있음"은 AriadneNSD 웹 0.10.7에 있는 것입니다.

> [!success] 고른 것 (2026-12-15, 메인테이너)
> C1 · C3 · C4 · C5 · C6을 [[backlog#경쟁 도구에서 가져올 것]]에 넣었습니다. C7(연습 문제 페이지)은 넣지 않았습니다. C2 · C8 · C9는 지금대로 두고, C10은 광고 자리를 정할 때의 근거로만 둡니다.

| # | 회자되는 것 | AriadneNSD | 도입 비용 | 우리 방향과 | Claude의 소견 |
| --- | --- | --- | --- | --- | --- |
| C1 | 다이어그램 → 코드 변환(코드 생성) | 없음. [[01-requirements#^r-code\|R-CODE-02]](P2, "편집기 기본 기능이 안정된 뒤") · [[01-requirements#^r-ide\|R-IDE-04]]. Claude skill은 코드에서 그림을 만듦 | 중: 블록 글자를 그대로 옮긴 뼈대, 블록 텍스트의 언어([[01-requirements#^r-lay\|R-LAY-06]])마다 | 맞음. 실무 문서에도 수업에도 쓰임 | ★ 가장 많이 회자됨. 생성한 코드를 읽기 전용 패널로 보여 주는 것부터, Python 하나로 |
| C2 | 단계별 실행 · 변수 보기 · 변수 경고 | 없음. [[01-requirements#^r-code\|R-CODE-04]](P2), [[01-requirements#^r-core\|R-CORE-03]]은 교육용 기능을 뒤에 둠 | 큼: 블록 글자를 식으로 읽는 해석기가 필요 | 어긋남. 블록 글자는 자유 글 | 지금처럼 미룸 |
| C3 | 의사코드 → 다이어그램 변환 | 비슷: `text/plain` 붙여넣기는 줄마다 처리 블록, AI가 준 텍스트로 열기, Claude skill. [[01-requirements#^r-code\|R-CODE-01]](P2) · [[01-requirements#^r-fmt\|R-FMT-12]](P3) | 중: 들여쓰기 기반 `if` · `while` · `else`를 파싱해 블록 트리로 | 맞음. AI 대화창의 형식, `nschart` 코드 블록과 한 문법으로 묶을 수 있음 | ★ 붙여넣기 때의 변환부터. 문법은 `nschart`의 미결정과 함께 정함 |
| C4 | 임베드: iframe으로 다른 웹 페이지(LMS · 학교 홈페이지 · 블로그)에 다이어그램 넣기 | 비슷: 공유 링크와 보기 모드([[06-web#3. 공유 URL과 보기 모드]]), `.ns.svg`는 그대로 그림 | 작음 ~ 중: 툴바 없는 임베드용 뷰와 임베드 코드 복사, "AriadneNSD에서 열기" 링크 | 맞음. Confluence · Obsidian과 같은 쪽 | ★ |
| C5 | 시험 · 교과서의 표기법 맞춤(주마다의 Abitur, 고전 If 빗금) | 비슷: DIN 66261 모양, 독일어 `ja` · `nein` · `sonst`, 갤러리의 수업 표기 | 중: 주마다의 Abitur 시험 자료와 우리 렌더링을 비교 검토, 다르면 문서 설정에 옵션 추가 | 맞음. 교사 홍보의 문턱 | ★ 비교 검토부터 |
| C6 | 설치 없음 · 태블릿(iPad) 지원 | 비슷: 웹, Android Chrome 터치(R-NFR-08, P0). iPad Safari는 확인하지 않음 | 작음 ~ 중: iPad Safari 터치 테스트와 수정 | 맞음 | ★ |
| C7 | 연습 문제 · 퀴즈 | 비슷: 갤러리의 수업용 예제 12개. 퀴즈(logsi)는 교사 계정 · 서버가 필요 | 연습 문제 페이지는 작음, 퀴즈는 큼 | 연습 문제는 맞음, 퀴즈는 어긋남(서버 없음) | 고르셔도 좋음: 연습 문제만 |
| C8 | 순서도로 바꿔 보기 | 없음 | 중 | 애매. NS 차트 편집기의 일이 아님 | 넣지 않음 |
| C9 | 코드에서 그림 만들기(가져오기) | 비슷: Claude skill([[01-requirements#^r-skill\|R-SKILL-02]]). [[01-requirements#^r-code\|R-CODE-03]](P2) | 큼: 언어마다 파서 | 맞음, 지금은 Claude skill이 맡음 | 지금대로 |
| C10 | 광고 · 로그인 · 추적 없음 | 로그인 · 추적은 없음. 광고는 계획([[01-requirements#^r-web\|R-WEB-08]]) | — | 결정할 것 | logsi가 내세우는 점. 광고 자리를 정할 때([[01-requirements#6. 미결정 사항]]) 교사에게 마이너스가 될 수 있음을 근거로 둠 |

이미 있어 홍보에 쓸 것입니다. 기능으로 들일 것은 없습니다.

- **그린 뒤 고치기:** 감싸기 · 풀기 · 끌어 놓기 · 실행 취소. 오펜부르크 논문과 Computerwoche의 불평에 바로 답한다.
- **큰 그림:** 분기 폭 자동 분배, 접기 영역, Method로 빼기, 호출 펴 보기, 줌. Struktog #15 · #35, StruktoLab #6, Flowgorithm의 불평에 답한다.
- **내보내기:** SVG · PNG(배율) · PDF(페이지 나눔) · 인쇄, 흑백 인쇄 테마([[09-visual-design#9.3 흑백 인쇄 팔레트의 값]]). 편집 표시는 저장되는 그림에 들어가지 않는다.
- **처음 쓰는 사람:** 튜토리얼 · 예제 · 갤러리 · 도움말 · 커맨드 팔레트.
- **설치 · 업데이트 없음, 독일어 화면, 그림 글자의 언어가 문서마다.**
- **함수(Method) · try · 탈출 블록.** Struktog의 요청에 있었던 것이다.
