---
title: Search Console의 색인 보고서와 canonical
tags:
  - til
updated: 2026-12-14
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

메일에는 주소가 없다. 보고서의 줄을 누르면 주소 목록과, 위쪽 회색 칸 오른쪽 끝에 "수정 결과 확인"이 있다(창이 좁으면 잘려 안 보인다). 결과는 며칠 ~ 2주 뒤에 메일로 온다.

## canonical

"표준"은 Google이 canonical을 옮긴 말이다. 페이지의 `<head>`에 한 줄을 넣는다. 화면에는 보이지 않는다.

```html
<link rel="canonical" href="https://ariadnensd.com/" />
```

`/`, `/?nocount`, `/?fbclid=…`(페이스북이 붙이는 꼬리)는 같은 페이지다. canonical이 있으면 Google은 어느 주소로 왔든 그 한 주소만 색인하고 평가도 한곳에 모은다.

## AriadneNSD에서는

- 앱 첫 화면은 빌드가 언어마다 canonical을 단다.
- 문서 사이트(Quartz)는 `site/patch-quartz.mjs`가 Head에 자기 주소를 `sitemap.xml`과 같은 꼴로 단다(2026-12-14). 옛 주소(permalink · alias)의 리디렉트 페이지는 대상 페이지의 절대 주소를 단다.
- sitemap은 사이트 빌드가 만든다(`site/make-sitemap.mjs`). 손으로 다시 만들지 않는다.
- 경위 → [[2026-12-14-05-search-console-404]]
