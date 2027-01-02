---
title: Search Console의 색인 보고서와 canonical
tags:
  - til
updated: 2027-01-02
---

# Search Console의 색인 보고서와 canonical

> "캐노니컬이 뭐예요?" (메인테이너, 2026-12-14)

## 한 줄 요약

Search Console이 "색인이 생성되지 않는 새로운 이유"를 메일로 알리면 sitemap을 다시 만들 일이 아니라 "페이지 색인 생성" 보고서에서 이유마다 주소를 보고, 고친 뒤 "수정 결과 확인"을 누른다. 같은 페이지가 여러 주소로 열리면 `<link rel="canonical">`로 진짜 주소를 알린다.

## 보고서의 이유들

| 이유 | 뜻 | 할 일 |
| --- | --- | --- |
| 찾을 수 없음(404) | Google이 어디선가 본 주소가 없음 | 우리 문서의 잘못된 링크면 고친다. 이미 없앤 옛 주소면 그대로 둔다 |
| 리디렉션이 포함된 페이지 | 다른 주소로 넘어가는 주소 | `http://` → `https://` 같은 것은 정상 |
| 사용자가 선택한 표준이 없는 중복 페이지 | 내용이 같은 주소가 여럿인데 진짜를 알리지 않음 | 페이지에 canonical을 단다 |
| 크롤링됨 - 현재 색인이 생성되지 않음 | Google이 읽었지만 아직 색인할 만하다고 보지 않음 | 기다린다 |
| `noindex` 태그에 의해 제외됨 | 페이지가 스스로 검색에서 빼 달라고 함 | 일부러 뺀 곳이면 정상. 제품 페이지가 있으면 바로 고친다 |

메일에는 주소가 없다. 보고서의 줄을 누르면 주소 목록과, 위쪽 회색 칸 오른쪽 끝에 "수정 결과 확인"이 있다(창이 좁으면 잘려 안 보인다). 결과는 며칠 ~ 2주 뒤에 메일로 온다.

## canonical

"표준"은 Google이 canonical을 옮긴 말이다. 페이지의 `<head>`에 한 줄을 넣는다. 화면에는 보이지 않는다.

```html
<link rel="canonical" href="https://ariadnensd.com/" />
```

`/`, `/?nocount`, `/?fbclid=…`(페이스북이 붙이는 꼬리)는 같은 페이지다. canonical이 있으면 Google은 어느 주소로 왔든 그 한 주소만 색인하고 평가도 한곳에 모은다.

## noindex: 검색에서만 빼기

`<head>`에 한 줄을 넣으면 Google은 그 페이지를 읽되 검색 결과에 내지 않는다. 사이트에서 읽기 · 링크는 그대로다.

```html
<meta name="robots" content="noindex" />
```

- `robots.txt`의 `Disallow`와 다르다. `Disallow`는 읽지 말라는 것이라, 막으면 Google이 `noindex`를 읽지 못하고 주소가 색인에 남을 수 있다.
- sitemap은 "색인해 주세요"라는 목록이므로 `noindex` 페이지는 싣지 않는다.
- 반영에는 Google이 다시 읽어 가야 해서 몇 주가 걸린다.

## AriadneNSD에서는

- 앱 첫 화면은 빌드가 언어마다 canonical을 단다.
- 문서 사이트(Quartz)는 `site/patch-quartz.mjs`가 Head에 자기 주소를 `sitemap.xml`과 같은 꼴로 단다(2026-12-14). 옛 주소(permalink · alias)의 리디렉트 페이지는 대상 페이지의 절대 주소를 단다.
- sitemap은 사이트 빌드가 만든다(`site/make-sitemap.mjs`). 손으로 다시 만들지 않는다.
- 작업 기록(`/atelier/` · `/bureau/` · `/chronicles/` · `/tags/`)은 2027-01-02부터 `noindex`이고 sitemap에 없다. 목록은 `site/noindex.mjs` → [[ux-decisions#SR4. 작업 기록은 검색에서 뺀다|SR4]]
- 경위 → [[2026-12-14-05-search-console-404]]

## 다시 볼 때와 손댈 때

매일 볼 일은 아니다. 2027-01-16과 01-30에 한 번씩 보고(숫자 → [[promotion#확인할 것]]), 그 뒤로는 한 달에 한 번이면 된다. 손대는 때는 셋: 새 이유를 알리는 메일이 왔을 때, 제품 페이지가 "`noindex`로 제외"에 보일 때(바로), 4 ~ 6주가 지나도 제품 페이지가 "크롤링됨 - 색인 안 됨"일 때(이때는 `noindex`가 아니라 그 페이지의 글과 들어오는 링크를 손봄).
