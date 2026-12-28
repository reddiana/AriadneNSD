---
title: Obsidian 커뮤니티 목록의 Review 등급 올리기
tags:
  - session
updated: 2026-12-28
---

# Obsidian 커뮤니티 목록의 Review 등급 올리기

2026-12-28 회의실(Opus 5.6). 공개 페이지의 Review가 Caution으로 보이는 까닭인 자동 검토의 경고를 없앰.

## 흐름

- **등급의 기준:** 공식 문서에 없어 플러그인 25개의 Scorecard를 읽음. 경고 0개는 모두 Passed. 메인테이너가 Passed까지 올리기로 정함 → [[promotion-obsidian#Review 등급]]
- **경고 55개를 모두 고침:** 같은 규칙(`eslint-plugin-obsidianmd` 0.4.2)으로 다시 실행해 Scorecard에 있던 ESLint의 지적이 남지 않음을 확인. 항목마다의 판단도 같은 절의 표에 있음.
- **메뉴와 대화 상자:** 탭의 `contain`을 CSS의 `!important`로 풀던 것을, 플러그인에서만 브라우저의 top layer에 띄우는 것으로 바꿈 → [[04-obsidian-plugin]]
- **설정:** Obsidian 1.13부터 설정 검색에 나오게 함. 그 전 버전의 화면은 그대로.
- **Release 파일의 증명:** `release.yml`이 GitHub 증명을 만듦. 다음 Release에서 처음 돎.
- 메인테이너가 시험용 Obsidian에서 써 보고 좋다고 함.
- **merge 전 검토(Gemini):** 지적 다섯 가운데 하나가 실제 결함. 다른 창으로 옮긴 탭이 떠난 창을 계속 지켜보고 있어 고치고 테스트를 더함. 고친 뒤 실제 Obsidian에서 메인 창과 새 창의 메뉴를 다시 확인함.
- web · editor 0.13.17, fonts 0.10.2, skill 0.11.5, Obsidian 플러그인 0.3.1.

## 결정

- 저장소 맨 위에 `package.json`을 두지 않음(메인테이너). 빌드 검증은 받지 못하지만 등급을 가르지 않음.

## 배운 것

- top layer에 띄운 대화 상자는 Obsidian의 명령 팔레트까지 가림. 실제 앱에서 두 창을 함께 띄워 보고서야 알았음. 지금은 Obsidian의 창이 떠 있는 동안 내려감.
- Obsidian의 새 설정 화면은 이름이 빈 행을 그리지 않음. 오류도 나지 않아 화면을 봐야 알 수 있음.

## 다음

- 0.3.1의 Release를 낸 뒤 증명 단계가 도는지, 등급이 Passed로 올랐는지 확인 → [[backlog]]
- 설정 검색에 실제로 나오는지와 1.13 전 버전의 설정 화면은 실제 Obsidian에서 확인하지 못함.
- 새 창으로 옮긴 탭에서 메뉴 바깥을 눌러도 닫히지 않는 결함은 전부터 있던 것이라 백로그에 적음 → [[backlog]]
- 검토기가 새 버전으로 오르면 경고 50개쯤이 새로 나올 수 있음.
