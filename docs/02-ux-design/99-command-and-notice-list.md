---
title: 명령과 알림의 목록
aliases:
  - 명령과 알림의 목록
tags:
  - design
  - ux
---

# 명령과 알림의 목록

> [!abstract] 이 문서는
> 명령이 어느 진입점에 있는지와 화면에 보이는 알림 문구를 코드에서 생성한 목록입니다. 손으로 고치지 않습니다(`src/`에서 `pnpm ux-lists`). 진입점의 규칙은 [[10-screen-layout]], 알림의 종류와 규칙은 [[02-interaction-rules#피드백|피드백]]에 있습니다.

## 명령

명령은 웹 앱이 보여 주는 이름(한국어)으로 적었고, 상황에 따라 이름이 바뀌는 명령은 ` / `로 함께 적었습니다. **키**는 그 명령에 걸린 키 전부입니다. 한 키가 선택의 종류나 모드에 따라 다른 명령이면 괄호에 조건을 적었고, 조건이 없는 키는 나머지 모든 곳에서 듣습니다. `d` `d`처럼 띄어 쓴 것은 차례로 누르고, `Ctrl`+`S`처럼 `+`로 이은 것은 함께 누릅니다. **메뉴 바**는 그 명령이 있는 메뉴와 하위 메뉴(▸)이고, 줄의 순서는 메뉴 안의 순서입니다. **툴바**의 ●는 툴바에 버튼이 있다는 뜻입니다. 블록 아이콘은 클릭하면 아래에 삽입하고, `Shift`+클릭은 위에 삽입, `Ctrl`+클릭은 감싸기입니다. **컨텍스트 메뉴**는 그 명령이 나오는 선택의 종류이며, 그때의 상태에서 적용되지 않는 명령은 빠집니다(잘라내기 · 복사 · 붙여넣기는 흐리게 남습니다). 커맨드 팔레트에는 숨긴 명령을 뺀 모든 명령이 있어 열을 두지 않았습니다. 목록에 보이지 않는 명령은 드롭처럼 값을 주는 조작으로만 실행됩니다.

### 파일

| 명령 | 키 | 메뉴 바 | 툴바 | 컨텍스트 메뉴 | id |
| --- | --- | --- | --- | --- | --- |
| 새로 | | 파일 | ● | 선택 없음 | `file.new` |
| 열기… | | 파일 | ● | 선택 없음 | `file.open` |
| 붙여넣은 JSON으로 열기… | | 파일 | | 선택 없음 | `file.openPasted` |
| 최근 파일의 이름 (없으면 최근 파일 없음) | | 파일 › 최근 파일 ▸ | | 선택 없음 | `file.recent.*` |
| 최근 파일 목록 지우기 | | 파일 › 최근 파일 ▸ | | 선택 없음 | `file.clearRecent` |
| 저장 / 내려받기 | `Ctrl`+`S` | 파일 | ● | 선택 없음 | `file.save` |
| 다른 이름으로 저장… | `Ctrl`+`Shift`+`S` | 파일 | | 선택 없음 | `file.saveAs` |
| PNG로 내보내기… | | 파일 › 내보내기 ▸ | ● | 선택 없음 | `file.export.png` |
| SVG로 내보내기(그림만)… | | 파일 › 내보내기 ▸ | | 선택 없음 | `file.export.svg` |
| PDF로 내보내기… | | 파일 › 내보내기 ▸ | | 선택 없음 | `file.export.pdf` |
| Structorizer(.nsd)… / Structorizer(.nsd) — {name}… | | 파일 › 내보내기 ▸ | | 선택 없음 | `file.export.nsd` |
| 공유 링크 복사 | | 파일 | | 선택 없음 | `file.share` |
| 인쇄… | `Ctrl`+`P` | 파일 | | 선택 없음 | `file.print` |
| 환경 설정… | `Ctrl`+`,` | 파일 | | 선택 없음 | `file.preferences` |
| 이 브라우저에 남은 것 지우기… | | 파일 | | 선택 없음 | `file.clearData` |

### 편집

| 명령 | 키 | 메뉴 바 | 툴바 | 컨텍스트 메뉴 | id |
| --- | --- | --- | --- | --- | --- |
| 실행 취소 | `u` · `Ctrl`+`Z` | 편집 | ● | | `edit.undo` |
| 다시 하기 | `U` · `Ctrl`+`R` · `Ctrl`+`Y` · `Ctrl`+`Shift`+`Z` | 편집 | ● | | `edit.redo` |
| 잘라내기 | `d` `d` · `Ctrl`+`X` · `d` (영역 선택 중) | 편집 | ● | 블록 · 분기 라벨 · 접기 영역 | `edit.cut` |
| 복사 | `y` `y` · `Ctrl`+`C` · `y` (영역 선택 중) | 편집 | ● | 블록 · 분기 라벨 · 헤더 · 접기 영역 · 펴 보인 블록 | `edit.copy` |
| 위에 붙여넣기 | `P` | 편집 | | 블록 · 분기 라벨 · 접기 영역 · 빈 default 칸 | `edit.pasteBefore` |
| 아래에 붙여넣기 | `p` · `Ctrl`+`V` | 편집 | ● | 블록 · 분기 라벨 · 헤더 · 접기 영역 · 빈 default 칸 · 선택 없음 | `edit.paste` |
| 삭제 | `x` · `Delete` · `Backspace` | 편집 | | 블록 · 분기 라벨 · 헤더 · 접기 영역 | `edit.delete` |
| 텍스트 편집 | `Enter` · `F2` | 편집 | | 블록 · 분기 라벨 · 헤더 · 접기 영역 · 빈 default 칸 | `edit.text` |
| 주석 편집 | `g` `c` · `Shift`+`F2` | 편집 | | 블록 · 헤더 | `edit.comment` |
| 위로 이동 | `Alt`+`k` · `Alt`+`↑` | 편집 | | 블록 · 분기 라벨 · 헤더 · 접기 영역 | `edit.move.up` |
| 아래로 이동 | `Alt`+`j` · `Alt`+`↓` | 편집 | | 블록 · 분기 라벨 · 헤더 · 접기 영역 | `edit.move.down` |
| 왼쪽으로 이동 | `Alt`+`h` · `Alt`+`←` | 편집 | | 블록 · 분기 라벨 · 헤더 · 접기 영역 · 빈 default 칸 | `edit.move.left` |
| 오른쪽으로 이동 | `Alt`+`l` · `Alt`+`→` | 편집 | | 블록 · 분기 라벨 · 헤더 · 접기 영역 · 빈 default 칸 | `edit.move.right` |
| 커맨드 팔레트… | `Ctrl`+`Shift`+`P` · `F1` | 편집 | | | `edit.commandPalette` |

### 다이어그램

| 명령 | 키 | 메뉴 바 | 툴바 | 컨텍스트 메뉴 | id |
| --- | --- | --- | --- | --- | --- |
| 위에 처리 삽입 | `O` · `A` `p` | 다이어그램 › 위에 삽입 ▸ | | 블록 · 접기 영역 · 빈 default 칸 | `block.insertBefore.process` |
| 위에 If 삽입 | `A` `i` | 다이어그램 › 위에 삽입 ▸ | | 블록 · 접기 영역 · 빈 default 칸 | `block.insertBefore.if` |
| 위에 Case 삽입 | `A` `s` | 다이어그램 › 위에 삽입 ▸ | | 블록 · 접기 영역 · 빈 default 칸 | `block.insertBefore.case` |
| 위에 While 삽입 | `A` `w` | 다이어그램 › 위에 삽입 ▸ | | 블록 · 접기 영역 · 빈 default 칸 | `block.insertBefore.while` |
| 위에 Do-While 삽입 | `A` `d` | 다이어그램 › 위에 삽입 ▸ | | 블록 · 접기 영역 · 빈 default 칸 | `block.insertBefore.doWhile` |
| 위에 무한 반복 삽입 | `A` `e` | 다이어그램 › 위에 삽입 ▸ | | 블록 · 접기 영역 · 빈 default 칸 | `block.insertBefore.endless` |
| 위에 탈출 삽입 | `A` `x` | 다이어그램 › 위에 삽입 ▸ | | 블록 · 접기 영역 · 빈 default 칸 | `block.insertBefore.exit` |
| 위에 병렬 처리 삽입 | `A` `t` | 다이어그램 › 위에 삽입 ▸ | | 블록 · 접기 영역 · 빈 default 칸 | `block.insertBefore.parallel` |
| 위에 호출 삽입… | `A` `c` | 다이어그램 › 위에 삽입 ▸ | | 블록 · 접기 영역 · 빈 default 칸 | `block.insertBefore.call` |
| 위에 Try 삽입 | `A` `y` | 다이어그램 › 위에 삽입 ▸ | | 블록 · 접기 영역 · 빈 default 칸 | `block.insertBefore.try` |
| 아래에 처리 삽입 | `o` · `a` `p` | 다이어그램 › 아래에 삽입 ▸ | ● | 블록 · 헤더 · 접기 영역 · 빈 default 칸 | `block.insert.process` |
| 아래에 If 삽입 | `a` `i` | 다이어그램 › 아래에 삽입 ▸ | ● | 블록 · 헤더 · 접기 영역 · 빈 default 칸 | `block.insert.if` |
| 아래에 Case 삽입 | `a` `s` | 다이어그램 › 아래에 삽입 ▸ | ● | 블록 · 헤더 · 접기 영역 · 빈 default 칸 | `block.insert.case` |
| 아래에 While 삽입 | `a` `w` | 다이어그램 › 아래에 삽입 ▸ | ● | 블록 · 헤더 · 접기 영역 · 빈 default 칸 | `block.insert.while` |
| 아래에 Do-While 삽입 | `a` `d` | 다이어그램 › 아래에 삽입 ▸ | ● | 블록 · 헤더 · 접기 영역 · 빈 default 칸 | `block.insert.doWhile` |
| 아래에 무한 반복 삽입 | `a` `e` | 다이어그램 › 아래에 삽입 ▸ | ● | 블록 · 헤더 · 접기 영역 · 빈 default 칸 | `block.insert.endless` |
| 아래에 탈출 삽입 | `a` `x` | 다이어그램 › 아래에 삽입 ▸ | ● | 블록 · 헤더 · 접기 영역 · 빈 default 칸 | `block.insert.exit` |
| 아래에 병렬 처리 삽입 | `a` `t` | 다이어그램 › 아래에 삽입 ▸ | ● | 블록 · 헤더 · 접기 영역 · 빈 default 칸 | `block.insert.parallel` |
| 아래에 호출 삽입… | `a` `c` | 다이어그램 › 아래에 삽입 ▸ | ● | 블록 · 헤더 · 접기 영역 · 빈 default 칸 | `block.insert.call` |
| 아래에 Try 삽입 | `a` `y` | 다이어그램 › 아래에 삽입 ▸ | | 블록 · 헤더 · 접기 영역 · 빈 default 칸 | `block.insert.try` |
| If로 감싸기 | `s` `i` | 다이어그램 › 감싸기 ▸ | ● (감싸기 목록) | 블록 · 분기 라벨 · 접기 영역 | `block.wrap.if` |
| Case로 감싸기 | `s` `s` | 다이어그램 › 감싸기 ▸ | ● (감싸기 목록) | 블록 · 분기 라벨 · 접기 영역 | `block.wrap.case` |
| While로 감싸기 | `s` `w` | 다이어그램 › 감싸기 ▸ | ● (감싸기 목록) | 블록 · 분기 라벨 · 접기 영역 | `block.wrap.while` |
| Do-While로 감싸기 | `s` `d` | 다이어그램 › 감싸기 ▸ | ● (감싸기 목록) | 블록 · 분기 라벨 · 접기 영역 | `block.wrap.doWhile` |
| 무한 반복으로 감싸기 | `s` `e` | 다이어그램 › 감싸기 ▸ | ● (감싸기 목록) | 블록 · 분기 라벨 · 접기 영역 | `block.wrap.endless` |
| 병렬 처리로 감싸기 | `s` `t` | 다이어그램 › 감싸기 ▸ | ● (감싸기 목록) | 블록 · 분기 라벨 · 접기 영역 | `block.wrap.parallel` |
| Try로 감싸기 | `s` `y` | 다이어그램 › 감싸기 ▸ | ● (감싸기 목록) | 블록 · 분기 라벨 · 접기 영역 | `block.wrap.try` |
| 풀기 | `d` `s` | 다이어그램 | | 블록 · 분기 라벨 · 접기 영역 · 빈 default 칸 | `block.unwrap` |
| 왼쪽에 분기 삽입 / 위에 catch 삽입 | `O` (분기 라벨) | 다이어그램 | | 분기 라벨 | `branch.insertBefore` |
| 오른쪽에 분기 삽입 / 아래에 catch 삽입 | `o` (분기 라벨) | 다이어그램 | | 분기 라벨 | `branch.insert` |
| 분기 삭제 | `x` · `Delete` · `Backspace` (분기 라벨) | 다이어그램 | | | `branch.delete` |
| Case를 If로 바꾸기 | | 다이어그램 | | 블록 · 분기 라벨 | `branch.convertCaseToIf` |
| finally 더하기 | | 다이어그램 | | 블록 · 분기 라벨 | `branch.addFinally` |
| 호출할 Method 바꾸기… | | 다이어그램 | | 블록 | `call.setTarget` |
| 새 Method로 빼기 | `m` | 다이어그램 | | 블록 · 분기 라벨 · 접기 영역 | `diagram.extractMethod` |
| 호출하는 Method로 가기 | `g` `d` | 다이어그램 | | 블록 · 펴 보인 블록 | `call.goTo` |
| Method 만들기 | | 다이어그램 | | 블록 | `call.makeMethod` |
| Method 풀어 넣고 지우기 | | 다이어그램 | | 블록 · 헤더 | `diagram.inlineMethod` |
| Event 헤더 / Event 헤더 달기 / Event로 바꾸기 | `e` | 다이어그램 | | 블록 · 헤더 | `diagram.event` |
| Method 헤더 / Method 헤더 달기 / Method로 바꾸기 | `m` (헤더) | 다이어그램 | | 블록 · 헤더 | `diagram.method` |
| 헤더 제거 | `d` `d` · `x` · `Delete` · `Backspace` (헤더) | 다이어그램 | | | `diagram.removeHead` |
| 새 Event 다이어그램 | `E` | 다이어그램 | | 선택 없음 | `diagram.newEvent` |
| 새 Method 다이어그램 | `M` | 다이어그램 | | 선택 없음 | `diagram.newMethod` |
| 다이어그램 삭제 | `Shift`+`Delete` · `Shift`+`Backspace` | 다이어그램 | | 헤더 | `diagram.delete` |
| 폭 좁히기 | `<` | 다이어그램 | | 헤더 | `diagram.narrower` |
| 폭 넓히기 | `>` | 다이어그램 | | 헤더 | `diagram.wider` |
| 자동 폭으로 | | 다이어그램 | | 헤더 | `diagram.autoWidth` |
| 수동 배치로 | | 다이어그램 | | 헤더 | `diagram.manualArrange` |
| 자동 배치로 | | 다이어그램 | | 헤더 | `diagram.autoArrange` |
| 문서 설정… | | 다이어그램 | | | `diagram.documentSettings` |

### 보기

| 명령 | 키 | 메뉴 바 | 툴바 | 컨텍스트 메뉴 | id |
| --- | --- | --- | --- | --- | --- |
| 접기 · 펴기 | `z` `a` · `f` | 보기 | | 블록 · 분기 라벨 · 접기 영역 · 빈 default 칸 · 펴 보인 블록 | `view.fold.toggle` |
| 접기 영역 만들기 | `z` `f` · `F` | 보기 | | 블록 · 분기 라벨 · 펴 보인 블록 | `fold.make` |
| 접기 영역 풀기 | `z` `d` · `Ctrl`+`Shift`+`F` | 보기 | | 블록 · 분기 라벨 · 접기 영역 · 빈 default 칸 · 펴 보인 블록 | `fold.remove` |
| 접기 영역 보기 | | 보기 | | | `view.bands` |
| 주석 보기 | | 보기 | | | `view.comments` |
| 확대 | `+` | 보기 | ● | | `view.zoom.in` |
| 축소 | `-` | 보기 | ● | | `view.zoom.out` |
| 100% | | 보기 | ● | | `view.zoom.reset` |

### 도움말

| 명령 | 키 | 메뉴 바 | 툴바 | 컨텍스트 메뉴 | id |
| --- | --- | --- | --- | --- | --- |
| 사용법 | | 도움말 | | 선택 없음 | `help.manual` |
| 알고리즘 갤러리 | | 도움말 | | 선택 없음 | `help.gallery` |
| AI에게 그려 달라고 하기 | | 도움말 | | 선택 없음 | `help.askAi` |
| 단축키 목록 | `?` | 도움말 | ● (좁은 화면) | 선택 없음 | `help.shortcuts` |
| 예제… | | 도움말 | ● | 선택 없음 | `help.examples` |
| 이 버전에서 바뀐 것 | | 도움말 | | 선택 없음 | `help.whatsNew` |
| 개인정보 처리방침 | | 도움말 | | 선택 없음 | `help.privacy` |
| AriadneNSD에 대하여 | | 도움말 | | 선택 없음 | `help.about` |

### 메뉴 바에 없는 명령

| 명령 | 키 | 메뉴 바 | 툴바 | 컨텍스트 메뉴 | id |
| --- | --- | --- | --- | --- | --- |
| 텍스트 편집 (맨 앞부터) | `i` | | | | `edit.textStart` |
| 텍스트를 비우고 새로 적기 | `c` `c` | | | | `edit.textClear` |
| 분기 라벨 편집 | `L` | | | | `edit.branchLabel` |
| If를 Case로 바꾸기 | | | | | `branch.convertIfToCase` |
| 왼쪽 선택 | `h` · `←` | | | | `select.left` |
| 아래 선택 | `j` · `↓` | | | | `select.down` |
| 위 선택 | `k` · `↑` | | | | `select.up` |
| 오른쪽 선택 | `l` · `→` | | | | `select.right` |
| 선택 영역을 위로 넓히기 | `Shift`+`↑` · `k` · `↑` (영역 선택 중) | | | | `select.extendUp` |
| 선택 영역을 아래로 넓히기 | `Shift`+`↓` · `j` · `↓` (영역 선택 중) | | | | `select.extendDown` |
| 위 블록을 한 덩어리로 선택 | `{` · `Ctrl`+`↑` | | | | `select.unitUp` |
| 아래 블록을 한 덩어리로 선택 | `}` · `Ctrl`+`↓` | | | | `select.unitDown` |
| 왼쪽 분기 선택 | `Ctrl`+`←` | | | | `select.branchLeft` |
| 오른쪽 분기 선택 | `Ctrl`+`→` | | | | `select.branchRight` |
| 첫 블록 선택 | `g` `g` | | | | `select.first` |
| 마지막 블록 선택 | `G` | | | | `select.last` |
| 이전 다이어그램 | `[` `[` · `Ctrl`+`Shift`+`←` | | | | `select.previousDiagram` |
| 다음 다이어그램 | `]` `]` · `Ctrl`+`Shift`+`→` | | | | `select.nextDiagram` |
| 영역 선택 | `v` · `V` | | | | `select.visual` |
| 상위 블록 선택 | `Esc` | | | | `select.parent` |
| 선택한 것 풀기 | `Esc` `Esc` | | | | `select.clear` |
| 펴기 | `z` `o` | | | | `view.fold.open` |
| 접기 | `z` `c` | | | | `view.fold.close` |
| 예제의 이름 | | | | | `example.*` |

### 목록에 보이지 않는 명령

| 명령 | 키 | 메뉴 바 | 툴바 | 컨텍스트 메뉴 | id |
| --- | --- | --- | --- | --- | --- |
| (화면 이름 없음) | | | | | `edit.drop` |

## 알림

화면의 문구를 한국어 카탈로그의 값 그대로 적었습니다. `{name}` 같은 자리표시는 화면에서 값으로 바뀝니다.

### 명령을 실행하지 않은 이유

| 문구 | 키 | 출처 |
| --- | --- | --- |
| 이미 없습니다. | `reason.notFound` | 편집기 |
| 선택한 것에는 적용되지 않습니다. | `reason.wrongKind` | 편집기 |
| 같은 부모 아래 붙어 있는 블록을 선택하세요. | `reason.notContiguous` | 편집기 |
| 아직 지원하지 않습니다. | `reason.unsupported` | 편집기 |
| 이미 빈 블록입니다. | `reason.alreadyEmpty` | 편집기 |
| 다이어그램의 맨 위입니다. | `reason.atTop` | 편집기 |
| 다이어그램의 맨 아래입니다. | `reason.atBottom` | 편집기 |
| 맨 왼쪽 분기입니다. | `reason.atLeftmost` | 편집기 |
| 맨 오른쪽 분기입니다. | `reason.atRightmost` | 편집기 |
| If · Case 안에서만 분기를 이동합니다. 블록은 위 · 아래로 이동합니다. | `reason.notInBranch` | 편집기 |
| default 분기는 늘 맨 오른쪽에 있습니다. | `reason.defaultBranchFixed` | 편집기 |
| 분기가 하나뿐이라 삭제할 수 없습니다. Case를 없애려면 삭제하거나 푸세요. | `reason.tooFewBranches.case` | 편집기 |
| 분기가 둘뿐이라 삭제할 수 없습니다. 병렬 처리를 없애려면 삭제하거나 푸세요. | `reason.tooFewBranches.parallel` | 편집기 |
| Try 블록에는 텍스트가 없습니다. | `reason.noText.try` | 편집기 |
| catch가 하나뿐이라 삭제할 수 없습니다. Try를 없애려면 삭제하거나 푸세요. | `reason.tooFewBranches.try` | 편집기 |
| finally에는 라벨이 없습니다. | `reason.defaultLabelFixed.try` | 편집기 |
| 먼저 Try 블록을 선택하세요. | `reason.notTry` | 편집기 |
| 이 Try에는 finally가 이미 있습니다. | `reason.hasFinally` | 편집기 |
| 맨 위 catch입니다. | `reason.atLeftmost.try` | 편집기 |
| 맨 아래 catch입니다. | `reason.atRightmost.try` | 편집기 |
| finally는 늘 맨 아래라 옮길 수 없습니다. | `reason.defaultBranchFixed.try` | 편집기 |
| 무한 반복에는 텍스트가 없습니다. | `reason.noText.endless` | 편집기 |
| 병렬 처리의 분기에는 라벨이 없습니다. 텍스트는 병렬 처리 블록을 골라 고칩니다. | `reason.branchHasNoLabel.parallel` | 편집기 |
| 분기에는 주석을 달 수 없습니다. 블록이나 헤더를 선택하세요. | `reason.noComment.branch` | 편집기 |
| 접기 영역에는 주석을 달 수 없습니다. 안의 블록을 선택하세요. | `reason.noComment.fold` | 편집기 |
| If의 분기는 둘입니다. If를 없애려면 삭제하거나 푸세요. | `reason.ifBranchesFixed` | 편집기 |
| If에는 분기를 더할 수 없습니다. | `reason.askConvertIfToCase` | 편집기 |
| 처리 블록은 다른 블록을 담을 수 없습니다. | `reason.cannotWrapWithProcess` | 편집기 |
| 선택한 것을 담은 제어 블록이 없습니다. | `reason.noControlBlock` | 편집기 |
| Case의 분기 라벨은 비울 수 없어 편집 전의 라벨로 되돌렸습니다. | `reason.emptyLabel` | 편집기 |
| default 분기의 라벨은 바꿀 수 없습니다. | `reason.defaultLabelFixed` | 편집기 |
| default 분기의 라벨은 바꿀 수 없습니다. | `reason.defaultLabelFixed.case` | 편집기 |
| 분기 하나와 default만 있는 Case만 If로 바꿀 수 있습니다. | `reason.notConvertible` | 편집기 |
| 붙여넣을 것이 없습니다. | `reason.emptyClip` | 편집기 |
| 블록을 자기 안에 놓을 수 없습니다. | `reason.intoItself` | 편집기 |
| 헤더가 없는 다이어그램입니다. 먼저 Event나 Method 헤더를 다세요. | `reason.noHead` | 편집기 |
| 헤더의 이름은 비울 수 없어 원래 이름으로 되돌렸습니다. | `reason.emptyHeadName` | 편집기 |
| 같은 이름의 헤더가 이미 있습니다. 다른 이름을 입력하세요. | `reason.duplicateHeadName` | 편집기 |
| 이 Method를 호출하는 호출 블록이 있어 Event로 바꿀 수 없습니다. | `reason.methodHasCallers` | 편집기 |
| 하나뿐인 다이어그램이라 삭제할 수 없습니다. | `reason.lastDiagram` | 편집기 |
| 다이어그램을 더 좁힐 수 없습니다. 칸마다 여섯 글자는 들어가야 합니다. | `reason.narrowestWidth` | 편집기 |
| 다이어그램이 이미 수동 배치입니다. 헤더를 선택하고 Alt+방향키로 옮기세요. | `reason.manualArrange` | 편집기 |
| 이 다이어그램은 이미 자동 폭입니다. 폭을 정하려면 < > 키를 누르거나 오른쪽 가장자리를 끄세요. | `reason.autoWidth` | 편집기 |
| 다이어그램이 이미 자동으로 배치되어 있습니다. 직접 놓으려면 다이어그램의 손잡이를 끌거나 “수동 배치로”를 고르세요. | `reason.autoArrange` | 편집기 |
| 보기만 하는 중: 이 문서는 여기서 바꿀 수 없습니다. | `reason.readOnly` | 편집기 |
| 먼저 블록을 선택하세요. | `reason.nothingSelected` | 편집기 |
| 블록 하나를 선택하세요. | `reason.selectOneBlock` | 편집기 |
| 먼저 분기 라벨을 선택하세요. | `reason.selectBranchLabel` | 편집기 |
| If · Case의 분기 안의 블록을 선택하세요. | `reason.selectInBranch` | 편집기 |
| 삭제할 default 분기가 없습니다. | `reason.noDefaultToDelete` | 편집기 |
| 빈 칸에는 복사할 블록이 없습니다. | `reason.nothingToCopy` | 편집기 |
| 빈 칸에는 잘라낼 블록이 없습니다. | `reason.nothingToCut` | 편집기 |
| 실행 취소할 것이 없습니다. | `reason.nothingToUndo` | 편집기 |
| 다시 할 것이 없습니다. | `reason.nothingToRedo` | 편집기 |
| 더 바꿀 수 없는 배율입니다. | `reason.zoomLimit` | 편집기 |
| If 블록을 선택하세요. | `reason.notIf` | 편집기 |
| 먼저 텍스트 편집을 끝내세요. | `reason.editing` | 편집기 |
| 분기는 왼쪽 · 오른쪽으로만 이동합니다. | `reason.branchMovesSideways` | 편집기 |
| 먼저 헤더를 선택하세요. | `reason.selectHead` | 편집기 |
| 호출 블록을 선택하세요. | `reason.selectCall` | 편집기 |
| 이미 Method를 호출하는 호출 블록입니다. | `reason.callHasMethod` | 편집기 |
| 호출 블록이나 Method 헤더를 선택하세요. | `reason.selectCallOrMethod` | 편집기 |
| 자기 자신을 호출하는 Method라 호출한 곳에 풀어 넣고 지울 수 없습니다. | `reason.recursiveMethod` | 편집기 |
| 이 Method를 호출하는 곳이 없어 풀어 넣을 곳이 없습니다. | `reason.noCallers` | 편집기 |
| 헤더에서는 되지 않습니다. 블록을 선택하세요. | `reason.notOnHead` | 편집기 |
| 헤더에는 붙여넣을 수 없습니다. | `reason.cannotPasteOnHead` | 편집기 |
| 헤더는 감쌀 수 없습니다. | `reason.cannotWrapHead` | 편집기 |
| 뺄 블록을 선택하세요. | `reason.selectBlocksToExtract` | 편집기 |
| 이 다이어그램에는 이미 헤더가 있습니다. 종류를 바꾸려면 헤더를 선택하세요. | `reason.hasHead` | 편집기 |
| 이미 Method 다이어그램입니다. | `reason.alreadyMethod` | 편집기 |
| 이미 Event 다이어그램입니다. | `reason.alreadyEvent` | 편집기 |
| Event는 호출할 수 없어 블록을 Event로 빼지 않습니다. 종류를 바꾸려면 헤더를 선택하세요. | `reason.eventNotExtracted` | 편집기 |
| 같은 범위의 접기 영역이 이미 있습니다. | `reason.foldExists` | 편집기 |
| 다른 접기 영역의 끝에 걸칩니다. 그 안쪽이나 그 전체를 선택하세요. | `reason.foldsCross` | 편집기 |
| 이 문서에 없는 것을 호출하는 블록이라 펴 보거나 풀 수 없습니다. | `reason.notCallable` | 편집기 |
| 호출할 이름이 비어 있어 Method를 만들 수 없습니다. 이름을 먼저 입력하세요. | `reason.noCallName` | 편집기 |
| 호출할 이름은 비울 수 없어 원래 이름으로 되돌렸습니다. | `reason.emptyCallName` | 편집기 |
| 접을 것이 없습니다. | `reason.nothingToFold` | 편집기 |
| 펼 것이 없습니다. | `reason.nothingToUnfold` | 편집기 |
| 선택한 것을 담은 접기 영역이 없습니다. | `reason.noFoldRegion` | 편집기 |
| 접기 영역으로 만들 블록을 선택하세요. | `reason.selectBlocksToFold` | 편집기 |
| 펴 보인 블록은 편집할 수 없습니다. 고치려면 Method로 가세요(gd). | `reason.peekReadOnly` | 편집기 |
| Method에 있는 접기 영역은 여기서 풀거나 이름을 바꿀 수 없습니다. | `reason.methodFoldHere` | 편집기 |
| 파일은 하나씩 놓아 주세요. | `reason.dropOne` | 웹 셸 |

### 경고

| 문구 | 키 | 출처 |
| --- | --- | --- |
| 참 · 거짓 분기의 블록을 맞바꿨습니다. 조건은 그대로라 뜻이 바뀌었습니다. 조건을 수정하세요. | `warning.checkCondition` | 편집기 |
| 저장하지 못했습니다: 권한이 없습니다. | `warning.saveDenied` | 편집기 |
| 저장하지 못했습니다. 문서는 그대로 있으니 다시 해 보세요. | `warning.saveFailed` | 편집기 |
| “{name}”을(를) 저장하지 못했습니다. | `warning.saveFailedLeft` | 편집기 |
| 이 파일에는 AriadneNSD 모델이 없어 편집할 수 없습니다. | `warning.openNoModel` | 편집기 |
| “{name}”의 그림이 다른 도구로 고쳐져 모델과 다를 수 있습니다. 편집기는 모델을 보여 줍니다. 저장하면 그림을 모델로 다시 그리므로, 그림에서만 고친 것은 사라집니다. | `warning.drawingEdited` | 편집기 |
| 프로토타입이 만든 파일이라 열 수 없습니다. | `warning.openPrototype` | 편집기 |
| 파일이 깨져 편집할 수 없습니다. 파일은 바꾸지 않았습니다. | `warning.openDamaged` | 편집기 |
| 더 새 버전의 AriadneNSD가 만든 파일입니다. 편집하려면 앱을 업데이트하세요. | `warning.openNewerVersion` | 편집기 |
| 이름이 같은 헤더가 있습니다: “{name}”. 이름을 서로 다르게 바꿔 주세요. | `warning.sameHeadName` | 편집기 |
| 이름이 같은 헤더가 있습니다: “{name}” 외 {count}개. 이름을 서로 다르게 바꿔 주세요. | `warning.sameHeadNames` | 편집기 |
| 창을 열지 못했습니다. 인터넷 연결을 확인하고 다시 해 보세요. | `warning.windowNotLoaded` | 편집기 |
| 문제가 생겨 문서를 그대로 두었습니다. | `warning.internalError` | 편집기 |
| 파일이 이동되었거나 삭제되었습니다. | `file.recent.missing` | 웹 셸 |
| 이 브라우저는 원래 파일에 쓸 수 없어 내려받습니다(브라우저의 내려받기 폴더). | `warning.downloadInstead` | 웹 셸 |
| “{name}”의 고친 내용은 파일에 저장되지 않았습니다. 이 브라우저에 보관되어 있습니다. | `warning.notSavedToFile` | 웹 셸 |
| 다른 탭에서 이 파일을 편집하고 있습니다. 이 탭은 보기만 합니다. | `warning.otherTab` | 웹 셸 |
| 자동 저장을 멈췄습니다: 파일에 쓸 권한이 없습니다. Ctrl+S로 저장하면 다시 묻습니다. | `warning.autosaveStopped` | 웹 셸 |
| PNG로 내보내지 못했습니다. | `warning.exportFailed` | 웹 셸 |
| SVG로 내보내지 못했습니다. | `warning.exportSvgFailed` | 웹 셸 |
| PDF로 내보내지 못했습니다. | `warning.exportPdfFailed` | 웹 셸 |
| 인쇄할 페이지를 만들지 못했습니다. | `warning.printFailed` | 웹 셸 |
| “{name}”을(를) 읽지 못했습니다. | `warning.readFailed` | 웹 셸 |
| “{name}”에는 AriadneNSD 모델이 없어 편집할 수 없습니다. | `warning.openNoModel` | 웹 셸 |
| “{name}”은(는) AriadneNSD 프로토타입이 만든 파일입니다. 이 버전은 그 형식을 열 수 없습니다. | `warning.openPrototype` | 웹 셸 |
| “{name}”이(가) 손상되어 편집할 수 없습니다. 파일은 바꾸지 않았습니다. | `warning.openDamaged` | 웹 셸 |
| “{name}”은(는) 더 새 버전의 AriadneNSD가 저장한 파일입니다. 페이지를 새로 고친 뒤 다시 여세요. | `warning.openNewerVersion` | 웹 셸 |
| 공유 링크를 복사했지만 깁니다({size} KB). 긴 링크를 자르는 앱이 있어 파일로 공유하는 것을 추천합니다. | `warning.shareLong` | 웹 셸 |
| 이 다이어그램은 링크에 담기에 너무 큽니다({size} KB). 파일로 공유해 주세요(파일 › 저장). | `warning.shareTooLong` | 웹 셸 |
| 공유 링크를 만들지 못했습니다. | `warning.shareFailed` | 웹 셸 |
| Structorizer 파일로 내보내지 못했습니다. | `warning.exportNsdFailed` | 웹 셸 |
| “{name}”은(는) Structorizer 파일로 읽을 수 없습니다. | `warning.nsdUnreadable` | 웹 셸 |
| 브라우저의 저장 공간이 모자라 저장하지 못했습니다. 파일로 저장해 주세요. | `warning.browserFull` | 웹 셸 |
| “{name}”이(가) 이 브라우저에 이미 있습니다. | `warning.nameTaken` | 웹 셸 |
| “{name}”이(가) 이 브라우저에 더 이상 없습니다. | `warning.browserMissing` | 웹 셸 |
| “{name}”을(를) 내보내지 못했습니다. | `warning.exportDocumentFailed` | 웹 셸 |
| 편집할 수 없어 가져오지 않은 파일: {names} | `warning.importSkipped` | 웹 셸 |
| 지우지 못했습니다: {items}. 브라우저의 설정에서 이 사이트의 데이터를 지워 주세요. | `warning.clearFailed` | 웹 셸 |

### 알림

| 문구 | 키 | 출처 |
| --- | --- | --- |
| 한 번 더 Esc를 누르면 선택한 것을 풉니다. | `notice.escAgain` | 편집기 |
| 한 번 더 Esc를 누르면 상위 블록을 선택합니다. | `notice.escParentAgain` | 편집기 |
| 더 바깥의 블록이 없습니다. | `notice.noParent` | 편집기 |
| 선택한 것을 풀었습니다. 이동 키를 누르면 마지막에 선택했던 블록부터 다시 선택합니다. | `notice.selectionCleared` | 편집기 |
| 그만뒀습니다. | `notice.keyCancelled` | 편집기 |
| {keys}: 없는 키입니다. | `notice.unknownKey` | 편집기 |
| 그쪽에는 다이어그램이 없습니다. | `notice.noDiagramThere` | 편집기 |
| 맨 왼쪽 분기입니다. | `notice.leftmostBranch` | 편집기 |
| 맨 오른쪽 분기입니다. | `notice.rightmostBranch` | 편집기 |
| 같은 부모 안에서만 영역을 넓힐 수 있습니다. | `notice.sameParentOnly` | 편집기 |
| 영역 선택: j k로 넓히고 y 복사 · d 잘라내기 · x 삭제 · s 감싸기. v나 Esc로 끝냅니다. | `notice.visual` | 편집기 |
| 블록 {count}개를 복사했습니다. | `notice.copied` | 편집기 |
| 다이어그램을 복사했습니다. | `notice.copiedDiagram` | 편집기 |
| 블록 {count}개를 잘라냈습니다. | `notice.cut` | 편집기 |
| default 분기는 늘 맨 오른쪽이라 그 왼쪽에 삽입했습니다. | `notice.defaultStaysLast.case` | 편집기 |
| finally는 늘 맨 아래라 그 위에 catch를 삽입했습니다. | `notice.defaultStaysLast.try` | 편집기 |
| If를 Case로 바꾸고 분기를 삽입했습니다. 실행 취소로 되돌릴 수 있습니다. | `notice.convertedIfToCase` | 편집기 |
| If 블록을 풀었습니다. | `notice.unwrapped.if` | 편집기 |
| Case 블록을 풀었습니다. | `notice.unwrapped.case` | 편집기 |
| While 블록을 풀었습니다. | `notice.unwrapped.while` | 편집기 |
| Do-While 블록을 풀었습니다. | `notice.unwrapped.doWhile` | 편집기 |
| 무한 반복을 풀었습니다. | `notice.unwrapped.endless` | 편집기 |
| Try 블록을 풀었습니다. | `notice.unwrapped.try` | 편집기 |
| 병렬 처리 블록을 풀었습니다. | `notice.unwrapped.parallel` | 편집기 |
| {name}(으)로 저장했습니다. | `notice.saved` | 편집기 |
| 시스템 클립보드를 쓸 수 없어 이 탭 안에만 복사했습니다. | `notice.clipboardLocal` | 편집기 |
| 다이어그램을 삭제했습니다. 실행 취소로 되돌릴 수 있습니다. | `notice.diagramDeleted` | 편집기 |
| 블록 {count}개를 새 Method로 뺐습니다. 이름을 입력하세요. | `notice.extracted` | 편집기 |
| 블록 {count}개를 새 Method로 뺐습니다. 이름을 입력하세요. 선택의 경계에 걸친 접기 영역은 풀었습니다. | `notice.extractedFoldsRemoved` | 편집기 |
| 블록 {count}개를 새 Method {name}(으)로 뺐습니다. | `notice.extractedNamed` | 편집기 |
| 접었습니다. | `notice.folded` | 편집기 |
| 폈습니다. | `notice.unfolded` | 편집기 |
| 접기 영역 "{name}"을(를) 접었습니다. | `notice.foldedRegion` | 편집기 |
| 접기 영역 "{name}"을(를) 폈습니다. | `notice.unfoldedRegion` | 편집기 |
| "{label}" 분기를 접었습니다. | `notice.foldedBranch` | 편집기 |
| "{label}" 분기를 폈습니다. | `notice.unfoldedBranch` | 편집기 |
| 병렬 처리의 분기를 접었습니다. | `notice.foldedUnlabeledBranch.parallel` | 편집기 |
| 병렬 처리의 분기를 폈습니다. | `notice.unfoldedUnlabeledBranch.parallel` | 편집기 |
| "{label}" 분기를 옮겼습니다. | `notice.movedBranch` | 편집기 |
| 병렬 처리의 분기를 옮겼습니다. | `notice.movedUnlabeledBranch.parallel` | 편집기 |
| If 블록의 안쪽을 접었습니다. | `notice.foldedInside.if` | 편집기 |
| Case 블록의 안쪽을 접었습니다. | `notice.foldedInside.case` | 편집기 |
| While 블록의 안쪽을 접었습니다. | `notice.foldedInside.while` | 편집기 |
| Do-While 블록의 안쪽을 접었습니다. | `notice.foldedInside.doWhile` | 편집기 |
| 무한 반복의 안쪽을 접었습니다. | `notice.foldedInside.endless` | 편집기 |
| Try 블록의 안쪽을 접었습니다. | `notice.foldedInside.try` | 편집기 |
| 병렬 처리 블록의 안쪽을 접었습니다. | `notice.foldedInside.parallel` | 편집기 |
| If 블록의 안쪽을 폈습니다. | `notice.unfoldedInside.if` | 편집기 |
| Case 블록의 안쪽을 폈습니다. | `notice.unfoldedInside.case` | 편집기 |
| While 블록의 안쪽을 폈습니다. | `notice.unfoldedInside.while` | 편집기 |
| Do-While 블록의 안쪽을 폈습니다. | `notice.unfoldedInside.doWhile` | 편집기 |
| 무한 반복의 안쪽을 폈습니다. | `notice.unfoldedInside.endless` | 편집기 |
| Try 블록의 안쪽을 폈습니다. | `notice.unfoldedInside.try` | 편집기 |
| 병렬 처리 블록의 안쪽을 폈습니다. | `notice.unfoldedInside.parallel` | 편집기 |
| 접기 영역을 만들었습니다. 이름을 입력하세요(Enter는 기본 이름). | `notice.foldMade` | 편집기 |
| 이 호출 블록 자리에만 있는 접기 영역입니다. Method는 그대로입니다. 이름을 입력하세요. | `notice.siteFoldMade` | 편집기 |
| 접기 영역 "{name}"을(를) 풀었습니다. 블록은 그대로입니다. | `notice.foldRemoved` | 편집기 |
| 주석이 보이도록 주석 보기를 켰습니다. | `notice.commentsShown` | 편집기 |
| 펴 보였습니다. 보기만 바뀌고 내용은 그대로입니다. | `notice.opened` | 편집기 |
| {name}을(를) {count}번째 폈습니다. 자기를 호출하는 Method는 끝없이 펼 수 있습니다. | `notice.openedAgain` | 편집기 |
| 호출 블록을 접었습니다. | `notice.closed` | 편집기 |
| 호출 블록을 {name}의 블록들로 바꿨습니다. | `notice.inlined` | 편집기 |
| 호출 {count}곳에 풀어 넣고 {name}을(를) 지웠습니다. | `notice.methodInlined` | 편집기 |
| 다른 탭이 닫혔습니다. 이제 이 파일을 편집할 수 있습니다. | `notice.otherTabClosed` | 웹 셸 |
| “{name}”(으)로 내보냈습니다. | `notice.exported` | 웹 셸 |
| 공유 링크를 복사했습니다. 링크가 있으면 누구나 이 다이어그램을 볼 수 있습니다. | `notice.shareCopied` | 웹 셸 |
| 이 공유 링크는 더 새 버전의 AriadneNSD가 만든 것입니다. 페이지를 새로 고친 뒤 여세요. | `link.newerVersion` | 웹 셸 |
| 이 공유 링크는 너무 커서 열 수 없습니다. | `link.tooLarge` | 웹 셸 |
| 이 브라우저는 압축한 공유 링크를 열 수 없습니다. 최신 Chrome · Edge · Firefox · Safari에서 여세요. | `link.unsupported` | 웹 셸 |
| 이 공유 링크는 손상되어(잘렸을 수 있습니다) 열 수 없습니다. | `link.damaged` | 웹 셸 |
| 오류 내용을 복사했습니다. 링크를 만든 AI에게 붙여 주세요. | `notice.reasonCopied` | 웹 셸 |
| “{name}”을(를) 가져왔습니다. | `nsd.imported` | 웹 셸 |
| {items}은(는) 가져오지 않았습니다. | `nsd.notImported` | 웹 셸 |
| 색 | `nsd.loss.colors` | 웹 셸 |
| 비활성 표시 {count}개 | `nsd.loss.disabled.one` | 웹 셸 |
| 비활성 표시 {count}개 | `nsd.loss.disabled.other` | 웹 셸 |
| catch가 여럿인 Try {count}개는 겹친 Try로 냈습니다. | `nsd.nestedTries.one` | 웹 셸 |
| catch가 여럿인 Try {count}개는 겹친 Try로 냈습니다. | `nsd.nestedTries.other` | 웹 셸 |
| 알 수 없는 요소 {count}개 | `nsd.loss.unknownElements.one` | 웹 셸 |
| 알 수 없는 요소 {count}개 | `nsd.loss.unknownElements.other` | 웹 셸 |
| 이 텍스트는 AriadneNSD 문서(모델 JSON이나 공유 링크)가 아닙니다. | `paste.notDocument` | 웹 셸 |
| 이 문서는 더 새 버전의 AriadneNSD가 만든 것입니다. 페이지를 새로 고친 뒤 여세요. | `paste.newerVersion` | 웹 셸 |
| 이 모델 JSON은 너무 커서 열 수 없습니다. | `paste.tooLarge` | 웹 셸 |
| 이 모델 JSON은 손상되어 열 수 없습니다. | `paste.damaged` | 웹 셸 |
| 오류 내용을 복사했습니다. 그 텍스트를 쓴 AI에게 붙여 주세요. | `notice.pasteReasonCopied` | 웹 셸 |
| “{name}”을(를) 이 브라우저에 저장했습니다. | `notice.savedInBrowser` | 웹 셸 |
| “{name}”을(를) 이 브라우저에서 삭제했습니다. 화면의 다이어그램은 이제 저장하지 않은 새 문서입니다. | `notice.deletedOpen` | 웹 셸 |
| 문서 {count}개를 “{name}”(으)로 내보냈습니다. | `notice.exportedAll` | 웹 셸 |
| 문서 {count}개를 이 브라우저로 가져왔습니다. | `notice.imported` | 웹 셸 |
| 최근 파일 목록을 지웠습니다. | `notice.recentCleared` | 웹 셸 |
| 이 브라우저에서 지웠습니다: {items}. | `notice.dataCleared` | 웹 셸 |
| 화면의 다이어그램은 이제 저장하지 않은 새 문서입니다. | `notice.openIsNew` | 웹 셸 |

### 확인 요청과 선택

| 문구 | 키 | 출처 |
| --- | --- | --- |
| 확인 | `choice.ok` | 편집기 |
| 취소 | `choice.cancel` | 편집기 |
| 붙여넣은 텍스트는 AriadneNSD 문서입니다. 새 문서로 열까요? | `question.pastedDocument` | 편집기 |
| 새 문서로 열기 | `choice.openAsNew` | 편집기 |
| 텍스트로 붙여넣기 | `choice.pasteAsText` | 편집기 |
| 내려받을 파일 이름: | `notice.askName` | 웹 셸 |
| “{name}”에 저장하지 않은 지난번 내용이 있습니다. 복원할까요? | `notice.restore` | 웹 셸 |
| “{name}”은(는) 한 번도 저장하지 않은 새 문서입니다. 다른 문서를 열면 다시 꺼낼 수 없습니다. 먼저 저장할까요? | `notice.saveNewFirst` | 웹 셸 |
| 복원 | `choice.restore` | 웹 셸 |
| 버리기 | `choice.discard` | 웹 셸 |
| 저장 | `choice.save` | 웹 셸 |
| 버리고 열기 | `choice.discardAndOpen` | 웹 셸 |
| 클립보드를 쓸 수 없습니다. 이 공유 링크를 복사하세요: | `share.copyManually` | 웹 셸 |
| {message} 오류 내용: {detail} 이 링크를 AI가 만들었다면 오류 내용을 복사해 그 AI에게 붙여 주세요. 고친 링크를 다시 받을 수 있습니다. | `link.failed` | 웹 셸 |
| 클립보드를 쓸 수 없습니다. 이 오류 내용을 복사하세요: | `link.copyReasonManually` | 웹 셸 |
| 오류 내용 복사 | `choice.copyReason` | 웹 셸 |
| 닫기 | `choice.close` | 웹 셸 |
| 붙여넣은 JSON으로 열기 | `paste.title` | 웹 셸 |
| AI가 준 모델 JSON이나 공유 링크를 붙여넣으세요. | `paste.prompt` | 웹 셸 |
| 열기 | `choice.open` | 웹 셸 |
| {message} 오류 내용: {detail} 이 텍스트를 AI가 썼다면 오류 내용을 복사해 그 AI에게 붙여 주세요. 고친 JSON을 다시 받을 수 있습니다. | `paste.failed` | 웹 셸 |
| “{name}”이(가) 이 브라우저에 이미 있습니다. 바꿀까요? | `notice.replace` | 웹 셸 |
| “{name}”을(를) 이 브라우저에서 삭제할까요? 되돌릴 수 없습니다. | `notice.deleteBrowser` | 웹 셸 |
| 새 이름: | `notice.renamePrompt` | 웹 셸 |
| 바꾸기 | `choice.replace` | 웹 셸 |
| 삭제 | `choice.delete` | 웹 셸 |
| 브라우저에 저장 | `choice.saveInBrowser` | 웹 셸 |
| 이 브라우저에 남은 것 지우기 | `clear.title` | 웹 셸 |
| 이 브라우저에서 지울 것을 고르세요. 지금 화면의 다이어그램은 남습니다. | `clear.message` | 웹 셸 |
| 최근 파일 | `clear.recent` | 웹 셸 |
| 저장하지 않은 작업의 백업 | `clear.backups` | 웹 셸 |
| 환경 설정 | `clear.settings` | 웹 셸 |
| 이 브라우저에 저장한 문서 | `clear.documents` | 웹 셸 |
| 다른 곳에 사본이 없으면 되돌릴 수 없습니다. | `clear.documentsWarning` | 웹 셸 |
| {count}개 | `clear.count` | 웹 셸 |
| 지우기 | `choice.clear` | 웹 셸 |

### 선택 설명

| 문구 | 키 |
| --- | --- |
| 처리 블록 | `selection.process` |
| 빈 블록 | `selection.empty` |
| If 블록 | `selection.if` |
| Case 블록 | `selection.case` |
| While 블록 | `selection.while` |
| Do-While 블록 | `selection.doWhile` |
| 무한 반복 | `selection.endless` |
| Try 블록 | `selection.try` |
| 탈출 블록 | `selection.exit` |
| 병렬 처리 블록 | `selection.parallel` |
| 병렬 처리의 분기 {number} | `selection.unlabeledBranch.parallel` |
| 호출 블록 | `selection.call` |
| 블록 {count}개 | `selection.blocks` |
| 분기 라벨 "{label}" | `selection.branchLabel` |
| catch 라벨 "{label}" | `selection.branchLabel.try` |
| finally 분기 | `selection.lastBranch.try` |
| 빈 default 분기 | `selection.missingDefault` |
| Event 헤더 "{name}" | `selection.eventHead` |
| Method 헤더 "{name}" | `selection.methodHead` |
| 접기 영역 "{name}" | `selection.fold` |
| 펴 보인 블록 {count}개 (보기만) | `selection.peek` |

### 드래그 중 커서 곁의 텍스트

| 문구 | 키 | 출처 |
| --- | --- | --- |
| If로 감싸기 | `drag.wrap.if` | 편집기 |
| Case로 감싸기 | `drag.wrap.case` | 편집기 |
| While로 감싸기 | `drag.wrap.while` | 편집기 |
| Do-While로 감싸기 | `drag.wrap.doWhile` | 편집기 |
| 무한 반복으로 감싸기 | `drag.wrap.endless` | 편집기 |
| Try로 감싸기 | `drag.wrap.try` | 편집기 |
| 병렬 처리로 감싸기 | `drag.wrap.parallel` | 편집기 |
| 새 Method로 빼기 | `drag.extract` | 편집기 |
| 새 Method에 넣기 | `drag.newMethod` | 편집기 |
| .ns.svg · .ns · .nsd 파일을 놓으면 엽니다 | `drop.hint` | 웹 셸 |
