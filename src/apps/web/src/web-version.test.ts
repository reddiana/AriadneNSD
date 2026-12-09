import { describe, expect, it } from 'vitest';

import packageJson from '../package.json?raw';
import main from './main.tsx?raw';
import perfPage from './perf/perf-page.tsx?raw';
import { webVersion } from './web-version';

describe('the web’s version (ADR-0063)', () => {
  it('T-2948: is the version in apps/web/package.json', () => {
    const { version } = JSON.parse(packageJson) as { version: string };
    expect(webVersion).toBe(version);
  });

  it('T-2949: the page and the perf page give it to the editor as the shell’s version', () => {
    expect(main).toContain('shellVersion: webVersion,');
    expect(perfPage).toContain('shellVersion: webVersion,');
  });
});
