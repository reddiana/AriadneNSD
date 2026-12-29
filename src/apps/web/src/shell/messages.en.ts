// The English table of the web shell's catalog (messages.ts): always in the first download, the fallback
// while another language is fetched, and the source of the key type (core `lazyCatalog`).

export const english = {
  'file.recent.empty': 'No recent files',
  'file.recent.browserCopy': 'browser copy',
  'file.recent.browser': 'Browser',
  'file.recent.missing': 'The file was moved or deleted.',
  'file.untitled': 'Untitled',
  'warning.downloadInstead':
    'This browser cannot write to the original file, so saving downloads a copy to your Downloads folder.',
  'notice.askName': 'File name to download:',
  'notice.restore': 'There are unsaved changes from last time in “{name}”. Restore them?',
  'warning.notSavedToFile':
    'The changes to “{name}” were not saved to the file. They are kept in this browser.',
  'warning.otherTab': 'Another tab is editing this file. This tab is view only.',
  'notice.otherTabClosed': 'The other tab closed. You can edit this file now.',
  'warning.autosaveStopped':
    'Auto save stopped: no permission to write the file. Press Ctrl+S to save and allow it again.',
  'notice.exported': 'Exported “{name}”.',
  'warning.exportFailed': 'Could not export the PNG.',
  'warning.exportSvgFailed': 'Could not export the SVG.',
  'warning.exportPdfFailed': 'Could not export the PDF.',
  'warning.printFailed': 'Could not prepare the pages to print.',
  'warning.readFailed': 'Could not read “{name}”.',
  'reason.dropOne': 'Drop one file at a time.',
  'warning.openNoModel': '“{name}” has no AriadneNSD model in it, so it cannot be edited.',
  'warning.openPrototype':
    '“{name}” was made by the AriadneNSD prototype. Its format cannot be opened by this version.',
  'warning.openDamaged': '“{name}” is damaged and cannot be edited. The file was not changed.',
  'warning.openNewerVersion':
    '“{name}” was saved by a newer version of AriadneNSD. Reload the page and open it again.',
  'notice.saveNewFirst':
    '“{name}” is a new document that has never been saved. Once another document opens, it cannot be brought back. Save it first?',
  'choice.restore': 'Restore',
  'choice.discard': 'Discard',
  'choice.save': 'Save',
  'choice.discardAndOpen': 'Discard and Open',
  'drop.hint': 'Drop a .ns.svg, .ns or .nsd file to open it',
  'command.share': 'Copy Share Link',
  'notice.shareCopied': 'Copied the share link. Anyone with the link can view this diagram.',
  'warning.shareLong':
    'Copied the share link, but it is long ({size} KB): some apps cut long links. Sharing the file is safer.',
  'warning.shareTooLong':
    'This diagram is too large for a link ({size} KB). Share the file instead (File › Save).',
  'warning.shareFailed': 'Could not make the share link.',
  'share.copyManually': 'The clipboard is not available. Copy this share link:',
  'link.newerVersion':
    'This share link was made by a newer version of AriadneNSD. Reload the page to open it.',
  'link.tooLarge': 'This share link is too large to open.',
  'link.unsupported':
    'This browser cannot open compressed share links. Open the link in a recent Chrome, Edge, Firefox or Safari.',
  'link.damaged': 'This share link is damaged (perhaps cut off) and cannot be opened.',
  'link.failed':
    '{message}\nReason: {detail}\nIf an AI made this link, copy the reason and paste it to that AI: it can fix the link.',
  'link.copyReasonManually': 'The clipboard is not available. Copy this reason:',
  'notice.reasonCopied': 'Copied the reason. Paste it to the AI that made the link.',
  'choice.copyReason': 'Copy Reason',
  'choice.close': 'Close',
  'command.exportNsd': 'Structorizer (.nsd)…',
  'command.exportNsdNamed': 'Structorizer (.nsd) — {name}…',
  'warning.exportNsdFailed': 'Could not export the Structorizer file.',
  'warning.nsdUnreadable': '“{name}” cannot be read as a Structorizer file.',
  'nsd.imported': 'Imported “{name}”.',
  'nsd.notImported': 'Not imported: {items}.',
  'nsd.loss.comments.one': '{count} comment',
  'nsd.loss.comments.other': '{count} comments',
  'nsd.loss.colors': 'colors',
  'nsd.loss.disabled.one': 'the disabled state of {count} element',
  'nsd.loss.disabled.other': 'the disabled state of {count} elements',
  'nsd.nestedTries.one': '{count} Try block with several catches was written as nested Try blocks.',
  'nsd.nestedTries.other':
    '{count} Try blocks with several catches were written as nested Try blocks.',
  'nsd.loss.unknownElements.one': '{count} unknown element',
  'nsd.loss.unknownElements.other': '{count} unknown elements',
  'command.openPasted': 'Open from Pasted JSON…',
  'paste.title': 'Open from Pasted JSON',
  'paste.prompt': 'Paste the model JSON or the share link an AI gave you.',
  'choice.open': 'Open',
  'paste.notDocument': 'This text is not an AriadneNSD document (model JSON or share link).',
  'paste.newerVersion':
    'This document was made by a newer version of AriadneNSD. Reload the page to open it.',
  'paste.tooLarge': 'This model JSON is too large to open.',
  'paste.damaged': 'This model JSON is damaged and cannot be opened.',
  'notice.pasteReasonCopied': 'Copied the reason. Paste it to the AI that wrote the text.',
  'paste.failed':
    '{message}\nReason: {detail}\nIf an AI wrote this text, copy the reason and paste it to that AI: it can fix the JSON.',
  'warning.browserFull':
    'The browser’s storage is full, so it could not be saved. Save it to a file instead.',
  'notice.replace': '“{name}” already exists in this browser. Replace it?',
  'notice.deleteBrowser': 'Delete “{name}” from this browser? This cannot be undone.',
  'notice.renamePrompt': 'New name:',
  'warning.nameTaken': '“{name}” already exists in this browser.',
  'warning.browserMissing': '“{name}” is no longer in this browser.',
  'notice.savedInBrowser': 'Saved “{name}” in this browser.',
  'notice.deletedOpen':
    '“{name}” was deleted from this browser. The diagram on the screen is now a new document that is not saved.',
  'notice.exportedAll': 'Exported {count} documents to “{name}”.',
  'warning.exportDocumentFailed': 'Could not export “{name}”.',
  'notice.imported': 'Imported {count} documents into this browser.',
  'warning.importSkipped': 'Not imported, as they cannot be edited: {names}',
  'choice.replace': 'Replace',
  'choice.delete': 'Delete',
  'choice.saveInBrowser': 'Save in Browser',
  'command.clearRecent': 'Clear Recent Files',
  'command.clearData': 'Clear Data in This Browser…',
  'clear.title': 'Clear Data in This Browser',
  'clear.message': 'Choose what to remove from this browser. The diagram on the screen stays.',
  'clear.recent': 'Recent files',
  'clear.backups': 'Backups of work that is not saved',
  'clear.settings': 'Preferences',
  'clear.documents': 'Documents saved in this browser',
  'clear.documentsWarning': 'They cannot be restored unless you have a copy elsewhere.',
  'clear.count': '{count}',
  'choice.clear': 'Clear',
  'notice.recentCleared': 'The list of recent files is empty now.',
  'notice.dataCleared': 'Removed from this browser: {items}.',
  'notice.openIsNew': 'The diagram on the screen is now a new document that is not saved.',
  'warning.clearFailed':
    'Could not remove: {items}. Clear this site’s data in the browser’s settings.',
} as const;

/** The key of a shell screen string. */
export type ShellMessageKey = keyof typeof english;
