// The algorithm gallery on the dev server (06-web 5.1). The gallery is its own app
// (src/apps/gallery) built into its dist/, and only the site build copies that to /gallery/. The
// app's link "gallery/" would therefore fall back to the app itself on the dev server. This
// answers /gallery/ from the built dist/ (not part of the build or the deployed site), or says
// how to build it.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize, sep } from 'node:path';

export const galleryBuildCommand = 'pnpm --filter @ariadne-nsd/gallery build';

const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.txt': 'text/plain; charset=utf-8',
};

export type GalleryAnswer = {
  status: number;
  type: string;
  body: Buffer | string;
};

/** The answer for a request path under /gallery (`rest` is what follows `/gallery`), or null to fall through. */
export function galleryAnswer(distDir: string, rest: string): GalleryAnswer | null {
  if (!existsSync(join(distDir, 'index.html'))) {
    return {
      status: 404,
      type: 'text/html; charset=utf-8',
      body:
        '<!doctype html><meta charset="utf-8"><title>Gallery not built</title>' +
        '<p>The algorithm gallery is not built yet. Run <code>' +
        galleryBuildCommand +
        '</code> in <code>src</code> and reload.</p>',
    };
  }
  let path: string;
  try {
    path = decodeURIComponent(rest.split('?')[0] ?? '/');
  } catch {
    return null;
  }
  const file = normalize(join(distDir, path));
  // Never leave dist/ (`..`, encoded or not).
  if (file !== distDir && !file.startsWith(distDir + sep)) return null;
  const target = existsSync(file) && statSync(file).isDirectory() ? join(file, 'index.html') : file;
  if (!existsSync(target) || !statSync(target).isFile()) return null;
  return {
    status: 200,
    type: types[extname(target)] ?? 'application/octet-stream',
    body: readFileSync(target),
  };
}
