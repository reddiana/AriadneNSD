// What Help › What's New in This Version says, in each screen language. Not in the first download
// (ADR-0061): only the modal reads it. The first line is a sentence that starts with the web's
// version (T-1161); the lines that start with "- " are a list.

import type { Locale } from '@ariadne-nsd/core';

export const whatsNewBody: Readonly<Record<Locale, string>> = {
  en:
    '0.14.2 shows a comment in full beside its balloon at the edge of the window too. 0.14.0 added comments: every block and every diagram can carry a note, drawn at its top in green behind the comment mark of the block text language (`//` or `#`). A German drawing can now write "wahr" · "falsch" on If branches instead of "ja" · "nein": Document Settings › Labels of If branches. Headers that have the same name are marked, with a warning. Since 0.13.22, messages also appear at the top right of the canvas, and a warning stays until you close it or the problem is solved.\n' +
    "- Edit a comment with Edit Comment in the Edit menu or the context menu, with `gc` or Shift+F2, or with Tab from the text. A line starting with `//` typed at the top of a block's text also becomes its comment\n" +
    '- Show Comments in the View menu hides them; a small balloon then marks what has one\n' +
    '- Documents and share links from older versions open as before. A document saved now does not open in an older version of the app\n' +
    '- Which header names clash follows the block text language: in plain text, Java and C++, Methods may share a name when they receive different things\n' +
    '- The field for a branch label or a header no longer covers the text next to it, and menus stay inside a small window\n' +
    '- The guide for AI assistants now keeps them from cutting off the share links they make\n' +
    '- A new document is named in the current screen language\n' +
    '- After undo or redo, a block inside a folded part is no longer left selected out of sight',
  ko:
    '0.14.2부터 주석 보기를 껐을 때 창의 끝에 있는 말풍선의 주석도 눌리지 않고 보입니다. 0.14.0부터 블록과 다이어그램마다 주석을 달 수 있습니다. 주석은 맨 위에 초록 글자로 보이고, 앞에 블록 텍스트의 언어에 맞는 주석 기호(`//` 또는 `#`)가 붙습니다. 독일어 문서에서는 문서 설정의 "If 분기 라벨"로 "ja" · "nein" 대신 "wahr" · "falsch"를 적을 수 있고, 이름이 같은 헤더에는 "이름 중복" 표시와 경고가 뜹니다. 0.13.22부터 알림이 캔버스의 오른쪽 위에도 뜨고, 경고는 닫거나 문제가 풀릴 때까지 남습니다.\n' +
    '- 편집 메뉴나 컨텍스트 메뉴의 "주석 편집", `gc`나 Shift+F2, 텍스트를 편집하다가 Tab으로 적음. 블록 텍스트의 맨 위에 `//`로 시작하는 줄을 적어도 주석이 됨\n' +
    '- 보기 메뉴의 "주석 보기"를 끄면 숨기고, 주석이 있는 자리에 작은 말풍선을 보임\n' +
    '- 이전 버전의 문서와 공유 링크는 그대로 열림. 지금 저장한 문서는 이전 버전의 앱에서 열리지 않음\n' +
    '- 이름이 중복되는 기준은 블록 텍스트의 언어를 따름: 일반 텍스트 · Java · C++에서는 받는 것이 다르면 같은 이름의 Method를 함께 둘 수 있음\n' +
    '- 분기 라벨과 헤더를 편집할 때 입력 칸이 옆의 글자를 가리지 않고, 작은 창에서도 메뉴가 창 안에 놓임\n' +
    '- AI가 만든 공유 링크가 중간에 잘리지 않도록 AI용 안내서를 고침\n' +
    '- 새 문서의 파일 이름은 지금의 화면 언어를 따름\n' +
    '- 실행 취소 · 다시 하기 뒤에 접힌 것 속의 블록이 보이지 않게 선택된 채 남지 않음',
  de:
    '0.14.2 zeigt einen Kommentar neben seiner Sprechblase auch am Rand des Fensters in voller Breite. 0.14.0 brachte Kommentare: Jeder Block und jedes Diagramm kann einen haben. Er steht oben in grüner Schrift hinter dem Kommentarzeichen der Sprache des Blocktexts (`//` oder `#`). Eine deutsche Zeichnung kann an If-Zweigen jetzt „wahr“ · „falsch“ statt „ja“ · „nein“ schreiben: Dokumenteinstellungen › Beschriftung der If-Zweige. Köpfe mit demselben Namen werden markiert und mit einer Warnung gemeldet. Seit 0.13.22 erscheinen Meldungen auch oben rechts auf der Zeichenfläche, und eine Warnung bleibt stehen, bis Sie sie schließen oder das Problem gelöst ist.\n' +
    '- Bearbeiten: „Kommentar bearbeiten“ im Menü „Bearbeiten“ oder im Kontextmenü, `gc` oder Umschalt+F2, oder Tab beim Bearbeiten des Texts. Auch eine Zeile, die oben im Blocktext mit `//` beginnt, wird zum Kommentar\n' +
    '- „Kommentare anzeigen“ im Menü „Ansicht“ blendet sie aus; eine kleine Sprechblase zeigt dann, wo es einen gibt\n' +
    '- Dokumente und Freigabelinks älterer Versionen öffnen sich wie bisher. Ein jetzt gespeichertes Dokument öffnet sich nicht in einer älteren Version der App\n' +
    '- Welche Namen als gleich gelten, richtet sich nach der Sprache des Blocktexts: Bei „Nur Text“, Java und C++ dürfen Methoden denselben Namen haben, wenn sie Unterschiedliches empfangen\n' +
    '- Das Eingabefeld für eine Zweigbeschriftung oder einen Kopf verdeckt den Text daneben nicht mehr, und Menüs bleiben auch in einem kleinen Fenster sichtbar\n' +
    '- Die Anleitung für KI-Assistenten sorgt jetzt dafür, dass sie ihre Freigabelinks nicht abschneiden\n' +
    '- Ein neues Dokument wird in der aktuellen Oberflächensprache benannt\n' +
    '- Nach Rückgängig oder Wiederholen bleibt kein Block in einem zugeklappten Teil unsichtbar ausgewählt',
};
