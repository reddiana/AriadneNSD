---
title: "홍보: Obsidian 커뮤니티 플러그인 목록"
tags:
  - plan
updated: 2026-12-29
draft: false
---

# 홍보: Obsidian 커뮤니티 플러그인 목록

> [!abstract] 이 문서는
> Obsidian 커뮤니티 플러그인 목록에 등록하는 절차, 규정과 우리 플러그인의 대조, 신청에 넣을 글입니다. 2026-12-26에 신청했고 아직 공개 전입니다. 방향과 올릴 곳의 순서는 [[promotion]], 플러그인의 설계는 [[04-obsidian-plugin]].

## 결론 (2026-12-26)

새 버전 `0.2.0`을 먼저 내고 신청합니다 → [[dr-0032-obsidian-community-listing-in-beta|DR-0032]]. `0.2.0`은 2026-12-26에 냈습니다([Release](https://github.com/reddiana/AriadneNSD/releases/tag/0.2.0)). `0.1.0`으로 신청하지 않은 까닭은 두 가지입니다.

1. **지금 웹에서 저장한 파일을 편집하지 못합니다.** `0.1.0`이 읽는 파일 형식은 버전 3까지이고, 웹은 버전 5로 저장합니다. 아래 "0.1.0으로 파일 열기".
2. **자동 검토에서 오류가 납니다.** 오류가 남아 있으면 Obsidian 안에서 설치되지 않습니다. 아래 "규정 대조"의 ★.

## 절차

공식 문서 [Submit your plugin](https://docs.obsidian.md/plugins/releasing/submit-plugin) · [Set up and claim](https://docs.obsidian.md/community-directory/set-up-and-claim)의 원문(`obsidianmd/obsidian-developer-docs`)을 2026-12-26에 읽었습니다. `obsidian-releases` 저장소에 PR을 보내는 것이 아니라 웹 양식으로 신청합니다.

1. [community.obsidian.md](https://community.obsidian.md)에 Obsidian 계정으로 로그인합니다.
2. 프로필에 GitHub 계정을 연결합니다(공개 프로필 읽기 권한). 저장소의 주인인지 확인하는 데 쓰므로 `reddiana` 계정이어야 합니다.
3. Plugins › New plugin에서 저장소 주소와 Owner를 넣고, 개발자 정책에 동의하고, 계속 지원하겠다고(못 하면 내리거나 넘기겠다고) 확인한 뒤 Submit을 누릅니다.
4. 자동 검토가 manifest · Release · 소스 코드 · 빌드를 봅니다. 결과는 오류 · 경고 · 추천 · 통과이고, 경고는 등록을 막지 않습니다. 고친 것은 버전을 올린 새 Release로 냅니다.
5. 등록된 뒤에는 다시 신청하지 않습니다. 새 Release를 내면 사용자가 업데이트를 받습니다.

목록은 `main`의 맨 위 `manifest.json`을 읽고, 설치할 때는 그 `version`과 태그가 같은 Release의 파일을 받습니다. id는 등록한 뒤 바꿀 수 없습니다. `1.0.0` 전의 버전을 금지하는 규정은 찾지 못했습니다(형식은 `x.y.z`이기만 하면 됨).

### 남은 순서 (2026-12-26)

2026-12-26에 `0.2.0`으로 신청했습니다. 같은 날 공개했습니다.

자동 검토의 결과는 "Failed"이고 오류는 하나입니다: `src/apps/web/doc-shots/support.ts`의 `no-console`을 끄는 주석. 신청 전에 저장소 전체를 본 검사에 이 규칙을 넣지 않아 놓쳤습니다. 같은 주석을 저장소에서 모두 없애고 `src/eslint.config.js`에서 끄도록 고쳤습니다. 빌드 검증은 맨 위에 `package.json`이 없어 돌지 않았지만 추천(Recommendation)이라 막지 않습니다.

1. (됨) `0.2.1`의 Release. 자동 검토가 오류 없이 끝났습니다("Completed").
2. (됨) Edit listing: 긴 설명, 분류(Drawing · Visualization · Code), Free, 스크린숏 다섯 장, 아이콘. 아이콘은 그림을 올릴 수 없고 준비된 것(Lucide)에서 고르게 되어 있어, 메인테이너가 A처럼 보이는 제도용 컴퍼스 `drafting-compass`로 골랐습니다. Lucide의 새 아이콘(`lambda`, `letter-a` 등)은 이 목록에 없습니다.
3. (됨) 공개. 메인테이너가 "공개해요"라고 해서 2026-12-26에 Publish를 눌렀습니다 → <https://community.obsidian.md/plugins/ariadne-nsd>
4. (됨) 검색에 나옵니다. 사이트에는 공개하고 몇 분 뒤부터, 앱에는 2026-12-26 14:21에 목록(`obsidian-releases`의 `community-plugins.json`)이 갱신된 뒤부터 나옵니다. 이 목록은 한 시간에 한 번쯤, 매시 20분 무렵 갱신됩니다. 앱에서 검색해 설치하고 켜는 것까지 임시 볼트에서 확인했습니다(`0.2.2`가 설치됨).
5. (됨) README와 사용법의 설치 설명을 커뮤니티 플러그인에서 설치하는 것으로 바꿨습니다.
6. (됨) 공개 목록의 짧은 설명을 검색되는 말이 많은 문구로 바꿨습니다(2026-12-26, 메인테이너: "바꿔요"). `0.2.2`를 냈지만 목록의 설명은 바뀌지 않았습니다. 신청할 때만 `manifest.json`에서 가져오고, 그 뒤에는 Edit listing의 Short description(200자까지)에서 따로 고칩니다. 저장하면 공개 페이지에는 바로, 사이트의 검색에는 30분 안에, 앱에는 목록의 다음 갱신 때 반영됐습니다.

### 검색어마다의 결과

2026-12-26에 쟀습니다. 앱과 사이트 모두 긴 설명은 찾지 않습니다. 앱은 이름 · 만든 사람 · 짧은 설명에서 찾고, 긴 설명에만 있는 `apache`는 사이트에서 나오지 않았습니다. 그래서 검색어를 늘리려면 Edit listing의 짧은 설명을 고칩니다.

"전"은 `0.2.1`까지의 짧은 설명, "지금"은 2026-12-26에 바꾼 189자입니다. 숫자는 순위 / 찾은 수입니다. 앱은 찾은 것을 다운로드 순으로 보이므로 새 플러그인은 맨 뒤이고, 다운로드가 늘어야 오릅니다.

| 검색어 | 사이트(전) | 사이트(지금) | 앱(전) | 앱(지금) |
| --- | --- | --- | --- | --- |
| `structogram` | 1 / 1 | 1 / 1 | 1 / 1 | 1 / 1 |
| `nassi` | 1 / 1 | 1 / 1 | 3 / 3 | 3 / 3 |
| `struktogramm` | 1 / 1 | 1 / 1 | 없음 | 1 / 1 |
| `ns diagram` | 209 / 211 | 1 / 1 | 62 / 62 | 62 / 62 |
| `ns chart` | 없음 | 1 / 1 | 없음 | 58 / 58 |
| `structured flowchart` | 없음 | 1 / 1 | 없음 | 1 / 1 |
| `control flow` | 없음 | 2 / 2 | 없음 | 3 / 3 |
| `pseudocode` | 없음 | 6 / 6 | 없음 | 6 / 6 |
| `algorithm` | 없음 | 23 / 23 | 없음 | 23 / 23 |
| `flowchart` | 없음 | 25 / 25 | 없음 | 25 / 25 |
| `nassi shneiderman diagram` | 209 / 211 | 209 / 211 | 1 / 1 | 1 / 1 |
| `shneiderman` | 없음 | 없음 | 1 / 1 | 1 / 1 |
| `nsd` | 없음 | 없음 | 12 / 12 | 12 / 12 |
| `diagram editor` | 없음 | 없음 | 14 / 14 | 14 / 14 |
| `draw diagram` | 16 / 16 | 16 / 16 | 33 / 33 | 33 / 33 |
| `svg diagram` | 19 / 19 | 19 / 19 | 24 / 24 | 24 / 24 |
| `diagram` | 앞 54개에 없음 | 209 / 211 | 210 / 210 | 210 / 210 |

사이트의 검색은 단어의 앞부분부터 맞춰 찾는 것으로 보입니다. 그래서 이름 뒤쪽에만 있는 `nsd`로는 나오지 않아(메인테이너가 알림), 2026-12-29에 짧은 설명에 `NSD`를 한 단어로 넣었습니다.

`AriadneNSD`는 어디서나 1위입니다. 흔한 오타 `schneiderman`은 바꾸기 전에 어디에서도 나오지 않았고, 새 설명에도 없는 말입니다.

공개 페이지의 Scorecard는 Health "Excellent", Review "Caution"입니다. Caution은 자동 검토의 경고(54개) 때문입니다.

막지 않는 추천으로, Release 파일의 출처 증명(GitHub artifact attestation)과 맨 위의 `package.json`이 있습니다.

## 규정 대조

근거: [제출 요건](https://docs.obsidian.md/community-directory/submission-requirements-for-plugins) · [개발자 정책](https://docs.obsidian.md/community-directory/developer-policies) · [Manifest](https://docs.obsidian.md/Reference/Manifest) · [플러그인 가이드라인](https://docs.obsidian.md/Plugins/Releasing/Plugin+guidelines) · [공식 ESLint 플러그인의 검토기 설정](https://github.com/obsidianmd/eslint-plugin/blob/master/docs/configuration.md#community-plugin-scanner-configuration). ★는 등록을 막을 수 있는 것입니다.

### 맞음

| 규정 | 우리 것 |
| --- | --- |
| 맨 위에 `README.md` · `LICENSE` · `manifest.json` | 있음 |
| id: 소문자와 하이픈만, `obsidian`이 없고 `plugin`으로 끝나지 않음 | `ariadne-nsd` |
| 이름: 기본 라틴 문자, `Obsidian` · `Plugin`이 없음, 유일함 | `AriadneNSD`. `obsidian-releases`의 목록에 같은 id · 이름이 없음 |
| 설명: 250자 이하, 마침표로 끝남, 동사로 시작 | 맞음(문자는 아래 "고칠 것") |
| `version`이 `x.y.z`이고 Release의 태그와 같음 | `0.2.0`, 태그 `0.2.0` |
| Release에 `main.js` · `manifest.json` · `styles.css` | 셋 다 있음 |
| `versions.json` | `0.1.0` · `0.2.0` → `1.8.7` |
| 후원을 받지 않으면 `fundingUrl`을 두지 않음 | 없음 |
| GitHub이 알아보는 라이선스 | Apache-2.0으로 표시됨 |
| 네트워크를 쓰면 README에 밝힘 | `0.1.0`과 `0.2.0`의 `main.js`에 `fetch` · `XMLHttpRequest` · `WebSocket` · `sendBeacon`이 없음. 도움말의 링크가 브라우저를 열 뿐임 |
| 텔레메트리 · 광고 · 자체 업데이트 · 난독화 금지 | 없음 |
| 명령 id에 플러그인 id를 넣지 않음, 기본 단축키를 두지 않음 | `insert-new-diagram` · `new-diagram`, 단축키 없음 |
| 리소스 정리: `registerEvent` · `register` | 사용함 |

### 고칠 것

2026-12-26에 공식 ESLint 플러그인(`eslint-plugin-obsidianmd` 0.6.0)을 검토기와 같은 설정으로 실행한 결과입니다. 코드는 그날의 브랜치이고, `0.1.0`의 태그에는 실행하지 않았습니다.

| 규정 | 우리 것 | 고치는 법 |
| --- | --- | --- |
| ★ `innerHTML`에 값을 대입하지 않음(`no-unsanitized/property`, 보안 오류) | `packages/editor`의 `canvas-view.ts` 1곳, `document-layer.ts` 2곳. `0.1.0`에도 같은 세 곳 | `DOMParser`로 파싱해 노드를 넣음. 고침(2026-12-26). 블록 500개 문서에서 글자 하나를 입력해 다시 그리는 시간의 중앙값이 2.0ms에서 2.2ms |
| ★ `<style>`을 만들지 않음(`no-forbidden-elements`, 오류) | `packages/editor`의 `styles.ts`. `0.1.0`에도 있음 | 고침(2026-12-26): `adoptedStyleSheets`로. 탭을 새 창으로 옮기면 그 창에도 넣음 |
| ★ 고정된 스타일 값을 코드로 넣지 않음(`no-static-styles-assignment`, 새로 신청하는 플러그인에는 오류) | `packages/editor`의 `style.display = 'none'` 등 6곳 | 고침(2026-12-26): CSS 클래스로 |
| ★ 검토 규칙을 주석으로 끄지 않음(`eslint-comments/no-restricted-disable`, 새로 신청하는 플러그인에는 오류) | `apps/obsidian`의 `main.ts`(`no-console`) · `settings-tab.ts`(`no-deprecated`) | 고침(2026-12-26) |
| ★ 저장소의 나머지 코드에도 같은 규칙 | 웹의 `print-view.ts` · `perf-page.tsx` · `file-fallback.ts`, 갤러리의 `gallery.js` · `crisp-lines.js`, `diary/assets/`의 스파이크 `vanilla.js` | 고침(2026-12-26). 스파이크는 내용은 그대로 두고, 검토에서 빠지는 `.mjs`로 이름을 바꿈 |
| 설명에 특수 문자를 피함 | `Nassi–Shneiderman`의 en dash(–) | 고침(2026-12-26): 하이픈으로, 문구도 아래 "짧은 설명"으로 |
| 사용한 코드의 라이선스를 지킴 | `main.js`에서 React(MIT)와 글꼴(OFL)의 고지 문구를 찾지 못함. 글꼴의 라이선스는 README에 있음 | 고침(2026-12-26): 빌드가 라이선스 전문을 `main.js`의 첫 주석으로 넣음 |
| README가 설치법을 설명함 | BRAT로 `0.2.0`을 고르는 설명 | 등록된 뒤 커뮤니티 플러그인에서 설치하는 설명으로 |

### 확인 못 함

- **ESLint 밖의 검토.** manifest · Release · 빌드 검증은 신청해야 결과를 봅니다. 신청한 뒤에는 관리 화면의 Review branch로 Release 없이 미리 볼 수 있습니다. 경고(`activeDocument` · `window.setTimeout`을 쓰라는 것 등)는 40개쯤 있고 등록을 막지 않습니다.
- **모노레포를 어떻게 검토하는지.** 맨 위에 `package.json`이 없어 빌드 검증이 `build` 명령을 찾지 못할 수 있습니다. 검토기의 설명에는 제외하는 폴더만 있고 플러그인의 폴더만 본다는 말이 없습니다. 그래서 저장소 전체를 본다고 치고 나머지 코드의 오류도 고쳤습니다.
- **새 버전을 찾는 방법.** 문서에는 주기적으로 새 Release를 확인한다고만 있습니다. 웹 · skill의 Release가 섞인 저장소에서도 되는지는 적혀 있지 않습니다. 설치는 태그로 찾으므로 BRAT의 문제(가장 높은 버전을 고름)는 없습니다.
- **`main.js`의 크기 한도.** 2.2MB입니다. 문서에서 한도를 찾지 못했습니다.

## Review 등급

공개 페이지의 Scorecard에 있는 Review는 자동 검토가 낸 경고의 수를 따릅니다. 2026-12-28에 `0.3.0`은 경고 55개로 Caution이었습니다. 메인테이너가 Passed까지 올리기로 정했습니다.

**0.3.1의 결과(2026-12-29).** Satisfactory입니다. 경고 하나가 남았습니다: `packages/editor/src/dom/document-layer.ts` 235번째 줄의 `prefer-create-el`(그 줄은 `createDocumentFragment`). 파일 증명은 통과했습니다.

**0.3.2의 결과(2026-12-29).** Passed입니다. 남은 경고를 고쳤습니다. `createDocumentFragment` 대신 접힌 `Range`에서 빈 fragment를 얻고, 동작은 같습니다. 지난번 로컬 재현이 놓친 까닭은 0.4.2를 타입 정보 없이 돌려 이 규칙이 꺼져 있었고, 타입을 쓴 실행은 0.6.0이었기 때문입니다(0.6.0은 `document.win.createFragment`가 컴파일되지 않는 곳을 알리지 않음).

**새 판이 목록에 뜨지 않을 때.** 0.3.1은 Release 뒤 7시간 넘게 목록에 없었습니다. 그동안 다른 플러그인들은 늦어도 3시간 안에 떴습니다. 관리 화면(community.obsidian.md의 오른쪽 위 프로필 그림 › Your plugins › AriadneNSD, <https://community.obsidian.md/account/plugins/ariadne-nsd>)의 Reviews 오른쪽에 있는 Check for new releases를 누르니 바로 검토가 시작되어 몇 분 뒤 0.3.1로 바뀌었습니다. 자동으로 찾지 못한 까닭은 모릅니다. 다음 판도 Release 뒤에 이 버튼을 누릅니다.

**등급의 기준.** 공식 문서와 블로그에는 없습니다. 같은 날 플러그인 25개의 Scorecard에서 읽으면 경고 0개는 모두 Passed, 2 ~ 27개는 Satisfactory, 31개 이상은 Caution입니다. 오류가 많은 것은 Risks로 보입니다. 빌드 검증이나 파일 증명이 없어도 Passed인 플러그인이 있습니다.

**검토기의 규칙.** Scorecard의 줄은 `eslint-plugin-obsidianmd` 0.4.2의 결과와 맞습니다(최신은 0.6.0). 저장소 전체의 TypeScript를 보고 `.spec.ts` · `.test.ts` · `.js` · `diary/`의 지적은 싣지 않습니다.

| 지적 | 개수 | 판단 |
| --- | --- | --- |
| `document.createElement` 대신 `createEl` | 16 | 고침. `createEl`은 Obsidian에만 있어 웹과 함께 쓰는 코드에서는 쓸 수 없음. 같은 요소를 `createElementNS`로 만드는 `createHtmlElement`로 바꿈. 동작은 같고 지적을 없애려는 것 |
| `globalThis` 대신 `window` | 9 | 고침. `packages/fonts`는 Node에서도 돌아 `window` 대신 전역 `WebAssembly`를 선언해 씀 |
| `window.setTimeout` · `window.clearTimeout` · `window.requestAnimationFrame` | 19 | 고침. 동작은 같음 |
| 콘솔 로그 | 3 | 고침. 벤치마크와 문서 촬영의 출력을 `console.debug`로 |
| `fetch` 대신 `requestUrl` | 2 | `window.fetch`로. 웹에서 자기 사이트의 글꼴과 wasm을 받는 코드이고 플러그인의 `main.js`에는 들지 않음 |
| `localStorage` | 1 | `window.localStorage`로. E2E 도우미이고 플러그인의 코드가 아님 |
| `instanceof HTMLTextAreaElement` · `instanceof SVGElement` | 2 | 고침. 요소의 이름과 네임스페이스로 확인함. 새 창으로 옮긴 탭에서도 맞음 |
| 설정 탭에 `getSettingDefinitions` 없음 | 1 | 고침. Obsidian 1.13부터 설정 검색에 나옴. 그 전 버전은 `display`를 그대로 씀 |
| CSS의 `!important` · `:has` | 2 | 고침. 탭의 `contain`을 푸는 대신 메뉴 · 대화 상자를 브라우저의 top layer에 띄움. 플러그인에서만 하고 웹은 그대로 |
| Release 파일에 GitHub 증명 없음 | 2(기타) | 고침. `release.yml`이 만듦. 다음 Release부터 |
| 맨 위에 `package.json`이 없어 빌드 검증을 못 함 | 1(기타) | 그대로 둠(메인테이너가 정함). 코드가 `src/`의 pnpm 모노레포라 검증이 통과할지 알 수 없고, 의존성이 설치되면 타입이 필요한 규칙이 더 돌아 경고가 늘어남 |
| 클립보드 접근 | 1(기타) | 그대로 둠. 복사 · 붙여넣기에 필요한 기능의 표시이고 Passed인 플러그인에도 있음 |

고친 뒤 같은 규칙(0.4.2)으로 다시 실행하면 Scorecard에 있던 ESLint의 지적 53개가 하나도 남지 않습니다. CSS의 2개는 ESLint 밖의 검사라 파일에서 직접 확인했습니다. 실제 등급은 다음 Release 뒤에 봅니다.

**남은 위험.** 검토기가 0.6.0으로 오르면 `document` 대신 `activeDocument`를 쓰라는 규칙이 켜져 있어 경고 50개쯤이 새로 나올 수 있습니다. 등급이 다시 내려갈 수 있다는 뜻입니다. 그 가운데 `packages/editor`의 메뉴가 `document`에 다는 이벤트는 새 창으로 옮긴 탭에서 실제로 틀릴 수 있어 백로그에 적었습니다.

## 0.1.0으로 파일 열기

GitHub Release `0.1.0`의 `main.js`를 그대로 받아, Obsidian 대신 테스트 더블을 두고 실행했습니다(`diary/assets/2026-12-26-obsidian-release-open-check.cjs`). 실제 Obsidian에서 확인한 것은 아닙니다.

| 파일 | 결과 |
| --- | --- |
| 빈 파일 | 새 문서로 열림 |
| 버전 1 · 3 | 열림(보기 전용이 아님) |
| 버전 4 (웹 0.11.0부터) | 편집 불가. "This file was made by a newer version of AriadneNSD. Update the app to edit it." |
| 버전 5 (웹 0.12.0부터) | 같음 |

편집하지 못할 뿐 파일은 바뀌지 않습니다(탭을 열고 닫는 동안 쓰기 0번). 노트의 그림은 Obsidian이 SVG로 보이므로 그대로 보입니다. 다만 안내대로 업데이트하려 해도 `0.1.0`보다 새 버전이 없습니다.

같은 스크립트로 `0.2.0`의 빌드를 실행하면 빈 파일과 버전 1 · 3 · 4 · 5가 모두 보기 전용이 아닌 상태로 열립니다. 실제 Obsidian에서는 버전 4 파일 하나를 열어 버전 5로 저장하는 것까지 확인했습니다(2026-12-26).

## 신청에 넣을 글 (초안)

양식이 신청할 때 받는 것은 저장소 주소와 Owner뿐입니다. 짧은 설명은 신청할 때 `manifest.json`에서 오고, 그 뒤의 짧은 설명과 긴 설명 · 분류 · 결제 · 스크린숏은 관리 화면의 Edit listing에서 고칩니다. 분류는 정해진 목록에서 3개까지 고릅니다.

| 칸 | 넣을 값 |
| --- | --- |
| GitHub repository URL | `https://github.com/reddiana/AriadneNSD` |
| Owner | 본인(조직 아님) |
| Payment type | Free |
| Categories | Drawing(대표), Visualization, Code |
| Icon | `drafting-compass`, 빨강 |
| Screenshots | 데스크톱 1200×800, 5장까지. `chronicles/promotion/assets/`의 `obsidian-listing-1`부터 `5`까지(플러그인 0.2.1, Obsidian 1.16.2, 예시 볼트). 공개한 날 한 번 바꿈: 창을 840×560으로 줄여 내용을 크게, 왼쪽 리본은 보이게, 다섯 장을 병합 정렬 하나로 |

**짧은 설명** (Edit listing의 Short description, 194자. 2026-12-29에 `NSD,`를 더함)

> Draw NS diagrams (NSD, Nassi-Shneiderman diagrams, structograms, Struktogramme): structured flowcharts for algorithms, pseudocode and control flow. A visual editor that saves plain SVG pictures.

**`manifest.json`의 `description`** (`0.2.2`부터, 249자)

> Draw NS diagrams (Nassi-Shneiderman diagrams, structograms, Struktogramme): structured flowcharts for algorithms, pseudocode and program control flow. A visual editor that saves SVG files, so diagrams show as pictures even where it is not installed.

> [!note]- 한국어 번역
> NS 다이어그램(Nassi-Shneiderman 다이어그램, structogram, Struktogramm)을 그립니다. 알고리즘, 의사 코드, 프로그램의 제어 흐름을 나타내는 구조적 순서도입니다. SVG 파일로 저장하는 시각 편집기라서, 설치하지 않은 곳에서도 다이어그램이 그림으로 보입니다.

`0.2.1`까지의 문구는 검색되는 말이 적어 바꿨습니다(→ "검색어마다의 결과"). "Draw and edit Nassi-Shneiderman diagrams (structograms) in your notes. Diagrams are saved as SVG files, so they show as pictures even where the editor is not installed."

**긴 설명**

> AriadneNSD is an editor for Nassi-Shneiderman diagrams, also called NS diagrams or structograms.
>
> - Right-click in a note and choose "Insert new NS diagram". Draw it in its own tab. When you close the tab, the picture is in your note.
> - Right-click a diagram in a note and choose "Edit NS diagram" to change it. Notes that are already open show the new picture.
> - Diagrams are `.ns.svg` files in your vault. They are ordinary SVG pictures with the diagram inside, so they still show if you remove the editor. Other `.svg` files open as before.
> - Changes are saved automatically.
> - The same files open in the free web editor at https://ariadnensd.com.
>
> It makes no network requests, needs no account and collects nothing. Links in the Help menu open in your browser. Desktop only. Free and open source (Apache-2.0).

> [!note]- 한국어 번역
> AriadneNSD는 Nassi-Shneiderman 다이어그램(NS 다이어그램, Struktogramm)의 편집기입니다.
>
> - 노트에서 우클릭해 "Insert new NS diagram"을 고릅니다. 다이어그램은 새 탭에서 그립니다. 탭을 닫으면 그림이 노트에 들어가 있습니다.
> - 노트의 다이어그램을 우클릭해 "Edit NS diagram"을 고르면 고칠 수 있습니다. 이미 열려 있는 노트에도 새 그림이 보입니다.
> - 다이어그램은 볼트 안의 `.ns.svg` 파일입니다. 다이어그램이 안에 든 보통의 SVG 그림이라, 편집기를 지워도 계속 보입니다. 다른 `.svg` 파일은 전처럼 열립니다.
> - 바뀐 것은 자동으로 저장됩니다.
> - 같은 파일을 무료 웹 편집기 https://ariadnensd.com 에서도 엽니다.
>
> 네트워크 요청을 하지 않고, 계정이 필요 없고, 아무것도 수집하지 않습니다. 도움말 메뉴의 링크는 브라우저에서 열립니다. 데스크톱 전용입니다. 무료이고 오픈 소스(Apache-2.0)입니다.

`0.1.0`에는 "같은 파일을 웹에서도 연다"가 한쪽으로만 맞습니다(웹에서 저장하면 `0.1.0`이 편집하지 못함). 이 글은 새 버전을 기준으로 합니다.
