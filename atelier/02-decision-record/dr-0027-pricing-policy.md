---
title: "DR-0027: 가격 정책: 유료는 Confluence 앱 하나, 나머지는 1.0 뒤에도 무료"
tags:
  - dr
status: 대체됨
date: 2026-12-10
supersedes:
superseded-by: "[[dr-0033-free-targets-stay-free]]"
---

# DR-0027: 가격 정책: 유료는 Confluence 앱 하나, 나머지는 1.0 뒤에도 무료

> [!NOTE] 이후 변경
> - 2026-12-29: 유료로 낼 대상을 두지 않기로 했다. 나머지 배포 대상이 1.0 뒤에도 무료라는 약속은 그대로다 → [[dr-0033-free-targets-stay-free|DR-0033]]

## 배경

요구사항은 배포 대상마다 값을 적어 두었다(Confluence만 유료, 나머지 무료 → [[01-requirements#^r-tgt|R-TGT-01]] ~ [[01-requirements#^r-tgt|R-TGT-07]], [[requirement-changes#^r-withdrawn|R-CF-02]]). 그러나 1.0 뒤에도 이대로인지는 사용자에게 밝히지 않았다. 널리 알리는 웹 베타가 이미 시작되었고, 써 보는 사람은 "지금은 무료여도 나중에 유료가 되지 않을까"를 궁금해할 수 있다.

## 결정 기준

- 쓰는 사람이 가격을 미리 알 수 있어야 신뢰를 얻는다.
- 한 번 무료로 낸 것을 나중에 유료로 바꾸지 않는다.
- 라이선스([[dr-0007-license|DR-0007]])가 정하는 코드 · 글의 이용 권한과는 별개의 이야기다.

## 결정

**메인테이너가 정함(2026-12-10): 1.0 뒤에도 Confluence 앱(플러그인)만 유료이고, 나머지는 모두 무료다.**

- 유료: Confluence 앱 하나.
- 무료(1.0 뒤에도): 웹 앱 · Obsidian 플러그인 · 데스크톱 앱 · Claude skill · Google Drive 연동 · IDE 플러그인 등 나머지 모두.
- 지금 무료인 것이 나중에 유료로 바뀌지 않는다.
- 이 정책을 README(`README.md` · `README.ko.md`)의 "Pricing" · "가격" 절에 밝힌다.

## 결과

- 좋아지는 점: 1.0 뒤의 가격을 미리 밝혀 신뢰를 얻는다. 요구사항의 배포 대상별 값(R-TGT)과 같은 방향이라 요구사항은 바뀌지 않는다.
- 감수하는 점: 무료 배포 대상이 늘수록 수익은 Confluence 앱 하나에 걸린다. 후원 링크([[01-requirements#^r-all|R-ALL-01]])는 그대로 둔다.
- 후속 작업: README 두 판에 가격 절을 더했다(2026-12-10).
