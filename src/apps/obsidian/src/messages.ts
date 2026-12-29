// The plugin's own words in Obsidian (menus, commands, notices), in the screen languages of the
// editor (R-NFR-04). The editor's words come from the editor's catalog.
import type { Locale } from '@ariadne-nsd/core';

const english = {
  insertNew: 'Insert new NS diagram',
  edit: 'Edit NS diagram',
  newDiagram: 'New NS diagram',
  createFailed: 'AriadneNSD: could not create the diagram file.',
  insertFailed: 'AriadneNSD: could not insert the diagram into the note.',
  saveFailed: 'AriadneNSD: could not save {name}.',
  changedOutside:
    'AriadneNSD: {name} changed outside this tab while you were editing. Saving here will replace that change.',
  saveAsTitle: 'Save As',
  saveAsName: 'File name:',
  nameTaken: 'Not saved: {name} already exists. Choose another name.',
  examplePlace:
    '{name} already has a drawing. Where should “{example}” open? Replacing removes the current drawing.',
  exampleReplace: 'Replace This Drawing',
  exampleNewFile: 'Open as New File',
  settingsIntro:
    'These settings apply to every NS diagram tab. Document settings (drawing theme, header style …) are under Document Settings… in the menu of each tab.',
} as const;

export type ShellMessageKey = keyof typeof english;

const catalogs: Readonly<Record<Locale, Readonly<Record<ShellMessageKey, string>>>> = {
  en: english,
  ko: {
    insertNew: '새 NS 다이어그램 삽입',
    edit: 'NS 다이어그램 편집',
    newDiagram: '새 NS 다이어그램',
    createFailed: 'AriadneNSD: 다이어그램 파일을 만들지 못했습니다.',
    insertFailed: 'AriadneNSD: 노트에 다이어그램을 넣지 못했습니다.',
    saveFailed: 'AriadneNSD: {name}을(를) 저장하지 못했습니다.',
    changedOutside:
      'AriadneNSD: 편집하는 동안 {name}이(가) 이 탭 밖에서 바뀌었습니다. 여기서 저장하면 그 변경을 덮어씁니다.',
    saveAsTitle: '다른 이름으로 저장',
    saveAsName: '파일 이름:',
    nameTaken: '저장하지 않았습니다. 같은 이름의 파일이 이미 있습니다: {name}',
    examplePlace:
      '{name}에 그린 것이 있습니다. "{example}"을(를) 어디에 열까요? 바꾸면 지금 그림은 없어집니다.',
    exampleReplace: '이 그림 바꾸기',
    exampleNewFile: '새 파일로 열기',
    settingsIntro:
      '모든 NS 다이어그램 탭에 듣는 설정입니다. 문서 설정(그림 테마, 머리 모양 …)은 각 탭 메뉴의 문서 설정…에 있습니다.',
  },
  de: {
    insertNew: 'Neues NS-Diagramm einfügen',
    edit: 'NS-Diagramm bearbeiten',
    newDiagram: 'Neues NS-Diagramm',
    createFailed: 'AriadneNSD: Die Diagrammdatei konnte nicht erstellt werden.',
    insertFailed: 'AriadneNSD: Das Diagramm konnte nicht in die Notiz eingefügt werden.',
    saveFailed: 'AriadneNSD: {name} konnte nicht gespeichert werden.',
    changedOutside:
      'AriadneNSD: {name} wurde außerhalb dieses Tabs geändert, während du bearbeitet hast. Speichern hier überschreibt diese Änderung.',
    saveAsTitle: 'Speichern unter',
    saveAsName: 'Dateiname:',
    nameTaken: 'Nicht gespeichert: {name} existiert bereits. Wähle einen anderen Namen.',
    examplePlace:
      '{name} enthält schon eine Zeichnung. Wo soll „{example}“ geöffnet werden? Beim Ersetzen geht die jetzige Zeichnung verloren.',
    exampleReplace: 'Diese Zeichnung ersetzen',
    exampleNewFile: 'Als neue Datei öffnen',
    settingsIntro:
      'Diese Einstellungen gelten für alle NS-Diagramm-Tabs. Dokumenteinstellungen (Zeichnungsthema, Kopfform …) findest du im Menü jedes Tabs.',
  },
};

/** The plugin's text for a key, with `{name}` placeholders filled. */
export function shellText(
  locale: Locale,
  key: ShellMessageKey,
  params: Readonly<Record<string, string>> = {},
): string {
  return catalogs[locale][key].replace(
    /\{(\w+)\}/g,
    (whole, name: string) => params[name] ?? whole,
  );
}
