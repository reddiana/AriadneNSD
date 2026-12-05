// @ariadne-nsd/core/nsd: the Structorizer `.nsd` reader and writer (R-EXP-05), their own entry so
// a shell can load them only when the user opens or exports an `.nsd` file. Through the main
// index a bundler would put them in the first download, since the main index is shared with the
// lazy chunk (06-web 5).
export type { NsdLosses, NsdReadResult } from '../src/format/nsd-read';
export { readNsd } from '../src/format/nsd-read';
export type { NsdWriteOptions, NsdWriteResult } from '../src/format/nsd-write';
export { writeNsd } from '../src/format/nsd-write';
