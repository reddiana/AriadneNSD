// What Help › What's New in This Version says, in each screen language. Not in the first download
// (ADR-0061): only the modal reads it. The first line is a sentence that starts with the web's
// version (T-1161); the lines that start with "- " are a list.

import type { Locale } from '@ariadne-nsd/core';

export const whatsNewBody: Readonly<Record<Locale, string>> = {
  en:
    '0.13.24 marks headers that have the same name and shows a warning about them. Which names clash follows the block text language: in plain text, Java and C++, Methods may share a name when they receive different things. The field for a branch label or a header no longer covers the text next to it, and menus stay inside a small window. Since 0.13.22, messages also appear at the top right of the canvas. A warning, such as a failed save, stays until you close it or the problem is solved, and no other message replaces it. Since 0.13.20, opening a document again, undoing or renaming before its save ended no longer leaves the screen and the saved document different. Since 0.13.16 you can clear what the app keeps in this browser, for shared computers, and the app says why a document that is too large or not valid does not open instead of hanging.\n' +
    '- New in the File menu: Clear Data in This Browser… removes what you tick: recent files, backups of work that is not saved, preferences, and documents saved in this browser\n' +
    '- New at the end of Recent Files: Clear Recent Files\n' +
    '- A share link or pasted JSON that is too large to draw is not opened, and the app says so\n' +
    '- A document with blocks nested more than 200 deep, or with an id, width or position that is too large, is not opened, and the app says why\n' +
    '- A document with too many opened calls opens with all of them closed',
  ko:
    '0.13.24부터 이름이 같은 헤더에 "이름 중복" 표시가 붙고 경고가 뜹니다. 이름이 중복되는 기준은 블록 텍스트의 언어를 따라서, 일반 텍스트 · Java · C++에서는 받는 것이 다르면 같은 이름의 Method를 함께 둘 수 있습니다. 분기 라벨과 헤더를 편집할 때 입력 칸이 옆의 글자를 가리지 않고, 작은 창에서도 메뉴가 창 안에 놓입니다. 0.13.22부터 알림이 캔버스의 오른쪽 위에도 뜹니다. 저장하지 못했을 때 같은 경고는 닫거나 문제가 풀릴 때까지 남고, 다른 알림이 와도 지워지지 않습니다. 0.13.20부터 저장이 끝나기 전에 같은 문서를 다시 열거나 실행 취소하거나 이름을 바꿔도 화면과 저장된 문서가 어긋나지 않습니다. 0.13.16부터 함께 쓰는 PC에서 앱이 브라우저에 남긴 것을 지울 수 있고, 너무 크거나 잘못된 문서를 열 때 멈추지 않고 이유를 알립니다.\n' +
    '- 파일 메뉴에 "이 브라우저에 남은 것 지우기…"를 더함: 최근 파일, 저장하지 않은 작업의 백업, 환경 설정, 이 브라우저에 저장한 문서 가운데 골라 지움\n' +
    '- 최근 파일의 맨 아래에 "최근 파일 목록 지우기"를 더함\n' +
    '- 공유 링크나 붙여넣은 JSON이 그리기에 너무 크면 열지 않고 이유를 알림\n' +
    '- 블록이 200겹 넘게 중첩되었거나 번호 · 폭 · 위치가 너무 큰 문서는 열지 않고 이유를 알림\n' +
    '- 펴 보인 호출이 너무 많은 문서는 모두 접은 채로 엶',
  de:
    '0.13.24 markiert Köpfe mit demselben Namen und zeigt eine Warnung dazu. Welche Namen als gleich gelten, richtet sich nach der Sprache des Blocktexts: Bei „Nur Text“, Java und C++ dürfen Methoden denselben Namen haben, wenn sie Unterschiedliches empfangen. Das Eingabefeld für eine Zweigbeschriftung oder einen Kopf verdeckt den Text daneben nicht mehr, und Menüs bleiben auch in einem kleinen Fenster sichtbar. Seit 0.13.22 erscheinen Meldungen auch oben rechts auf der Zeichenfläche. Eine Warnung, etwa wenn das Speichern fehlschlägt, bleibt stehen, bis Sie sie schließen oder das Problem gelöst ist, und keine andere Meldung ersetzt sie. Seit 0.13.20 stimmen Bildschirm und gespeichertes Dokument auch dann überein, wenn ein Dokument vor dem Ende des Speicherns erneut geöffnet, umbenannt oder etwas rückgängig gemacht wird. Seit 0.13.16 löscht die App auf Wunsch, was sie in diesem Browser aufbewahrt, etwa an gemeinsam genutzten Computern. Zu große oder ungültige Dokumente bringen sie nicht mehr zum Stillstand; sie nennt den Grund.\n' +
    '- Neu im Menü „Datei“: „Daten in diesem Browser löschen…“ löscht, was Sie ankreuzen: zuletzt verwendete Dateien, Sicherungen nicht gespeicherter Arbeit, Einstellungen und in diesem Browser gespeicherte Dokumente\n' +
    '- Neu am Ende von „Zuletzt verwendete Dateien“: „Liste der zuletzt verwendeten Dateien leeren“\n' +
    '- Ein Freigabelink oder eingefügtes JSON, das zum Zeichnen zu groß ist, wird nicht geöffnet, und die App nennt den Grund\n' +
    '- Ein Dokument mit mehr als 200 verschachtelten Ebenen oder mit einer zu großen Nummer, Breite oder Position wird nicht geöffnet, und die App nennt den Grund\n' +
    '- Ein Dokument mit zu vielen aufgeklappten Aufrufen öffnet sich mit allen zugeklappt',
};
