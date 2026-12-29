---
title: 사용자 의견 받기와 후원 채널
tags:
  - til
updated: 2026-12-29
---

# 사용자 의견 받기와 후원 채널

## 한 줄 요약

GitHub는 버그용 **Issues**와 대화용 **Discussions**를 따로 두고, 둘 다 **양식(form)**으로 입력을 거를 수 있습니다. 후원·광고는 배포 대상마다 쓸 수 있는 자리가 다릅니다.

## 백엔드로 비유하면

- **Issues** = 개발팀의 작업 큐(Jira 티켓). 들어온 것은 모두 처리할 일이 됩니다.
- **Discussions** = 고객 지원 게시판. 질문·착각은 여기서 답하고, 진짜 버그만 작업 큐로 옮깁니다 (Discussions 글에서 "Create issue from discussion"으로 옮길 수 있습니다).
- **양식** = API의 입력 검증. 저장소의 `.github/ISSUE_TEMPLATE/*.yml`(이슈)이나 `.github/DISCUSSION_TEMPLATE/*.yml`(Discussions 분류별)에 필수 칸과 체크박스를 정하면, 빠진 것이 있을 때 올릴 수 없습니다.

## AriadneNSD에서 어디에 쓰나

- 문제 알리기([[01-requirements#^r-rep|R-REP-01]]): 공개는 Discussions + 양식, 비공개는 이메일·폼. 반복되는 문제는 FAQ 페이지로 정리.
- 후원 링크([[01-requirements#^r-all|R-ALL-01]]):
	- Obsidian 플러그인은 `manifest.json`의 `fundingUrl`에 주소를 적으면, 커뮤니티 플러그인 화면에 후원 버튼이 저절로 보입니다.
	- 웹·데스크톱은 직접 화면에 둡니다.
- 웹 광고([[01-requirements#^r-web|R-WEB-08]]): Google AdSense 같은 광고 네트워크는 실수로 누르게 만드는 배치나 팝업 안의 광고를 정책으로 막는 경우가 많습니다. 그래서 "저장할 때만 보이는 광고"가 허용되는지 네트워크를 고를 때 확인해야 합니다.

## JetBrains IDE를 무료로 쓰는 길 (2026-12-29)

메인테이너의 주력 IDE가 JetBrains라서, AriadneNSD로 오픈소스 라이선스를 받을 수 있는지 알아보았습니다. **가능성만 확인했고 신청하지 않았습니다.**

| | 비상업용 무료 | 오픈소스 지원 라이선스 |
| --- | --- | --- |
| 대상 | 개인 기여자, 작거나 갓 시작한 비상업 오픈소스 | 자리를 잡고 활발히 개발되며 개발자 커뮤니티에 널리 영향을 주는 프로젝트의 메인테이너 |
| 신청 | 없음. 내려받아 바로 씀 | 신청서를 내면 하나씩 심사 |
| 받는 것 | CLion · Rider · WebStorm · RustRover · RubyMine · DataGrip · ReSharper. **IntelliJ IDEA는 목록에 없음** | All Products Pack(IntelliJ IDEA를 포함한 모든 IDE) |

신청서에서 확인한 것:

- 사용자 수와 개발 언어를 묻는 칸은 없습니다.
- GitHub 저장소의 활동은 신청서를 내면 자동으로 확인합니다. 커밋이 꾸준해야 하고, 코드가 아닌 커밋은 세지 않습니다.
- 프로젝트를 이끄는 사람이나 핵심 기여자만 신청할 수 있습니다.
- "비상업 오픈소스 개발에만 쓴다"와 "활동 중인 기여자하고만 나눠 쓴다"에 동의해야 합니다. 받더라도 회사 일에는 쓸 수 없습니다.

AriadneNSD는 활동과 신청 자격은 갖춘 것으로 보입니다. 약점은 "널리 영향을 준다"는 조건입니다(2026-12-29에 GitHub 별 3개). 몇 개면 된다는 기준은 공개되어 있지 않습니다. 신청한다면 프로젝트 설명에 Obsidian 커뮤니티 플러그인 목록에 올라 있다는 것을 근거로 적습니다.

## 더 읽을거리

- [GitHub Docs: Syntax for issue forms](https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/syntax-for-issue-forms)
- [GitHub Docs: Creating discussion category forms](https://docs.github.com/en/discussions/managing-discussions-for-your-community/creating-discussion-category-forms)
- [Obsidian: Manifest (fundingUrl)](https://docs.obsidian.md/Reference/Manifest)
- [JetBrains: Support for Open-Source Projects](https://www.jetbrains.com/community/opensource/) · [신청서](https://www.jetbrains.com/shop/eform/opensource)
- [JetBrains: IDEs for non-commercial use](https://www.jetbrains.com/non-commercial/)
