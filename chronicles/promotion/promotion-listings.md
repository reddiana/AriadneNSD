---
title: "홍보: 목록 사이트와 저장소 소개"
tags:
  - plan
updated: 2026-12-13
draft: false
---

# 홍보: 목록 사이트와 저장소 소개

> [!abstract] 이 문서는
> AlternativeTo · GitHub awesome 목록에 올릴 글과 GitHub 저장소 About의 지금 값입니다. 방향과 올릴 곳의 순서는 [[promotion]].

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
3. 승인되면 Structorizer · VisuStruct · Flowgorithm 페이지에서 "Suggest Alternatives"로 AriadneNSD를 잇는다. [[promotion-log|올린 기록]]에 한 줄.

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

(한국어 대역: 안녕하세요. 이 PR은 "Algorithmen"의 Struktog 바로 다음에 AriadneNSD를 더합니다. 설치 · 가입 없이 브라우저에서 도는 무료 오픈 소스(Apache-2.0) Struktogramm 편집기이고, Structorizer 파일을 열고 저장합니다. 독일어 화면이 있습니다. 밝힘: 제가 만들었고, 독일어는 AI로 옮겼습니다. 목록에 맞지 않으면 닫아 주세요. 존칭 Sie는 [[promotion-teachers#메일: 메일링 리스트 운영자 · GI 주별 모임 · ZUM]]과 같게.)

PR은 메인테이너의 GitHub 계정으로 저장소를 fork해 README.md를 고치고 연다. 원하면 Claude가 fork · 커밋 · PR 만들기까지 `gh`로 하고, 열기 전에 메인테이너가 확인한다.

### Uneed

2026-12-17 메인테이너가 무료 출시로 등록하기로 정했습니다("Uneed는 무료로 등록해요"). Muse의 제안을 Claude가 [uneed.best의 글](https://www.uneed.best/blog/where-to-promote-open-source-project) · [가격 페이지](https://www.uneed.best/pricing) · [제출 페이지](https://www.uneed.best/submit-a-tool)로 확인했습니다. 제출은 메인테이너가 직접 하고, 새 계정이 생기면 `bureau/private/accounts.md`에 적습니다.

규칙(2026-12-17 읽음):

- 무료는 출시일이 **최소 50일 뒤**로 배정됩니다. 출시일에 업보트(추천) **10점**을 받아야 게시가 유지되고, **20점**이면 dofollow 링크가 남습니다. 따라서 업보트가 모자라면 게시가 내려갑니다.
- 유료는 $19.99(약 2주 뒤 배정, 10점부터 dofollow)와 $39.99(날짜 선택)입니다. 하지 않기로 했습니다.
- 오픈소스 카테고리는 출시일 뒤에도 목록에 남는다고 합니다. 주간 베스트는 구독자 34,000명 뉴스레터에 실립니다(Uneed가 밝힌 숫자).
- 자체 도메인이 있어야 합니다(`ariadnensd.com`). GitHub 링크만이면 거절됩니다. 제출 페이지의 첫 칸은 제품 이름과 주소 둘이고 "계정 없이 시작"이라 되어 있으나, 이름 · 소개 · 이미지 칸의 규격(글자 수 · 크기)은 그 뒤 화면에서 보이므로 제출하며 확인합니다.
- 2026-12-18 제출했습니다(무료 "Join the line"). 도구 페이지 https://www.uneed.best/tool/ariadnensd , 배정된 출시일 **2027-09-16**, 카테고리 Development, 태그 Development · Open Source · Productivity. 유료는 거절했습니다. 출시일에 업보트 10점 이상(게시 유지), 20점 이상(dofollow 유지)이 필요합니다 → [[promotion#확인할 것]]
- 2026-12-17(제출 전) 현재 AriadneNSD는 등록되어 있지 않습니다(`/tool/ariadnensd`는 404, 오픈소스 태그 목록에도 없음. 사이트 검색창은 확인하지 못함).

준비물:

| 준비물 | 상태 | 메모 |
| --- | --- | --- |
| 영어 한 줄 소개 | 초안 아래 | 글자 수 한도는 폼에서 확인 |
| 영어 설명(두세 문장) | 초안 아래 | |
| 태그 · 카테고리 | 초안 아래 | Open Source를 고름 |
| 스크린샷 3장 | 안 찍음 | ① 편집 화면(알고리즘 하나를 그린 모습), ② 갤러리, ③ Obsidian 또는 Claude 스킬 중 하나. 크기는 폼에서 확인 |
| 20초 데모 GIF | 안 찍음 | Muse 제안: 5분 투어의 "While로 감싸기". 기존 Shorts 녹화 스크립트(`src/apps/web/promo/`)를 쓸 수 있는지 먼저 확인 |
| 로고 | 있음 | `diary/assets/2026-10-10-logo-aegean-lady-rounded.svg`(PNG로 바꿔야 할 수 있음) |

한 줄 소개 후보(영어, 한국어 대역):

1. `Draw Nassi–Shneiderman diagrams in your browser by selecting and wrapping blocks` — 브라우저에서 블록을 골라 감싸는 것으로 NS 차트를 그립니다.
2. `A free, open-source NS diagram (structogram) editor with a Claude skill` — 무료 오픈소스 NS 차트(Struktogramm) 편집기, Claude 스킬 포함.

설명 초안:

> AriadneNSD is a free, open-source editor for Nassi–Shneiderman diagrams (structograms). You build a diagram by structural editing: select blocks, wrap them in a loop or a branch, and the layout adjusts itself. The saved `.ns.svg` is a plain SVG that shows as a picture anywhere and opens again in the editor. It runs in the browser without installing anything and also comes as an Obsidian plugin (beta) and a Claude skill.

한국어 대역: AriadneNSD는 NS 차트(Nassi–Shneiderman 다이어그램, Struktogramm)를 그리는 무료 오픈소스 편집기입니다. 블록을 골라 반복이나 분기로 감싸는 구조 편집으로 그리면 배치가 알아서 맞춰집니다. 저장되는 `.ns.svg`는 어디서나 그림으로 보이는 보통의 SVG이고 편집기에서 다시 열립니다. 설치 없이 브라우저에서 돌고, Obsidian 플러그인(베타)과 Claude 스킬로도 씁니다.

태그 후보: `nassi-shneiderman`, `structogram`, `diagram-editor`, `open-source`, `education`.

지킬 것: 출시일에 업보트를 부탁하더라도 대가를 걸지 않고 과장하지 않습니다(목록 사이트 공통 규칙). 설명은 AI가 도와 쓴 글이므로, 폼이 묻거나 규칙이 있으면 밝힙니다.

## GitHub 저장소 About

저장소 첫 화면 오른쪽의 About(설명 · Website · topics)이다. 저장소 파일이 아니라 GitHub 설정이라 git에 남지 않으므로 지금 값을 여기에 적는다. 바꿀 때는 메인테이너의 승인 뒤에 `gh repo edit`으로 하고 이 절을 고친다.

- **Description:** `Free, open-source editor for Nassi–Shneiderman diagrams (NS diagrams) in the browser. Draw by structural editing — select blocks and wrap them. Files are .ns.svg: picture and source in one. Obsidian plugin and Claude skill in beta.`
- **Website:** https://ariadnensd.com
- **Topics(10):** algorithm-visualization · claude-skill · diagram-editor · nassi-shneiderman · nassi-shneiderman-diagrams · ns-diagram · obsidian-plugin · open-source · structogram · struktogramm

경위(2026-12-11):

- muse(다른 AI)가 메인테이너와 몇 마디 나눈 뒤 브라우저에서 직접 About을 고쳤다(14:38Z, 14:41Z 두 번). 그 전의 값은 기록에 없다.
- Claude가 README · [[dr-0027-pricing-policy|DR-0027]]과 대 보고 두 곳을 고쳤다. README에서 Claude skill도 베타인데 "beta"가 Obsidian에만 붙어 있던 것, 우리 용어 "NS diagram"이 없던 것(Obsidian manifest · skill plugin.json의 `Nassi–Shneiderman diagrams (NS diagrams)`에 맞춤). 독일어권 교사에게 알리고 있어 topic `struktogramm`을 더했다. 메인테이너: "제안대로 고치기"(14:42Z).
- 2026-12-13: 저장소가 https://github.com/topics/nassi-shneiderman-diagrams 에 나오지 않아, 메인테이너의 허락으로 topic `nassi-shneiderman-diagrams`를 더했다.
