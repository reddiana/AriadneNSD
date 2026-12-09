import { readFileSync } from 'node:fs';

import { coreVersion, locales } from '@ariadne-nsd/core';
import { describe, expect, it } from 'vitest';

import { uiMessage } from './ui/messages';

const packageVersion = (path: string): string =>
  (JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8')) as { version: string }).version;

describe('versions (ADR-0063)', () => {
  it('T-0331: the core version is a semantic version', () => {
    expect(coreVersion).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it('T-0332: the core version is the version of core, editor and fonts', () => {
    for (const path of ['../package.json', '../../core/package.json', '../../fonts/package.json']) {
      expect(packageVersion(path), path).toBe(coreVersion);
    }
  });

  it('T-1161: names the web version first in “What’s New in This Version”, in every language', () => {
    // A new web version must come with its own notes: the old text no longer names the version.
    const webVersion = packageVersion('../../../apps/web/package.json');
    for (const locale of locales) {
      expect(uiMessage(locale, 'whatsNew.body').startsWith(webVersion), locale).toBe(true);
    }
  });
});
