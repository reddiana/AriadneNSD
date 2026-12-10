---
paths:
  - "docs/**"
  - "atelier/**"
  - "bureau/**"
  - "chronicles/**"
  - "diary/**"
  - "til/**"
  - "README*.md"
  - "CONTRIBUTING.md"
---

# 문서 작성 규칙: 공통

저장소의 모든 문서에 듣는 규칙이다. 까닭과 경위는 [[how-we-work#3. 문서]]. `docs/` · `atelier/`의 규칙은 `docs-and-decisions.md`, `atelier/` · `bureau/` · `chronicles/`의 문서마다의 규칙은 `atelier-docs.md`.

- 저장소의 주인은 **메인테이너**(`atelier/` · `diary/` · `til/` · CLAUDE.md). `docs/`의 "사용자"는 AriadneNSD를 쓰는 사람. 문서에는 "메인테이너", 스스로는 "Claude".
- 제품 이름은 글로 적을 때 언제나 `AriadneNSD`. `Ariadne’s NSD`는 문자 로고 그림에서만 쓰고 그 대체 글자도 `AriadneNSD`(→ [[dr-0006-logo|DR-0006]], 이름의 뜻은 [[name-story]]). 문서에 프로젝트 이름의 태그는 붙이지 않는다.
- 메인테이너는 **Obsidian**으로 읽고 편집한다: 속성, `[[위키링크]]`, 태그, 체크박스, 콜아웃, Mermaid.
- 그림은 Mermaid나 이미지(스크린숏 · SVG). 상자 그리기 문자(`┌ ─ │`)의 텍스트 그림은 쓰지 않는다(영문만 든 폴더 트리 같은 코드 블록은 괜찮음).
- Mermaid Sequence Diagram에는 activation bar(`->>+` · `-->>-`, `activate`/`deactivate`)를 넣는다.
- 그림의 기호와 색의 뜻은 "표기법"이 아니라 "범례"라고 쓴다(세션 기록 · 지난 시안의 말은 고치지 않음).
- 문서는 아키텍트와 프로그래머의 언어로 쓴다. 원칙과 정한 말 [[how-we-work#문서에서 쓰는 말]]을 문서를 쓰거나 고치기 전에 읽는다(대화와 모든 문서에 적용). 제품 고유의 말(블록, 분기, 접기 영역 등)과 사용자에게 보이는 문구는 그대로.
- 표 앞에는 빈 줄(Obsidian은 앞줄이 글이면 표를 그리지 않음). 콜아웃 안의 표는 `>`만 있는 줄을 앞에.
- 문서는 한국어, 파일 이름은 영어 kebab-case.
- 문서의 이름(속성 `title`과 본문 `# 제목`, 둘을 같게)에 제품 이름이나 상위 폴더 이름의 말머리를 붙이지 않는다("UX 설계: 단축키" → "단축키"). 영어 이름이 더 익숙하면 영어("Outbox"). ADR · DR의 "ADR-0001: …"은 그대로.
- 폴더 번호(두 자리)는 읽는 순서가 있는 문서 폴더(`docs/` · `atelier/`)에만. 기록(`chronicles/` · `diary/`)과 코드 · 빌드(`src/` · `site/`)에는 붙이지 않는다.
- 펴내는 문서(`docs/` · `atelier/` · `bureau/` · `chronicles/` · `til/`)를 옮기거나 이름을 바꿔 사이트 주소가 바뀌면 머리말에 `permalink: <옮기기 전의 사이트 주소>`를 단다. 앞의 `/`와 `.md` 없이 소문자(`til/old-place`), 폴더의 README는 `<옛 폴더>/index`. 이미 있으면 그대로 둔다. `aliases`는 Obsidian에서 문서의 다른 이름이 되므로 쓰지 않는다(→ [[dr-0028-keep-site-url-with-permalink|DR-0028]]).
- 위키링크는 파일 이름만으로 건다. 그래서 `docs/` · `atelier/` · `diary/` · `til/` 전체에서 파일 이름이 겹치지 않게 한다(`README.md` 제외, 이것은 경로로: `[[docs/README|문서 색인]]`).
- `README.md`(영어, GitHub 첫 화면이자 사이트 소개 페이지 `/about`의 원본)와 `README.ko.md`(그 한국어판, `/about/ko`): 둘 다 맨 위에 언어 바꾸기 줄. 위키링크 대신 일반 마크다운 링크. GitHub에서만 맞는 곳은 `<!-- site:skip -->` … `<!-- /site:skip -->`로 감싸 사이트에서 뺀다(→ [[dr-0013-publish-docs-github-pages|DR-0013]]).
