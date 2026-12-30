---
title: Obsidian 플러그인
tags:
  - design
status: 초안
updated: 2026-12-30
---

# Obsidian 플러그인

Obsidian 셸입니다. 셸은 `editor`를 감싸는 어댑터로, [[01-architecture#4.2 editor와 셸의 인터페이스|아키텍처 4.2]]의 필요 인터페이스(`DocumentStore`, `SettingsStore`)를 구현하고 제공 인터페이스(`CommandRegistry`, `SettingsSchema`)를 Obsidian의 확장 지점에 등록합니다. Obsidian에서의 구현은 [[0031-shell-interfaces|ADR-0031]] · [[0033-command-list-for-shells|ADR-0033]]에서 정했습니다.

코드: `src/apps/obsidian` (→ [[0036-code-layout|ADR-0036]])

| 인터페이스 | 방향 | Obsidian에서 |
| --- | --- | --- |
| `DocumentStore` | 필요 (셸이 구현) | 볼트 파일 I/O (4장) |
| `SettingsStore` | 필요 (셸이 구현) | 플러그인 설정(`loadData` · `saveData`) |
| `CommandRegistry` | 제공 (셸이 사용) | Obsidian 명령 팔레트, 탭의 메뉴 바 · 툴바 · 컨텍스트 메뉴(`EditorApp`). Obsidian의 파일 · 노트 컨텍스트 메뉴에는 플러그인의 항목(Edit NS diagram · New NS diagram · Insert new NS diagram)만 |
| `SettingsSchema` | 제공 (셸이 사용) | 플러그인 설정 탭 |

## 관련 요구사항

- [[01-requirements#2.1 Obsidian 플러그인]]
- [[0006-file-extensions|ADR-0006]]

## 1. `.ns.svg` 파일 열기

> [!success] 스파이크로 확인함 (2026-10-10)
> 실험 플러그인으로 메인테이너의 Obsidian에서 확인했습니다. 코드: `diary/assets/2026-10-10-obsidian-spike-main.js`

| 확인한 것 | 결과 | 방법 |
| --- | --- | --- |
| 파일 목록에서 `.ns.svg`를 열면 편집기 뷰로 열림 | 됨 | 아래 "가로채기" |
| 일반 `.svg`는 기본 이미지 뷰로 열림 | 됨 | 가로채기 조건을 `.ns.svg`로 한정 |
| 노트의 `![[이름.ns.svg]]`가 그림으로 보임 (읽기·편집 모드) | 됨 | Obsidian 기본 동작. 플러그인이 할 일 없음 |
| 편집기에서 저장하면 노트를 다시 열지 않아도 그림이 바뀜 | 처음엔 안 됨 → 수정해서 됨 | 아래 "노트 그림 갱신" |
| 노트의 `.ns.svg` 그림 컨텍스트 메뉴에 "Edit NS diagram" | 됨 | 아래 "그림 컨텍스트 메뉴" |

**확장자 등록만으로는 안 된다.** `registerExtensions(["ns.svg"])`는 오류 없이 등록되지만 효과가 없습니다. Obsidian은 `a.ns.svg`의 확장자를 마지막 점 뒤의 `svg`로 보고, `svg`에 등록된 이미지 뷰 타입(`image`)으로 엽니다.

**가로채기:** `WorkspaceLeaf.prototype.setViewState`를 래핑(몽키 패치)해서, 열려는 뷰 타입이 `image`이고 파일 이름이 `.ns.svg`로 끝나면 뷰 타입을 NS 편집기 뷰로 바꿔 원래 메서드에 전달합니다. Excalidraw 플러그인이 `.excalidraw.md`를 여는 방식과 같습니다.

```mermaid
sequenceDiagram
    actor U as 사용자
    participant O as Obsidian
    participant P as 플러그인 (setViewState 래퍼)
    participant V as NS 편집기 뷰
    U->>+O: 파일 목록에서 a.ns.svg 열기
    O->>+P: leaf.setViewState({type: "image", file})
    alt 파일 이름이 .ns.svg로 끝남
        P->>P: type을 NS 편집기 뷰로 바꿈
    else 그 밖의 .svg
        P->>P: 그대로 둠
    end
    P->>+O: 원래 setViewState(바꾼 상태)
    O->>+V: 뷰 생성 · 파일 로드
    V-->>-O: 표시
    O-->>-P: 완료
    P-->>-O: 완료
    O-->>-U: 편집기로 열림
```


**노트 그림 갱신 ([[01-requirements#^r-obs|R-OBS-04]]):** Obsidian은 노트의 그림을 `<img>`로 한 번 렌더링한 뒤, 파일이 바뀌어도 다시 로드하지 않습니다(캐시된 URL). 그래서 볼트의 `modify` 이벤트를 구독해 `.ns.svg`가 바뀌면, 열린 모든 탭에서 그 파일을 가리키는 `.internal-embed` 안의 `<img>`의 `src`를 `vault.getResourcePath(file)`(수정 시각이 쿼리로 붙어 URL이 바뀌므로 캐시를 우회)로 교체합니다. 편집기의 저장이 아니라 볼트 이벤트를 구독하므로 git pull이나 다른 도구로 바뀌어도 갱신됩니다.

```mermaid
sequenceDiagram
    participant W as 쓰는 쪽 (편집기 저장 · git pull · 다른 도구)
    participant Vt as Obsidian 볼트
    participant P as 플러그인 (modify 리스너)
    participant D as 열린 노트들의 DOM
    W->>+Vt: a.ns.svg 쓰기
    Vt->>+P: modify 이벤트(file)
    P->>P: 파일 이름이 .ns.svg인지 확인
    P->>+D: 그 파일을 가리키는 .internal-embed img 찾기
    D-->>-P: img 요소들
    P->>D: src = vault.getResourcePath(file)
    P-->>-Vt: 완료
    Vt-->>-W: 완료
    Note over D: 브라우저가 새 URL로 그림을 다시 로드
```

- 이 요구사항이 나온 이유:
	- drawio-obsidian은 편집을 마쳐도 노트를 다시 열어야 바뀐 그림이 보인다. 사용자는 이 때문에 [obsidian-refresh-any-view](https://github.com/mnaoumov/obsidian-refresh-any-view) 플러그인을 따로 쓰고 있다. AriadneNSD는 별도 플러그인 없이 갱신되어야 한다.

**그림 컨텍스트 메뉴 ([[01-requirements#^r-obs|R-OBS-02]]):** Obsidian의 공개 API인 `file-menu` 이벤트를 구독해 기존 컨텍스트 메뉴에 항목을 더합니다. 노트의 그림 우클릭은 `source`가 `link-context-menu`, 파일 목록 우클릭은 `file-explorer-context-menu`로 옵니다. 항목은 구역을 정하지 않고 둡니다. 그러면 Obsidian이 다른 플러그인의 항목과 함께 메뉴의 아래, 삭제 항목이 있는 danger 구역 바로 위에 놓습니다. 노트 편집 화면의 "Insert new NS diagram"(`editor-menu`)도 같은 자리라, 두 메뉴에서 이 플러그인의 항목이 같은 곳에 보입니다 → [[ux-decisions#OB5. 우클릭 메뉴 항목의 자리|OB5]]
- DOM의 `contextmenu` 이벤트를 가로채면 Obsidian의 기존 메뉴가 모두 사라집니다. 그래서 `file-menu` 이벤트를 씁니다. 이 부분은 비공개 내부 API에 기대지 않습니다.
- 같은 구역에 항목을 넣는 다른 플러그인이 있으면 우리 항목이 그 뒤로 밀릴 수 있습니다.
- 메뉴 항목의 위치:
	- Obsidian의 기존 컨텍스트 메뉴는 그대로 두고 이 항목만 더한다. 위치는 "이미지 삭제" 바로 위 구역의 맨 아래("파일 탐색기에서 파일 보기" 아래)다.
	- 파일 목록에서 `.ns.svg`를 우클릭해도 같은 항목이 나온다. 위치는 "삭제" 바로 위 구역의 맨 아래("폴더에서 보기" 아래)다.

> [!warning] 남은 위험
> 가로채기(`setViewState` 몽키 패치), 노트 그림 갱신에 쓰는 `.internal-embed`의 `src` 속성과 `<img>` DOM 구조는 Obsidian의 비공개 내부 API입니다. Obsidian이 업데이트되면 깨질 수 있습니다. 본 구현에서는 이 부분을 한 모듈에 격리하고, Obsidian 새 버전마다 돌릴 회귀 테스트 목록을 둡니다.

## 2. 노트에 새 다이어그램 삽입 ("Insert new NS diagram")

요구사항: [[01-requirements#^r-obs|R-OBS-01]], [[01-requirements#^r-obs|R-OBS-03]], [[01-requirements#^r-obs-2|R-OBS-08]]. drawio-obsidian의 흐름을 따른다.

- **들어가는 곳:** 노트 편집 화면의 컨텍스트 메뉴(공개 API `editor-menu` 이벤트)와 명령 팔레트의 "Insert new NS diagram"(`editorCallback`이라 노트를 편집할 때만 보임). 파일 탐색기에서 폴더를 우클릭하면 "New NS diagram"(R-OBS-08), 명령 팔레트의 "New NS diagram"은 Obsidian의 "새 노트의 위치"에 만든다. 둘 다 노트에 넣지 않는다.
- **새 파일의 이름과 자리:** Obsidian의 "새 첨부 파일의 위치" 설정을 따르고(`fileManager.getAvailablePathForAttachment`), 이름은 `노트이름-diagram-1.ns.svg`처럼 번호를 올린다. Obsidian은 이름이 겹치면 마지막 점 앞에 번호를 붙이므로(`x.ns 1.svg`), 돌려받은 이름이 요청한 이름과 다르면 다음 번호를 쓴다. 첨부 폴더가 없으면 만든다. 폴더에서 만든 것은 그 폴더에 `diagram-1.ns.svg` → [[ux-decisions#OB1. 새 다이어그램 파일의 이름과 자리|OB1]]
- **흐름:** 빈 파일(0바이트)을 만들고 새 탭으로 연다. 빈 파일은 새 문서로 열린다. 삽입할 곳(노트의 경로와 우클릭했을 때의 커서 줄 · 칸)은 플러그인이 파일(`TFile`, 이름이 바뀌어도 같은 객체)마다 기억한다(`src/pending-inserts.ts`).
- **탭을 닫을 때:** 마지막 저장을 마친 뒤 파일이 아직 비어 있으면 휴지통으로 보내고(`fileManager.trashFile`, Obsidian의 휴지통 설정대로) 노트에 넣지 않는다 → [[ux-decisions#OB2. 빈 채로 닫은 새 다이어그램|OB2]]. 그려 저장했으면 기억한 자리에 `![[이름.ns.svg]]`를 넣는다. 링크는 `fileManager.generateMarkdownLink`가 만들어 사용자의 링크 설정(위키링크 · 마크다운 링크, 경로 모양)을 따른다.
	- 노트가 열려 있으면 그 노트의 에디터로 넣는다(`editor.replaceRange`, 노트의 실행 취소와 저장하지 않은 입력이 그대로). 닫혀 있으면 파일에 넣는다(`vault.process`).
	- 기억한 줄 · 칸이 노트보다 길면 그 줄의 끝, 노트의 끝으로 줄인다.
	- 그사이 노트를 고쳐 줄이 밀렸으면 처음 기억한 줄 · 칸에 들어간다(자리를 따라가지 않음). 그사이 노트를 지웠거나 옮겼으면 넣지 못했다고 알린다(Notice).
	- 기억은 메모리에만 있다. 탭을 닫기 전에 Obsidian을 끄면 파일은 남고 노트에 넣지 않는다.

### 2.1 예제

요구사항: [[01-requirements#^r-edit|R-EDIT-25]], [[01-requirements#^r-obs-2|R-OBS-11]]. 예제의 목록 · 모달 · 명령은 `editor`의 것이고([[10-screen-layout]]의 "예제"), 여는 방식만 웹과 다르다 → [[ux-decisions#OB6. Obsidian의 예제는 볼트의 새 파일로 열린다|OB6]] · [[ux-decisions#OB7. 그린 것이 있으면 예제를 어디에 열지 묻는다|OB7]]

- **탭에 그린 것이 있으면:** 편집기의 대화 상자(`choose`)로 "이 그림 바꾸기" · "새 파일로 열기" · "취소"를 묻는다. 저장하지 않은 편집도 그린 것이다. 답을 기다리는 동안 탭이 닫히거나 다른 파일을 보이면 아무것도 하지 않는다.
	- **이 그림 바꾸기:** 지금 파일에 예제를 연다. 실행 취소 기록도 비워지므로 앞 그림으로 되돌릴 수 없고, 묻는 창이 그것을 알린다. 그 파일을 넣은 노트의 그림이 예제로 바뀐다.
	- **새 파일로 열기:** 지금 파일과 같은 폴더에 예제 이름의 새 파일을 만들어 새 탭으로 연다. 이름은 화면 언어를 따르고(`병합 정렬.ns.svg`), 있으면 `-2`부터 번호를 붙인다. 지금 탭과 파일은 그대로다. 노트에는 넣지 않는다.
	- 보기 전용인 파일은 쓸 수 없으므로 묻지 않고 새 파일로 연다.
- **탭이 비어 있으면**(파일이 0바이트이고 편집하지 않음): 그 파일에 예제를 채운다. 파일 이름은 그대로이고, "Insert new NS diagram"으로 만든 것이면 탭을 닫을 때 노트에 들어간다.
- **예제를 연 뒤 고치지 않았으면**(이 탭에서 연 예제의 내용이 그대로): 묻지 않고 같은 파일의 내용만 새 예제로 바꾼다. 파일 이름은 그대로다. 탭을 닫았다 다시 열면 그린 것으로 본다.
- **바로 저장한다:** 연 예제는 편집기에서 저장 안 됨이 아니므로(`doc` → [[03-editor#6. 셸과의 연결]]) 자동 저장이 걸리지 않는다. 그래서 아직 쓰지 않은 예제를 `unwrittenExample`로 기억해 두고 열자마자 쓴다. 쓰는 동안 다른 예제로 바뀌면 그 예제를 이어서 쓴다. 자동 저장과 같은 줄에 서므로 저장이 겹치지 않고, 탭을 닫으면 그 저장을 기다린다. 자동 저장을 꺼도 쓴다. 실패하면 Notice로 알리고 탭을 닫을 때 다시 쓴다.
- **새 파일로 여는 흐름:** `main.ts`가 빈 파일을 만들고 예제 문서를 파일(`TFile`)마다 기억한 뒤 탭을 연다. 탭은 `takeExample`로 그 문서를 한 번 가져가 열고 쓴다. 끝내 쓰지 못한 빈 파일은 탭을 닫을 때 휴지통으로 간다.
- **모달:** `ExamplesHost.opensNewFile`을 켜서 "빈 문서" · "파일 열기…" 카드가 없고 안내 문구가 다르다. 환영은 없다(`isFirstVisit: false`). 썸네일은 `main.js`에 싣지 않고 모달이 그린다. Obsidian의 `button` 스타일이 카드의 배치를 바꾸므로 `styles.css`가 카드에서 되돌린다.

## 3. 삽입된 다이어그램 편집 ("Edit NS diagram")

요구사항: [[01-requirements#^r-obs|R-OBS-02]], [[01-requirements#^r-obs-2|R-OBS-09]]

컨텍스트 메뉴와 그림 갱신은 1장의 방법 그대로 구현했다. 그 파일이 이미 탭으로 열려 있으면 새 탭을 열지 않고 그 탭을 보인다.

> [!info] 미완성
> - `.ns`가 빠진 `.svg`를 내용(모델 요소의 유무)으로 판별해 메뉴를 띄우는 방법 ([[01-requirements#^r-obs-2|R-OBS-09]]). 첫 판에는 없다.

## 4. 볼트 입출력

`DocumentStore`의 Obsidian 구현체(`src/vault-document-store.ts`)입니다. 문서의 종류(`kind`)는 언제나 `'file'`입니다. 이 문서를 볼트에서 읽고 씁니다 → [[0031-shell-interfaces|ADR-0031]]

- **탭:** NS 다이어그램 탭은 Obsidian의 `FileView`(`src/ns-view.ts`)이고 파일 하나에 `editor` 하나다. 다른 파일을 보이면 앞 파일을 저장하고 `editor`를 버린 뒤 새로 만든다. 탭이 다른 창으로 옮겨 가면(`onWindowMigrated`) 그 창의 문서에도 캔버스의 CSS를 넣는다(`installStyles`). 코드는 첫 창에서 실행되므로 전역 `document` · `window`는 첫 창의 것이다. `editor`의 메뉴는 자기 요소의 `ownerDocument`에서 바깥 누름과 키를 듣고 포커스를 찾는다 → [[defects#BUG-41|BUG-41]]
- **포커스:** Obsidian이 탭에 포커스를 넘길 때(`setEphemeralState`의 `focus`)만 캔버스가 받는다. 뒤에서 열린 탭은 포커스를 가져가지 않고, 편집기의 모달이 떠 있으면 모달에 둔다 → [[defects#BUG-43|BUG-43]]
- **읽기 · 쓰기:** `vault.read` · `vault.modify`. 언제나 그 `editor`를 만든 파일에 쓴다. 탭이 이미 다른 파일을 보일 때 늦게 끝난 저장도 자기 파일에 들어간다 → [[defects#BUG-27|BUG-27]]. 볼트에는 늘 쓸 수 있다(`canWriteInPlace: true`). 실패는 값(`WriteResult`)으로 돌려주고, 편집기가 토스트로 알린다([[ux-decisions#NT2. 모든 알림을 토스트로도|NT2]]). 탭이 닫혔거나 가려져 토스트를 볼 수 없으면 Notice로도 알린다.
- **저장 시점:** 편집이 멈추고 2초 뒤(웹의 자동 저장과 같은 값), 그리고 탭을 닫을 때 바로 저장한다. 저장은 겹치지 않는다(저장하는 동안의 편집은 그 저장이 끝난 뒤 다시). `Ctrl`+`S`의 저장이 자동 저장과 겹쳐도 파일에 쓰는 것은 청한 순서대로 하나씩이라(`vault-document-store.ts`의 줄), 늦게 끝난 옛 쓰기가 새 내용을 덮지 않는다([[defects#BUG-57|BUG-57]]). 환경 설정의 "자동 저장"을 끄면 탭을 닫을 때와 `Ctrl`+`S`로만 저장한다 → [[ux-decisions#OB3. 저장 시점|OB3]]
- **`Ctrl`+`S`:** Obsidian의 명령 "현재 파일 저장"이 이 키를 페이지보다 먼저 받고, 이 탭(`FileView`)에는 아무것도 하지 않는다. 그래서 탭이 자기 `Scope`(`View.scope`, 활성 탭일 때만 쓰임)에 이 키를 등록한다. 포커스가 캔버스나 텍스트 필드에 있으면 편집기에 넘기고(입력하던 텍스트를 완료한 뒤 저장), 탭의 다른 곳이면 바로 저장한다. 편집기의 모달이 떠 있으면 저장하지 않는다 → [[defects#BUG-58|BUG-58]]
- **다른 이름으로 저장:** 편집기의 입력 창으로 이름을 묻고 같은 폴더에 새 파일을 만든 뒤 탭이 그 파일로 옮겨 간다(옮길 때 다시 읽으므로 실행 취소 기록은 비워진다). 이름이 `.ns.svg`로 끝나지 않으면 붙인다. 같은 이름이 있으면(Windows · macOS에서는 대소문자만 다른 이름도) 쓰지 않고, 이름 창이 까닭과 적은 이름을 보이며 다시 묻는다 → [[defects#BUG-44|BUG-44]]
- **외부 변경:** 볼트의 `modify` 이벤트에서 탭이 마지막으로 쓰거나 읽은 내용과 다르면 바깥(git pull, 다른 도구, 동기화)의 변경이다. 이 탭의 쓰기가 끝난 뒤에 읽고, 읽는 사이에 쓰기가 시작되면 다시 읽는다(`readSettled`). 옛 내용을 바깥의 변경으로 잘못 보지 않게 한다([[defects#BUG-56|BUG-56]]). 저장하지 않은 편집이 없으면 새 내용으로 다시 연다. 있으면 다시 열지 않고 "여기서 저장하면 그 변경을 덮어쓴다"고 알린다.
- 웹의 로컬 백업 · 최근 파일 · 탭 잠금은 없다. 같은 파일을 두 탭에서 열면 각 탭이 따로 저장한다(나중에 쓴 쪽이 남는다). → [[02-use-cases#6. 미결정 사항]]의 1d

## 5. 테마 연동

정한 것: 편집 화면(화면 색, 오버레이 레이어 포함)은 Obsidian의 밝기를 따르고, 그림(문서의 테마)은 따르지 않는다 → [[09-visual-design#8. 테마]], [[01-requirements#^r-fmt|R-FMT-08]]

- 밝기는 `<body>`의 `theme-dark` 클래스, UI 글꼴은 CSS 변수 `--font-interface`에서 읽는다(`src/appearance.ts`). Obsidian이 테마나 글꼴을 바꾸면 보내는 `css-change` 이벤트에서 열린 모든 탭에 `setAppearance`로 알린다([[01-requirements#^r-obs-3|R-OBS-10]]).
- Obsidian은 모든 `button`에 배경색을 칠한다. `styles.css`가 편집기 안에서 그 색의 CSS 변수(`--interactive-normal` · `--interactive-hover`)를 투명으로 바꿔 편집기의 버튼 모양을 지킨다 → [[defects#BUG-42|BUG-42]]
- 화면 언어는 환경 설정의 "화면 언어", 정하지 않았으면 Obsidian의 언어(`getLanguage()`)다.

**글꼴과 wasm:** Obsidian은 Release에서 `main.js` · `manifest.json` · `styles.css`만 설치하므로, 블록 글꼴의 WOFF2(화면), 저장 파일의 서브셋 글꼴을 자를 TTF, hb-subset wasm을 `main.js`에 싣는다. TTF와 wasm은 빌드 때 raw deflate해 base64로 싣고 첫 저장 때 `DecompressionStream`으로 푼다. WOFF2는 이미 압축되어 있어 base64 그대로 싣고, 플러그인이 켜질 때 `FontFace`로 등록한다 → [[0062-obsidian-plugin-build-and-release|ADR-0062]]. 그래서 `main.js`는 몇 MB이고, 설치한 뒤에는 네트워크 없이 저장된다.

## 6. 배포

정한 것 → [[0036-code-layout|ADR-0036]], [[0062-obsidian-plugin-build-and-release|ADR-0062]]

- 플러그인 id는 `ariadne-nsd`, 이름은 `AriadneNSD`다. 이름에 설명을 붙여 보여야 하는 곳에서는 `AriadneNSD: NS Diagram Editor`로 표기한다 → [[dr-0005-product-name|DR-0005]]
- `manifest.json`의 원본은 `src/apps/obsidian/`에 둔다. 저장소 맨 위에 그 사본과 `versions.json`(플러그인 버전 → 최소 Obsidian 버전)을 둔다. Obsidian 커뮤니티 플러그인 목록이 저장소 맨 위의 `manifest.json`을 읽기 때문이다. 원본 · 사본 · `versions.json` · `package.json`의 버전이 어긋나면 단위 테스트가 실패한다(CI의 `pnpm check`).
- **빌드:** Vite의 라이브러리 모드로 CommonJS 한 파일 `main.js`를 만든다. `obsidian` · `electron` · `@codemirror/*` · `@lezer/*`는 Obsidian이 주므로 싣지 않는다. `pnpm --filter @ariadne-nsd/obsidian build`가 `src/apps/obsidian/dist/`에 세 파일을 만든다. Release에는 세 파일뿐이라, 번들한 소프트웨어(React · fflate · HarfBuzz)와 글꼴의 라이선스 전문은 `main.js` 맨 위의 주석에 넣는다(`scripts/licenses.mjs`). 써 보려면 `pnpm --filter @ariadne-nsd/obsidian dev "<볼트 폴더>"`가 빌드해 그 볼트의 `.obsidian/plugins/ariadne-nsd/`에 넣는다.
- **버전:** 플러그인만의 번호(0.1.0부터, SemVer). 셸마다 자기 번호를 가지므로 웹 · skill의 번호, 번들하는 패키지(`core` · `editor` · `fonts`)의 버전과 따로 가고, 그 패키지의 버전이 오르면 다음 판에 오른다 → [[0063-versions-per-shell-and-core|ADR-0063]] · [[0064-version-per-package|ADR-0064]]. `pnpm --filter @ariadne-nsd/obsidian version-plugin 0.2.0`이 원본 · `package.json` · 맨 위 사본 · `versions.json`을 함께 고친다. 최소 Obsidian 버전은 1.8.7(`getLanguage()`가 이 판부터)이고, 첫 판은 데스크톱 전용(`isDesktopOnly`)이다.
- **Release:** 태그는 버전 그대로(`0.1.0`, `v` 없음. Obsidian과 BRAT는 태그가 `manifest.json`의 버전과 같은 Release에서 파일을 받는다). Release를 펴내면 워크플로(`.github/workflows/release.yml`)가 `v`로 시작하지 않는 태그에 `main.js` · `manifest.json` · `styles.css`를 올리고, 그 파일이 이 저장소의 워크플로에서 나왔다는 GitHub 증명(artifact attestation)을 만든다. 플러그인의 Release는 "Set as the latest release"를 끄고 낸다.
- **설치하는 곳:** Obsidian의 [커뮤니티 플러그인 목록](https://community.obsidian.md/plugins/ariadne-nsd)(2026-12-26부터). 새 판은 Release를 내면 자동 검토를 거쳐 Obsidian의 플러그인 업데이트로 간다. 앱 안의 검색은 이름 · 만든 사람 · 짧은 설명(`manifest.json`의 `description`)에서 찾는다.
- **BRAT:** 목록에 오르기 전의 설치 방법이다. BRAT는 저장소의 Release 가운데 semver가 가장 높은 것(웹의 `v0.9.x`)을 고르므로, BRAT에 추가할 때 버전 칸에 플러그인의 태그(`0.1.0`)를 적어 판을 고정한다. 새 판은 자동으로 받지 않는다.

- **커뮤니티 플러그인 목록의 자동 검토:** 목록은 Release마다 manifest · 소스 코드 · 빌드를 검사하고, 오류가 있으면 Obsidian 안에서 설치되지 않는다. Release를 이 저장소에 내므로(→ [[dr-0032-obsidian-community-listing-in-beta|DR-0032]]) 웹과 갤러리의 코드도 검사에 들 수 있다. 그래서 저장소의 코드에는 `innerHTML` 대입 · `<style>` 요소 만들기 · 고정 인라인 스타일을 두지 않는다. 콘솔에는 `warn` · `error` · `debug`만 쓰고, ESLint 규칙을 주석으로 끄지 않고 설정(`src/eslint.config.js`)에서 허용한다. 경고도 공개 페이지의 Review 등급을 낮추므로, 테스트 밖의 코드에서 요소는 `createHtmlElement`(`editor`)로 만들고, 타이머 · `fetch` · `localStorage`는 `window.`을 붙이며, `globalThis`와 플러그인의 CSS(`styles.css`)의 `!important` · `:has`는 쓰지 않는다(항목마다의 판단은 [[promotion-obsidian#Review 등급]]).

## 7. Obsidian 새 버전에서 확인할 것

1장의 비공개 내부 API에 기대는 것들입니다. Obsidian을 새 버전으로 올린 뒤 직접 확인합니다.

- 파일 목록에서 `.ns.svg`를 열면 NS 다이어그램 탭으로, 일반 `.svg`는 그림으로 열린다(`setViewState` 래퍼). 다른 플러그인이 `svg` 확장자를 가져간 볼트(drawio-obsidian)에서도 `.ns.svg`는 NS 다이어그램 탭으로, 일반 `.svg`는 그 플러그인으로 열린다(`app.viewRegistry.typeByExtension`).
- drawio-obsidian이 모든 `.svg`의 우클릭 메뉴에 넣는 "Edit diagram"을 골라도 `.ns.svg`는 NS 다이어그램 탭으로 열린다. 래퍼가 draw.io의 편집 화면(`drawio` 확장자에 등록된 뷰)도 돌린다. draw.io로 열면 "Not a diagram file" 오류만 나온다.
- 노트에 넣은 `.ns.svg`를 탭에서 고쳐 저장하면, 그 노트를 다시 열지 않아도 그림이 바뀐다(`.internal-embed`의 `src`와 그 안의 `<img>`).
- NS 다이어그램 탭에서 우클릭한 메뉴와 대화 상자가 마우스 자리 · 창 가운데에 뜬다. Obsidian은 탭(`.workspace-leaf`)에 `contain: strict`를 주어 `position: fixed`의 기준을 탭으로 바꾸므로, 플러그인이 메뉴 · 대화 상자를 브라우저의 top layer(popover)에 띄운다(`top-layer.ts`). 탭을 다른 pane이나 새 창으로 옮긴 뒤에도 마찬가지다. top layer 앞에는 다른 것이 설 수 없으므로, Obsidian 자신의 창(명령 팔레트 등, `body` 바로 아래의 `.modal-container`)이 열려 있는 동안은 내려서 그 아래에 둔다.
- 노트의 그림과 파일 목록의 `.ns.svg`를 우클릭하면 "Edit NS diagram"이, 노트의 빈 자리를 우클릭하면 "Insert new NS diagram"이 메뉴 아래쪽 삭제 항목 위(플러그인 항목의 자리)에 있다.

## 8. 모듈

`src/apps/obsidian`의 구성입니다. Obsidian의 런타임(`obsidian` 모듈)을 가져오는 것은 `main.ts` · `ns-view.ts` · `settings-tab.ts`뿐이고, 나머지는 순수 함수라 Node에서 테스트한다. `ns-view.ts`는 `obsidian`의 테스트 더블(`src/testing/fake-obsidian.ts`)과 실제 구현의 `editor` · 글꼴로 통합 테스트한다.

| 모듈 | 담당 |
| --- | --- |
| `main.ts` | 플러그인(`Plugin`): 뷰 · 이벤트 · 메뉴 · 명령 · 설정 탭을 등록하고, 새 다이어그램과 예제 파일을 만들고 넣는다(2장) |
| `ns-view.ts` · `view-app.tsx` | NS 다이어그램 탭(`FileView`)과 그 안의 `EditorApp`: 열기, 예제(2.1), 자동 저장, 외부 변경(4장) |
| `internals.ts` | 비공개 내부 API: `setViewState` 래퍼, 노트의 그림 갱신(1장) |
| `vault-document-store.ts` · `autosave.ts` | `DocumentStore`와 자동 저장 타이머(4장) |
| `plugin-settings.ts` · `settings-tab.ts` · `host-lists.ts` | `SettingsStore`(플러그인 데이터), 설정 탭(Obsidian 1.13부터는 Obsidian이 그리고 설정 검색에 나옴, 그 전에는 플러그인이 그림), 명령 팔레트와 설정 탭에 넣을 목록(ADR-0033) |
| `top-layer.ts` | 메뉴 · 대화 상자를 창 전체의 top layer에 띄우기(7장) |
| `pending-inserts.ts` · `paths.ts` | 넣을 자리의 기억, 파일 이름 · 삽입 텍스트(2장) |
| `appearance.ts` · `fonts.ts` · `messages.ts` | 밝기와 UI 글꼴(5장), `main.js`에 실은 글꼴과 wasm, 플러그인의 문구(영어 · 한국어 · 독일어) |
| `plugin-version.ts` | 플러그인의 버전: 빌드 때 `manifest.json`에서 읽어 `editor`에 `shellVersion`으로 넘긴다. 도움말 › "AriadneNSD에 대하여"(`help.about`)에 core · editor 버전과 함께 보인다(6장, [[0063-versions-per-shell-and-core\|ADR-0063]] · [[0064-version-per-package\|ADR-0064]]) |
| `scripts/` | 실을 글꼴 · wasm의 가상 모듈(`assets.mjs`), 라이선스 주석(`licenses.mjs`), 버전 올리기와 맨 위 사본(`version.mjs` · `release-files.mjs`), 볼트에 넣어 써 보기(`install-to-vault.mjs`) |

## 미결정 사항

- [ ] 같은 파일을 두 탭(또는 다른 창)에서 열었을 때: 지금은 각 탭이 따로 저장한다. 웹처럼 나중에 연 탭을 보기만 하게 할지 → [[02-use-cases#6. 미결정 사항]]
