import { defineConfig, devices } from '@playwright/test';

import base from './playwright.config';

// Takes the user guide's pictures and shortcut table from the real app (DR-0020), into
// apps/manual/img and apps/manual/generated. Run after a change to the screen or the keys:
//   pnpm --filter @ariadne-nsd/web manual-shots
// The pictures are taken at 200% and shown at half their size, so their lines stay even on scaled
// screens (.claude/rules/doc-pictures.md); apps/manual/build.mjs writes the size into the page.
// It is not a test: the E2E run (playwright.config.ts) does not include it.
export default defineConfig({
  ...base,
  testDir: './manual-shots',
  reporter: 'list',
  projects: [
    { name: 'ko', use: { ...devices['Desktop Chrome'], deviceScaleFactor: 2, locale: 'ko-KR' } },
    { name: 'en', use: { ...devices['Desktop Chrome'], deviceScaleFactor: 2, locale: 'en-US' } },
    { name: 'de', use: { ...devices['Desktop Chrome'], deviceScaleFactor: 2, locale: 'de-DE' } },
  ],
});
