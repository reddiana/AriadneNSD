---
title: GitHub Actions가 언제 도나
tags:
  - til
updated: 2026-12-06
---

# GitHub Actions가 언제 도나

## 한 줄 요약

워크플로가 언제 돌지는 맨 위의 `on:`이 정한다. `branches`는 어느 브랜치에서 돌지를 고르고, `paths`는 어떤 파일이 바뀌었을 때 돌지를 고른다. `paths`가 없으면 무엇이 바뀌든 돈다.

## 이 저장소의 세 워크플로

| 워크플로 | `on:` | 뜻 |
| --- | --- | --- |
| `ci.yml` | `push: branches: [main]`, `pull_request:`, 둘 다 `paths` | `main`에 push하거나 PR을 열고 갱신할 때 돈다. 단, 테스트에 닿는 파일이 바뀐 때만 |
| `pages.yml` | `push: branches: [main]` | `main`에 push할 때마다 사이트를 빌드한다(`paths` 없음) |
| `release.yml` | `release: types: [published]`, `workflow_dispatch` | Release를 publish할 때, 또는 손으로 실행할 때 |

- `main`이 아닌 브랜치에 push하면 `ci.yml`은 돌지 않는다. 그 브랜치로 PR이 열려 있으면 `pull_request`로 돈다(클라우드 회의실의 `claude/…` 브랜치).
- `concurrency`에 `cancel-in-progress: true`를 두면 같은 브랜치에 연달아 push했을 때 앞의 실행은 취소되고 마지막 것만 끝까지 돈다.

## `paths`로 거르기 (2026-12-05)

문서만 바뀐 push에서도 CI가 처음부터 끝까지 돌아, `ci.yml`에 `paths`를 넣었다(`4921f99`).

- `paths`는 "이 가운데 하나라도 바뀌면 돈다"(포함 목록), `paths-ignore`는 "이것만 바뀌면 돌지 않는다"(제외 목록). 둘을 한 이벤트에 같이 쓸 수는 없다.
- 포함 목록을 고른 까닭: 새 폴더가 생겨도 기본이 "돌지 않음"이 아니라, 테스트가 읽는 곳만 정확히 적을 수 있다. 대신 테스트가 `src/` 밖의 파일을 새로 읽으면 목록에 더해야 한다.
- 목록에는 `src/**`만이 아니라 테스트가 읽는 `src/` 밖의 파일도 넣었다. `docs/`는 `docs-agree.test.ts` 등이 설계 문서와 코드가 맞는지 읽어 보므로 통째로 넣었다. 실제로 읽는 `docs/` 파일은 8개와 `05-spec/` 폴더뿐이라 더 좁힐 수도 있었지만, 빠뜨릴 위험보다 몇 번 더 도는 편을 골랐다.
- 같은 목록을 `push`와 `pull_request`에 두 번 쓰지 않으려고 YAML anchor(`&code-paths` · `*code-paths`)를 썼다.
- 브랜치 보호에서 CI를 "필수 검사"로 걸어 두면, `paths` 때문에 돌지 않은 PR은 검사를 기다리느라 merge가 막힌다. 이 저장소의 `main`에는 브랜치 보호가 없어 해당하지 않는다.

## 끝난 CI가 진행 중으로 보일 때 (2026-12-06)

draft PR의 검사 목록에 "진행 중"이 하나 남아 CI가 끝나지 않은 것처럼 보였다. 실제로는 실행 전체가 3분 34초 만에 통과로 끝나 있었다.

- 실행(run)과 그 안의 job은 저마다 `status`(`queued` · `in_progress` · `completed`)와 `conclusion`(`success` · `failure` 등, 끝난 뒤에만 있음)을 보유한다. PR의 검사 목록은 job마다의 `status`를 표시한다.
- 그날은 10초 만에 끝난 `co-change` job이 `conclusion: success`와 끝난 시각을 보유하고도 `status`만 `in_progress`로 남았다. `gh pr checks`도 그 job을 pending으로 표시했다. 같은 워크플로의 앞선 실행 11번은 정상이었고 GitHub의 장애 공지도 없었다. 원인은 GitHub 내부라 확인하지 못했다.
- 끝났는지는 실행 전체의 값으로 판정한다: `gh run view <실행 id> --json status,conclusion,jobs`. 실행이 `completed` · `success`이면 끝난 것이다.
- 그 job만 다시 실행하면(`gh run rerun <실행 id> --job <job id>`) 표시가 바로잡힐 것으로 보지만 해 보지는 않았다. merge를 로컬에서 하고 PR이 draft라 그 표시가 차단하는 것이 없어 그대로 두었다. 브랜치 보호에서 그 검사가 필수이면 merge가 차단되므로 다시 실행해야 한다.
