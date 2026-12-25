---
title: "홍보: Obsidian 커뮤니티 플러그인 목록"
tags:
  - plan
updated: 2026-12-26
draft: false
---

# 홍보: Obsidian 커뮤니티 플러그인 목록

> [!abstract] 이 문서는
> Obsidian 커뮤니티 플러그인 목록에 등록하는 절차, 규정과 우리 플러그인의 대조, 신청에 넣을 글입니다. 아직 신청하지 않았습니다. 방향과 올릴 곳의 순서는 [[promotion]], 플러그인의 설계는 [[04-obsidian-plugin]].

## 결론 (2026-12-26)

새 버전 `0.2.0`을 먼저 내고 신청합니다 → [[dr-0032-obsidian-community-listing-in-beta|DR-0032]]. `0.1.0` 그대로는 두 가지에 걸립니다.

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

## 규정 대조

근거: [제출 요건](https://docs.obsidian.md/community-directory/submission-requirements-for-plugins) · [개발자 정책](https://docs.obsidian.md/community-directory/developer-policies) · [Manifest](https://docs.obsidian.md/Reference/Manifest) · [플러그인 가이드라인](https://docs.obsidian.md/Plugins/Releasing/Plugin+guidelines) · [공식 ESLint 플러그인의 검토기 설정](https://github.com/obsidianmd/eslint-plugin/blob/master/docs/configuration.md#community-plugin-scanner-configuration). ★는 등록을 막을 수 있는 것입니다.

### 맞음

| 규정 | 우리 것 |
| --- | --- |
| 맨 위에 `README.md` · `LICENSE` · `manifest.json` | 있음 |
| id: 소문자와 하이픈만, `obsidian`이 없고 `plugin`으로 끝나지 않음 | `ariadne-nsd` |
| 이름: 기본 라틴 문자, `Obsidian` · `Plugin`이 없음, 유일함 | `AriadneNSD`. `obsidian-releases`의 목록에 같은 id · 이름이 없음 |
| 설명: 250자 이하, 마침표로 끝남, 동사로 시작 | 맞음(문자는 아래 "고칠 것") |
| `version`이 `x.y.z`이고 Release의 태그와 같음 | `0.1.0`, 태그 `0.1.0` |
| Release에 `main.js` · `manifest.json` · `styles.css` | 셋 다 있음 |
| `versions.json` | `0.1.0` → `1.8.7` |
| 후원을 받지 않으면 `fundingUrl`을 두지 않음 | 없음 |
| GitHub이 알아보는 라이선스 | Apache-2.0으로 표시됨 |
| 네트워크를 쓰면 README에 밝힘 | `0.1.0`의 `main.js`에 `fetch` · `XMLHttpRequest` · `WebSocket` · `sendBeacon`이 없음. 도움말의 링크가 브라우저를 열 뿐임 |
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
| README가 설치법을 설명함 | BRAT로 `0.1.0`을 고르는 설명 | 등록된 뒤 커뮤니티 플러그인에서 설치하는 설명으로 |

### 확인 못 함

- **ESLint 밖의 검토.** manifest · Release · 빌드 검증은 신청해야 결과를 봅니다. 신청한 뒤에는 관리 화면의 Review branch로 Release 없이 미리 볼 수 있습니다. 경고(`activeDocument` · `window.setTimeout`을 쓰라는 것 등)는 40개쯤 있고 등록을 막지 않습니다.
- **모노레포를 어떻게 검토하는지.** 맨 위에 `package.json`이 없어 빌드 검증이 `build` 명령을 찾지 못할 수 있습니다. 검토기의 설명에는 제외하는 폴더만 있고 플러그인의 폴더만 본다는 말이 없습니다. 그래서 저장소 전체를 본다고 치고 나머지 코드의 오류도 고쳤습니다.
- **새 버전을 찾는 방법.** 문서에는 주기적으로 새 Release를 확인한다고만 있습니다. 웹 · skill의 Release가 섞인 저장소에서도 되는지는 적혀 있지 않습니다. 설치는 태그로 찾으므로 BRAT의 문제(가장 높은 버전을 고름)는 없습니다.
- **`main.js`의 크기 한도.** 2.2MB입니다. 문서에서 한도를 찾지 못했습니다.

## 0.1.0으로 파일 열기

GitHub Release `0.1.0`의 `main.js`를 그대로 받아, Obsidian 대신 테스트 더블을 두고 실행했습니다(`diary/assets/2026-12-26-obsidian-release-open-check.cjs`). 실제 Obsidian에서 확인한 것은 아닙니다.

| 파일 | 결과 |
| --- | --- |
| 빈 파일 | 새 문서로 열림 |
| 버전 1 · 3 | 열림(보기 전용이 아님) |
| 버전 4 (웹 0.11.0부터) | 편집 불가. "This file was made by a newer version of AriadneNSD. Update the app to edit it." |
| 버전 5 (웹 0.12.0부터) | 같음 |

편집하지 못할 뿐 파일은 바뀌지 않습니다(탭을 열고 닫는 동안 쓰기 0번). 노트의 그림은 Obsidian이 SVG로 보이므로 그대로 보입니다. 다만 안내대로 업데이트하려 해도 `0.1.0`보다 새 버전이 없습니다.

같은 스크립트로 `0.2.0`의 빌드(2026-12-26, 아직 내지 않음)를 실행하면 빈 파일과 버전 1 · 3 · 4 · 5가 모두 보기 전용이 아닌 상태로 열립니다. 실제 Obsidian에서는 아직 확인하지 않았습니다.

## 신청에 넣을 글 (초안)

양식이 신청할 때 받는 것은 저장소 주소와 Owner뿐입니다. 짧은 설명은 `manifest.json`에서 오고, 긴 설명 · 분류 · 결제 · 스크린숏은 관리 화면의 Edit listing에서 넣습니다. 분류의 선택지는 로그인해야 보여 확인하지 못했습니다.

| 칸 | 넣을 값 |
| --- | --- |
| GitHub repository URL | `https://github.com/reddiana/AriadneNSD` |
| Owner | 본인(조직 아님) |
| Payment type | Free |
| Screenshots | 데스크톱 1200×800, 5장까지. 새 버전의 화면으로 찍음 |

**짧은 설명** (`manifest.json`의 `description`, 168자)

> Draw and edit Nassi-Shneiderman diagrams (structograms) in your notes. Diagrams are saved as SVG files, so they show as pictures even where the editor is not installed.

> [!note]- 한국어 번역
> 노트에서 Nassi-Shneiderman 다이어그램(Struktogramm)을 그리고 편집합니다. 다이어그램은 SVG 파일로 저장되어, 편집기를 설치하지 않은 곳에서도 그림으로 보입니다.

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

## 0.2.0의 Release 노트 (초안)

태그와 제목은 `0.2.0`, "Set as the latest release"는 끕니다. 낸 뒤에는 이 절을 지웁니다.

```markdown
core 0.10.0 → 0.12.1 · editor 0.10.0 → 0.13.4 · fonts 0.10.0 → 0.10.1

- Opens files saved by the current web app (file format versions 4 and 5). Files saved by this version cannot be edited in plugin 0.1.0, so update it in all your vaults
- The diagram grows with the text while you type, and the input field keeps the slanted lines and branch labels of If, Case and Parallel blocks in sight
- Drag the right edge of a diagram to set its width; long text wraps inside it
- Drag the grip at the top left of a diagram to put it anywhere in the document. Diagram › Auto Layout goes back to the automatic arrangement
- New right-click menu with block icons: click to insert below, Shift+click above, Ctrl+click to wrap, or drag an icon onto the diagram
- With the draw.io plugin installed, its "Edit diagram" menu item opens `.ns.svg` files in the NS diagram tab instead of failing with "Not a diagram file"
- The licenses of the bundled software and font are at the top of `main.js`

With BRAT, change the version of `reddiana/AriadneNSD` to `0.2.0`.
```

> [!note]- 한국어 번역
> - 지금의 웹이 저장한 파일(파일 형식 버전 4 · 5)을 엽니다. 이 버전에서 저장한 파일은 플러그인 0.1.0에서 편집할 수 없으니 모든 볼트에서 업데이트해 주세요
> - 입력하는 동안 다이어그램이 텍스트와 함께 커지고, If · Case · Parallel 블록의 사선과 분기 라벨이 입력 칸에 가려지지 않습니다
> - 다이어그램의 오른쪽 변을 끌어 폭을 정합니다. 긴 텍스트는 그 안에서 줄이 바뀝니다
> - 다이어그램 왼쪽 위의 손잡이를 끌어 문서 어디에나 놓습니다. 메뉴의 "다이어그램 › 자동 배치로"를 고르면 자동 배치로 돌아갑니다
> - 블록 아이콘이 있는 새 우클릭 메뉴: 클릭하면 아래에, `Shift`+클릭은 위에 삽입하고, `Ctrl`+클릭은 감쌉니다. 아이콘을 다이어그램으로 끌어도 됩니다
> - draw.io 플러그인을 함께 쓸 때, draw.io의 "Edit diagram"을 골라도 `.ns.svg`는 "Not a diagram file" 오류 없이 NS 다이어그램 탭으로 열립니다
> - 번들한 소프트웨어와 글꼴의 라이선스를 `main.js` 맨 위에 넣었습니다
>
> BRAT에서는 `reddiana/AriadneNSD`의 버전을 `0.2.0`으로 바꿉니다.
