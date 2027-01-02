---
title: 2027-01-02 회의실 — 작업 기록을 Google 검색에서 빼기
tags:
  - session
---

# 2027-01-02 회의실 — 작업 기록을 Google 검색에서 빼기

(← [[chronicles/sessions/README|세션 기록]])

## 흐름

1. 상황실이 Search Console의 12-28 보고서(색인 151 · 제외 479)를 확인하고 회의실을 열었음. 색인된 것은 거의 작업 기록이고 `/about` · `/tutorial/` · 갤러리 39쪽은 "크롤링됨 - 색인 안 됨".
2. 범위를 여쭙기 전에 실적 보고서를 읽음(12-10 ~ 12-31, 클릭 2 · 노출 32, 24쪽). TIL이 노출 11번으로 가장 잘 보였고 `atelier/`는 옛 주소의 1번.
3. 메인테이너: "체크박스로 보여주세요. 네, 거기서 선택을 할게요. 체크." → `chronicles` · `bureau` · 태그 · `atelier`를 고름. `til`은 남김 → [[ux-decisions#SR4. 작업 기록은 검색에서 뺀다|SR4]]
4. 구현 `3c01ff8`: 목록 하나 `site/noindex.mjs`를 Quartz의 head 패치와 `make-sitemap.mjs`가 함께 읽고, `make-sitemap.mjs`는 빌드한 HTML과 sitemap이 어긋나면 빌드를 멈춤. 테스트 T-4084 ~ T-4087, `06-web` 5.4, [[search-console-and-canonical]], [[promotion#확인할 것]].
5. 로컬 사이트 빌드: 작업 기록 폴더의 HTML 520개 모두 `noindex`, 제품 페이지 · `docs` · `til`에는 없음, sitemap 619 → 203쪽, 203개 주소 모두 빌드된 HTML이 있음. 그 밖의 `noindex`는 원래 있던 리디렉트 24개와 `/s/` 2개.
6. Gemini 검토(agy): 첫 번은 요청서에서 worktree 밖의 Quartz 소스를 읽으라고 해 headless에서 거절됨. 메인테이너의 허락("다시 돌림")으로 그 경로를 빼고 다시 돌림. merge를 막을 결함 없음.

## 검토 지적의 판단

| 지적 | 판단 |
| --- | --- |
| sitemap 주소의 HTML을 못 찾으면 검사가 통과 | 실제 빌드에서 203개 모두 찾음. 고치지 않음 |
| `noindex` 정규식이 다른 속성 순서를 놓침 · 본문의 같은 글에 걸림 | 메타는 우리 빌드가 만든 한 가지 꼴뿐이고 본문의 `<`는 이스케이프됨. 고치지 않음 |
| 작업 기록 폴더가 통째로 없으면 통과 | 없는 페이지는 색인될 것도 없음. 고치지 않음 |
| `SKIP_APP=1` 로컬 빌드는 검사를 건너뜀 | 문서만 보는 빌드라 의도한 것 |

## 발견한 위험

- agy headless는 `--add-dir` 밖의 파일 읽기를 거절하고 그 자리에서 끝남. 요청서에는 worktree 안의 파일과 첨부만 적는다.
- `node .claude/scripts/session-usage.mjs`는 `--help`를 줘도 `usage.md` · `usage.json`을 고쳐 쓴다.
- 효과는 확인되지 않은 가설 위에 있다: 작업 기록이 빠져도 제품 페이지가 색인된다는 보장은 없다.

## 다음 할 일

- push 뒤 실제 사이트에서 `noindex`와 sitemap 확인(이 회의실).
- 2027-01-16 · 01-30에 Search Console 확인 → [[promotion#확인할 것]]
