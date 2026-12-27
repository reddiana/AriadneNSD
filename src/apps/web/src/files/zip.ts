// The zip of "Export All to Files" and "Import from Files…" (R-WEB-09, UX BS4), with fflate.
// fflate is imported here when used. It stays out of the first visit (QA-09): the fonts' WOFF
// code (ADR-0039) that also uses it loads at the first save, and this one at the first zip.

/** One file in a zip: its name and its text. */
export type ZipEntry = { readonly name: string; readonly text: string };

/** Packs texts into a zip. Its bytes are not part of a saved file, so the level is free to pick. */
export async function zipTexts(entries: ReadonlyArray<ZipEntry>): Promise<Uint8Array> {
  const { strToU8, zipSync } = await import('fflate');
  const files: Record<string, Uint8Array> = {};
  for (const entry of entries) {
    files[entry.name] = strToU8(entry.text);
  }
  return zipSync(files, { level: 6 });
}

/** The most bytes the files of one zip may unpack to (the zip bomb guard). */
export const maxUnzippedBytes = 256 * 1024 * 1024;

/**
 * Unpacks the files whose names `accept` takes. Folders in the zip are left out of the names.
 * Throws before unpacking when the files say they are larger than `limit` together; fflate never
 * writes more than the size a file says.
 */
export async function unzipTexts(
  bytes: Uint8Array,
  accept: (name: string) => boolean,
  limit: number = maxUnzippedBytes,
): Promise<ReadonlyArray<ZipEntry>> {
  const { strFromU8, unzipSync } = await import('fflate');
  let total = 0;
  const files = unzipSync(bytes, {
    filter: (file) => {
      if (file.name.endsWith('/') || !accept(baseOf(file.name))) {
        return false;
      }
      total += file.originalSize;
      if (total > limit) {
        throw new Error(`the zip unpacks to more than ${String(limit)} bytes`);
      }
      return true;
    },
  });
  return Object.entries(files).map(([name, data]) => ({
    name: baseOf(name),
    text: strFromU8(data),
  }));
}

/** Whether the bytes start like a zip file (`PK\x03\x04`). */
export function isZip(bytes: Uint8Array): boolean {
  return bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04;
}

function baseOf(path: string): string {
  return path.slice(path.lastIndexOf('/') + 1);
}
