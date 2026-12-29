# 코드

AriadneNSD의 코드입니다. 이 폴더(`src/`)가 pnpm 워크스페이스의 루트이고, 모든 명령은 여기서 실행합니다. 코드를 쓰기 전에 [코딩 가이드](../docs/07-coding-guide/07-coding-guide.md)를 읽습니다.

## 폴더 구성

패키지는 여덟입니다. 의존은 셸(`apps/web` · `apps/obsidian`) → `editor` → `core` → `fonts` 방향으로만 가고(셸은 `core` · `fonts`도 직접 가져옴), 거꾸로는 가져오지 않습니다(dependency-cruiser가 검사). Claude skill(`skills/ariadne-nsd`)은 셸이 아니어서 `core` · `fonts`와 웹 셸의 공유 링크 모듈만 가져옵니다. 사용법(`apps/manual`)과 알고리즘 갤러리(`apps/gallery`)는 정적 페이지의 빌드라서, 페이지를 만드는 코드는 다른 패키지를 가져오지 않습니다.

| 폴더 | 패키지 | 하는 일 |
| --- | --- | --- |
| `packages/core` | `@ariadne-nsd/core` | 문서 모델, 편집 명령, 레이아웃, SVG 렌더링, 파일 형식. DOM 없이 Node에서도 실행된다 |
| `packages/fonts` | `@ariadne-nsd/fonts` | 번들 글꼴(D2Coding에서 만든 것), advance 폭 테이블, 저장 파일용 서브셋 글꼴(WOFF) |
| `packages/editor` | `@ariadne-nsd/editor` | 편집기: 화면, 선택, 키 · 마우스 입력, 명령 목록, 메뉴 · 툴바(React) |
| `apps/web` | `@ariadne-nsd/web` | 웹 버전(Vite + React): 파일 열기 · 저장, 로컬 백업, 자동 저장, 최근 파일 |
| `apps/obsidian` | `@ariadne-nsd/obsidian` | Obsidian 플러그인(Vite로 `main.js` 한 파일, 글꼴 · wasm을 실음): `.ns.svg` 탭, 노트에 삽입, 볼트 입출력 → [Obsidian 플러그인](../docs/04-design/04-obsidian-plugin.md) |
| `apps/manual` | `@ariadne-nsd/manual` | 사용법 페이지(사이트의 `/manual/`, `/manual/ko/`, `/manual/de/`)를 빌드 |
| `apps/gallery` | `@ariadne-nsd/gallery` | 알고리즘 갤러리 페이지(사이트의 `/gallery/`, `/gallery/ko/`, `/gallery/de/`)를 빌드. 그림과 링크는 `generated/`(아래 `apps/web/scripts/`가 만듦), 그림의 검증은 `verify/`(Python, 배포하지 않음) → [웹 5.1](../docs/04-design/06-web.md) |
| `skills/ariadne-nsd` | `@ariadne-nsd/skill` | Claude skill: 모델 JSON을 검증해 `.ns.svg`와 공유 링크를 만드는 Node 스크립트 하나(`nsd.mjs`)와 `SKILL.md`. 개발하는 법은 [그 폴더의 README](skills/ariadne-nsd/README.md), 설계는 [Claude skill](../docs/04-design/07-claude-skill.md) |

패키지 안의 폴더입니다.

| 폴더                                                        | 무엇                                                         |
| --------------------------------------------------------- | ---------------------------------------------------------- |
| `packages/core/src/model/`                                | 모델 타입, 블록 종류의 표, id 생성기, 불변식 검사                                      |
| `packages/core/src/commands/`                             | 편집 명령(순수 함수)                                               |
| `packages/core/src/text/` · `layout/` · `render/`         | 텍스트 폭, 두 단계 레이아웃, 씬 빌드와 SVG 문자열                            |
| `packages/core/src/format/`                               | 모델 JSON, SVG 파일의 조립과 열기, Structorizer `.nsd`의 읽기 · 쓰기   |
| `packages/core/src/export/`                               | 인쇄 · PDF의 쪽 나누기(`paginate`), PDF 작성기                      |
| `packages/core/nsd/` · `pdf/`                             | `.nsd` 읽기 · 쓰기와 PDF 작성기의 따로 된 진입점(`@ariadne-nsd/core/nsd` · `/pdf`). 쓸 때만 받게 첫 다운로드에서 뺀다 |
| `packages/core/src/i18n/`                                 | 그림에 적는 고정 문구(참 · 거짓 …)                                     |
| `packages/core/schema/`                                   | 모델 JSON의 JSON Schema(`model.schema.json`). 웹 빌드가 사이트의 `/model.schema.json`으로 낸다 |
| `packages/core/golden/`                                   | 골든 파일(`.ns.svg` 하나가 입력이자 기대 출력), `golden/render/`는 그림만의 골든 |
| `packages/core/node/`                                     | Node에서만 실행되는 테스트(골든 파일은 Node의 서브세터를 씀)                     |
| `packages/fonts/assets/`                                  | 만들어 둔 글꼴 파일과 라이선스(`OFL.txt`)                               |
| `packages/fonts/src/` · `browser/` · `node/`              | 폭 테이블과 서브세팅, 브라우저용 · Node용 로더                              |
| `packages/fonts/scripts/`                                 | 글꼴을 다시 만드는 스크립트(아래)                                        |
| `packages/editor/src/session/` · `state/` · `navigation/` | 편집 세션, 선택, 이동 규칙                                           |
| `packages/editor/src/input/` · `dom/` · `clipboard/`      | 키 표와 키 해석, 히트 테스트 · 드롭, 화면 레이어, 클립보드                       |
| `packages/editor/src/commands/` · `save/` · `i18n/`       | 명령 목록, 저장 파일 만들기, 화면 문자열                                   |
| `packages/editor/src/ui/`                                 | 메뉴 바, 툴바, 상태 표시줄, 커맨드 팔레트, 모달, 컨텍스트 메뉴(React)              |
| `packages/editor/src/contracts.ts`                        | 셸과의 계약(`EditorHandle`, `DocumentStore` …)                  |
| `apps/web/src/shell/` · `files/` · `storage/` · `fonts/`  | 웹 셸, 파일 I/O · 내보내기(PNG · SVG · PDF · `.nsd`) · `.nsd` 가져오기, IndexedDB · 설정, 글꼴 로딩 |
| `apps/web/guide/`                                         | 다른 AI를 위한 안내서의 틀(`llms.txt`). 빌드가 core의 값 목록으로 채워 사이트의 `/llms.txt`로 낸다 |
| `apps/web/e2e/`                                           | 브라우저 E2E와 인수 테스트(`acceptance.spec.ts`)                     |
| `apps/web/scripts/`                                       | 번들 사이즈 체크(bundle size budget), 예제 썸네일 · 알고리즘 갤러리의 그림을 만드는 스크립트 |
| `apps/obsidian/src/`                                      | 플러그인과 NS 다이어그램 탭, 볼트의 `DocumentStore`, 비공개 내부 API(`internals.ts`), `obsidian`의 테스트 더블(`testing/`) |
| `apps/obsidian/scripts/`                                  | 글꼴 · wasm을 싣는 가상 모듈, 버전 올리기와 맨 위 사본, 볼트에 넣어 써 보기 |
| `scripts/`                                                | 검사 스크립트: 테스트 목록, 스키마 문서, 함께 바뀌는 곳(`co-change.json`), 버전(`versions.json`), 커버리지 |
| `skills/ariadne-nsd/src/`                                 | 스킬의 엔진 · 명령줄과 테스트. 빌드하면 `plugin/skills/ariadne-nsd/scripts/nsd.mjs`가 됨 |
| `skills/ariadne-nsd/plugin/`                              | Claude Code 플러그인(`.claude-plugin/plugin.json`). 그 안의 `skills/ariadne-nsd/`가 설치되는 스킬 폴더이고 claude.ai의 zip도 이것으로 만듦. 빌드한 `nsd.mjs`도 저장소에 넣음 |

단위 테스트는 소스 옆의 `*.test.ts`, 벤치마크는 `*.bench.ts`입니다. 이렇게 나눈 이유와 정한 과정은 [ADR-0036](../atelier/01-architecture-decision-record/0036-code-layout.md)에 있습니다.

## 준비

- Node.js 24 이상
- pnpm 12: `npm install -g pnpm`. Node 25부터는 corepack이 Node에 들어 있지 않습니다. 버전은 `package.json`의 `packageManager`에 고정되어 있습니다

```sh
cd src
pnpm install
pnpm --filter @ariadne-nsd/web exec playwright install chromium   # E2E를 실행할 때 한 번
```

## 자주 쓰는 명령

| 명령                                              | 하는 일                                                        |
| ----------------------------------------------- | ----------------------------------------------------------- |
| `pnpm dev`                                      | 웹 앱의 개발 서버(http://localhost:5173). `/gallery/`는 빌드한 갤러리(`pnpm --filter @ariadne-nsd/gallery build`)를 내줌 |
| `pnpm build`                                    | 빌드 스크립트가 있는 패키지를 모두 빌드(웹 `apps/web/dist/`, Obsidian `apps/obsidian/dist/`, skill, 사용법, 갤러리). 웹만은 `pnpm --filter @ariadne-nsd/web build` |
| `pnpm --filter @ariadne-nsd/skill build`        | Claude skill의 `nsd.mjs`를 다시 빌드하고 `skills/ariadne-nsd/dist/ariadne-nsd.zip`을 만듦. `core`나 공유 링크를 고친 뒤에도 실행해 함께 커밋함 |
| `pnpm check`                                    | 타입 검사 → 린트 → 포맷 확인 → 의존 방향 → 단위 테스트 → 생성한 문서(테스트 목록, 스키마 문서, 함께 바뀌는 곳의 표)가 최신 상태인지 → 버전 검사(`pnpm versions`)와 그 스크립트의 테스트. CI도 이것을 실행함 |
| `pnpm test`                                     | 단위 테스트만 (`pnpm --filter @ariadne-nsd/core test`처럼 패키지 하나만도). PC가 바쁠 때는 `SKIP_TIMING=1`(PowerShell `$env:SKIP_TIMING='1'`)로 시간 예산 테스트 T-1126을 skip, 판정은 CI |
| `pnpm e2e`                                      | 웹 앱을 빌드해 Chromium으로 E2E                                     |
| `pnpm coverage`                                 | 단위 테스트와 E2E를 커버리지와 함께 돌려 패키지마다의 줄 커버리지(둘을 합침)를 보여 줌 |
| `pnpm coverage:check`                           | 위와 같고, 한 패키지라도 90%보다 낮거나 테스트가 실패하면 실패. CI의 `coverage` job이 실행함 |
| `pnpm versions`                                 | 버전 파일이 서로 맞는지, 올려야 할 단위가 있는지(아래 "판을 낼 때"). `--strict`는 올리지 않은 단위가 있으면 실패 |
| `pnpm test-list`                                | 테스트 이름에서 [테스트 목록](../docs/04-design/99-test-list.md)을 다시 만듦(`test-list:check`는 최신 상태인지만) |
| `pnpm co-change`                                | 스테이지한 변경에서 함께 바뀌어야 하는 곳의 짝을 검사(`--range A..B`로 커밋 범위, → 코딩 가이드 13.1) |
| `pnpm schema-doc`                               | 모델 JSON 스키마에서 `docs/05-spec/02-model-schema.md`를 만듦(번역은 `packages/core/schema/model.schema.ko.json`) |
| `pnpm format`                                   | Prettier로 코드 포맷을 맞춤                                         |
| `pnpm lint` · `pnpm typecheck` · `pnpm deps`    | 검사를 하나씩                                                     |
| `pnpm --filter @ariadne-nsd/core golden:update` | 골든 파일을 다시 만듦(의도한 변경일 때만)                                    |
| `pnpm --filter @ariadne-nsd/obsidian build`     | Obsidian 플러그인을 `apps/obsidian/dist/`(`main.js` · `manifest.json` · `styles.css`)에 빌드 |
| `pnpm --filter @ariadne-nsd/obsidian dev "<볼트>"` | 빌드해 그 볼트의 `.obsidian/plugins/ariadne-nsd/`에 넣음(써 볼 때) |
| `pnpm --filter @ariadne-nsd/obsidian version-plugin <버전>` | 플러그인의 버전 파일(원본 `manifest.json` · `package.json` · 맨 위 사본 · `versions.json`)을 함께 올림 |

## 판을 낼 때

버전은 셸(웹 · skill · Obsidian 플러그인)마다 따로 있고, 셸이 번들하는 패키지 `core` · `editor` · `fonts`도 저마다 자기 버전을 가집니다("core 버전"은 `packages/core`의 것, [ADR-0063](../atelier/01-architecture-decision-record/0063-versions-per-shell-and-core.md) · [ADR-0064](../atelier/01-architecture-decision-record/0064-version-per-package.md)). 모두 SemVer이고 단계(MVP → 웹 베타 → 웹 1.0)는 [DR-0018](../atelier/02-decision-record/dr-0018-release-stages.md)이 정합니다. 파일 형식의 버전(`v1`)과는 따로 갑니다.

| 단위 | 버전을 적은 곳 | 지금의 배포 | 태그 |
| --- | --- | --- | --- |
| core · editor · fonts | 저마다 `packages/core` · `packages/editor` · `packages/fonts`의 `package.json` | 단독 배포 없음, 셸이 번들 | 없음 |
| 웹 | `apps/web/package.json` | `main`에 push하면 사이트에 올라감 | `v0.9.1`, Release는 Latest |
| Claude skill | `skills/ariadne-nsd/package.json` · `plugin/.claude-plugin/plugin.json` | `main`에 push하면 마켓플레이스가 읽음 | `skill-v0.9.1`, Latest 끔, zip은 워크플로가 붙임 |
| Obsidian | `apps/obsidian/package.json` · `apps/obsidian/manifest.json` · 맨 위 `manifest.json` · `versions.json` | Release를 펴내야 배포됨 | `0.1.0`(`v` 없음), Latest 끔, 플러그인 파일은 워크플로가 붙임 |

`apps/manual` · `apps/gallery`는 사이트의 일부라 버전이 없습니다. 갤러리의 코드가 바뀌어 동작이 바뀌면 웹의 버전이 오릅니다. 앞으로의 셸(데스크톱 등)은 `desktop-v0.1.0`처럼 셸 이름을 앞에 붙인 태그와 `0.1.0`에서 시작하는 자기 버전을 갖고, `scripts/versions.json`에 단위를 더합니다.

- 1.0 전에는 기능을 더한 판이 `0.y.0`, 고치기만 한 판이 `0.y.z`입니다. 웹 1.0이 웹의 `1.0.0`, Obsidian 1.0(웹 1.0 뒤의 안정판, [DR-0032](../atelier/02-decision-record/dr-0032-obsidian-community-listing-in-beta.md))이 Obsidian의 `1.0.0`입니다.
- 같은 버전으로 다른 앱이 배포되면 안 됩니다. 그래서 `z`는 Claude가 묻지 않고 올립니다: 단위의 번들되는 코드(테스트 밖)가 그 단위의 버전을 마지막으로 바꾼 커밋과 달라 **앱의 동작이 바뀌면** 그 단위를 올립니다. 테스트 · 문서, 사용법의 글 · 그림 · 동영상, 주석 · 촬영 · 녹화 · 성능 스크립트만 바뀌었으면 올리지 않습니다(2026-12-05 메인테이너: "코드가 바뀌어서 앱이 바뀔 경우만 버전을 올립니다").
- `y`는 메인테이너가 정합니다. 사용자에게 보이는 새 기능(새 명령 · 블록 · 조작 · 화면)이 main에 들어오거나 단계의 문턱([DR-0018](../atelier/02-decision-record/dr-0018-release-stages.md))에 닿으면 Claude가 제안합니다.
- **올리는 규칙:** 패키지의 번들되는 코드가 바뀌면 그 패키지의 버전만 올립니다(editor는 core가 올라도 오르지 않음). 그러면 그 패키지를 번들하는 셸이 각자의 다음 배포 때 오릅니다: 웹 · Obsidian은 core · editor · fonts를, skill은 core · fonts를 번들하므로 editor만 바뀌면 skill은 오르지 않습니다. 셸의 코드만 바뀌면 그 셸만 오릅니다. skill은 웹에서 공유 링크 모듈(`apps/web/src/files/share-link.ts`)만 쓰므로 웹의 나머지 코드가 바뀌어도 오르지 않습니다.
- 단위마다의 번들되는 코드의 범위, 버전 파일, 번들하는 패키지(`bundles`), 배포가 push인지 Release인지는 `scripts/versions.json`에 있습니다.
- **번호가 보이는 곳:** 도움말 › AriadneNSD에 대하여에 셸 · core · editor의 번호가 함께 보입니다(`버전 0.10.2 · core 0.10.1 · editor 0.10.2`. fonts는 보이지 않음. 문제 알리기 보고서는 아직 없음). 셸은 자기 번호를 `createEditor`의 `shellVersion`으로 넘기고(웹은 `apps/web/package.json`, Obsidian은 `apps/obsidian/manifest.json`에서 빌드 때 읽음. 손으로 옮겨 적는 상수는 없음), core 번호는 `packages/core/src/version.ts`의 `coreVersion`, editor 번호는 `packages/editor/src/version.ts`의 `editorVersion`입니다. 그래서 core나 editor를 올릴 때는 그 `package.json`과 함께 이 상수도 올립니다(`packages/editor/src/version.test.ts`가 맞춥니다). skill은 `nsd.mjs --version`이 `ariadne-nsd 0.9.2 · core 0.10.1`을 냅니다(core를 올렸으면 번들한 `nsd.mjs`를 다시 빌드해 함께 커밋). Obsidian의 설정 › 커뮤니티 플러그인 목록은 `manifest.json`의 번호를 보입니다.

### 검사: `pnpm versions`

- **버전 파일:** 한 단위의 버전 파일이 서로 다르면(Obsidian은 `versions.json`에 그 버전의 키가 없어도) 실패합니다.
- **올릴 때:** push로 배포하는 단위(core · editor · fonts · 웹 · skill)마다, 단위의 버전을 마지막으로 바꾼 커밋(태그가 아니라 첫 버전 파일의 이력에서 찾음) 뒤에 범위의 파일이 바뀌었거나 셸이 번들하는 패키지(`bundles`)의 버전이 바뀌었는데 단위의 버전이 그대로이면 그 단위와 바뀐 파일 · 패키지를 알립니다. Release로 배포하는 Obsidian은 push 때 검사하지 않고 판을 모아 냅니다.
- **알림과 실패:** `pnpm versions`(`pnpm check`에 든 것)는 알리기만 하고 끝납니다. 병렬로 하는 작업의 브랜치(회의실)는 merge를 청하기 전에 이것을 돌려 올릴 단위가 있으면 **자기 브랜치에서** 올립니다(아래 "순서"의 1 · 2). 그래야 PR의 CI가 `main`이 받을 그대로의 코드를 검사하고 `main`에서 판을 올려 CI를 다시 돌릴 일이 없습니다(2026-12-12, 메인테이너: "바뀐게 없는데 CI가 돌아가는 것은 엄청난 시간낭비입니다."). 두 브랜치가 같은 버전을 올리면 나중 브랜치가 `main`을 받은 뒤 다시 돌립니다. CI는 `main`에 push할 때만 `pnpm versions --strict`로 올리지 않은 단위가 있으면 실패시킵니다(Pull Request에서는 하지 않음).
- **태그:** `pnpm versions --release <태그>`는 태그의 모양으로 단위를 고르고(`v*` 웹, `skill-v*` skill, `x.y.z`뿐이면 Obsidian), 태그가 그 단위의 버전과 같은지, 그 단위의 앞선 태그보다 높은지 봅니다. Release 워크플로가 이것을 먼저 돌립니다. 태그를 달기 전에도 돌려 볼 수 있습니다.

### 순서

공통:

1. 위 규칙대로 올릴 단위를 정하고(`pnpm versions`가 알려 줌) 그 단위의 버전 파일을 모두 올린다. 패키지를 올렸으면 그 패키지를 번들하는 셸 가운데 이번에 내는 것을 올린다
2. 웹이면 도움말 › 이 버전에서 바뀐 것의 문구(`packages/editor/src/ui/messages.*.ts`의 `whatsNew.body`, 영어 · 한국어 · 독일어)를 고친다. 첫 줄은 문장이고 웹의 버전으로 시작해야 한다(T-1161), `- `로 시작하는 줄은 목록으로 보인다. Obsidian의 도움말에는 이 항목이 없고 Release 노트가 대신한다
3. `pnpm check`, `pnpm e2e`가 통과하면 커밋하고 주석 태그를 단다(`--follow-tags`는 주석 태그만 올린다). 커밋과 태그를 push한다(`git push --follow-tags`). 회의실의 브랜치가 1 · 2를 이미 했으면(판을 올린 커밋이 PR의 CI를 통과함) `main`에서는 다시 올리지 않고 merge한 커밋에 태그만 달아 push한다
4. `y`가 오른 셸이 있으면 맨 위 `README.md` · `README.ko.md`의 로드맵 표에서 "진행 중" 옆의 버전(`0.13`처럼 `0.y`까지)을 고친다
5. GitHub의 Releases에 그 태그로 바뀐 것을 영어로 적는다(저장소를 찾아오는 사람은 영어권이 많다). 제목은 태그 이름 그대로, 부제 · 제품 이름을 붙이지 않고 바뀐 것은 본문에만. 첫 줄에 번들한 패키지의 버전을 적는다(`editor 0.10.1 → 0.10.2 · core 0.10.1`처럼 바뀐 것은 화살표로, skill은 editor를 적지 않음)

단위마다:

| 단위 | 태그 | Release | 워크플로 |
| --- | --- | --- | --- |
| 웹 | `git tag -a v0.9.1 -m "web 0.9.1"` | Latest로 둔다 | 붙일 파일이 없다 |
| skill | `git tag -a skill-v0.9.1 -m "skill 0.9.1"` | Latest를 끈다 | `ariadne-nsd.zip`을 그 Release에 올린다. Actions에서 끝났는지 확인한다 |
| Obsidian | `git tag -a 0.1.0 -m "Obsidian 0.1.0"`(`pnpm --filter @ariadne-nsd/obsidian version-plugin 0.1.0`이 버전 파일을 한꺼번에 올린다) | Latest를 끈다 | `main.js` · `manifest.json` · `styles.css`를 올린다. Actions에서 끝났는지 확인한다 |

Obsidian은 워크플로가 끝난 뒤 Claude가 묻지 않고 내장 브라우저로 [관리 화면](https://community.obsidian.md/account/plugins/ariadne-nsd)의 Check for new releases를 누르고, 공개 페이지의 Current version이 새 버전이고 Review가 Passed인지 봅니다(2026-12-29 메인테이너가 맡김). 로그인이 풀려 있으면 메인테이너께 로그인을 부탁합니다.

## 글꼴을 다시 만들 때

`packages/fonts/assets/`의 글꼴과 `packages/fonts/src/generated/advance-widths.ts`는 스크립트가 만든 것이고 저장소에 넣어 둡니다. 원본 글꼴의 버전을 바꿀 때만 다시 만듭니다. Python 3와 fontTools · brotli가 필요합니다(`pip install fonttools brotli`).

```sh
cd src/packages/fonts
py -3.14 -I scripts/build-fonts.py   # D2Coding 릴리스를 받아(sha256 확인) 만든다
```
