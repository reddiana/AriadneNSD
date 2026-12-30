import { currentFormatVersion, openSvgFile } from '@ariadne-nsd/core';
import { expect, it } from 'vitest';

import { largeDocumentFile } from './large-document';

it('T-4078 · AT-05: the large document that the time is measured with opens, in the current file format', () => {
  const file = largeDocumentFile(12);
  const opened = openSvgFile(file);
  expect(opened.ok).toBe(true);
  expect(file).toContain(` version="${String(currentFormatVersion)}"><![CDATA[`);
  expect(file).toContain(`"version":${String(currentFormatVersion)},`);
});
