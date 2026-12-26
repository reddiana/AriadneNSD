// Where the check works: SRC is this repository's src/, S a work folder outside the repository.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const slash = (p) => p.replaceAll('\\', '/');
export const HERE = slash(path.dirname(fileURLToPath(import.meta.url)));
export const SRC = slash(path.resolve(HERE, '../../../src')) + '/';
export const S = slash(process.env.MUT_WORK ?? path.join(os.tmpdir(), 'ariadne-mutation'));
fs.mkdirSync(S, { recursive: true });
