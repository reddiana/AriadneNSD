---
title: 코딩 가이드
tags:
  - coding-guide
status: 초안
updated: 2026-12-10
---

# 코딩 가이드

`src/` 아래 코드를 쓸 때의 규칙입니다. 사람이든 Claude든 이 문서를 따릅니다. 코드를 쓰기 전에 이 문서와 [[06-glossary|용어집]]을 읽습니다.

> [!info] 읽는 법
> - 규칙은 둘로 나뉩니다. 도구가 강제하는 것(1장)은 도구의 설정까지 여기에 정의하고, 설정 파일은 이 정의대로 만듭니다. 도구가 검출하지 못하는 것(2장부터)만 문서로 기술합니다.
> - 설정 파일과 이 문서가 다르면 둘 중 하나가 틀린 것입니다. 바꿀 때는 둘을 한 커밋으로 함께 바꿉니다.
> - 어떤 도구를 쓰는지는 [[0038-build-and-test-tools|ADR-0038]]과 [[01-architecture#9. 기술 스택]], 테스트를 어떻게 짜는지는 [[02-test-architecture]]에 있습니다.
> - 주석은 영어, 커밋 메시지는 Conventional Commits에 한국어 본문입니다 → [[dr-0017-code-language-and-commits|DR-0017]]

## 1. 도구가 강제하는 것

모든 검사는 `src/`에서 `pnpm check` 하나로 실행되고(타입 검사 → 린트 → 포맷 확인 → 의존 방향 → 테스트 → 생성된 문서가 최신 상태인지 → 13장 → 버전 검사(`pnpm versions`: 버전 파일이 서로 맞는지, 코드가 바뀌었는데 버전을 올리지 않은 단위가 있는지. 올리지 않은 것은 알림만)와 그 스크립트의 테스트 → [[0063-versions-per-shell-and-core|ADR-0063]], `src/README.md` "판을 낼 때"), CI가 같은 명령을 실행합니다. `main`에 push할 때는 CI가 버전 검사를 엄격하게 한 번 더 실행해, push로 배포하는 단위(core · 웹 · skill)의 버전을 올리지 않았으면 실패합니다(`pnpm versions --strict`). CI는 이와 나란히 패키지마다의 커버리지가 하한(90%) 이상인지도 검사합니다(`pnpm coverage:check` → [[02-test-architecture#5. 도구와 CI]]). 하나라도 실패하면 병합하지 않습니다.

| 도구 | 무엇을 강제하나 | 설정 파일 (`src/` 기준) | 언제 |
| --- | --- | --- | --- |
| EditorConfig | 문자 인코딩, 줄 끝, 들여쓰기 | `../.editorconfig` (저장소 맨 위) | 편집기가 저장할 때 |
| Prettier | 코드의 모양(줄 바꿈, 따옴표, 쉼표) | `prettier.config.js` | 저장할 때, `pnpm check` |
| TypeScript | 타입, 엄격 모드 | `tsconfig.base.json`, 패키지마다 `tsconfig.json` | 편집기, `pnpm check` |
| ESLint (typescript-eslint) | 금지할 문법과 위험한 패턴 | `eslint.config.js` | 편집기, `pnpm check` |
| dependency-cruiser | 패키지 사이의 의존 방향 | `.dependency-cruiser.cjs` | `pnpm check` |
| Vitest · Playwright | 테스트 | 패키지마다 `vitest.config.ts`, `apps/web/playwright.config.ts` | `pnpm check`, CI |

### 1.1 EditorConfig

모든 텍스트 파일: UTF-8, 줄 끝 LF, 파일 끝에 줄 바꿈 하나, 줄 끝 공백 없음. 들여쓰기는 공백 2칸(Markdown은 지금 문서들처럼 탭을 그대로 둠).

### 1.2 Prettier

| 설정 | 값 | 이유 |
| --- | --- | --- |
| `printWidth` | 100 | 타입 정의와 요구사항 ID가 든 주석이 한 줄에 들어가게 |
| `tabWidth` · `useTabs` | 2 · false | TypeScript 생태계의 관례 |
| `semi` | true | |
| `singleQuote` | true | 문서의 코드 예와 같게 |
| `trailingComma` | `"all"` | 줄을 더할 때 diff가 한 줄 |
| `endOfLine` | `"lf"` | Windows에서도 같은 바이트(골든 파일) |

Prettier가 정하는 모양은 사람이 따로 맞추지 않습니다. 리뷰에서도 모양은 말하지 않습니다.

Prettier가 손대지 않는 것(`.prettierignore`): Markdown(`*.md`, 저장소의 문서 규칙을 따름), 골든 파일(`**/golden/`, 바이트가 곧 기대값), 스크립트가 만든 글꼴(`packages/fonts/assets/`), Claude skill의 빌드 결과(`skills/*/plugin/skills/*/scripts/`, `nsd.mjs`를 소스의 빌드와 바이트로 비교 → [[07-claude-skill#5. 번들링]]), `pnpm-lock.yaml`, 빌드 · 테스트의 산출물(`dist/` · `coverage/` · `test-results/` · `playwright-report/`).

### 1.3 TypeScript

`tsconfig.base.json`의 컴파일러 옵션입니다. 모든 패키지가 이것을 이어받습니다. TypeScript는 6.0.3으로 고정합니다(7은 typescript-eslint가 아직 받지 않음).

| 옵션 | 값 | 이유 |
| --- | --- | --- |
| `strict` | true | `null` 검사, 암묵적 `any` 금지 등 엄격 모드 전부 |
| `noUncheckedIndexedAccess` | true | 배열 · 맵을 인덱스로 읽으면 `undefined`일 수 있음을 타입에 드러냄 |
| `exactOptionalPropertyTypes` | true | "키가 없음"과 "`undefined`가 들어 있음"을 구분. 파일 형식의 생략 규칙([[01-file-format#3.3 노드별 필드]])과 맞음 |
| `noImplicitOverride` · `noFallthroughCasesInSwitch` | true | |
| `verbatimModuleSyntax` | true | 타입만 가져올 때 `import type`을 강제 |
| `target` · `module` · `moduleResolution` | `ES2022` · `ESNext` · `Bundler` | Vite · esbuild로 묶음 |
| `lib` | `core` · `fonts`: `["ES2022"]`(DOM 없음), `editor` · `apps/web`: `["ES2022", "DOM", "DOM.Iterable"]`, `apps/obsidian`: `["ES2023", "DOM", "DOM.Iterable"]`와 `types: ["node"]`, `skills/ariadne-nsd` · `apps/gallery`(빌드 스크립트): `["ES2023"]`와 `types: ["node"]`(Node에서만 실행) | `core`가 DOM에 기대지 못하게(QA-14 → [[01-architecture#4.3 의존 규칙]]) |
| `types` | `[]` (패키지가 필요한 것만 더함. 예: Node 쪽 코드의 `@types/node`) | 쓰지 않는 전역 타입이 새어 들지 않게 |
| `isolatedModules` · `esModuleInterop` · `skipLibCheck` · `forceConsistentCasingInFileNames` · `resolveJsonModule` · `noEmit` | true | 묶는 것은 Vite · esbuild가 하고 `tsc`는 검사만 |

### 1.4 ESLint

`eslint.config.js`(flat config)에서 typescript-eslint의 `strictTypeChecked`와 `stylisticTypeChecked`를 켜고, 아래를 더하거나 바꿉니다.

| 규칙 | 설정 | 이유 |
| --- | --- | --- |
| `@typescript-eslint/consistent-type-definitions` | error, `type` | 4장: `type`이 기본. 셸이 구현하는 계약만 `interface`로 쓰고, 그 줄에 이유를 단 끄는 주석을 둔다 |
| `@typescript-eslint/array-type` | error, 보통은 `T[]`, 읽기 전용은 `ReadonlyArray<T>` | 모델의 필드가 한눈에 읽기 전용으로 보이게(4장) |
| `@typescript-eslint/no-explicit-any` | error | 타입을 알 수 없는 값은 `unknown`으로 받고 좁힌다 |
| `@typescript-eslint/switch-exhaustiveness-check` | error | 블록 종류(`kind`) 유니온을 빠짐없이 다룸. 새 종류를 추가하면 다룰 곳을 컴파일러가 알려 줌(QA-12) |
| `@typescript-eslint/no-floating-promises` | error | 기다리지 않은 Promise가 오류를 삼키지 않게 |
| `@typescript-eslint/consistent-type-imports` | error | `verbatimModuleSyntax`와 쌍 |
| `@typescript-eslint/no-non-null-assertion` | error | `x!` 대신 검사하고 좁힌다 |
| `eqeqeq` | error | |
| `no-console` | error (테스트 · 벤치마크 · E2E · `scripts/`는 끔) | 로그는 문제 알리기 보고서의 로그로 → [[11-documents-and-files#문제 알리기 보고서]] |
| `no-restricted-syntax` | `export default` 금지. 도구의 설정 파일(`*.config.*`, `.dependency-cruiser.cjs`)만 허용 | 이름 있는 내보내기만(3.2). 설정 파일은 도구가 기본 내보내기를 요구한다 |
| `react-hooks/rules-of-hooks` · `exhaustive-deps` | error · warn | `editor`와 앱의 React 코드만 |
| `ariadne/block-kind-compare` | error (`packages/*/src` · `apps/*/src`의 제품 코드) | 블록 종류 비교 경계 검사(4장, QA-12 → [[0055-block-kind-descriptor\|ADR-0055]], [[0060-block-structure-facts\|ADR-0060]]) |

규칙을 끄는 주석(`// eslint-disable-next-line …`)은 그 줄에만, 이유를 함께 기록합니다: `// eslint-disable-next-line no-console -- dev-only timing log`.

검사하지 않는 곳: `node_modules/`, 빌드 · 테스트의 산출물, `packages/fonts/assets/`, Claude skill의 빌드 결과(`skills/*/plugin/skills/*/scripts/`). JavaScript 파일(`*.js` · `*.cjs` · `*.mjs`, 설정과 스크립트)은 타입 정보를 쓰는 규칙을 끄고 Node의 전역으로 검사합니다.

### 1.5 dependency-cruiser

[[01-architecture#4.3 의존 규칙]]을 기계가 지키게 합니다. 검사 대상은 `apps/` · `packages/` · `skills/`입니다(`pnpm deps`).

| 규칙 | 금지하는 것 |
| --- | --- |
| `core-is-pure` | `packages/core`가 `editor` · `apps/*` · `react` · 브라우저 전용 모듈을 가져오는 것 |
| `core-no-node-builtins` | `packages/core/src`의 코드(테스트 · 벤치마크 말고)가 Node 내장 모듈(`node:fs` 등)을 가져오는 것. `core`는 브라우저에서도 실행된다 |
| `fonts-is-data` | `packages/fonts`가 다른 우리 패키지를 가져오는 것 |
| `editor-no-shell` | `packages/editor`가 `apps/*`를 가져오는 것 |
| `apps-independent` | 앱이 다른 앱을 가져오는 것 |
| `skill-is-not-a-shell` | `skills/`가 `apps/*` · `packages/editor`를 가져오는 것. 예외는 웹 셸의 공유 링크(`apps/web/src/files/share-link.ts`) 하나로, 스킬이 만드는 링크가 앱의 링크와 같게 한다 → [[07-claude-skill#4. 앱과 공유하는 코드]] |
| `no-circular` | 모든 순환 의존 |
| `no-deep-import` | 다른 패키지의 `src/` 안쪽을 직접 가져오는 것(그 패키지의 `index.ts`로만). 배포하지 않는 개발 도구 둘은 예외: 갤러리 검사(`apps/gallery/verify`), 코드에서 문서를 생성하는 스크립트(`apps/web/scripts`) |
| `no-unresolvable` | 찾을 수 없는 모듈을 가져오는 것. 모든 가져오기가 실제 경로로 해석되어야 위 규칙들이 그 경로를 검증한다 |

### 1.6 테스트 도구

파일의 위치와 이름은 [[02-test-architecture]]대로입니다: 단위 테스트는 소스 옆 `*.test.ts`, 벤치마크는 `*.bench.ts`, 골든 파일은 패키지의 `golden/`, E2E는 `apps/web/e2e/`. Vitest의 `globals`는 끄고 `describe` · `it` · `expect`를 가져와 씁니다. 테스트는 Node 환경에서 실행되고, DOM이 필요한 `editor`의 테스트만 파일 맨 위에 `// @vitest-environment happy-dom`을 넣습니다.

## 2. 이름 짓기

- 개념의 이름은 [[06-glossary|용어집]]의 "영어"와 "코드 이름" 칸을 따릅니다(`Doc`, `Diagram`, `Block`, `Branch`, `Arm`, `Seq`, `FoldMark` …). 용어집에 없는 개념에 이름을 붙이면 용어집에도 더합니다.
- 파일과 폴더: kebab-case(`wrap-block.ts`, `command-palette.tsx`). React 컴포넌트 파일도 같습니다.
- 타입 · React 컴포넌트: PascalCase. 함수 · 변수 · 상수: camelCase. `UPPER_SNAKE`는 쓰지 않습니다.
- 불리언은 `is` · `has` · `can`으로 시작합니다(`isFolded`, `canUndo`).
- 줄임말은 쓰지 않습니다. 예외: `id`, `svg`, `json`, `ui`, `url`과 업계에서 굳은 것(`ctx`).
- 디자인 토큰의 이름은 [[09-visual-design#3. 디자인 토큰]]의 이름 그대로(`line.structure`) 문자열로 씁니다.

## 3. 모듈과 구조

### 3.1 패키지

패키지의 위치와 이름은 [[0036-code-layout|ADR-0036]]대로입니다(`@ariadne-nsd/core` …). 패키지 안은 기능별 폴더입니다(`core/src/model/`, `commands/`, `text/`, `layout/`, `render/`, `format/` → [[01-architecture#4. 구성 요소]]).

### 3.2 내보내기와 가져오기

- 패키지마다 `src/index.ts` 하나가 공개 API입니다. 거기서 내보내지 않은 것은 패키지 밖에서 쓰지 않습니다. 예외는 쓸 때 받으려고 따로 둔 진입점(`@ariadne-nsd/core/pdf` · `@ariadne-nsd/core/nsd`, `@ariadne-nsd/fonts/browser` · `node`)입니다. 이런 것을 주 진입점에서 함께 내보내면 웹 빌드가 첫 다운로드에 넣습니다 → [[0061-first-download-only-what-first-screen-needs|ADR-0061]]
- `core` · `editor`는 `package.json`에 `"sideEffects": false`를 둡니다(쓰지 않는 내보내기의 모듈을 웹 빌드가 빼도록). 그래서 이 두 패키지에서는 부수 효과만을 위해 가져오지(`import './x'`) 않고, 모듈 맨 위의 코드가 등록 같은 일을 하게 하지 않습니다.
- 이름 있는 내보내기(`export function …`)만 씁니다. `export default`는 쓰지 않습니다.
- 패키지 안에서는 상대 경로, 패키지 밖은 패키지 이름으로 가져옵니다(`import { wrap } from '@ariadne-nsd/core'`).

## 4. 데이터와 상태

- **문서는 불변입니다.** 모델의 타입은 `readonly` 필드와 `ReadonlyArray`로 선언하고, 명령은 새 객체를 만들어 반환합니다. 바뀌지 않은 하위 트리는 그대로 공유합니다 → [[0029-immutable-document-undo|ADR-0029]]
- **편집 명령은 순수 함수입니다**: `(content, args) => Result`. 시간, 난수, I/O를 쓰지 않습니다. 새 id도 인자로 받은 id 생성기로 만듭니다(같은 입력이면 같은 출력 → 골든 파일) → [[01-model#4. 편집 명령]]
- `core`에는 클래스를 두지 않고 타입과 함수로 씁니다. 상태를 가진 것(`editor`의 세션, 셸의 저장소)은 클래스나 클로저로 둡니다.
- `type`을 기본으로 씁니다. 셸이 구현하는 계약(`DocumentStore` 등 → [[03-editor#6. 셸과의 연결]])은 `interface`로 씁니다.
- 유니온은 `kind` 필드로 구분합니다(`kind: 'if'`). `switch`로 다루고 `default`를 두지 않아 완전성 검사가 동작하게 합니다.
- **블록 종류는 `switch` · `if`로 구분하지 않고 기술자의 표와 접근자로 읽습니다**(`core`의 `model/block-kinds` → [[01-model#1.4 블록]]). 안의 시퀀스는 `childSeqs` · `withChildSeqs`로 순회하고, 텍스트 · 분기의 규칙은 표의 값을, 본문의 유무 · 분기의 배치 · 마지막 분기는 조회 함수(`ownBody` · `hasBranchColumns` · `hasBranchStack` · `canHaveLastBranch`)를, 분류는 `groupOfKind`를 읽습니다. 종류마다 `switch`를 두는 곳은 기술자와 모양(`layout` · `render` · `export`) · 파일 형식 · 복사한 텍스트의 형식 · 아이콘 모듈뿐이며, 모양과 형식의 모듈에서도 종류의 비교는 완전성 검사를 받는 `switch`나 `Record`로 둡니다. 그 밖의 코드는 고유 기능이 있는 종류(`call` · `if` · `case` · `process` · `try`) 하나와만 비교하고(규칙 파일의 `defaultUniqueKinds`와 같은 목록), `try`와의 비교는 고유 기능(finally 추가)의 두 파일(`packages/core/src/commands/branch.ts`, `packages/editor/src/commands/branch-commands.ts`)에서만 허용합니다. 이 경계는 타입 정보를 쓰는 ESLint 규칙 `ariadne/block-kind-compare`(`eslint-rules/block-kind-compare.js`, 1.4)가 검사합니다 → [[0055-block-kind-descriptor|ADR-0055]], [[0060-block-structure-facts|ADR-0060]]

## 5. 오류 처리

- **예상한 실패는 값으로 반환합니다.** 명령의 사전 조건 불만족은 `{ ok: false, reason }`, 저장 실패는 `WriteResult`처럼 이유를 유니온으로 둡니다 → [[01-model#4. 편집 명령]], [[03-editor#6. 셸과의 연결]]. 사용자가 취소한 것(`cancelled`)은 실패가 아닙니다.
- **예외는 버그에만 던집니다.** 불변식 위반처럼 "일어나면 안 되는 것"입니다. 명령의 경계(`editor`의 명령 실행)에서 catch해 문서를 되돌리고 문제 알리기 보고서의 로그에 남깁니다.
- 예외를 catch해서 아무것도 하지 않는(`catch {}`) 코드는 쓰지 않습니다.
- 파일 · 클립보드 같은 외부 입력은 `unknown`으로 받아 검증한 뒤에 모델로 씁니다. 깨진 파일은 "편집 불가"로 끝내고 원본을 덮어쓰지 않습니다 → [[01-architecture#6. 공통 관심사]]

## 6. 비동기

- `async` / `await`를 씁니다. `.then()` 사슬은 쓰지 않습니다.
- I/O(파일, IndexedDB, 클립보드)는 셸과 `editor`의 경계에만 있습니다. `core`는 동기 함수만 둡니다.

## 7. 주석

- **영어로 씁니다** → [[dr-0017-code-language-and-commits|DR-0017]]
- 공개 API(패키지의 `index.ts`에서 내보내는 것)에는 JSDoc을 답니다. 첫 줄은 무엇을 하는지 한 문장입니다.
- 코드가 "무엇을" 하는지는 코드로 보이게 하고, 주석에는 "왜"를 씁니다.
- 설계에서 온 규칙은 그 근거를 ID로 가리킵니다: 요구사항 ID, ADR · DR 번호, UX 결정 ID.

```ts
/**
 * Wraps the selected range in a new control block.
 * The range must be contiguous under one parent (ADR-0008). See R-EDIT-06.
 */
export function wrap(content: Content, args: WrapArgs): Result {
  // Leftover px goes to the last block so the total stays exact (UX SB1).
```

- 남은 일은 `TODO`에 이슈나 백로그 링크를 붙입니다(`// TODO(#42): …`). 링크 없는 `TODO`는 남기지 않습니다.
- 주석 처리한 코드는 남기지 않습니다. 이력은 git에 있습니다.

## 8. 화면의 문자열

- 사용자에게 보이는 문자열은 코드에 직접 쓰지 않고 메시지 카탈로그의 키로 씁니다. UI 문자열은 `editor`의 카탈로그, 렌더링 결과에 표시하는 고정 문구("참" · "거짓" 등)는 `core`의 카탈로그(화면 언어가 아니라 문서 설정의 언어로 고름 → [[0041-drawing-locale-in-document|ADR-0041]]), 셸만 쓰는 문자열(파일 열기 · 저장 · 로컬 백업의 알림 등)은 그 셸의 카탈로그(웹은 `apps/web/src/shell/messages.ts`)입니다. 셸은 자기 카탈로그로 만든 문자열을 `editor`에 그대로 전달합니다. 화면 문자열의 카탈로그는 영어 표와 키의 타입을 `messages.en.ts`에, 다른 언어의 표를 `messages.ko.ts` · `messages.de.ts`에 두고(셋 모두 `messages.ts`를 가져오지 않아 순환이 없음) `core`의 `lazyCatalog`로 묶습니다(그 언어를 쓸 때 받음 → [[0053-lazy-screen-language-catalogs|ADR-0053]]). `core`의 카탈로그는 모든 언어를 한 파일에 둡니다 → [[01-architecture#6. 공통 관심사]], [[01-requirements#^r-nfr|R-NFR-04]]
- 개발자에게만 보이는 문자열(예외 메시지, 로그)은 영어로 직접 씁니다.
- `.tsx`의 JSX에 문자열을 직접 쓰면(텍스트, `title` · `aria-label` · `placeholder` · `alt` 속성) ESLint가 차단합니다. 번역하지 않는 문자열(제품 이름, 파일 확장자)은 이름 붙은 상수로 두고 `{productName}`처럼 넣습니다.
- 화면 언어의 목록은 `core`의 `locales` 하나입니다(문서 설정의 그림 문구의 언어도 같은 목록). 언어를 더하면 이 목록에 한 줄, 카탈로그마다 그 언어의 문자열을 더합니다(`lazyCatalog`의 카탈로그는 그 언어의 파일과 가져오는 한 줄). 빠진 키는 타입 검사가, 빈 문자열과 언어마다 다른 `{name}` 자리표시는 카탈로그 테스트가 찾습니다 → [[03-quality-attribute-scenarios#QA-13 화면 언어 추가|QA-13]]

## 9. React

- React는 `editor`의 주변 UI(메뉴 바, 툴바, 모달, 커맨드 팔레트)에만 씁니다. 다이어그램 영역 · 오버레이 · 키 입력 · 인라인 에디터는 React 밖의 TypeScript입니다 → [[0010-ui-framework|ADR-0010]]
- 함수 컴포넌트와 훅만 씁니다. 컴포넌트는 편집기 상태를 구독하고, 명령은 `CommandRegistry`로 실행합니다. 상태 관리 라이브러리는 쓰지 않습니다.
- CSS는 `editor` 안의 TypeScript 문자열(`styles.ts`)로 두고 `<style>` 요소로 넣습니다. CSS 파일이나 CSS-in-JS 라이브러리를 쓰지 않아, 어느 셸(Vite, Obsidian 플러그인, 테스트)에서도 CSS 로더 없이 같게 동작합니다. 색은 화면 색 토큰([[09-visual-design#3.4 화면 색]])을 CSS 변수로 둡니다.

## 10. 테스트

- 테스트 이름은 영어 문장으로, 맨 앞에 그 테스트의 ID(`T-` + 네 자리)를, 그 뒤에 확인하는 요구사항 · 시나리오 · 결함의 ID를 붙입니다: `it('T-0123 · R-EDIT-06: wraps a contiguous range in a new If block', …)`, 확인하는 것이 없으면 `it('T-0124: …')` → [[dr-0022-test-ids|DR-0022]]
- 테스트를 더하면 `src/`에서 `node scripts/test-list.mjs --assign-ids`로 ID를 받고, `--add-missing`으로 [[99-test-list|테스트 목록]]에 쓸 빈 번역을 `scripts/test-list-ko.json`에 더해 채운 뒤 `pnpm test-list`. ID나 번역이 빠지면 `pnpm check`가 실패합니다. ID는 바꾸거나 다시 쓰지 않습니다
- 버그를 고치면 그 버그를 다시 재현하는 테스트를 먼저 더합니다.
- 층마다 무엇을 테스트하는지, 골든 파일의 규칙, 인수 테스트는 [[02-test-architecture]]에 있습니다.

## 11. 커밋

[Conventional Commits](https://www.conventionalcommits.org/) 형식의 제목에 한국어 본문을 씁니다 → [[dr-0017-code-language-and-commits|DR-0017]]

```text
feat(core): 감싸기 명령(R-EDIT-06)

선택 영역을 새 If · While · Do-While로 감싼다. 범위는 같은 부모 아래 연속(ADR-0008).
```

| 종류 | 쓰는 때 |
| --- | --- |
| `feat` | 기능을 추가하거나 바꿈 |
| `fix` | 버그를 고침 |
| `refactor` | 동작은 그대로 두고 구조를 바꿈 |
| `perf` | 성능 |
| `test` | 테스트만 |
| `docs` | 문서만(`docs/` · `atelier/` · `til/` · `diary/`) |
| `build` · `ci` · `chore` | 빌드 설정 · CI · 그 밖의 잡일 |

- 범위(괄호 안)는 패키지나 앱 이름입니다: `core`, `fonts`, `editor`, `web`, `obsidian`, `skill`, `gallery`, `manual`, 그리고 사이트 빌드의 `site`. 여럿에 걸치면 생략합니다.
- 설계(`docs/`)와 코드를 함께 바꾸면 한 커밋으로 합니다(설계와 코드가 같은 것을 말하게).
- Claude가 만든 커밋은 끝에 `Co-Authored-By` 줄을 답니다.
- 동작을 바꾸는 커밋은 테스트를 함께 넣습니다.

## 12. 의존성 추가

- 제품에 들어가는 라이브러리(`dependencies`)를 더하려면 먼저 [[01-architecture#9.1 제품에 들어가는 것]]에 라이선스와 함께 올리고, 기술 선택이면 ADR을 씁니다. 라이선스는 Apache-2.0과 함께 배포할 수 있어야 합니다(MIT, BSD, Apache-2.0, OFL 등).
- 개발 도구(`devDependencies`)는 [[01-architecture#9.2 개발 도구]]에 올립니다.
- 버전은 `pnpm-lock.yaml`로 고정합니다. 저장 파일의 바이트에 영향을 주는 라이브러리(서브세팅, 압축)는 범위 없이 정확한 버전으로 명시합니다(`"fflate": "0.8.3"`) → [[0039-woff-subset-font|ADR-0039]]

## 13. 문서와 코드의 정합성

같은 사실이 코드와 여러 문서(설계, 파일 형식 명세, 사용법, `/llms.txt`, `/model.schema.json`)에 함께 적히면 언젠가 어긋납니다. 사람의 주의에 맡기지 않고 아래 넷으로 방지합니다.

| 방법 | 무엇을 | 언제 |
| --- | --- | --- |
| 원본에서 생성 | 같은 사실은 원본 하나에만 기록하고, 다른 곳은 빌드나 스크립트가 원본에서 만든다. 예: 테스트 목록([[99-test-list]]), 모델 JSON 스키마의 문서([[02-model-schema]]는 `model.schema.json`에서), `/llms.txt`의 값 목록(블록 종류, 텍스트 언어, 테마 …)은 `core`의 상수에서 | 빌드, `pnpm check` |
| 예제를 테스트로 | 문서에 든 예제 JSON과 공유 링크를 테스트가 꺼내 실제 파서로 연다. 대상: `/llms.txt`, 첫 화면 HTML 안의 AI용 안내, 파일 형식 명세([[01-file-format]]). 스키마는 골든 파일로 검사한다 | `pnpm test` |
| 함께 바뀌는 곳의 검사 | "이것을 바꾸면 저것도 검증한다"는 경로의 쌍을 표로 두고, 한쪽만 바뀐 커밋을 검사가 알린다 | 커밋 · CI |
| 사용자처럼 테스트 | 저장소를 모르는 새 LLM에게 `/llms.txt`만 제공해 다이어그램을 생성하게 하고, 그 링크를 앱의 파서로 검사한다(시안 M56에서 한 실험, 검사 스크립트 `diary/assets/2026-11-09-llm-guide-check.mjs`) → [[02-test-architecture#5.2 새 LLM으로 안내서 테스트하기]] | 출시 전 |

- 생성된 파일은 손으로 고치지 않습니다. 원본을 고칩니다. 생성된 문서(테스트 목록, [[02-model-schema|모델 JSON 스키마]], 아래의 쌍 표)가 원본과 다르면 `pnpm check`가 실패합니다.
- 값을 견줄 수 있는 것은 쌍의 검사가 아니라 테스트로 검증합니다. 명세 머리말의 형식 버전과 `core`의 상수, 키 표의 키와 [[08-keymap]], 테마 · 화면 색 · 편집 레이어의 색과 [[09-visual-design#3. 디자인 토큰]], 테스트 이름의 요구사항 · UX 결정 ID와 그 정의, core · editor 버전(`packages/core` · `packages/editor`의 `package.json`과 `coreVersion` · `editorVersion`, T-0332), 웹 버전과 "이 버전에서 바뀐 것"의 첫머리(T-1161), 의존성과 [[01-architecture#9. 기술 스택]]이 그렇습니다 → [[99-test-list#10. 문서와 코드의 정합성]]

### 13.1 함께 바뀌는 곳의 쌍

"이것이 바뀌면" 쪽의 파일이 바뀌었는데 "이것도 확인한다" 쪽의 파일이 하나도 바뀌지 않으면 검사가 알립니다. 원본은 `src/scripts/co-change.json`이고, 아래 표는 검사기 `src/scripts/co-change.mjs`가 그 파일에서 만들어 넣습니다(`--write`). `pnpm check`가 표가 최신 상태인지와 규칙의 경로가 실제 파일을 가리키는지 검증합니다(`--check`).

- **언제:** CI가 push와 Pull Request의 커밋 범위 전체를 한 번에 검증합니다. 그래서 코드를 고친 뒤 같은 push의 다음 커밋에서 문서를 고쳐도 됩니다. 지금은 경고(`::warning`)만 하고 실패로 하지 않습니다. Claude Code는 `git commit`을 실행할 때 스테이지한 변경을 검증합니다(훅 `.claude/hooks/co-change-commit.mjs`). 손으로는 `src/`에서 `node scripts/co-change.mjs`(스테이지한 변경)나 `node scripts/co-change.mjs --range A..B`(커밋 범위)입니다.
- **테스트는 빼고:** 테스트 파일(`*.test.ts` · `*.spec.ts` · `*.bench.ts`, `e2e/` 아래)은 "이것이 바뀌면"에 세지 않습니다.
- **건너뛰기:** 다른 쪽을 고칠 필요가 없는 변경도 있습니다. 그때는 규칙을 고치거나 검사를 끄지 말고, 커밋 메시지 끝에 꼬리말로 이유를 기록합니다. 규칙 하나에 한 줄이고, 이유가 없거나 `*`로 모두 건너뛰면 그 꼬리말이 잘못이라고 알립니다.

```text
Co-change-skip: C2 — 명세에 링크만 더함
```

<!-- co-change:start -->

| ID | 이것이 바뀌면 | 이것도 확인한다 | 이유 |
| --- | --- | --- | --- |
| C1 | `src/packages/core/src/model/**`<br>`src/packages/core/src/format/{model-json,parse-model,svg-file,migrations,model-element,model-values}.ts` | [[01-file-format]]<br>[[01-model]]<br>`src/packages/core/schema/model.schema.json`<br>`src/apps/web/guide/llms.txt` | 모델과 파일 형식의 코드가 바뀌면 명세 · 모델 설계 · JSON Schema · AI용 안내서가 같은 것을 말하는지 검증한다. 예제와 값 목록은 테스트가 검증하지만 문서로 기술한 규칙은 사람이 검증한다 |
| C2 | [[01-file-format]]<br>`src/packages/core/schema/model.schema.json` | `src/packages/core/src/model/**`<br>`src/packages/core/src/format/**` | 명세와 스키마는 파서와의 약속이다. 그것만 바뀌었으면 코드가 아직 따르지 않을 수 있다(글만 다듬었으면 꼬리말로 건너뛴다) |
| C3 | `src/packages/editor/src/input/keys.ts` | [[08-keymap]]<br>`src/apps/manual/generated/keys-*.html` | 키가 단축키 문서에 있는지는 테스트가 검증하지만, 키가 가리키는 명령과 사용법의 키 표(manual-shots가 만들고 CI에서는 실행되지 않음)는 사람이 검증한다 |
| C4 | `src/packages/editor/src/commands/{spec,registry,editor-commands}.ts`<br>`src/packages/editor/src/ui/{menu-model.ts,editor-app.tsx,command-ids.ts}`<br>`src/apps/web/src/shell/web-shell.ts` | [[03-editor]]<br>`src/apps/manual/pages/ref-*.html` | 메뉴와 커맨드 팔레트는 레지스트리에서 그려지지만, 편집기 설계의 메뉴 표와 사용법의 명령 목록은 손으로 기록한다 |
| C5 | `src/apps/web/src/files/share-{link,command}.ts` | [[06-web]]<br>`src/apps/web/guide/llms.txt`<br>[[0043-share-link-in-fragment]] | 공유 링크의 형태는 웹 설계 · AI용 안내서 · ADR-0043이 함께 기록한다. 링크 예제는 doctest가 열지만 설명은 사람이 검증한다 |
| C6 | `src/apps/web/scripts/check-size.mjs` | [[06-web]]<br>[[02-test-architecture]] | 번들 사이즈의 한도는 웹 설계 5장과 테스트 아키텍처 5장에도 기록되어 있다 |
| C7 | `src/{eslint,prettier}.config.js`<br>`src/.prettierignore`<br>`src/.dependency-cruiser.cjs`<br>`src/tsconfig.base.json`<br>`.editorconfig` | [[07-coding-guide]] | 도구의 설정은 코딩 가이드 1장에 정의하고 설정 파일은 그 정의대로 만든다. 둘은 한 커밋으로 바꾼다 |
| C8 | `src/scripts/coverage.mjs`<br>`.github/workflows/ci.yml` | [[02-test-architecture]] | CI가 무엇을 언제 실행하는지와 커버리지의 하한은 테스트 아키텍처 5장에 있다 |
| C9 | `CLAUDE.md`<br>`.claude/rules/**`<br>`.claude/skills/**` | [[how-we-work]] | CLAUDE.md · .claude/rules · .claude/skills의 일하는 규칙은 방문자에게 보이는 how-we-work가 원본이다. 규칙을 바꾸면 거기도 맞춘다 |
| C10 | `src/apps/web/src/shell/messages*.ts`<br>`src/packages/editor/src/{i18n,ui}/messages*.ts`<br>`src/packages/core/src/i18n/messages.ts` | `docs/02-ux-design/{02-interaction-rules,03-block-rules,04-navigation-and-selection,05-editing-commands,06-folding,07-drag-and-drop}.md`<br>[[03-editor]]<br>[[06-web]]<br>`src/apps/manual/pages/**` | 설계 문서와 사용법이 화면의 문구를 그대로 인용한다. 언어마다의 키와 자리표시는 카탈로그 테스트가 검증하지만 인용은 사람이 검증한다 |
| C11 | `src/apps/obsidian/src/**`<br>`src/apps/obsidian/{manifest.json,styles.css,vite.config.ts}` | [[04-obsidian-plugin]] | Obsidian 플러그인의 설계는 셸이 무엇을 어떻게 하는지(열기 · 삽입 · 저장 시점 · 외부 변경 · 배포)를 적는다. 테스트는 동작을 검증하지만 설계 문서가 같은 것을 말하는지는 사람이 검증한다 |
| C12 | `src/packages/editor/src/commands/**`<br>`src/packages/editor/src/input/keys.ts`<br>`src/apps/web/src/shell/shell-commands.ts`<br>`src/packages/editor/src/{i18n,ui}/messages.ko.ts`<br>`src/apps/web/src/shell/messages.ko.ts` | [[99-command-and-notice-list]] | 명령의 진입점과 알림 문구의 목록은 코드에서 생성하므로, 명령 · 키 · 문구가 바뀌면 pnpm ux-lists로 다시 만든다 |

<!-- co-change:end -->

## 미결정 사항

> [!question] 미결정
> - 커밋 전에 검사를 실행하는 Git 훅(lint-staged 등)을 둘지. 지금은 CI와 `pnpm check`로만 차단합니다.
> - 커밋 메시지를 도구(commitlint)로 검사할지. 지금은 리뷰에서 검증합니다.
