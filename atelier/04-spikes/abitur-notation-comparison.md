---
title: Abitur 표기 비교
tags:
  - research
updated: 2026-12-30
---

# Abitur 표기 비교

> [!abstract] 이 문서는
> 독일 각 주의 Abitur 공식 자료에 나온 Struktogramm의 표기를 AriadneNSD의 렌더링과 블록마다 비교한 결과입니다(할 일 C5의 1단계). 앱은 고치지 않았고, 차이를 어떻게 할지는 [[#차이와 추천]]에서 고릅니다.

## 결론

- **블록 모양은 거의 맞습니다.** If의 대각선은 본 자료 모두 조건 칸의 **아래 변**에서 만나고, Case의 default는 `sonst`(맨 오른쪽), 앞 조건 · 뒤 조건 반복의 모양도 같습니다.
- **문구는 주마다 다르지만 대부분 자유 입력입니다**(`wiederhole solange`, `zähle i von … bis`, `gib … zurück`). 그대로 적으면 됩니다.
- **차이는 넷입니다.** If 분기 라벨의 기본값(`wahr` · `falsch`를 쓰는 주가 많음), 빈 분기의 `∅`, 머리의 `Methode` 라벨, default 없는 Case.
- **전국에 하나인 표기 규정은 없습니다.** 규정을 글과 그림으로 낸 곳은 Niedersachsen · Baden-Württemberg · Hessen이고, 셋도 서로 다릅니다.

## 본 자료

확인한 날짜는 모두 2026-12-30입니다. "봤음"은 그림을 렌더링해 눈으로 확인했다는 뜻입니다. 남의 그림과 문장은 저장소에 옮기지 않았습니다.

| 주 | 자료 | 구분 | 그림 |
| --- | --- | --- | --- |
| Bayern | ISB의 Abitur 문제지 2011 ~ 2026([목록](https://www.isb.bayern.de/schularten/gymnasium/leistungserhebungen/abiturpruefung/informatik/), 예: [2024](https://www.isb.bayern.de/fileadmin/user_upload/Gymnasium/Leistungserhebungen/Abiturpruefung/Informatik/Informatik_2024_A.pdf)). 표기 규정 문서는 찾지 못함 | 공식 | 봤음 |
| Baden-Württemberg | [Operatorenliste für Struktogramme 2.2](https://informatik-bg.de/unterrichtsmaterial/struktogramme/operatorenliste-fuer-struktogramme-v2-2.pdf)(berufliches Gymnasium. [2026 Anforderungen](https://km.baden-wuerttemberg.de/fileadmin/redaktion/m-km/intern/PDF/Dateien/Berufliche_Schulen/26_Anforderungen_Abitur_2026.pdf) p.51이 이 판을 쓰라고 함) | 공식 문서, 비공식 host | 봤음 |
| Baden-Württemberg | [Formelsammlung Informationstechnik](https://mezdata.de/tgit/abi/FOSA-ITG-2019.pdf)(TG, 2019부터. 새 판 4.61은 보지 못함) | 공식 문서, 비공식 host | 봤음 |
| Baden-Württemberg | [Musteraufgaben 2027](https://km.baden-wuerttemberg.de/fileadmin/redaktion/m-km/intern/PDF/Dateien/Gymnasium/Dokumente_Abitur/Abitur_2027/INF_ABI27_MusterFundus_V3.0.pdf)(allgemeinbildendes Gymnasium, p.17) | 공식 | 봤음 |
| Niedersachsen | Ergänzende Hinweise zum Kerncurriculum Informatik, [2021판](https://cuvo.nibis.de/index.php?p=download&upload=260) · [2025판](https://cuvo.nibis.de/index.php?p=download&upload=788)(Abitur 2027부터) p.5 ~ 6 | 공식 | 봤음 |
| Hessen | [Informatik Glossar, Landesabitur 2026](https://kultus.hessen.de/sites/kultus.hessen.de/files/2025-12/la26-informatik-glossar.pdf) p.11 | 공식 | 봤음 |
| Nordrhein-Westfalen | [Abitur 2017의 교사용 자료](https://media.frag-den-staat.de/files/foi/511315/IF17_x_L_N1_GG.pdf) p.14. 문서에 "업무용" 표시가 있음 | 공식 문서, 비공식 host(FragDenStaat) | 봤음 |
| Mecklenburg-Vorpommern | [Abitur 2021 GK 문제](https://schule.informatik.uni-rostock.de/pluginfile.php/3924/mod_folder/content/0/2021_GK_A_V%C3%96.pdf) p.9. 문서에 게시 금지 표시가 있음 | 공식 문서, 대학 host | 봤음 |
| 전국 | KMK [EPA Informatik](https://www.kmk.org/fileadmin/Dateien/veroeffentlichungen_beschluesse/1989/1989_12_01-EPA-Informatik.pdf)(2004 개정) p.24 · [EPA Berufliche Informatik](https://www.kmk.org/fileadmin/Dateien/veroeffentlichungen_beschluesse/1979/1979_06_01-EPA-berufliche-Informatik.pdf)(2007 개정) p.50, p.73 ~ 74 | 공식 | 봤음 |

공식 그림을 찾지 못한 주:

| 주 | 상태 |
| --- | --- |
| Berlin | [Abitur 안내(2009)](https://bildungsserver.berlin-brandenburg.de/fileadmin/bbb/unterricht/faecher/naturwissenschaften/informatik/rahmenplaene/handreichung_abi_informatik.pdf)에 이름만 있고 그림은 없음. 학교마다 따로 내는 시험(dezentral). 비공식 교사 자료 하나는 [있음](https://www.siemens-gymnasium-berlin.de/sites/default/files/Artikel_oeffentlich/10_nur-stuktogramme-v26.pdf)(`ja` · `nein`, `:=`, 이 비교에는 넣지 않음) |
| Brandenburg · Bremen | 교육과정 문서에서 그림을 보지 못함 |
| Schleswig-Holstein | [Fachanforderungen](https://fachportal.lernnetz.de/files/Fachanforderungen%20und%20Leitf%C3%A4den/Sek.%20I_II/Fachanforderungen/21-14520%20Fachanforderungen%20Informatik%20SEK_WEB_PDF%20UA.pdf)은 Pseudocode를 씀 |
| Sachsen | 열어 본 [2025 Abitur 문제](https://schule.sachsen.de/ppdf/LK_INF_Abituraufgaben_2025.pdf) 등은 Pseudocode · Java · Python. 직업 Gymnasium의 2007 문제는 PAP |
| Hamburg · Sachsen-Anhalt · Thüringen · Rheinland-Pfalz · Saarland | 접속 실패 · 403이 겹쳐 확인하지 못함. 안 쓴다는 뜻이 아님 |

## 블록별 비교

"우리"는 그림 문구의 언어가 독일어일 때입니다(`core/src/render/build-scene.ts`, `core/src/i18n/messages.ts`에서 확인).

| 항목 | 우리 | Bayern | Baden-Württemberg | Niedersachsen | Hessen |
| --- | --- | --- | --- | --- | --- |
| If의 대각선 | 위 두 모서리 → 조건 칸 아래 변 | 같음 | 아래 변은 같음. Operatorenliste는 조건 아래의 좌우 변에서 시작 | 같음 | 같음 |
| If의 분기 라벨 | `ja` · `nein`(블록마다 고칠 수 있음) | `wahr` · `falsch` | `J` · `N`(Operatorenliste), `ja` · `nein` 또는 `wahr` · `falsch`(Formelsammlung), `ja` · `nein`(Musteraufgaben) | `wahr` · `falsch` | `ja` · `nein` |
| 빈 분기 | `∅` | 빈칸 | 빈칸(Formelsammlung), `∅`(Musteraufgaben) | 빈칸 | `∅` |
| Case의 빗금 | 긴 것 + 짧은 것, default 칸 왼쪽 아래에서 만남 | 본 하나(2017)는 긴 빗금 **하나**(default 없음) | 같음. 만나는 점이 라벨 줄 위 | 같음. 만나는 점이 라벨 줄 위 | 안 나옴 |
| Case의 default | `sonst`, 맨 오른쪽 | default 없는 그림만 봄 | `sonst`, 맨 오른쪽 | `sonst`, 맨 오른쪽 | 안 나옴 |
| 앞 조건 반복 | 조건 칸이 위, 문구는 자유 | `wiederhole solange …` | `Wiederhole solange …` · `solange …` | `solange …`(2025), `wiederhole solange …`(2021) | 안 나옴 |
| 뒤 조건 반복 | 조건 칸이 아래, 문구는 자유 | `solange …`(하나) | `solange …` | `wiederhole bis …` | `wiederhole solange …` |
| 횟수 반복 | While의 모양, 문구는 자유 | `zähle i von 0 bis n−1`, `für alle …` | `Zähle i von 0 bis 4, Schrittweite 1`, `für i:=0 bis n, Schritt: +1` | `wiederhole für i von 1 bis …`(2021), `wiederhole 100-mal` | `wiederhole für i=1 bis n-1` |
| 무한 반복 | 텍스트 없는 전용 블록(DIN 66261) | `wiederhole immer`라고 적은 앞 조건 반복 모양 | 안 나옴 | 안 나옴 | 안 나옴 |
| 값 돌려주기 | 처리 블록이나 탈출 블록(왼쪽 쐐기) | 직사각형 `gib … zurück` | 직사각형 `Rückgabe: …` | 직사각형 `gib … zurück` | 안 나옴 |
| 중간 탈출 | 탈출 블록(왼쪽 쐐기) | 안 나옴 | 왼쪽 쐐기(Formelsammlung) | 안 나옴 | 안 나옴 |
| 호출 | 호출 블록(세로 이중선) | 직사각형(이중선 없음) | 이중선 `Aufruf: …`(Operatorenliste, Musteraufgaben), 직사각형(Formelsammlung) | 직사각형 | 이중선 |
| 머리 | "제목처럼": `Methode` 라벨 + 굵은 이름 + 줄 | 대개 없음. 있으면 상자 위의 `name(…)` | 상자 위의 signature | 상자 위의 굵은 `name(p: Typ): Typ`(규정) | 상자 위의 `Algorithmus name(…)` |
| 대입 | 자유. 호출 결과 기호만 `←` · `=` 가운데 선택 | `=` | `=`(Operatorenliste, Musteraufgaben), `←` · `:=`(Formelsammlung) | `←` | `=` |

그 밖의 자료:

- NRW(2017): 대각선 아래 변, `wahr` · `falsch`, 빈칸, 반복 조건은 키워드 없는 물음.
- MV(2021): 대각선 아래 변, `WAHR` · `FALSCH`, `FÜR i = 1 BIS 32 SCHRITT 1`.
- KMK EPA: 대각선 아래 변, `J` · `N`, `Wiederhole … mal`, 호출은 직사각형.
- 병렬 처리와 Try는 어느 자료에도 나오지 않습니다.
- DIN 66261 본문(유료)은 보지 않았습니다. 이 문서의 "DIN 66261"은 이차 자료와 우리 설계 문서의 말입니다.

## 차이와 추천

> [!note] 정한 것 (2026-12-30, 메인테이너)
> 1번만 고치고(추천의 "가") 2 ~ 4번은 지금대로 둡니다. 고치는 일은 [[backlog|할 일]]의 C5입니다.

| 번호 | 차이 | 선택지 | 추천 |
| --- | --- | --- | --- |
| 1 | If 분기 라벨의 기본값. `wahr` · `falsch`를 쓰는 곳: Bayern, Niedersachsen, NRW, MV. 지금은 If마다 하나씩 고쳐야 함 | 가. 문서 설정에서 `ja` · `nein` / `wahr` · `falsch`를 고름(기본값은 지금대로) 나. 독일어 기본값을 `wahr` · `falsch`로 바꿈 다. 그대로 | **가.** 바뀌는 곳이 그림 문구 하나이고 Bayern 교사에게 바로 보이는 차이. `J` · `N`은 넣지 않음(Operatorenliste를 따를 때는 블록마다 고칠 수 있음) |
| 2 | 빈 분기의 `∅`. Bayern · Niedersachsen · NRW는 빈칸, Hessen · BW Musteraufgaben은 `∅` | 가. 문서 설정에 "빈 분기 기호 숨기기" 나. 그대로 | **나(지금은).** `∅`도 공식 자료에 있는 표기라 틀린 것이 아님. 교사가 청하면 1번 옆에 더함 |
| 3 | 머리. 공식 자료에는 `Methode` 라벨 없이 signature만 있음 | 가. "제목처럼"에서 라벨 숨기기를 고를 수 있게 나. 독일어에서 라벨을 없앰 다. 그대로 | **다(지금은).** signature는 그대로 적을 수 있고, 라벨 한 줄은 Event와 Method를 구분하는 우리 어휘. 교사의 반응을 듣고 정함 |
| 4 | default 없는 Case(Bayern 2017). 우리는 default가 없어도 `∅` 칸을 그려 둠 | 가. default 없이 빗금 하나로 그리는 것을 지원 나. 그대로 | **나.** 본 것이 한 해의 한 그림뿐이고, 모델 · 조작 규칙([[ux-decisions#CD1. default가 없는 Case\|CD1]])을 다시 정해야 함 |

고치지 않는 것을 추천하는 작은 차이:

- **Case의 빗금이 만나는 높이**(BW · Niedersachsen은 라벨 줄 위, 우리는 칸의 아래 끝): 읽는 데 차이가 없습니다.
- **호출의 이중선**(Bayern · Niedersachsen은 안 씀): 그 모양을 원하면 처리 블록에 호출을 적으면 됩니다.
- **`wiederhole immer`**: While에 그 문구를 적으면 같은 그림이 됩니다.
- **갤러리의 독일어 문구**(`solange`, `für i von … bis`): Niedersachsen 2025 · BW Formelsammlung과 같은 말투라 그대로 둡니다.

## 남은 것

- BW의 실제 Abitur 문제지, Formelsammlung의 새 판(4.61), Bayern의 `Beispielabitur` ZIP은 보지 못했습니다.
- Hamburg · Sachsen-Anhalt · Thüringen · Rheinland-Pfalz · Saarland는 접속이 되면 다시 볼 곳입니다.
