// The "Export ▸" commands (03-editor 5.1): PNG (R-EXP-01), SVG without the model (R-EXP-02),
// PDF (R-EXP-03) and Structorizer's `.nsd` (R-EXP-05). Each saves next to the document (Chromium: save dialog) or downloads
// (Firefox, Safari).

import type { Content } from '@ariadne-nsd/core';
import { headName } from '@ariadne-nsd/core';

import type { EditorHandle } from '../editor-contract';
import type { ShellMessageKey } from '../shell/messages';
import type { NoticeKey, Notices } from '../shell/notices';
import { defaultPngScale, svgToPng } from './export-png';
import { download } from './file-fallback';
import { baseName, exportFileName, structorizerExtension } from './file-name';
import type { ExportKind } from './file-system-access';
import { pickExportToSave, writeToHandle } from './file-system-access';

/** The command's arguments: `{ scale }` (R-EXP-01 "배율 선택"). Default 2. */
export function pngScaleOf(args: unknown): number {
  if (typeof args === 'object' && args !== null && 'scale' in args) {
    const { scale } = args;
    if (typeof scale === 'number' && Number.isFinite(scale) && scale > 0 && scale <= 8) {
      return scale;
    }
  }
  return defaultPngScale;
}

/** What an export needs from the shell. */
export type ExportHost = {
  readonly canWriteInPlace: boolean;
  /** Tells the user in the status bar. */
  readonly notices: Notices;
  readonly text: (key: ShellMessageKey, values?: Readonly<Record<string, string>>) => string;
  readonly log: (detail: string) => void;
};

/** What a PDF export needs on top: the bundled TTF (its outlines draw the text) and the paper. */
export type PdfHost = ExportHost & {
  readonly fontFile: () => Promise<Uint8Array>;
  /** The browser's language (`navigator.language`): A4, or Letter where that is the usual paper. */
  readonly languageTag: string;
};

const mediaTypes: Readonly<Record<ExportKind, string>> = {
  png: 'image/png',
  svg: 'image/svg+xml',
  pdf: 'application/pdf',
  nsd: 'application/xml',
};

const failures: Readonly<Record<ExportKind, NoticeKey>> = {
  png: 'warning.exportFailed',
  svg: 'warning.exportSvgFailed',
  pdf: 'warning.exportPdfFailed',
  nsd: 'warning.exportNsdFailed',
};

/**
 * Asks where to save (the save dialog needs the click's user activation, so before the work),
 * makes the file and saves or downloads it. Reports the result in the status bar.
 */
async function exportAs(
  kind: ExportKind,
  name: string,
  make: () => Promise<Blob>,
  host: ExportHost,
  /** A sentence for the notice after a successful export, once the file is made. */
  note: () => string | null = () => null,
): Promise<void> {
  try {
    const handle = host.canWriteInPlace ? await pickExportToSave(name, kind) : null;
    if (host.canWriteInPlace && handle === null) {
      return;
    }
    const blob = await make();
    if (handle === null) {
      download(name, blob, mediaTypes[kind]);
    } else {
      await writeToHandle(handle, blob);
    }
    const exported = host.text('notice.exported', { name: handle?.name ?? name });
    const extra = note();
    host.notices.tell(extra === null ? exported : `${exported} ${extra}`, 'notice');
  } catch (error) {
    host.log(`${kind.toUpperCase()} export failed: ${String(error)}`);
    host.notices.show(failures[kind]);
  }
}

/** Draws the saved SVG to a PNG and saves it (R-EXP-01). */
export async function exportPng(
  editor: EditorHandle,
  documentName: string,
  args: unknown,
  host: ExportHost,
): Promise<void> {
  await exportAs(
    'png',
    exportFileName(documentName, 'png'),
    async () => svgToPng(await editor.serialize(), pngScaleOf(args)),
    host,
  );
}

/** Saves the drawing as a pure SVG, without the model (R-EXP-02). */
export async function exportSvg(
  editor: EditorHandle,
  documentName: string,
  host: ExportHost,
): Promise<void> {
  await exportAs(
    'svg',
    exportFileName(documentName, 'svg'),
    async () => new Blob([await editor.serializeImage()], { type: mediaTypes.svg }),
    host,
  );
}

/**
 * Saves the drawing as a vector PDF cut into pages (R-EXP-03). The PDF writer and the glyph
 * reader are loaded only now, so they are not part of the first download (06-web 5).
 */
export async function exportPdf(
  editor: EditorHandle,
  documentName: string,
  host: PdfHost,
): Promise<void> {
  await exportAs(
    'pdf',
    exportFileName(documentName, 'pdf'),
    async () => {
      const [{ makePdf }, ttf] = await Promise.all([import('./export-pdf'), host.fontFile()]);
      const bytes = makePdf(editor.rendering(), ttf, {
        title: exportFileName(documentName, 'pdf').replace(/\.pdf$/, ''),
        languageTag: host.languageTag,
      });
      return new Blob([bytes], { type: mediaTypes.pdf });
    },
    host,
  );
}

/** A diagram's name for a menu or a file: its header's name on one line; the document's if none. */
export function diagramDisplayName(
  content: Content,
  diagramId: string,
  documentName: string,
): string {
  const head = content.diagrams.find((diagram) => diagram.id === diagramId)?.head ?? null;
  const name = head === null ? '' : headName(head).replaceAll(/\s+/g, ' ').trim();
  return name === '' ? baseName(documentName) : name;
}

/**
 * The name of the exported Structorizer file: the diagram's name when the document has several
 * diagrams (each goes to a file of its own), otherwise the document's name.
 */
export function nsdExportName(content: Content, diagramId: string, documentName: string): string {
  const stem =
    content.diagrams.length > 1
      ? diagramDisplayName(content, diagramId, documentName)
      : baseName(documentName);
  return `${stem}${structorizerExtension}`;
}

/**
 * Saves the diagram that holds the selection as a Structorizer file (R-EXP-05). One diagram: a
 * `.nsd` file holds one `<root>`.
 */
export async function exportNsd(
  editor: EditorHandle,
  documentName: string,
  host: ExportHost,
): Promise<void> {
  const { content, diagramId } = editor.exportTarget();
  let nestedTries = 0;
  await exportAs(
    'nsd',
    nsdExportName(content, diagramId, documentName),
    async () => {
      // Loaded at the export, so the writer stays out of the first download.
      const { writeNsd } = await import('@ariadne-nsd/core/nsd');
      const written = writeNsd(content, diagramId, { documentName: baseName(documentName) });
      nestedTries = written.nestedTries;
      return new Blob([written.text], { type: mediaTypes.nsd });
    },
    host,
    // A Try with several catches goes out as nested Try blocks (ADR-0058): said after the export.
    () =>
      nestedTries === 0
        ? null
        : host.text(nestedTries === 1 ? 'nsd.nestedTries.one' : 'nsd.nestedTries.other', {
            count: String(nestedTries),
          }),
  );
}
