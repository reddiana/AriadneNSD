---
title: 검색 노출 둘째 판의 회의실과 0.10.7
tags:
  - plan
updated: 2026-12-12
---

# 검색 노출 둘째 판의 회의실과 0.10.7

2026-12-12 상황실(Opus 5.5). 메인테이너의 요청: "AriadneNSD가 검색에 더 잘 걸리게 하고 싶어요. NS차트, Nassi-Shneiderman diagram, Struktogramm 같은 검색어에도 노출되면 좋겠어요. 우리가 뭘 더 할 수 있지요?"

## 한 것

- 실제 사이트에서 0.10.5 · 0.10.6의 검색 기본(세 언어 제목 · 설명, hreflang, sitemap · robots, 갤러리 페이지, 튜토리얼)이 올라간 것을 확인하고, 남은 빈 곳을 짚음: 첫 화면에 보이는 글이 없음(앱 화면과 hidden인 AI용 절뿐), JSON-LD 없음, 검색어별 페이지, 그림 alt, 바깥 링크.
- 메인테이너가 "회의실 열기"를 골라 회의실 "검색 노출 둘째 판"(Opus · high, PC worktree)을 엶 → [[2026-12-12-08-search-front-intro]].
- 로컬 서버 셋(웹 5191 · 튜토리얼 8191 · 갤러리 8192)을 띄우고, 다 본 뒤 끔.
- E2E: 브랜치를 push해 draft PR [#13](https://github.com/reddiana/AriadneNSD/pull/13)의 CI로 돌림. 첫 실행은 실패(사용법 HTML 세 파일의 prettier, 빈 새 문서의 탭 제목이 바뀌어 E2E 여섯이 옛 제목을 기다림), 회의실이 고친 0a91d3b는 통과. merge `de8acc8`.
- 판 0.10.7(web · editor): "이 버전에서 바뀐 것"을 환영 창 소개 · Structorizer 대안 페이지로(en · de · ko).

## 발견한 위험

- 회의실의 명령(sed)이 6분 넘게 출력 없이 멈춤. 메인테이너: "스크립트를 실행하면서 멈춰버린 스크립트를 하염없이 기다린 적이 많았어요. 정말 문제가 큽니다." 원인은 잡지 못함. 막는 법(규칙만, 또는 Bash에 시간 제한을 거는 PreToolUse 훅까지)을 여쭘 → [[outbox#정해 주세요]].
- 상황실이 Python으로 md를 고치다 Windows에서 줄 끝이 CRLF로 바뀜. 커밋 전에 LF로 되돌림(쓸 때 `newline=''`).

## 다음 할 일

[[daedalus-memory#이번과 다음 세션에 할 것|project-memory#이번과 다음 세션에 할 것]] 그대로.
