---
title: "Two Sum: X · Bluesky 글 초안"
tags:
  - plan
---

# Two Sum: X · Bluesky 글 초안

지난 순서도 Shorts(2026-12-11)처럼 같은 동영상을 X(영어)와 Bluesky(독일어)에 직접 붙여 올렸다(2026-12-20, [X](https://x.com/AriadneNSD/status/2134370207145869614) · [Bluesky](https://bsky.app/profile/ariadnensd.com/post/3n52an3efls2f)). 첫 시험의 계획([[promotion#리트코드 초보자 (2026-12-15)]])에는 Shorts와 풀이 글만 있었으나, 메인테이너가 이 영상은 X · Bluesky에도 올리려던 것이라고 짚음(2026-12-20).

- 동영상: `diary/assets/2026-12-20-youtube-two-sum-bgm.mp4`(소리 넣은 판, 27.4초). Bluesky는 지난번처럼 파일 선택 창 대신 붙여넣기로 붙인다
- 공유 링크는 지난번에 빠뜨려 다시 올렸던 일이 있으니 꼭 넣는다. X는 주소를 23자로 센다. Bluesky 웹은 긴 주소를 줄여 보이고 줄인 것으로 센다(지난 글들에서 확인)
- Bluesky의 글 언어는 `de`로 고르고, 올린 뒤 확인한다(한 번 `ko`로 올라간 일이 있음)
- Bluesky 독자는 독일의 정보 교사(#blueLZ)라 LeetCode보다 Struktogramm · PAP(Programmablaufplan)를 앞세운다

## X (영어)

~~~~text
LeetCode 1. Two Sum, the one-pass hash map: flowchart on top, the same logic typed as a Nassi–Shneiderman diagram below. Loop and if/else become nested boxes, no arrows.

Open and edit it in your browser:
https://ariadnensd.com/#ns1.d.jZLBauMwFEV_RdxVC0qYdmZaMOQLZpml8UKpnh1R6clIz2lN8HbW843zJa2cBJfO0HZnjO85R7aPYBMIFeQprvIQ1pzX-dBBI0RLHtURbUzBCCqY5IxlWnG20DhQyi4yqhuNTCKOu1weF3qWX44tKvTeOIaG7Gl2WGrN4AUaezJ2K6OfzU48QcPHBzPfIMakYZ3pkgkZVX2EKzh7c14WzeNJEUj2seQU7ekY2yFc8RCyVmJSR3JdaLtox4W0K6QzoU_xgXJeEJmI1UZR6GVUwfSY9GV2u8zamJZJG5NyaqO-KYmquNeeuJO9Wqlieif__oGciazanMvVaobVrnnT8GNZu_bd0LEq9dAYaf4Y8yT9p-HnBw2JZEis6oKqC7fRqiQ0kwbHBXv7L_buk_dan8_TqI1yhVigl_H9F5rmjEbj4Ojp9HN6SxZV3WjEnvhyvTNsMypJA2kkyoOX7Rh20b-K_v7-g2maXgA

#LeetCode #TwoSum #NassiShneiderman #Flowchart
~~~~

### 한국어 번역

LeetCode 1. Two Sum의 한 번 훑는 해시맵 풀이: 위에는 순서도, 아래에는 같은 로직을 키보드로 입력한 Nassi–Shneiderman 차트. 반복과 if/else가 겹쳐진 상자가 되고, 화살표는 없습니다.

브라우저에서 열어 고쳐 보세요: (공유 링크)

## Bluesky (독일어)

~~~~text
LeetCode 1. Two Sum: oben der PAP, unten dasselbe als Struktogramm, nur per Tastatur gezeichnet. Schleife und Verzweigung werden zu verschachtelten Blöcken – keine Pfeile nötig.

Zum Öffnen und Bearbeiten im Browser:
https://ariadnensd.com/#ns1.d.jZLBauMwFEV_RdxVC0qYdmZaMOQLZpml8UKpnh1R6clIz2lN8HbW843zJa2cBJfO0HZnjO85R7aPYBMIFeQprvIQ1pzX-dBBI0RLHtURbUzBCCqY5IxlWnG20DhQyi4yqhuNTCKOu1weF3qWX44tKvTeOIaG7Gl2WGrN4AUaezJ2K6OfzU48QcPHBzPfIMakYZ3pkgkZVX2EKzh7c14WzeNJEUj2seQU7ekY2yFc8RCyVmJSR3JdaLtox4W0K6QzoU_xgXJeEJmI1UZR6GVUwfSY9GV2u8zamJZJG5NyaqO-KYmquNeeuJO9Wqlieif__oGciazanMvVaobVrnnT8GNZu_bd0LEq9dAYaf4Y8yT9p-HnBw2JZEis6oKqC7fRqiQ0kwbHBXv7L_buk_dan8_TqI1yhVigl_H9F5rmjEbj4Ojp9HN6SxZV3WjEnvhyvTNsMypJA2kkyoOX7Rh20b-K_v7-g2maXgA

#Struktogramm #Informatik #LeetCode #blueLZ
~~~~

동영상 ALT(독일어):

~~~~text
Hochformat-Video, 27 Sekunden. Oben ein Programmablaufplan für LeetCode 1. Two Sum: Start twoSum(nums, target), seen = leere Map, eine Schleife „for i = 0 to nums.length - 1“, darin need = target - nums[i] und die Verzweigung „need in seen“ mit return [seen[need], i] im Ja-Zweig und seen[nums[i]] = i im Nein-Zweig, ein Pfeil zurück zur Schleife, am Ende return []. Darunter zeichnet der Editor AriadneNSD dieselbe Logik per Tastatur als Struktogramm; die jeweils gezeichnete Form im Ablaufplan leuchtet gelb auf. Zum Schluss: „Same logic. No arrows needed.“ und ariadnensd.com.
~~~~

### 한국어 번역

LeetCode 1. Two Sum: 위에는 순서도(PAP), 아래에는 같은 것을 키보드만으로 그린 Struktogramm. 반복과 분기가 겹쳐진 블록이 됩니다. 화살표가 필요 없습니다.

브라우저에서 열어 고치기: (공유 링크)

ALT: 세로 동영상, 27초. 위에는 LeetCode 1. Two Sum의 순서도(시작 twoSum(nums, target), seen = 빈 맵, 반복 "for i = 0 to nums.length - 1", 그 안에 need = target - nums[i]와 분기 "need in seen", 참이면 return [seen[need], i], 거짓이면 seen[nums[i]] = i, 반복으로 돌아가는 화살표, 끝에 return []). 아래에서는 편집기 AriadneNSD가 같은 로직을 키보드로 Struktogramm으로 그리고, 그리는 동안 순서도의 그 도형이 노랗게 켜집니다. 끝에 "Same logic. No arrows needed."와 ariadnensd.com.
