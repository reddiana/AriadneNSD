---
title: 특허 검색
tags:
  - diary
updated: 2026-12-15
---

# 특허 검색

AriadneNSD의 **접기 영역**(블록 묶음을 접었다 폈다 하는 것)과 호출 블록의 **펴 보기**(호출 블록 자리에 Method의 블록을 보여 주는 것)는 EasyCODE의 기능을 본떴다(→ [[06-folding]], 이상향으로서의 EasyCODE는 [[01-requirements]]의 참고 제품). 메인테이너가 "EasyCODE가 이 기능들로 특허를 낸 적이 있나" 걱정해서 2026-12-13에 찾아본 기록이다. 무엇을 어떤 순서로 살펴봤고 무엇을 찾았는지 적는다.

> [!warning] 법적 판단이 아니다
> Claude가 공개 특허 DB를 검색하고 청구항을 읽은 사전 조사다. 상용으로 낼 때 확실히 하려면 변리사의 FTO(실시 가능성) 조사가 정석이다.

## 결론

- EasyCODE를 만들었거나 판 회사의 특허는 찾지 못했다.
- NS 차트(Nassi-Shneiderman, structogram, Struktogramm, NS chart)에서 접기 · 펼치기와 겹치는 특허는 하나 있었지만 **2010년에 만료**되었다(US5262761A).
- 일반 코드 편집기의 접기(code folding)까지 넓히자 **지금 효력이 있는 특허가 하나** 나왔다: Microsoft **US9317257B2**(2032년 만료 예상). 생각은 펴 보기와 가장 비슷하지만, 독립항마다 "펼친 코드들 사이에서 같은 기호를 찾아 강조"하는 요소가 들어 있다. 지금의 AriadneNSD에는 그런 강조가 없다.
- **앞으로 조심할 점:** 펴 본 호출 블록과 바깥 다이어그램에서 같은 변수 · 이름을 함께 강조하는 기능은 US9317257B2의 청구항에 가까워진다. 2032년 전에 넣으려면 먼저 다시 살펴본다.

## 왜 크게 걱정하지 않아도 되나

- 특허는 출원일로부터 20년까지만 효력이 있다. EasyCODE의 이 기능들은 1990년대부터 판 제품에 있었으므로, 그때 누가 특허를 냈어도 이미 만료되었다.
- 나중에 같은 기능으로 특허를 받았다면, 이미 공개되어 있던 EasyCODE 자체가 그 특허를 무효로 만드는 근거(prior art)가 된다.
- 기능을 본뜨는 것은 저작권 문제가 아니다. 저작권은 화면 디자인 · 아이콘 · 매뉴얼 문구를 그대로 베낄 때의 문제다.

## 살펴본 차례

### 1. EasyCODE의 주인들

출원인 이름으로 찾으려고 먼저 EasyCODE를 누가 만들고 팔았는지 확인했다(EasyCODE의 [역사 페이지](https://www.easycode.de/en/contact/history.html), [독일어 위키백과](https://de.wikipedia.org/wiki/EasyCODE)).

| 시기 | 회사 | 한 일 |
| --- | --- | --- |
| ~1999 | Siemens PSE(비엔나) | EasyCODE · EasyCASE의 처음 주인 |
| 1999~ | BKR Softwareberatung und -entwicklung GmbH(뉘른베르크) | 제품을 넘겨받음. 2001년 V6.8이 BKR이 처음 만든 판 |
| 2002~ | EASYCODE GmbH(뉘른베르크) | 지금의 개발 · 판매. 미국에 자매 회사 EASYCODE Inc. |

두 페이지 모두 특허(Patent, patentiert, Schutzrecht) 이야기가 없다. BKR이 1995년 미국에 낸 "EASYCODE"는 [상표](https://uspto.report/TM/74694366)이고 지금은 취소되었다.

### 2. 출원인 이름으로 검색

Google Patents에서 출원인을 `easycode`, `BKR Software`로 찾았다. EasyCODE와 상관없는 중국 회사의 특허 두 건만 나왔다. Siemens의 특허 가운데 NS 차트가 나오는 [EP2455855A1](https://patents.google.com/patent/EP2455855A1/de) · [EP2469364A1](https://patents.google.com/patent/EP2469364A1/de)(2010년)은 NS 차트를 순서도의 한 예로 들었을 뿐 편집기 기능을 청구하지 않는다.

### 3. NS 차트 전반으로 검색

메인테이너가 범위를 넓혀 "NS 다이어그램 관련 특허 중에 있는지"도 보자고 했다. NS 차트의 여러 이름(Nassi-Shneiderman, Nassi-Schneiderman, structogram, Struktogramm, NS chart, NS diagram)을 넣었다.

| 검색 | 결과 |
| --- | --- |
| `"Nassi-Shneiderman"`, 2010년 이전 우선권 | 22건. 관련 있는 것은 아래 US5262761A 하나 |
| NS 차트의 이름들 + collapse · fold · expand · zuklappen · aufklappen + editor · display, 2006년 이후 우선권(아직 효력이 있을 수 있는 것) | 104건. 모두 다른 분야의 발명 설명에 Struktogramm 그림을 쓴 것. 편집기의 접기나 호출 펴 보기를 청구한 것은 없음 |
| NS 차트의 이름들 + 그래픽 프로그래밍 분류(CPC G06F8/34 등) | 87건. "structure chart"가 섞여 잡음이 많음. 관련 있는 것은 아래 WO2007014522A1 하나 |
| `Struktogramm`만 | 286건. 대부분 기계 · 전기 발명의 순서 그림 |

눈여겨본 두 건:

- [US5262761A](https://patents.google.com/patent/US5262761A/en) "Displaying hierarchical tree-like designs in windows"(Scandura, Intelligent Micro Systems, 1989년 출원). NS 차트와 비슷한 FLOWforms에서 상자를 펼치면 그 자리에 세부 구조가 들어간다. 접기 · 펼치기와 생각이 겹치지만 **2010-11-16에 만료**(상태 "Expired - Fee Related").
- [WO2007014522A1](https://patents.google.com/patent/WO2007014522A1/en)(중국 개인 출원, 2005년 우선권). NS 차트 같은 그림을 중첩 객체로 그리는 방법. 상태 "Ceased"이고, 2005년 우선권이라 어디서 등록되었어도 20년이 지났다.

### 4. 일반 코드 편집기의 접기로 검색

메인테이너가 "접기 영역은 접었다 폈다 하는 기능"이라고 다시 짚었다. NS 차트가 아니라 코드 편집기의 접기 특허가 넓게 걸려 있을 수 있어서 code folding · collapsible region · collapsible block · folded region을 편집기 분류(CPC G06F8/33 · G06F8/34)에서 찾았다. 36건이었고, 대부분 "편집기가 접기를 제공한다"처럼 배경으로만 썼다. [CN112860241A](https://patents.google.com/patent/CN112860241A/zh)(그래픽 프로그래밍 명령의 접기 · 펼치기)는 중국에만 낸 공개 출원이다.

여기서 지금 효력이 있는 것이 나왔다.

**[US9317257B2](https://patents.google.com/patent/US9317257B2/en) "Folded views in development environment"**

| 항목 | 내용 |
| --- | --- |
| 출원인 | Microsoft Technology Licensing, LLC(발명자 Andrew C. Bragdon) |
| 우선일 · 등록 | 2012-06-22 · 2016-04-19 |
| 상태 | Active, 예상 만료 2032-06-22 |
| 내용 | 소스 코드 편집기에서 다른 코드를 가리키는 줄 바로 아래에 그 코드를 접힌 모습으로 붙이고, 펼쳐 같은 자리에서 보게 한다 |
| 독립항 1 · 18항 | 소스 코드 편집기 + 접힌 모습을 그리는 것 + **펼친 코드와 원래 코드 사이에서 같은 기호를 찾아 강조** |
| 독립항 7항 | 접힌 코드 조각 **둘 이상**을 같은 자리에 보이고 + **그 둘 사이에서 같은 기호를 찾아 강조** |

특허 침해는 한 청구항의 요소를 모두 갖춰야 성립한다. 펴 보기는 펼치기까지만 하고 기호를 강조하지 않으므로 독립항의 범위 밖일 가능성이 크다. 확인으로 `src/packages/core/src/layout/call-text.ts`와 `src/packages/editor/src/commands/`에서 강조(highlight) 동작을 찾았고, 없었다.

### 5. 독립항을 읽는 법

메인테이너가 "독립항마다 강조가 있다는 게 무슨 소리냐"고 물어 청구항을 풀어 보았다.

- **독립항**은 다른 청구항을 가리키지 않고 혼자 서는 청구항이고, 권리의 범위를 정한다. **종속항**은 "청구항 7의 방법에서, 더 나아가 …"처럼 앞 청구항을 이어받아 조건을 더하므로 범위가 더 좁다.
- 침해는 **어느 한 청구항의 요소를 모두** 갖출 때만 성립한다(all-elements rule). 그래서 독립항이 "적어도 이것은 다 해야 걸린다"는 최소 조건이다.
- US9317257B2의 청구항 20개 가운데 독립항은 1 · 7 · 18항이다. 셋 모두 "같은 기호를 찾아 대응시키고(correlate) 강조하는(highlight)" 요소를 갖는다. 명세서의 예로는 함수에 `x`를 넘기고 그 매개변수가 `y`일 때 바깥의 `x`와 펼친 함수 안의 `y`를 함께 칠한다. 종속항은 독립항을 이어받으므로 모두 이 요소를 포함한다.

| 독립항 | 요소 |
| --- | --- |
| 1항(장치) | 소스 코드 편집기 · 첫 코드 안의 참조 자리에 둘째 코드를 접힌 모습으로 그림 · **첫 코드와 둘째 코드 사이 기호의 대응과 강조** |
| 7항(방법) | 첫 코드를 보임 · 둘째 · 셋째 코드를 접힌 모습으로 보임 · **둘째와 셋째 사이 기호의 대응과 강조** |
| 18항(시스템) | 1항과 비슷하고, 접힌 조각 둘(둘째 · 셋째)과 **그 사이 기호의 대응과 강조** |

주의할 점 두 가지:

- "symbol"은 넓게 읽힐 수 있다. 변수뿐 아니라 함수 이름 같은 식별자도 된다. 펴 본 호출 블록을 선택했을 때 바깥의 호출 이름과 안의 Method 헤더 이름을 함께 강조하는 동작도 가까워질 수 있다.
- 1항의 첫 요소 "첫 코드를 편집하는 편집기"는 바깥 다이어그램을 편집하는 AriadneNSD에도 들어맞을 수 있다. "source code editor"를 NS 차트 편집기에 적용할지는 해석의 문제지만, 이것에 기대기보다 강조 요소가 없다는 것을 차이로 본다.

### 6. 펴 보기의 "보기만 · 접힘은 그 자리의 것"과 견주기

메인테이너가 "펴 본 곳 안에서 접기 영역을 만들어도 원래 Method에 영향이 없고 각각 독립적으로 보이니, 그 부분은 이 특허와 다르지 않냐"고 물었다. AriadneNSD의 동작은 [[06-folding#호출 블록 펴 보기]]에 있다.

| | AriadneNSD의 펴 보기 | US9317257B2의 folded view |
| --- | --- | --- |
| 펼친 안쪽의 편집 | 보기만 한다. 내용을 바꾸는 명령은 막는다 | 편집할 수 있고, 펼친 곳에서 고치면 원래 코드가 고쳐진다(종속항 3항) |
| 펼친 안쪽의 접힘 | 그 호출 블록 자리의 것. 원래 Method, 같은 Method를 부르는 다른 호출 블록과 서로 영향이 없다 | 청구항에 그런 구분이 없다 |

다른 것은 맞지만, 범위 밖이라는 근거는 되지 못한다. 독립항 1 · 7 · 18항에는 "펼친 곳을 편집할 수 있다"나 "펼친 곳의 접힘이 원본과 이어진다"는 요소가 없다. 편집은 종속항 3항에만 있다. 그래서 이 차이는 3항에 걸리지 않는 이유일 뿐이고, AriadneNSD가 독립항의 범위 밖이라고 보는 근거는 여전히 **기호를 찾아 강조하지 않는다**는 것 하나다.

## 보지 못한 곳

- 한국 [KIPRIS](https://www.kipris.or.kr/)와 일본 [J-PlatPat](https://www.j-platpat.inpit.go.jp/). 일본에는 PAD · HCP 같은 NS 차트 비슷한 그림이 따로 있다.
- 독일 특허청의 DEPATISnet과 유럽 Espacenet을 따로 검색하지 않았다(Google Patents가 대부분을 담지만 빠짐이 있을 수 있다).
- 청구항 전부를 읽은 것은 US9317257B2뿐이다. 이 특허의 모출원(US 13/530,132, 2012년)은 같은 패밀리로 묶여 따로 보이지 않았고, 그 청구항은 확인하지 못했다.

## 특허를 낼 만한 것이 있나 (2026-12-15)

다른 AI(Muse)와 메인테이너가 거꾸로 AriadneNSD가 특허로 낼 만한 것이 있는지 검토했다. 결정은 없고 결론은 "거의 없음, 출원하지 않음"이다. 법률 자문이 아니다.

- 후보 여섯(구조 편집 · 감싸기, `.ns.svg`의 그림 + 원본 한 파일, 공유 링크, Claude skill, 접기 영역 · 펴 보기 · Method로 빼기, Event/Method 헤더 · Try)에 모두 선행기술이 있다: IDE의 Surround With · 코드 접기 · Extract Method, Blockly · Scratch, draw.io · Excalidraw의 그림에 원본 넣기, Mermaid Live의 URL 조각 공유, Structorizer.
- 이미 공개했고(GitHub · 사이트 · GeekNews) Apache-2.0 제3조로 특허 라이선스도 준 상태다. 본인 공개 뒤 출원은 한국(특허법 제30조) 12개월, 미국 1년, 유럽 · 중국은 사실상 없다.
- 막을 경쟁자도 행사할 상대도 없어 비용만 든다. 이름 · 로고 상표가 더 지킬 가치가 있을 수 있어 [[backlog]]에 올렸다. 특허를 진지하게 하려면 변리사의 KIPRIS 선행기술 조사가 첫 단계다.
