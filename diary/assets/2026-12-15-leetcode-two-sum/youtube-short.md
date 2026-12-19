---
title: "Two Sum: YouTube Shorts 제목 · 설명 초안"
tags:
  - plan
---

# Two Sum: YouTube Shorts 제목 · 설명 초안

[[promotion#리트코드 초보자 (2026-12-15)]]의 첫 시험 가운데 Shorts. 2026-12-20 채널 @AriadneNSD에 올림: https://youtube.com/shorts/wsUOaaC0qtU

- 영상: `diary/assets/2026-12-20-youtube-two-sum-bgm.mp4`(27.4초, 1080x1920). 만드는 법은 `src/apps/web/promo/README.md`의 "LeetCode Two Sum을 NS 차트로"
- 음악: YouTube 오디오 보관함의 Quincas Moreira "Sand Castle"(저작자 표시 필요 없음), 끝 효과음 "Magic Chime". 그래서 설명에 음악 출처를 적지 않는다
- Shorts 설명의 링크는 눌리지 않는다(2023-08-31부터). 주소는 검색 · 복사용으로만 적고, 사이트로 오는 길은 영상 끝의 주소와 채널 머리의 링크
- 지난 순서도 Shorts처럼 제목에 검색어(LeetCode · Two Sum · Flowchart · NS Diagram)를 넣었다. 제목은 100자 안(지금 64자)

## 영어 (올릴 글)

~~~~text
Title:
LeetCode Two Sum in one diagram: Flowchart → NS Diagram #shorts

Description:
LeetCode 1. Two Sum, the one-pass hash map solution, drawn twice: as a flowchart with arrows, and as a Nassi–Shneiderman (NS) diagram, typed with the keyboard. The loop and the if/else become nested boxes, so you read it top to bottom with no arrows to follow.

seen = empty map
for i = 0 to nums.length - 1
  need = target - nums[i]
  if need in seen: return [seen[need], i]
  else: seen[nums[i]] = i
return []

Time O(n), space O(n).

Open this diagram and edit it (free, in your browser, no sign-up):
https://ariadnensd.com/#ns1.d.jZLBauMwFEV_RdxVC0qYdmZaMOQLZpml8UKpnh1R6clIz2lN8HbW843zJa2cBJfO0HZnjO85R7aPYBMIFeQprvIQ1pzX-dBBI0RLHtURbUzBCCqY5IxlWnG20DhQyi4yqhuNTCKOu1weF3qWX44tKvTeOIaG7Gl2WGrN4AUaezJ2K6OfzU48QcPHBzPfIMakYZ3pkgkZVX2EKzh7c14WzeNJEUj2seQU7ekY2yFc8RCyVmJSR3JdaLtox4W0K6QzoU_xgXJeEJmI1UZR6GVUwfSY9GV2u8zamJZJG5NyaqO-KYmquNeeuJO9Wqlieif__oGciazanMvVaobVrnnT8GNZu_bd0LEq9dAYaf4Y8yT9p-HnBw2JZEis6oKqC7fRqiQ0kwbHBXv7L_buk_dan8_TqI1yhVigl_H9F5rmjEbj4Ojp9HN6SxZV3WjEnvhyvTNsMypJA2kkyoOX7Rh20b-K_v7-g2maXgA

The full solution with Java and Python code is on LeetCode: search "One-pass hash map, drawn as a single diagram" under Two Sum → Solutions.

Made with AriadneNSD, a free Nassi–Shneiderman diagram editor (structogram, Struktogramm, DIN 66261): https://ariadnensd.com
I made AriadneNSD. The text was written in Korean and translated with AI.

#leetcode #twosum #algorithm #flowchart #nassishneiderman #structogram #coding #programming

Tags:
leetcode, two sum, leetcode 1, hash map, hashmap, algorithm, flowchart, nassi-shneiderman diagram, ns diagram, structogram, struktogramm, coding interview, leetcode easy, java, python
~~~~

## 한국어 번역

제목:
LeetCode Two Sum을 다이어그램 하나로: 순서도 → NS 차트 #shorts

설명:
LeetCode 1. Two Sum의 한 번 훑는 해시맵 풀이를 두 번 그렸습니다. 화살표가 있는 순서도로, 그리고 키보드로 입력한 Nassi–Shneiderman(NS) 차트로. 반복과 if/else가 겹쳐진 상자가 되어, 따라갈 화살표 없이 위에서 아래로 읽습니다.

(의사 코드는 위와 같음)

시간 O(n), 공간 O(n).

이 다이어그램을 열어 고쳐 보세요(무료, 브라우저에서, 가입 없이): (공유 링크)

Java와 Python 코드가 든 전체 풀이는 LeetCode에 있습니다. Two Sum → Solutions에서 "One-pass hash map, drawn as a single diagram"을 찾으세요.

무료 Nassi–Shneiderman 차트 편집기 AriadneNSD(구조도, Struktogramm, DIN 66261)로 만들었습니다: https://ariadnensd.com
AriadneNSD는 제가 만들었습니다. 이 글은 한국어로 쓰고 AI로 번역했습니다.

(해시태그 · 태그는 위와 같음)
