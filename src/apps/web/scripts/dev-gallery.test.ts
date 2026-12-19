// The gallery on the dev server (06-web 5.1): /gallery/ answers from the gallery app's built dist/.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { galleryAnswer } from '../dev-gallery';

let dist = '';
beforeEach(() => {
  dist = mkdtempSync(join(tmpdir(), 'gallery-dist-'));
});
afterEach(() => {
  rmSync(dist, { recursive: true, force: true });
});

describe('the gallery on the dev server', () => {
  it('T-3140: without a built gallery the answer says how to build it', () => {
    const answer = galleryAnswer(dist, '/');
    expect(answer?.status).toBe(404);
    expect(String(answer?.body)).toContain('pnpm --filter @ariadne-nsd/gallery build');
  });

  it('T-3141: a folder answers with its index.html and a file with its type', () => {
    writeFileSync(join(dist, 'index.html'), '<p>list</p>');
    mkdirSync(join(dist, 'ko'));
    writeFileSync(join(dist, 'ko', 'index.html'), '<p>ko</p>');
    mkdirSync(join(dist, 'files'));
    writeFileSync(join(dist, 'files', 'a.svg'), '<svg/>');
    expect(String(galleryAnswer(dist, '/')?.body)).toBe('<p>list</p>');
    expect(String(galleryAnswer(dist, '/ko/')?.body)).toBe('<p>ko</p>');
    expect(galleryAnswer(dist, '/files/a.svg')?.type).toBe('image/svg+xml');
    expect(galleryAnswer(dist, '/nope/')).toBeNull();
  });

  it('T-3142: a path never leaves dist/', () => {
    writeFileSync(join(dist, 'index.html'), '<p>list</p>');
    expect(galleryAnswer(dist, '/../../package.json')).toBeNull();
    expect(galleryAnswer(dist, '/%2e%2e/%2e%2e/package.json')).toBeNull();
  });
});
