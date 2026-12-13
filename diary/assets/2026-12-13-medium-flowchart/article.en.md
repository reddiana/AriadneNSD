---
title: "Medium 글: NS 다이어그램은 플로차트보다 작다 (영어 원고)"
tags:
  - promotion
updated: 2026-12-14
---

# Medium 글: NS 다이어그램은 플로차트보다 작다 (영어 원고)

> [!info] 이 문서는
> 메인테이너의 한국어 원고 [[article.ko]]를 Claude가 영어 독자에게 맞게 옮겨 쓴 것이다(문장 순서와 어순은 영어 글에 맞게 바꿈). 2026-12-13부터는 이 영어 원고가 원문이다(메인테이너: "이제는 원문이 영어예요"). 영어 표현을 위해 한국어 원고와 달라져도 된다. 문단마다 접힌 `대역` 콜아웃에 한국어 대역을 달았다. Medium에 올릴 때는 대역 · 이 콜아웃 · `%%` 주석을 빼고 올린다.
> 2026-12-13 Medium에 올림: https://medium.com/@reddiana/same-logic-half-the-page-d1394c9e1ee0

---

# Same Logic, Half the Page

## The overlooked case for Nassi–Shneiderman diagrams, and how they got me through 8,000-line batch programs

> [!quote]- 대역
> 제목: 같은 로직, 절반의 지면
> 부제: 사람들이 놓치는 NS 다이어그램의 장점, 그리고 그 덕에 8,000줄짜리 배치 프로그램을 이해한 이야기

*A note before we start: I wrote this piece in Korean, and AI helped me translate it into English.*

> [!quote]- 대역
> 시작하기 전에: 이 글은 제가 한국어로 썼고, 영어로 옮기는 데 AI의 도움을 받았습니다.

**TL;DR** Setting goto aside, NS diagrams and flowcharts can express exactly the same logic, but an NS diagram typically needs only a third to a half of the space. More than twenty years ago, that compactness let me take in an 8,000-line batch program as a whole and finally understand it. NS diagrams are not just a teaching aid; the bigger and more tangled the code, the more they help. And they are now easy to draw, with a free, open-source editor that runs in your browser.

> [!quote]- 대역
> **요약** goto를 빼면 NS 다이어그램과 플로차트는 같은 로직을 똑같이 표현할 수 있지만, NS 다이어그램은 대개 3분의 1에서 절반의 공간이면 됩니다. 20여 년 전, 그 작은 크기 덕분에 저는 8,000줄짜리 배치 프로그램을 한눈에 보고 마침내 이해할 수 있었습니다. NS 다이어그램은 교육용에 그치지 않고, 코드가 크고 얽힐수록 더 도움이 됩니다. 그리고 이제는 브라우저에서 도는 무료 오픈 소스 편집기로 쉽게 그릴 수 있습니다.

When people make the case for Nassi–Shneiderman diagrams, they tend to reach for the same three arguments: the logic lives in neatly nested boxes, there is no goto, and there are no arrows to chase. All true, and you have very likely heard them before. So I'll set them aside.

> [!quote]- 대역
> NS 다이어그램을 옹호할 때 사람들은 흔히 같은 세 가지를 듭니다. 로직이 가지런히 겹친 상자 안에 있고, goto가 없고, 따라갈 화살표가 없다는 것. 다 맞는 말이고, 아마 들어 보셨을 겁니다. 그러니 그 이야기는 접어 두겠습니다.

I'd like to make a different, more practical argument: **an NS diagram takes up far less room on the page than a flowchart of the same logic.**

> [!quote]- 대역
> 저는 다른, 더 실용적인 주장을 하고 싶습니다. NS 다이어그램은 같은 로직의 플로차트보다 지면을 훨씬 적게 차지합니다.

Leave goto out of it, and the two notations are equally expressive. Anything a flowchart can show, an NS diagram can show, and the reverse is just as true. What differs is size. Even a small algorithm like merge sort sprawls once it becomes a flowchart; drop one into a document and it can swallow a whole page. Drawn as an NS diagram, the same logic typically needs only a third to a half of that space.

> [!quote]- 대역
> goto를 빼면 두 표기법의 표현력은 같습니다. 플로차트가 보여 줄 수 있는 것은 NS 다이어그램도 보여 줄 수 있고, 그 반대도 마찬가지입니다. 다른 것은 크기입니다. 병합 정렬 같은 작은 알고리즘도 플로차트가 되면 넓게 퍼집니다. 문서에 넣으면 한 페이지를 통째로 차지할 수 있습니다. NS 다이어그램으로 그리면 같은 로직이 대개 그 3분의 1에서 절반의 공간이면 됩니다.

Don't take my word for it. Here are three examples, each drawn both ways at the same scale.

> [!quote]- 대역
> 제 말만 믿지 마세요. 예 세 가지를 같은 축척으로 두 방식씩 그렸습니다.

**Merge sort**

![Merge sort: NS diagram](merge-sort.ns.svg)

[Open this NS diagram in the AriadneNSD editor](https://ariadnensd.com/#ns1.d.rZRNjtpAEIWvUqoVIxoUw0x-LJgLZDlLZEUNXeAm_WN1N8wg5G3WOWNOkpTBmGEmVhbZWa1636t6VfIRnbSEOVoKGxpFH9LYxXHcb1Cg9YoM5kdc-2Blwhxl0FI5GrmoUOCeQtTeYT4VGCkl7TaRyxO9pK_aKcyxMlI7FJhKamwUreXOJBRYklRP6WD4NelkCAUav5LNAzmsBSotN0HaiPniiJpxKjsr2eb7ycJSKj23w7btJN94koEUYLyAUt8xbunVoUMtGXVG6HUnLzWMwHiYwQQFHqiZqFEEVtxAJh2EXnTqMIHSLjisi1qg8x1j8pYx7RhV8CuKscMwoBZt5X1PpdUK5jAwHoY8MDw-Qoad9KGTrqQxrJNhQ-kqyCZ9vMR-irsWKAOvFc9hWs1ZB4q8Rm7wYvHxf1hYrXhhf7H41BOAFrAVkGwF87ZRAYviSv25Uz-Xurm4VgszrgfpFGxhdmrgZk1f3r8XudAFzOYgF9vi9mCmbynZh54Rkq3GsqrIqQFj7656z7K-0WE4523fHtv9O_6Tf_Xfvvbvu9LtxZ9buEj6zpX3NOTUdG61KmDIAealvt5X9tADkAvjuR7mvHP2LgTuNT2fflhGkcJ8UQj0Fbn2eymdipinsKP2wJ4OdunNH7tfP35iXde_AQ) · [Download the .ns.svg file](https://ariadnensd.com/gallery/files/merge-sort.en.ns.svg)

![Merge sort: flowchart|510](merge-sort-flowchart.png)

*Merge sort. Left: the NS diagram. Right: a flowchart of the same logic, at the same scale.*

%% Medium에는 merge-sort-pair.png %%

> [!quote]- 대역
> 병합 정렬. 왼쪽: NS 다이어그램. 오른쪽: 같은 로직의 플로차트, 같은 축척. 이 NS 다이어그램을 AriadneNSD 편집기에서 열기 · .ns.svg 파일 받기

**Dijkstra's shortest path**

![Dijkstra's shortest path: NS diagram](dijkstra.ns.svg)

[Open this NS diagram in the AriadneNSD editor](https://ariadnensd.com/#ns1.d.hZTNbtswEIRfZbEnGWUDO3b_hLrHAkWBXnIUdKDNtcVGImmSkmMYuvbcZ-yTtKQcS6gS-SYQnG92OAudUfGKMEUhfz46b_mdcneu2SPDSgsqMT3jTtuKe0yRW8mForfKCWTYkHVSK0yXDB15L9Xeheuenvx3qQSmaEouFTL0BXUmtON16ZFhQVw8-FMZTr30JSHDUm95PCCFLUMh-d7yymGanVEGnFhclMHmsbOoyBc6jBNsBzmSveWmYOBmgbXR4tRzNoFz0Rurt-TcEOA8rOHcpPDtx1fYaQsNSAWR12LLniH3NyCZy2EN84FiOaEwB1hDlszDxPlAs-o1x0LGd7oqcBTs3dRMDGpYQ0HcGG0Sc5gNbN73QrkbaOALxCx1jgxPFAuOCrsYu3_oIfQkfY_ZauWlqgnbvGWodE-5H1M-TmQIgH7oT6--TWyNwfFaXBfg_zWYv5K6Swxv4Aifu_zNKP_yBd6tvcqasBID_KCBxdQ-GUtNJ66HkqmFij3XrkjMgUFycWfQzGbjFlYvZFndqiEPmOv1qc2z5GurYm4GIUrQ5wwbScfuB1MKEphmOUNtSD1_b7gSDlNva2JoydWlfzhVG13-c_zz6ze2bfsX) · [Download the .ns.svg file](https://ariadnensd.com/gallery/files/dijkstra.en.ns.svg)

![Dijkstra's shortest path: flowchart|497](dijkstra-flowchart.png)

*Dijkstra's shortest path, drawn both ways.*

%% Medium에는 dijkstra-pair.png %%

> [!quote]- 대역
> 다익스트라 최단 경로를 두 방식으로. 이 NS 다이어그램을 AriadneNSD 편집기에서 열기 · .ns.svg 파일 받기

**A vending machine**

![Vending machine: NS diagram](vending-machine.ns.svg)

[Open this NS diagram in the AriadneNSD editor](https://ariadnensd.com/#ns1.d.jZbPbtNAEMZfZTVC4uJWiUNpsQSogMoBxIEicYAe1t5JdhV71todJ0RVrki98RDwYn0StJukdmvX6i2xMr_5983nXAPJCiGDFZIytDiqZKEN4TH5Y79aQAKVVVhCdg1z6yrJkIF0RirCI_IKElih88YSZLMEPDIbWvjwc8Zf_MmQggzqUhqCBFhjzKVwLpuSIQGNUl3ypgxP2XCJkEBpCxkfIME2AWXkwsnKQ_bjGkzAqek-MqRZ7lLgCikAQ1bI4LtGElIU1pAwXhjy6BhV4OVWbVpWHlh7Ru1sgd63lAtDStiGxVqbQu9pLIyHbXKIT9t4M29Dz4sCa0YVg95CAhuMU4lBLiR9UMdspI5zpQRrjKznXqxk2aBgG5_lspRUYKeiFyOkS23X3TBhKX5Vxtel3HQoJy2lkGUZENItkDszj4uCuw2FzczChKULCgBIwKEPe84AtlfbBMi2I0j7I3g5VjhSOwORy2J5GIBDbhwJX1oOWUKig07Sp-pEOUNLkTfMNuqlduj9oFxOu2Px2JLea-uRdiQIM-gq1oXtljIPhwTv7XyO2G__bKT92pkCxWvxbHqcTqDTo3vRIX90iCQYZR_-6mnwyX34SQf-XTK6Png6eQp5cnwWyVcJWNbo1sZjq4WXA9ixu3yHWHekOk3HhMO2jrpofz4bPtnDSdze_BOx8N7Zng7UOXZtH4yvkTzuTiwqo1PGyVjVTc5OFhwjd1OcO1s9cvHTzuWstSmx39QbMRko_nSkhI9mhaLQkhYo1oZ1zF0GD_Acr7BbwJh2O71Ivu9h_Z6uOtAxzX5Fj3zfuh46zFm_4XRMrNEbf8IXywLJNgstKku4-QkPbWXWt5UKWVvVsj6bhWbR1O3mvdjYRhSSRN5sBowlnT66wwvrBMpC7w1qoK1HXkI74dze_L2ze0lKGBKebbHsyfvVAHnstbRrMq5vV1hvBdMB0aVjF_MtWHlLFHY-308_esfK4Hr3V6RUqCD7EfykRjp8ziUpDxm7Bg8vn8tNldvgX7e__8B2u_0P)

![Vending machine: flowchart|768](vending-machine-flowchart.png)

*A vending machine: two event handlers and one method. Not a single arrow in the NS diagram; 41 in the flowchart.*

%% Medium에는 vending-machine-ns-medium.png와 vending-machine-flowchart-medium.png를 위아래로 둘(2026-12-14 나눔). 처음 올린 vending-machine-pair.png는 Medium이 폭 1400px까지만 보내 글자가 너무 작았다 %%

> [!quote]- 대역
> 자판기: 이벤트 핸들러 둘과 메서드 하나. NS 다이어그램에는 화살표가 하나도 없고, 플로차트에는 41개. 이 NS 다이어그램을 AriadneNSD 편집기에서 열기

## "Fine for teaching, useless in practice"?

> [!quote]- 대역
> "교육용으로는 좋지만 실무에는 쓸모없다"?

A common view holds that NS diagrams are good for simple things, which makes them a fine teaching aid but too limited for real work. Let me offer some experience to the contrary.

> [!quote]- 대역
> NS 다이어그램은 간단한 것에 어울려서 교육용으로는 좋지만 실무에 쓰기에는 모자라다는 말이 흔합니다. 그 반대의 경험을 말씀드리겠습니다.

More than twenty years ago, I inherited the nightly batch jobs of a retirement-pension system. There were about fifty of them. Around ten ran past 5,000 lines; the largest came close to 8,000.

> [!quote]- 대역
> 20여 년 전, 퇴직연금 시스템의 야간 배치를 넘겨받았습니다. 50개쯤 됐습니다. 열 개쯤은 5,000줄이 넘었고, 가장 큰 것은 8,000줄 가까이 됐습니다.

To some of you, 8,000 lines may sound unremarkable, the kind of program you meet every other week. For me it was brutal to read, and the reason was nesting. Loops inside loops, ifs inside ifs, more loops inside those ifs. A few levels down, I would lose track of which condition, inside which loop, I was actually in. I was lost in the code.

> [!quote]- 대역
> 어떤 분께는 8,000줄이 별것 아닌, 흔히 만나는 크기로 들릴 수 있습니다. 저에게는 읽기가 고통스러웠고, 까닭은 중첩이었습니다. 반복 안의 반복, if 안의 if, 그 if 안에 또 반복. 몇 단계를 내려가면 지금 어느 반복 안의 어느 조건에 있는지 놓치곤 했습니다. 코드 속에서 길을 잃은 것입니다.

The original developer had written the program specifications conscientiously, in a kind of natural-language pseudocode: the detailed logic stripped away, the flow laid out top-down in broad strokes. Read on its own, the spec was easy to follow, and I came away believing I understood the program. But set beside the actual code, the two turned out to be written at very different levels of detail, and I found it surprisingly hard to see which part of the code any given line of the spec referred to.

> [!quote]- 대역
> 원래 개발자는 프로그램 사양서를 성실하게 써 두었습니다. 자연어로 쓴 의사코드 같은 것이었습니다. 세부 로직은 덜어 내고, 흐름을 위에서부터 큰 단위로 적었습니다. 사양서만 읽을 때는 따라가기 쉬웠고, 프로그램을 이해했다고 믿었습니다. 그런데 실제 코드와 나란히 놓고 보니 둘은 구체화 수준이 아주 달랐고, 사양서의 어느 한 줄이 코드의 어디를 가리키는지 알아보기가 뜻밖에 어려웠습니다.

So I decided I needed to *see* the logic. My first instinct was a flowchart, and it was hopeless. It would have needed an enormous canvas, and even finished, it would never have fit into a single glance. Having lost my way in the code, I would only have lost it again among the arrows.

> [!quote]- 대역
> 그래서 로직을 눈으로 봐야겠다고 생각했습니다. 처음 떠올린 것은 플로차트였는데, 가망이 없었습니다. 엄청나게 큰 캔버스가 필요했을 것이고, 다 그렸더라도 한눈에 들어오지 않았을 겁니다. 코드에서 잃은 길을 화살표 사이에서 다시 잃었을 겁니다.

That was when I found easyCODE, a commercial tool for drawing NS diagrams. I used it to turn the 8,000-line program into an NS diagram and printed it out. It took four A4 sheets taped together, but for the first time I could see the whole program at once. The deep nesting became boxes within boxes, so which condition sat inside which loop was visible in the shape itself. That is how I came to understand one batch program after another, each thousands of lines long.

> [!quote]- 대역
> 그때 NS 다이어그램을 그리는 상용 도구 easyCODE를 만났습니다. 그것으로 8,000줄짜리 프로그램을 NS 다이어그램으로 바꾸고 인쇄했습니다. A4 네 장을 테이프로 이어 붙여야 했지만, 처음으로 프로그램 전체를 한 번에 볼 수 있었습니다. 깊은 중첩이 상자 안의 상자가 되어, 어느 조건이 어느 반복 안에 있는지가 모양 그 자체로 보였습니다. 그렇게 수천 줄짜리 배치를 하나씩 이해해 나갔습니다.

And I didn't stop at understanding. Once I could see the absurdly deep nesting laid out in front of me, **the ways to untangle it** became obvious too.

> [!quote]- 대역
> 이해하는 데서 그치지 않았습니다. 어이없을 만큼 깊은 중첩이 눈앞에 펼쳐지자, **그것을 풀 방법도** 뻔히 보였습니다.

Some of you may be thinking that a program like that should simply have been rewritten: broken into small functions, moved onto a modern architecture, wrapped in tests. Perhaps it should. But a rewrite doesn't let you skip the old code; it obliges you to understand it first. Every business rule buried in those nested loops has to be found and carried over, or the new system will quietly get someone's pension wrong. Before you can rewrite 8,000 lines, you have to read them, and for that you need a way to see them.

> [!quote]- 대역
> 어떤 분은 그런 프로그램이라면 차라리 다시 짜야 했다고 생각하실 수도 있습니다. 작은 함수로 나누고, 요즘의 아키텍처에 올리고, 테스트로 감싸서요. 그래야 했을지도 모릅니다. 하지만 다시 짠다고 옛 코드를 건너뛸 수 있는 것은 아닙니다. 오히려 먼저 이해해야 합니다. 중첩된 반복 속에 묻힌 업무 규칙을 하나하나 찾아 옮기지 않으면, 새 시스템이 누군가의 연금을 조용히 틀리게 계산합니다. 8,000줄을 다시 짜려면 먼저 그 8,000줄을 읽어야 하고, 읽으려면 그것을 볼 방법이 필요합니다.

So here is my point. NS diagrams are not merely a classroom device; they earn their keep in real work. If they were useless in practice, flowcharts would be too, since the two say the same things. In fact, NS diagrams are the more useful of the two, and the larger and more tangled the logic, the more they pay off.

> [!quote]- 대역
> 그래서 제 요점은 이렇습니다. NS 다이어그램은 교실의 도구에 그치지 않고 실무에서 제 몫을 합니다. 실무에서 쓸모없다면 같은 것을 말하는 플로차트도 쓸모없을 겁니다. 사실은 NS 다이어그램이 둘 가운데 더 쓸모 있고, 로직이 크고 얽힐수록 더 큰 보답을 줍니다.

## The catch, and a remedy

> [!quote]- 대역
> 걸림돌, 그리고 해결책

The catch is that NS diagrams are hard to draw by hand. With pencil and paper, even a small algorithm means drawing, erasing and redrawing. You need a tool.

> [!quote]- 대역
> 걸림돌은 NS 다이어그램을 손으로 그리기 어렵다는 것입니다. 종이와 연필로는 작은 알고리즘 하나에도 그리고, 지우고, 다시 그려야 합니다. 도구가 필요합니다.

Commercial tools like easyCODE exist, but today there is also a free, open-source option: AriadneNSD. It runs in the browser with no install and no sign-up, and you can insert, move and wrap blocks from the keyboard alone. The `.ns.svg` files it saves are ordinary images that display anywhere, in documents, wikis or on GitHub, yet they open again in the editor, fully editable.

> [!quote]- 대역
> easyCODE 같은 상용 도구도 있지만, 이제는 무료 오픈 소스인 AriadneNSD도 있습니다. 설치도 가입도 없이 브라우저에서 돌아가고, 키보드만으로 블록을 넣고 옮기고 감쌀 수 있습니다. 저장한 `.ns.svg` 파일은 문서 · 위키 · GitHub 어디서나 보이는 보통의 그림이면서, 편집기에서 다시 열면 그대로 고칠 수 있습니다.

Every NS diagram in this article was made with AriadneNSD. Under each one you'll find a share link; click it and the diagram opens in the web editor, ready for you to change. Go ahead and move a block or two. It's the quickest way to feel the difference for yourself.

> [!quote]- 대역
> 이 글의 NS 다이어그램은 모두 AriadneNSD로 만들었습니다. 그림마다 공유 링크가 있고, 누르면 웹 편집기에 그 다이어그램이 열려 바로 고칠 수 있습니다. 블록 한두 개를 옮겨 보세요. 차이를 직접 느끼는 가장 빠른 길입니다.

- AriadneNSD: https://ariadnensd.com/
- Algorithm gallery: https://ariadnensd.com/gallery/
- Source code: https://github.com/reddiana/AriadneNSD

> [!quote]- 대역
> AriadneNSD · 알고리즘 갤러리 · 소스 코드

## Closing thoughts

> [!quote]- 대역
> 맺으며

In Greek myth, the princess Ariadne gave Theseus a ball of thread before he entered the Labyrinth. He tied one end at the entrance, unwound it as he made his way in, and after slaying the Minotaur, followed it back out. Ever since, "Ariadne's thread" has stood for whatever leads us through a maze, and it is where AriadneNSD takes its name.

> [!quote]- 대역
> 그리스 신화에서 공주 아리아드네는 미궁에 들어가는 테세우스에게 실타래를 건넸습니다. 테세우스는 입구에 실 끝을 묶고 풀면서 들어갔고, 미노타우로스를 쓰러뜨린 뒤 그 실을 따라 나왔습니다. 그때부터 "아리아드네의 실"은 미궁을 지나게 해 주는 것을 뜻하게 되었고, AriadneNSD의 이름도 여기서 왔습니다.

Deeply nested code is a labyrinth of its own. A flowchart tries to map every corridor with arrows; an NS diagram simply shows you how the rooms sit one inside another. Twenty-odd years ago, my thread was four sheets of A4 taped together, and it led me out of 8,000 lines I could not otherwise have followed.

> [!quote]- 대역
> 깊이 중첩된 코드는 그 자체로 하나의 미궁입니다. 플로차트는 모든 통로를 화살표로 그려 내려 하고, NS 다이어그램은 방이 어떻게 서로의 안에 들어 있는지를 그대로 보여 줍니다. 20여 년 전 제게는 테이프로 이어 붙인 A4 네 장이 그 실이었고, 그 실 덕에 달리는 따라갈 수 없었던 8,000줄을 빠져나왔습니다.

So the next time you face code that won't fit in your head, or need to explain an algorithm in a document without surrendering a whole page to it, I hope you'll give NS diagrams a second look. They were never meant only for the classroom.

> [!quote]- 대역
> 그러니 다음에 머릿속에 다 담기지 않는 코드를 만나거나, 문서에서 한 페이지를 통째로 내주지 않고 알고리즘을 설명해야 할 때, NS 다이어그램을 다시 한번 떠올려 주시면 좋겠습니다. NS 다이어그램은 처음부터 교실만을 위한 것이 아니었습니다.

I'd also love to hear from you. How do you find your way through deeply nested code, and have NS diagrams, or flowcharts, ever helped? Let me know in the comments.

> [!quote]- 대역
> 여러분의 이야기도 듣고 싶습니다. 깊이 중첩된 코드에서 어떻게 길을 찾으시나요? NS 다이어그램이나 플로차트가 도움이 된 적이 있나요? 댓글로 알려 주세요.

## P.S. The difference at scale

> [!quote]- 대역
> 덧붙임: 큰 규모에서의 차이

If you'd like to see how the gap grows, here is the Raft consensus algorithm drawn both ways, again at the same scale. The ten NS diagrams contain no arrows at all; the ten flowcharts contain 116.

> [!quote]- 대역
> 차이가 어떻게 커지는지 보고 싶으시면, 분산 합의 알고리즘 Raft를 역시 같은 축척으로 두 방식으로 그린 그림이 있습니다. NS 다이어그램 10개에는 화살표가 하나도 없고, 플로차트 10개에는 116개가 있습니다.

![Raft consensus: NS diagram](raft.ns.svg)

[Open these NS diagrams in the AriadneNSD editor](https://ariadnensd.com/#ns1.d.tVlNb-M2EP0rBC9JUHURS_5IjO0WafcStNgWm6I9rHNgxLHNXYp0SdqJsfC15_7G_pJ2KNmSLYp2UuSWGOYjhzNv3uP4K1WsADqmhk3dG2Xf2NWMJrTQHCQdf6VTbQrm6JgyIxhX8K2ynCZ0BcYKreg4S6gF54SaWfy6gyf3k1CcjulCMqFoQt0c_AYcpmwpHU3oHBi_c2uJnzrhJNCESp0z_wEoukkoF2xmWGHp-NNXKhCO96qVuM2XcgtYgUJA3JWO6R9zUMTNgYCE3AmtiBMFGGKWyhK9dAj8oPm6Bn1A0ApMTGukm4LceiQJjIP5niZ0DT5Av8zgsgOktEZaGJ2DtTUc3dxvEqp0DZC2AbIIwA-Q6wIIIzlTXHDmgG6S7cJ-ZOGtyg0wCz4YB6YgD2uiVXP5ILL8d-2ATLUhxdqCnE7U-Uo7sOQ70rtoQAwjEB_BggtlxWnCiGGK68J_0sAbRfDuQHHCCJ6DGPhzCdYhFKzArMkCwEzUOQaaEKE4PBGmeBm4npJiTSSzjoByZn2BWcHEbAssPa3ADvZmxogV2EBtXYVr6-P20Hiod3gm_KtVYlm7Qq5rwJxJiZDMzMA1DuxpRHf88by5xLMxgwSlNKEGLNIwVJX99p69yyN1XWet10GmvYDfdgY8CGweI9VHWMj1mBj4DLkD3o5mGADMwkf8oJ3PKidrcERgFxHWHzOZKG0IkwYYX1ffQUL4L-zY2ApmFNi7H9771np27LDOLJF6RpglywVWNn6G_xVCtfe5CuwTI_QHLF03Z47cdgbTIGLvJcxuro8xuUqgZ9PMMBVM4nUgwKvnVUUL09f0Iej1s0GbvSN7Zu9YyHWkc6SXXUzCdUcaRy8kTr3Xbh29gKKlaTiMOyekbIpZ4rt0eTkT5fUG9ljYDjLQHtOYgt5wjrqHhMKK9TLWKNS0g5zvG18nBfuCGlywz9oIt24fKtA_0xgbK1mvjUbzRDHq3YEjwPK5F7wzSxQ8uVLvJsrpnc6VCvgN6TVxRy8qhavTKyHQyNMYZcMcDXTvNMbRACn7pzvGOTDjHoC545Yx6yDnUc8Y0ITsZbx8RjICApEds6rNOxyc2thyKUC5E2xR1qHBR-8vIAVZzPveLBboFb246qLwRrCks9SziWKWMKLgsXSDaA937aZBl2zwyhlKA2KUxbj_G0hZBlXeeH1lZ5Ywzg1--yCLw1OziM4D1UnkzAv6Cekc_S_XlwbUKjtB4KdMyKWBiTp_FG6-hb8I3G_oqXX9HGteWUAsTxaxfGlAkvqXr627aUBz-r2TPXs_7rCPGrx-B5kr3VwYWAm9tCXHzuzhm6xgLvfJk3rWvtCAkPRjhH8PEhwgHG4nwJKpwcflHMhUGOtIrtVUitwRrZoxxCS60US2vQKB60bSBBqGL-PnLTuxDYmtLL8LO_o0IHz9qI1mwvqgm-j4CC6PaAsmJZiyvzU6xf63MSN7rqH5vO9fvaiKr08v4oA09o-KfT3BiL1Rq35hl3leNcaDvQMKOYgRaL8BBWzH6OXNNv4sGHT46ZOeBWlAPgfZa7enLKBugw6vfVemqD0JCUjEIMbZkhG-_5T2uGwzde-p7XJzDtbB3ltLmAqYBDIHyXGcVr8IJkppVzGrGia0owno0eA4v7cuZtc-yuGAcM0IXpunWUDiBieY8gOUgGQNYxT-WT_ivLDOZ52_apw5Ued4MZZYdERsxoQizFVd-8nV9v4iwNerNl8LcHPND4aOVcPfnzYGaDpsdI_HufDj7R3xhcQnJK7E40qY-uml9fg6cC8xff5V5F9Ked7KnZ_lMLedg3r5E27vwipZAMVLX6PwVYwL2d4t1bPd2Ku6GsZ2uMbdJHZnA_blP5mo6uTJXm37JDUSdH08QTcLbIE18w502jocohUsnws_-25dc78zZWyxkAJ4dfS3ewcN5CvWl_aG8fu4ran8MPYEKKP1md4aq4MXzmHAO9gOt37s8ZUFvNjwqE3fnqZ6qXinjv9XLabdGQLeZ3hCf2nUip_tHWOzgwXh-lHh-aZaSuwvgaoYdbz0f3FzMMQKjrPaY2P8gLUZRe3F1s554OoC9eGOzR9LYi3iRwkMf70p5467WW8J0br-gBUaxei_b8NGMW---wWrvu_7zX1CVwIey98ZJQdOx5_uE6oXoLZ_PzDFLR07s4StNN2tiwct_9vxn7_-ppvN5l8) · [Download the .ns.svg file](https://ariadnensd.com/gallery/files/raft.en.ns.svg)

![Raft consensus: flowchart|1340](raft-flowchart.png)

*Raft consensus. Left: ten NS diagrams. Right: the same ten as flowcharts. Open the [full-size image](https://raw.githubusercontent.com/reddiana/AriadneNSD/main/diary/assets/2026-12-13-medium-flowchart/raft-pair.png) to read them.*

%% Medium에는 raft-pair-overview.png, 캡션의 "full-size image"에 원본 https://raw.githubusercontent.com/reddiana/AriadneNSD/main/diary/assets/2026-12-13-medium-flowchart/raft-pair.png 링크(2026-12-14 더함). overview는 폭 1400px라 확대해도 글자를 읽을 수 없다 %%

> [!quote]- 대역
> Raft 합의. 왼쪽: NS 다이어그램 10개. 오른쪽: 같은 10개를 플로차트로. 읽으려면 원래 크기의 그림을 여세요. 이 NS 다이어그램들을 AriadneNSD 편집기에서 열기 · .ns.svg 파일 받기
