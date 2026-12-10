import { readFileSync } from 'node:fs';

import { coreVersion, locales } from '@ariadne-nsd/core';
import { describe, expect, it } from 'vitest';

import { uiMessage } from './ui/messages';
import { editorVersion } from './version';

const packageVersion = (path: string): string =>
  (JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8')) as { version: string }).version;

describe('versions (ADR-0064)', () => {
  it('T-0331: the core version is a semantic version', () => {
    expect(coreVersion).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it('T-0332: coreVersion is the version of core, editorVersion that of editor, each on its own', () => {
    expect(coreVersion).toBe(packageVersion('../../core/package.json'));
    expect(editorVersion).toBe(packageVersion('../package.json'));
  });

  it('T-1161: names the web version first in “What’s New in This Version”, in every language', () => {
    // A new web version must come with its own notes: the old text no longer names the version.
    const webVersion = packageVersion('../../../apps/web/package.json');
    for (const locale of locales) {
      expect(uiMessage(locale, 'whatsNew.body').startsWith(webVersion), locale).toBe(true);
    }
  });
});
