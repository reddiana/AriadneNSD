# 홍보 동영상

LinkedIn에 올릴 화면 동영상(웹 편집기가 빈 문서에서 갤러리의 힙 정렬(영어)을 키보드로 그려 가는 모습)을 녹화하는 스크립트입니다. 테스트가 아니어서 `pnpm e2e` · `pnpm check`는 이 폴더를 보지 않습니다. `src/`에서 `node apps/web/promo/record.mjs`로 실행하면 포트 5190에 개발 서버를 띄우고(이미 떠 있으면 그것을 씀) `diary/assets/2026-11-22-linkedin-heap-sort.mp4`(H.264, 1080x1080, 30 fps)와 끝 장면 `…-final.png`를 만듭니다. libx264가 든 ffmpeg가 필요합니다(`PATH`에 있거나 환경 변수 `FFMPEG`).

## 아스키 순서도를 NS 차트로 (YouTube Shorts)

`node apps/web/promo/darn-thing.mjs`는 세로 동영상(1080x1920)을 찍습니다. 위에는 오래된 순서도 농담 "Does the Darn Thing work?"의 널리 알려진 아스키아트(고치지 않고 그대로, 복사 때 잃은 첫 줄 들여쓰기만 되살림), 아래에는 웹 편집기(같은 출처의 iframe)가 같은 로직을 키보드로 NS 차트로 옮겨 가는 모습입니다. 블록을 그리는 동안 순서도의 그 상자가 노랗게, 끝난 상자는 초록으로 남습니다. 포트 5193, 결과는 `diary/assets/2026-12-10-youtube-darn-thing.mp4`와 끝 장면 `…-final.png`(소리 없음). `--shots <폴더>`를 주면 녹화하지 않고 단계마다 스크린숏을 남깁니다.

올린 판은 소리를 넣은 `diary/assets/2026-12-10-youtube-darn-thing-bgm.mp4`(43.3초)입니다. 녹화본에 ffmpeg로 Kevin MacLeod "Amazing Plan"(incompetech, CC BY 4.0, 설명란에 출처 표시 필요)을 깔고 끝 문구가 나오는 37.5초에 맞춰 YouTube 오디오 보관함의 음향 효과 "Magic Chime"을 넣었습니다. 음악은 37.4초부터 3.2초 동안 줄어들고, 끝 장면은 43.3초에서 자릅니다(녹화를 다시 하면 끝 문구의 때를 재어 숫자를 맞춤).

```
ffmpeg -i 2026-12-10-youtube-darn-thing.mp4 -i amazing-plan.mp3 -i magic-chime.mp3 -filter_complex "[1:a]atrim=0:43.3,volume=0.7,afade=t=out:st=37.4:d=3.2[m];[2:a]volume=15dB,adelay=36420|36420[c];[m][c]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95[a]" -map 0:v -map "[a]" -t 43.3 -c:v copy -c:a aac -b:a 192k -movflags +faststart 2026-12-10-youtube-darn-thing-bgm.mp4
```
