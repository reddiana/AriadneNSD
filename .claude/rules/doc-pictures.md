---
paths:
  - "docs/**"
  - "diary/assets/**"
  - "README*.md"
  - "src/apps/gallery/**"
  - "src/apps/tutorial/**"
  - "src/apps/manual/**"
  - "src/apps/web/manual-shots/**"
  - "src/apps/web/doc-shots/**"
  - "src/apps/web/playwright.*.config.ts"
---

# 문서에 다이어그램 그림을 넣을 때: 선 굵기

갤러리 · 튜토리얼 · 사용법 · 설계 문서 · README에 넣는 다이어그램 그림의 규칙이다. 1px 선은 화면 배율이 정수가 아니면(Windows의 125 · 150%, 브라우저 확대) 어디는 1픽셀, 어디는 2픽셀로 나와 들쭉날쭉해 보인다. 까닭과 경위는 [[habit-stories#시안과 그림]].

- **사이트 페이지의 `.ns.svg`:** `<img>`로 넣기만 하지 않는다. 선을 화면 픽셀에 맞추는 스크립트(`src/apps/gallery/pages/crisp-lines.js`)를 함께 넣는다. 갤러리는 `gallery.js`, 튜토리얼은 `crisp-pictures.js`가 쓴다. 튜토리얼의 빌드는 다이어그램이 든 페이지에 스스로 넣는다.
- **그림의 폭:** `width`는 그림의 원래 폭 그대로. 안쪽 여백과 테두리가 그 폭을 깎지 않게 한다(`box-sizing: content-box`).
- **캡처한 PNG:** `deviceScaleFactor` 2 이상으로 찍고 폭을 CSS px로 적는다(사용법은 `playwright.manual.config.ts`가 2배로 찍고 빌드가 폭을 적는다). 100%로 찍은 PNG는 125 · 150%에서 늘어나 선이 번진다.
- **확인:** 그림을 새 자리에 넣거나 넣는 방법을 바꾸면 화면 배율 100 · 125 · 150%에서 본다. 100%에서만 보면 드러나지 않는다.
- GitHub의 README에는 스크립트를 넣을 수 없어 맞출 수 없다.
