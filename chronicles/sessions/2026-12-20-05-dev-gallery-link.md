---
title: 회의실 - 개발 서버에서 갤러리 링크가 앱으로 돌아오는 것
tags:
  - room
updated: 2026-12-20
---

# 회의실 - 개발 서버에서 갤러리 링크가 앱으로 돌아오는 것

2026-12-20 회의실(Sonnet 5.5, 브랜치 `claude/dev-gallery-link-59127b`). 메인테이너는 자는 중이라 묻지 않고 정함.

## 원인

앱의 "알고리즘 갤러리" 링크는 `gallery/`(`app.tsx`의 `galleryUrl`)다. 갤러리(`src/apps/gallery`)는 사이트 빌드(`pages.yml` · `site/build.sh`)가 `dist/`를 `/gallery/`에 복사해야만 있어서, vite 개발 서버는 그 주소를 SPA fallback으로 앱의 `index.html`로 답했다.

## 고른 것과 까닭

- **vite 플러그인 `galleryDev`**(`apply: 'serve'`, `vite.config.ts`)가 `/gallery/`를 `src/apps/gallery/dist/`에서 정적으로 내준다. 로직은 `dev-gallery.ts`의 `galleryAnswer`로 떼어 단위 테스트한다(T-3140~T-3142). 이미 있는 `privacy()` 플러그인과 같은 방식이라 새 개념이 없다.
- proxy는 안 씀: 갤러리의 개발 서버가 따로 없다(정적 빌드뿐). 갤러리 빌드를 개발 서버가 대신 돌리는 것도 안 함: 빌드가 느리고 108페이지를 매번 다시 쓰게 된다. 메인테이너가 `pnpm --filter @ariadne-nsd/gallery build`를 한 번 돌리는 쪽이 단순하다.
- 갤러리를 빌드하지 않았으면 404와 함께 그 빌드 명령을 알리는 쪽지 페이지가 나온다.
- 폴더 주소에 끝 슬래시가 없으면(`/gallery`, `/gallery/ko`) 페이지의 상대 링크가 틀어져 302로 슬래시를 붙인다. `dist/` 밖으로 나가는 경로(`..`, 인코딩 포함)는 내주지 않는다.
- 배포되는 앱 · 사이트: `apply: 'serve'`라 빌드 산출물은 같다.

## 확인

- 개발 서버(포트 5181)에서 `/gallery` → 302, `/gallery/` · `/gallery/ko/` → 갤러리 페이지 200, 앱 `/` 200. 확인 뒤 서버 끔.
- web 단위 테스트 341개, 타입 검사, 바꾼 파일의 eslint · prettier 통과. `pnpm lint` 전체는 `apps/obsidian`의 `release-files.test.ts`에서 "type could not be resolved"로 실패(이 worktree의 Obsidian 의존이 풀리지 않은 환경 문제로 보이며 이번 변경과 무관, 확인 못 함).
- 테스트 목록: `test-list.mjs`의 영역에 새 파일을 더하고 `test-ids.json`의 next를 3143으로 올림(T-3140~T-3142). 번역 대기 4개는 마무리 때 `pnpm test-list:strict`.

## 남은 것

- `pnpm versions`가 web에 "올려야 함"을 알린다(`vite.config.ts`가 web의 범위라서). 배포 동작은 같아 올리지 않았다. 올리지 않으면 `main` push의 CI(`pnpm versions --strict`)가 실패하므로, 상황실이 (a) web `0.11.1`을 올릴지(도움말 `whatsNew` 문구도 필요) (b) 개발 환경 전용이라 `versions.json` 범위에서 뺄 방법을 둘지 정한다.
- 매니페스트: `docs/04-design/06-web.md` 5.1에 "개발 서버" 줄, `src/README.md`의 `pnpm dev` 줄을 맞춤.
