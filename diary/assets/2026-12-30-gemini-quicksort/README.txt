Gemini로 해 본 시험 (2026-12-30, 메인테이너, 안내서는 고치기 전의 공개판)

요청문(사용법의 것 그대로): "https://ariadnensd.com/llms.txt 를 읽고, 퀵소트를 NS 차트로 그려 공유 링크와 모델 JSON을 주세요."
환경: 메인테이너의 말로 "Gemini 데스크톱에서 Neon". 공유 페이지의 표시는 "사용 모드: 심층 분석".
대화: https://share.gemini.google/D7mwXz7TH32r

- 안내서를 읽고, Python으로 압축한 d 링크를 만들고 되읽어 확인까지 했다(link.txt, 706자).
- 링크 글자는 온전하다. 풀면 envelope.json이고, 사이트에서 열린다.
- 메인테이너가 답의 링크를 누르면 https://www.google.com/search?q=https://ariadnensd.com/%23ns1.d.… 로 가서 "일치하는 검색결과가 없습니다"가 뜬다. 2026-11-10과 같은 일이다.
- 공유 페이지(gemini.google.com/share/…)에서 같은 링크를 누르면 감싸지 않고 바로 열린다. 까닭은 아직 모른다.
- 답은 링크가 열리지 않으면 모델 JSON을 붙여넣으라고만 했다. 코드 블록의 링크를 복사해 주소창에 넣으라는 말은 없었다(안내서에도 없다).
