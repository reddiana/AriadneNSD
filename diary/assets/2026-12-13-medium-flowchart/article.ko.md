---
title: "Medium 글: NS 다이어그램은 플로차트보다 작다 (한국어 원고)"
tags:
  - promotion
updated: 2026-12-13
---

# Medium 글: NS 다이어그램은 플로차트보다 작다 (한국어 원고)

> [!info] 이 문서는
> 메인테이너가 쓴 Medium 글의 한국어 원고다. 이 원고를 Claude가 영어로 옮긴다. 숫자는 `counts.md`, 공유 링크는 `links.md`에서 가져왔다.
> NS 다이어그램은 AriadneNSD의 `.ns.svg` 파일 그대로이고, 플로차트는 같은 로직에서 스크립트가 배치한 PNG를 NS 다이어그램과 같은 축척으로 넣었다. Medium은 SVG를 받지 않아 Medium에는 `%%` 주석에 적은 PNG를 올린다.
> `[!question]` 콜아웃은 Claude가 영어판에 넣자고 제안한 줄이다. 메인테이너가 정하면 지운다.

제목(안): 아직 정하지 않음

---

NS 다이어그램의 장점을 말할 때 흔히 박스 안의 구조화된 표현, goto가 없음, 화살표가 없음을 듭니다. 이런 이야기는 이미 많이 들으셨을 테니 여기서는 하지 않겠습니다.

> [!question] 제안: AI로 옮겼다고 밝히는 한 줄(Medium 규칙상 처음 두 문단 안에)
> 이 글은 제가 한국어로 쓰고 AI의 도움으로 영어로 옮겼습니다.

제가 보는 장점이 하나 더 있습니다. 플로차트보다 지면을 훨씬 적게 차지한다는 것입니다.

goto를 빼면, 플로차트로 그릴 수 있는 것은 NS 다이어그램으로도 다 그릴 수 있습니다. 거꾸로 NS 다이어그램으로 그린 것도 플로차트로 다 그릴 수 있습니다. 표현력은 같습니다. 차이는 크기입니다. 아래 예를 보시면 알겠지만, 병합 정렬 같은 작은 알고리즘도 플로차트로 그리면 지면을 많이 차지합니다. 문서에 넣으면 그림 하나가 한 페이지를 다 차지할 정도입니다. 같은 로직을 NS 다이어그램으로 그리면 그 절반도 차지하지 않습니다.

**병합 정렬**

![병합 정렬: NS 다이어그램](merge-sort.ns.svg)

![병합 정렬: 플로차트|510](merge-sort-flowchart.png)

[AriadneNSD 편집기에서 열기](https://ariadnensd.com/#ns1.d.rZRNjtpAEIWvUqoVIxoUw0x-LJgLZDlLZEUNXeAm_WN1N8wg5G3WOWNOkpTBmGEmVhbZWa1636t6VfIRnbSEOVoKGxpFH9LYxXHcb1Cg9YoM5kdc-2Blwhxl0FI5GrmoUOCeQtTeYT4VGCkl7TaRyxO9pK_aKcyxMlI7FJhKamwUreXOJBRYklRP6WD4NelkCAUav5LNAzmsBSotN0HaiPniiJpxKjsr2eb7ycJSKj23w7btJN94koEUYLyAUt8xbunVoUMtGXVG6HUnLzWMwHiYwQQFHqiZqFEEVtxAJh2EXnTqMIHSLjisi1qg8x1j8pYx7RhV8CuKscMwoBZt5X1PpdUK5jAwHoY8MDw-Qoad9KGTrqQxrJNhQ-kqyCZ9vMR-irsWKAOvFc9hWs1ZB4q8Rm7wYvHxf1hYrXhhf7H41BOAFrAVkGwF87ZRAYviSv25Uz-Xurm4VgszrgfpFGxhdmrgZk1f3r8XudAFzOYgF9vi9mCmbynZh54Rkq3GsqrIqQFj7656z7K-0WE4523fHtv9O_6Tf_Xfvvbvu9LtxZ9buEj6zpX3NOTUdG61KmDIAealvt5X9tADkAvjuR7mvHP2LgTuNT2fflhGkcJ8UQj0Fbn2eymdipinsKP2wJ4OdunNH7tfP35iXde_AQ) · [.ns.svg 파일](https://ariadnensd.com/gallery/files/merge-sort.en.ns.svg)

%% Medium에는 merge-sort-pair.png (Medium은 SVG를 받지 않음) %%

**다익스트라 최단 경로**

![다익스트라 최단 경로: NS 다이어그램](dijkstra.ns.svg)

![다익스트라 최단 경로: 플로차트|497](dijkstra-flowchart.png)

[AriadneNSD 편집기에서 열기](https://ariadnensd.com/#ns1.d.hZTNbtswEIRfZbEnGWUDO3b_hLrHAkWBXnIUdKDNtcVGImmSkmMYuvbcZ-yTtKQcS6gS-SYQnG92OAudUfGKMEUhfz46b_mdcneu2SPDSgsqMT3jTtuKe0yRW8mForfKCWTYkHVSK0yXDB15L9Xeheuenvx3qQSmaEouFTL0BXUmtON16ZFhQVw8-FMZTr30JSHDUm95PCCFLUMh-d7yymGanVEGnFhclMHmsbOoyBc6jBNsBzmSveWmYOBmgbXR4tRzNoFz0Rurt-TcEOA8rOHcpPDtx1fYaQsNSAWR12LLniH3NyCZy2EN84FiOaEwB1hDlszDxPlAs-o1x0LGd7oqcBTs3dRMDGpYQ0HcGG0Sc5gNbN73QrkbaOALxCx1jgxPFAuOCrsYu3_oIfQkfY_ZauWlqgnbvGWodE-5H1M-TmQIgH7oT6--TWyNwfFaXBfg_zWYv5K6Swxv4Aifu_zNKP_yBd6tvcqasBID_KCBxdQ-GUtNJ66HkqmFij3XrkjMgUFycWfQzGbjFlYvZFndqiEPmOv1qc2z5GurYm4GIUrQ5wwbScfuB1MKEphmOUNtSD1_b7gSDlNva2JoydWlfzhVG13-c_zz6ze2bfsX) · [.ns.svg 파일](https://ariadnensd.com/gallery/files/dijkstra.en.ns.svg)

%% Medium에는 dijkstra-pair.png (Medium은 SVG를 받지 않음) %%

**자판기**

![자판기: NS 다이어그램](vending-machine.ns.svg)

![자판기: 플로차트|768](vending-machine-flowchart.png)

[AriadneNSD 편집기에서 열기](https://ariadnensd.com/#ns1.d.jZbPbtNAEMZfZTVC4uJWiUNpsQSogMoBxIEicYAe1t5JdhV71todJ0RVrki98RDwYn0StJukdmvX6i2xMr_5983nXAPJCiGDFZIytDiqZKEN4TH5Y79aQAKVVVhCdg1z6yrJkIF0RirCI_IKElih88YSZLMEPDIbWvjwc8Zf_MmQggzqUhqCBFhjzKVwLpuSIQGNUl3ypgxP2XCJkEBpCxkfIME2AWXkwsnKQ_bjGkzAqek-MqRZ7lLgCikAQ1bI4LtGElIU1pAwXhjy6BhV4OVWbVpWHlh7Ru1sgd63lAtDStiGxVqbQu9pLIyHbXKIT9t4M29Dz4sCa0YVg95CAhuMU4lBLiR9UMdspI5zpQRrjKznXqxk2aBgG5_lspRUYKeiFyOkS23X3TBhKX5Vxtel3HQoJy2lkGUZENItkDszj4uCuw2FzczChKULCgBIwKEPe84AtlfbBMi2I0j7I3g5VjhSOwORy2J5GIBDbhwJX1oOWUKig07Sp-pEOUNLkTfMNuqlduj9oFxOu2Px2JLea-uRdiQIM-gq1oXtljIPhwTv7XyO2G__bKT92pkCxWvxbHqcTqDTo3vRIX90iCQYZR_-6mnwyX34SQf-XTK6Png6eQp5cnwWyVcJWNbo1sZjq4WXA9ixu3yHWHekOk3HhMO2jrpofz4bPtnDSdze_BOx8N7Zng7UOXZtH4yvkTzuTiwqo1PGyVjVTc5OFhwjd1OcO1s9cvHTzuWstSmx39QbMRko_nSkhI9mhaLQkhYo1oZ1zF0GD_Acr7BbwJh2O71Ivu9h_Z6uOtAxzX5Fj3zfuh46zFm_4XRMrNEbf8IXywLJNgstKku4-QkPbWXWt5UKWVvVsj6bhWbR1O3mvdjYRhSSRN5sBowlnT66wwvrBMpC7w1qoK1HXkI74dze_L2ze0lKGBKebbHsyfvVAHnstbRrMq5vV1hvBdMB0aVjF_MtWHlLFHY-308_esfK4Hr3V6RUqCD7EfykRjp8ziUpDxm7Bg8vn8tNldvgX7e__8B2u_0P)

%% Medium에는 vending-machine-pair.png (Medium은 SVG를 받지 않음) %%

흔히 NS 다이어그램은 간단한 것을 표현하는 도구라서 교육용으로는 좋지만 실무에서 쓰기는 어렵다고 합니다. 제 경험을 말씀드리겠습니다.

20여 년 전에 퇴직연금 프로젝트의 야간 배치를 인수인계받았습니다. 배치가 50개쯤 됐는데, 그 가운데 열 개쯤은 5,000줄이 넘었고, 가장 큰 것은 8,000줄쯤 됐습니다.

8,000줄이 누군가에게는 그리 크지 않은, 흔히 만나는 크기일 수도 있습니다. 하지만 저에게는 읽기가 너무 힘들었습니다. 중첩이 아주 깊었기 때문입니다. for 안에 for가 있고, if 안에 if가 있고, 그 if 안에 다시 for가 있었습니다. 몇 단계를 들어가다 보면 지금 어느 조건의 어느 반복 안에 있는지 놓치곤 했습니다. 코드 속에서 길을 잃은 것입니다.

원래 개발자는 프로그램 사양서를 성실하게 써 두었습니다. 사양서는 자연어로 쓴 의사코드 같았습니다. 세부 로직은 덜어 내고, 큰 단위의 흐름만 위에서부터 차례로 적은 것입니다. 사양서만 읽을 때는 술술 따라가며 이해했다고 생각했습니다. 그런데 실제 코드와 나란히 놓고 보니 둘의 구체화 수준이 달라서, 사양서의 한 줄이 코드의 어디부터 어디까지인지 따라가기가 힘들었습니다.

그래서 그림으로 봐야겠다고 생각했습니다. 처음에는 플로차트를 그리려고 했지만 감당이 안 됐습니다. 아주 큰 캔버스가 필요했고, 다 그렸더라도 한눈에 들어오지 않았을 겁니다. 코드에서 잃은 길을 이번에는 화살표 사이에서 잃었을 겁니다.

그때 NS 다이어그램을 그리는 상용 도구 easyCODE를 알게 됐습니다. easyCODE로 8,000줄짜리 프로그램을 NS 다이어그램으로 그리고 프린터로 뽑았습니다. 워낙 큰 프로그램이라 A4 네 장을 이어 붙여야 볼 수 있었지만, 한눈에 보는 데 성공했습니다. 깊은 중첩이 상자 안의 상자로 보이니, 어느 반복 안의 어느 조건인지가 모양으로 드러났습니다. 그렇게 수천 줄이 넘는 배치 여러 개를 파악할 수 있었습니다. 파악하는 데서 그치지 않았습니다. 어이없을 만큼 복잡한 중첩을 어떻게 풀면 될지도 쉽게 찾았습니다. 한눈에 보였으니까요.

제가 하고 싶은 말은 이것입니다. NS 다이어그램은 교육용으로만 쓸모 있는 것이 아니라 실무에서도 충분히 쓸모가 있습니다. NS 다이어그램이 실무에서 쓸모없다면 플로차트도 쓸모없다는 말이 됩니다. 사실은 플로차트보다 더 쓸모 있습니다. 크고 복잡한 애플리케이션 로직일수록 NS 다이어그램이 더 유용합니다.

다만 NS 다이어그램은 손으로 그리기가 힘듭니다. 종이와 연필로 그리면 작은 알고리즘 하나에도 썼다 지웠다를 되풀이해야 합니다. 도구가 필요합니다.

제가 썼던 easyCODE 같은 상용 도구도 있지만, 이제는 무료로 쓸 수 있는 오픈 소스 편집기 AriadneNSD도 있습니다. 브라우저에서 설치나 가입 없이 바로 열리고, 키보드만으로 블록을 넣고 옮기고 감쌀 수 있습니다. 저장한 `.ns.svg` 파일은 그 자체로 그림이라 문서 · 위키 · GitHub 어디에 넣어도 보이고, 다시 편집기로 열면 고칠 수 있습니다.

이 글의 NS 다이어그램은 모두 AriadneNSD로 그렸습니다. 그림마다 공유 링크와 `.ns.svg` 파일을 달아 두었습니다. 링크를 누르면 웹 편집기에 그 다이어그램이 열려 바로 고쳐 볼 수 있습니다.

- AriadneNSD: https://ariadnensd.com/
- 알고리즘 갤러리: https://ariadnensd.com/gallery/
- 소스: https://github.com/reddiana/AriadneNSD

덧붙여, 더 큰 예입니다. 분산 합의 알고리즘 Raft를 두 방식으로 그렸습니다. NS 다이어그램 10개에는 화살표가 하나도 없고, 플로차트 10개에는 116개가 있습니다.

**Raft 합의**

![Raft 합의: NS 다이어그램](raft.ns.svg)

![Raft 합의: 플로차트|1340](raft-flowchart.png)

[AriadneNSD 편집기에서 열기](https://ariadnensd.com/#ns1.d.tVlNb-M2EP0rBC9JUHURS_5IjO0WafcStNgWm6I9rHNgxLHNXYp0SdqJsfC15_7G_pJ2KNmSLYp2UuSWGOYjhzNv3uP4K1WsADqmhk3dG2Xf2NWMJrTQHCQdf6VTbQrm6JgyIxhX8K2ynCZ0BcYKreg4S6gF54SaWfy6gyf3k1CcjulCMqFoQt0c_AYcpmwpHU3oHBi_c2uJnzrhJNCESp0z_wEoukkoF2xmWGHp-NNXKhCO96qVuM2XcgtYgUJA3JWO6R9zUMTNgYCE3AmtiBMFGGKWyhK9dAj8oPm6Bn1A0ApMTGukm4LceiQJjIP5niZ0DT5Av8zgsgOktEZaGJ2DtTUc3dxvEqp0DZC2AbIIwA-Q6wIIIzlTXHDmgG6S7cJ-ZOGtyg0wCz4YB6YgD2uiVXP5ILL8d-2ATLUhxdqCnE7U-Uo7sOQ70rtoQAwjEB_BggtlxWnCiGGK68J_0sAbRfDuQHHCCJ6DGPhzCdYhFKzArMkCwEzUOQaaEKE4PBGmeBm4npJiTSSzjoByZn2BWcHEbAssPa3ADvZmxogV2EBtXYVr6-P20Hiod3gm_KtVYlm7Qq5rwJxJiZDMzMA1DuxpRHf88by5xLMxgwSlNKEGLNIwVJX99p69yyN1XWet10GmvYDfdgY8CGweI9VHWMj1mBj4DLkD3o5mGADMwkf8oJ3PKidrcERgFxHWHzOZKG0IkwYYX1ffQUL4L-zY2ApmFNi7H9771np27LDOLJF6RpglywVWNn6G_xVCtfe5CuwTI_QHLF03Z47cdgbTIGLvJcxuro8xuUqgZ9PMMBVM4nUgwKvnVUUL09f0Iej1s0GbvSN7Zu9YyHWkc6SXXUzCdUcaRy8kTr3Xbh29gKKlaTiMOyekbIpZ4rt0eTkT5fUG9ljYDjLQHtOYgt5wjrqHhMKK9TLWKNS0g5zvG18nBfuCGlywz9oIt24fKtA_0xgbK1mvjUbzRDHq3YEjwPK5F7wzSxQ8uVLvJsrpnc6VCvgN6TVxRy8qhavTKyHQyNMYZcMcDXTvNMbRACn7pzvGOTDjHoC545Yx6yDnUc8Y0ITsZbx8RjICApEds6rNOxyc2thyKUC5E2xR1qHBR-8vIAVZzPveLBboFb246qLwRrCks9SziWKWMKLgsXSDaA937aZBl2zwyhlKA2KUxbj_G0hZBlXeeH1lZ5Ywzg1--yCLw1OziM4D1UnkzAv6Cekc_S_XlwbUKjtB4KdMyKWBiTp_FG6-hb8I3G_oqXX9HGteWUAsTxaxfGlAkvqXr627aUBz-r2TPXs_7rCPGrx-B5kr3VwYWAm9tCXHzuzhm6xgLvfJk3rWvtCAkPRjhH8PEhwgHG4nwJKpwcflHMhUGOtIrtVUitwRrZoxxCS60US2vQKB60bSBBqGL-PnLTuxDYmtLL8LO_o0IHz9qI1mwvqgm-j4CC6PaAsmJZiyvzU6xf63MSN7rqH5vO9fvaiKr08v4oA09o-KfT3BiL1Rq35hl3leNcaDvQMKOYgRaL8BBWzH6OXNNv4sGHT46ZOeBWlAPgfZa7enLKBugw6vfVemqD0JCUjEIMbZkhG-_5T2uGwzde-p7XJzDtbB3ltLmAqYBDIHyXGcVr8IJkppVzGrGia0owno0eA4v7cuZtc-yuGAcM0IXpunWUDiBieY8gOUgGQNYxT-WT_ivLDOZ52_apw5Ued4MZZYdERsxoQizFVd-8nV9v4iwNerNl8LcHPND4aOVcPfnzYGaDpsdI_HufDj7R3xhcQnJK7E40qY-uml9fg6cC8xff5V5F9Ked7KnZ_lMLedg3r5E27vwipZAMVLX6PwVYwL2d4t1bPd2Ku6GsZ2uMbdJHZnA_blP5mo6uTJXm37JDUSdH08QTcLbIE18w502jocohUsnws_-25dc78zZWyxkAJ4dfS3ewcN5CvWl_aG8fu4ran8MPYEKKP1md4aq4MXzmHAO9gOt37s8ZUFvNjwqE3fnqZ6qXinjv9XLabdGQLeZ3hCf2nUip_tHWOzgwXh-lHh-aZaSuwvgaoYdbz0f3FzMMQKjrPaY2P8gLUZRe3F1s554OoC9eGOzR9LYi3iRwkMf70p5467WW8J0br-gBUaxei_b8NGMW---wWrvu_7zX1CVwIey98ZJQdOx5_uE6oXoLZ_PzDFLR07s4StNN2tiwct_9vxn7_-ppvN5l8) · [.ns.svg 파일](https://ariadnensd.com/gallery/files/raft.en.ns.svg)

%% Medium에는 raft-pair-overview.png (Medium은 SVG를 받지 않음) %%
