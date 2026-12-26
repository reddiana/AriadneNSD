# 홍보 동영상

## YouTube Shorts를 올릴 때

- Shorts 설명의 링크는 눌리지 않습니다(2023-08-31부터, 인증과 상관없음). 보는 사람이 옮겨 적으므로 긴 공유 링크는 넣지 않고 짧은 주소 `https://ariadnensd.com/s/<이름>`을 씁니다. `site/short/<이름>.html`을 하나 더하면 됩니다(`two-sum.html`을 본뜸, 사이트는 push 뒤에 실림).
- 관련 동영상으로 채널의 Shorts를 올린 순서대로 고리로 잇습니다(옛것 → 새것, 가장 새것 → 가장 옛것). 새 Shorts는 그 고리의 끝에 끼웁니다: 지금 가장 새것의 관련 동영상을 새것으로 바꾸고, 새것의 관련 동영상은 가장 옛것으로. 지금의 고리(2026-12-26에 걺): 힙 정렬 키보드 → 마우스 → 순서도 → Two Sum → 키보드. 스튜디오의 동영상 세부정보 오른쪽 "관련 동영상"에서 고르고 저장합니다.
- 스튜디오에서 동영상 주소가 "오류가 발생했습니다."로 뜨면 다른 채널로 열린 것입니다. 스튜디오의 프로필 메뉴 › 계정 전환에서 AriadneNSD로 바꿉니다(YouTube 쪽에서 바꾼 채널은 스튜디오에 적용되지 않음).
- 시청자층은 "아동용 아님"(아동용이면 댓글이 꺼짐).

## 힙 정렬 (LinkedIn)

LinkedIn에 올릴 화면 동영상(웹 편집기가 빈 문서에서 갤러리의 힙 정렬(영어)을 키보드로 그려 가는 모습)을 녹화하는 스크립트입니다. 테스트가 아니어서 `pnpm e2e` · `pnpm check`는 이 폴더를 보지 않습니다. `src/`에서 `node apps/web/promo/record.mjs`로 실행하면 포트 5190에 개발 서버를 띄우고(이미 떠 있으면 그것을 씀) `diary/assets/2026-11-22-linkedin-heap-sort.mp4`(H.264, 1080x1080, 30 fps)와 끝 장면 `…-final.png`를 만듭니다. libx264가 든 ffmpeg가 필요합니다(`PATH`에 있거나 환경 변수 `FFMPEG`).

## 음악과 효과음

동영상에 넣은 소리의 원본은 git에 올리지 않는 `bureau/private/music/`에 둡니다. PC마다 따로 받아야 합니다.

| 소리 | 쓴 동영상 | 구하는 곳 | 라이선스 |
| --- | --- | --- | --- |
| Kevin MacLeod "Amazing Plan" (1:27) | darn-thing | `https://incompetech.com/music/royalty-free/mp3-royaltyfree/Amazing%20Plan.mp3` | CC BY 4.0(설명란에 출처 표시) |
| Quincas Moreira "Sand Castle" (2:58) | two-sum | YouTube 스튜디오 › 오디오 보관함 › 음악에서 제목으로 검색 | YouTube 오디오 보관함(저작자 표시 필요 없음) |
| "Magic Chime" (0:09) | darn-thing, two-sum | YouTube 스튜디오 › 오디오 보관함 › 음향 효과에서 제목으로 검색 | YouTube 오디오 보관함 |

오디오 보관함은 어느 채널에서나 열리고, 줄에 포인터를 올리면 나오는 "오프라인 저장"으로 받습니다.

## 아스키 순서도를 NS 차트로 (YouTube Shorts)

`node apps/web/promo/darn-thing.mjs`는 세로 동영상(1080x1920)을 찍습니다. 위에는 오래된 순서도 농담 "Does the Darn Thing work?"의 널리 알려진 아스키아트(고치지 않고 그대로, 복사 때 잃은 첫 줄 들여쓰기만 되살림), 아래에는 웹 편집기(같은 출처의 iframe)가 같은 로직을 키보드로 NS 차트로 옮겨 가는 모습입니다. 블록을 그리는 동안 순서도의 그 상자가 노랗게, 끝난 상자는 초록으로 남습니다. 포트 5193, 결과는 `diary/assets/2026-12-10-youtube-darn-thing.mp4`와 끝 장면 `…-final.png`(소리 없음). `--shots <폴더>`를 주면 녹화하지 않고 단계마다 스크린숏을 남깁니다.

올린 판은 소리를 넣은 `diary/assets/2026-12-10-youtube-darn-thing-bgm.mp4`(43.3초)입니다. 녹화본에 ffmpeg로 Kevin MacLeod "Amazing Plan"(incompetech, CC BY 4.0, 설명란에 출처 표시 필요)을 깔고 끝 문구가 나오는 37.5초에 맞춰 YouTube 오디오 보관함의 음향 효과 "Magic Chime"을 넣었습니다. 음악은 37.4초부터 3.2초 동안 줄어들고, 끝 장면은 43.3초에서 자릅니다(녹화를 다시 하면 끝 문구의 때를 재어 숫자를 맞춤).

```
ffmpeg -i 2026-12-10-youtube-darn-thing.mp4 -i amazing-plan.mp3 -i magic-chime.mp3 -filter_complex "[1:a]atrim=0:43.3,volume=0.7,afade=t=out:st=37.4:d=3.2[m];[2:a]volume=15dB,adelay=36420|36420[c];[m][c]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95[a]" -map 0:v -map "[a]" -t 43.3 -c:v copy -c:a aac -b:a 192k -movflags +faststart 2026-12-10-youtube-darn-thing-bgm.mp4
```

## LeetCode Two Sum을 NS 차트로 (YouTube Shorts)

`node apps/web/promo/two-sum.mjs`는 darn-thing.mjs와 같은 틀로 세로 동영상(1080x1920)을 찍습니다. 위에는 LeetCode 1. Two Sum의 한 번 훑는 해시맵 풀이를 손으로 그린 순서도(2026-12-20 LeetCode 풀이 글의 그림과 같은 것, `diary/assets/2026-12-15-leetcode-two-sum/`), 아래에는 웹 편집기가 같은 로직을 키보드로 NS 차트로 그려 가는 모습입니다. 반복은 While로 감싸고 그 칸에 `for i = 0 to nums.length - 1`을 적습니다(키로 넣는 For 블록이 없음). 끝 장면의 주소 왼쪽에는 사이트 머리의 둥근 로고(`privacy/logo-large.svg`)를 둡니다. 포트 5193, 결과는 `diary/assets/2026-12-20-youtube-two-sum.mp4`와 `…-final.png`(소리 없음), `--shots <폴더>`는 단계마다 스크린숏.

올릴 판은 `diary/assets/2026-12-20-youtube-two-sum-bgm.mp4`(27.4초)입니다. YouTube 오디오 보관함의 Quincas Moreira "Sand Castle"(저작자 표시 필요 없음)을 깔고 끝 3초 동안 줄였고, 끝 문구가 나오는 22.8초에 맞춰 음향 효과 "Magic Chime"을 21.6초에 넣었습니다(녹화를 다시 하면 끝 문구의 때를 재어 숫자를 맞춤).

```
ffmpeg -i 2026-12-20-youtube-two-sum.mp4 -i sand-castle.mp3 -i magic-chime.mp3 -filter_complex "[1:a]atrim=0:27.4,volume=0.7,afade=t=out:st=24.4:d=3[m];[2:a]volume=15dB,adelay=21600|21600[c];[m][c]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95[a]" -map 0:v -map "[a]" -t 27.4 -c:v copy -c:a aac -b:a 192k -movflags +faststart 2026-12-20-youtube-two-sum-bgm.mp4
```
