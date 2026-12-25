---
title: BRAT과 Obsidian 플러그인의 Release
tags:
  - til
updated: 2026-12-09
---

# BRAT과 Obsidian 플러그인의 Release

## 한 줄 요약

Obsidian 플러그인은 GitHub Release에 올린 `main.js` · `manifest.json` · `styles.css` 세 파일로 설치된다. 커뮤니티 목록에 오르기 전의 베타는 BRAT(Beta Reviewers Auto-update Tester)라는 플러그인으로 저장소 주소를 넣어 설치한다. BRAT는 저장소의 Release 가운데 버전이 가장 높은 것을 고르므로, 한 저장소에 웹과 플러그인의 Release가 섞이면 판을 고정해야 한다.

## 백엔드로 비유하면

- **Release의 세 파일 = 아티팩트 저장소의 jar.** Obsidian은 소스를 빌드하지 않고, Release에 붙은 빌드 결과만 받아 `.obsidian/plugins/<id>/`에 넣는다. Maven 저장소에서 jar만 받는 것과 같다.
- **커뮤니티 목록 = Maven Central, BRAT = 사내 저장소를 직접 가리키기.** 목록에 오르려면 심사를 거쳐야 한다. BRAT는 심사 없이 GitHub 저장소를 직접 가리켜 받는 도구라, 베타를 써 볼 사람에게 알맞다.
- **BRAT의 "가장 높은 버전" = 의존성의 `LATEST`.** 버전을 적지 않으면 semver가 가장 높은 Release를 고른다. 그 Release에 `manifest.json`이 없으면 더 낮은 것으로 물러서지 않고 설치에 실패한다. 이 저장소에는 웹의 `v0.9.x`가 있어 플러그인의 `0.1.0`보다 높으므로, BRAT에 추가할 때 버전 칸에 `0.1.0`을 적어 고정한다(의존성 버전을 박아 두는 것과 같다).
- **태그 = 버전 그대로.** 커뮤니티 목록은 Release의 태그가 `manifest.json`의 `version`과 글자 그대로 같아야 한다(`0.1.0`, `v` 없음). 웹 · skill의 태그(`v0.9.x`)와 이 앞글자로 갈라, Release 워크플로가 어느 쪽 파일을 올릴지 정한다.

## AriadneNSD에서 어디에 쓰나

- 플러그인의 첫 베타는 이 저장소에 플러그인만의 번호로 Release를 내고("Set as the latest release"는 끔), BRAT에서 판을 고정해 쓴다 → [[0062-obsidian-plugin-build-and-release|ADR-0062]], [[04-obsidian-plugin#6. 배포]]
- 커뮤니티 목록에 올린 뒤에도 Release는 이 저장소에 낸다. 목록은 BRAT와 달리 가장 높은 버전을 고르지 않고 `manifest.json`의 버전과 같은 태그를 받기 때문이다 → [[dr-0032-obsidian-community-listing-in-beta|DR-0032]]

## 더 읽을거리

- [BRAT (obsidian42-brat)](https://github.com/TfTHacker/obsidian42-brat)
- [Obsidian: Submit your plugin](https://docs.obsidian.md/Plugins/Releasing/Submit+your+plugin)
