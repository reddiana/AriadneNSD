// The licenses of what main.js carries besides our own code, as one comment at its top
// (04-obsidian-plugin 6): a Release has only main.js, manifest.json and styles.css, so the notices
// the licenses ask for (MIT, HarfBuzz's Old MIT, the font's OFL) have no file of their own.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const at = (path) => fileURLToPath(new URL(path, import.meta.url));
const fromApp = createRequire(at('../package.json'));
const fromFonts = createRequire(at('../../../packages/fonts/package.json'));

/** The license of the npm package that `entry` of `require` is in. */
function packageLicense(require, name) {
  let folder = dirname(require.resolve(name));
  while (!folder.endsWith(name)) {
    const parent = dirname(folder);
    if (parent === folder) {
      throw new Error(`The folder of ${name} is not found`);
    }
    folder = parent;
  }
  return join(folder, 'LICENSE');
}

/** What is bundled, and the file with its license. */
export function bundledLicenses() {
  const reactDom = fromApp.resolve('react-dom');
  return [
    { name: 'React, React DOM', file: packageLicense(fromApp, 'react') },
    { name: 'scheduler', file: packageLicense(createRequire(reactDom), 'scheduler') },
    { name: 'fflate', file: packageLicense(fromFonts, 'fflate') },
    { name: 'harfbuzzjs', file: packageLicense(fromFonts, 'harfbuzzjs') },
    { name: 'HarfBuzz', file: at('harfbuzz-copying.txt') },
    {
      name: 'AriadneNSD Mono (a subset of D2Coding)',
      file: at('../../../packages/fonts/assets/OFL.txt'),
    },
  ];
}

/** The comment: our own license in short, then each bundled one in full. */
export function licenseComment() {
  const parts = bundledLicenses().map(({ name, file }) => {
    const text = readFileSync(file, 'utf8').replaceAll('\r\n', '\n').trim();
    return `---- ${name} ----\n\n${text}`;
  });
  const text = [
    'AriadneNSD for Obsidian. Copyright 2026 Seil Suh. Licensed under the Apache License 2.0.\nSource: https://github.com/reddiana/AriadneNSD',
    'This file includes the following software and font under their own licenses.',
    ...parts,
  ].join('\n\n');
  return `/*!\n${text.replaceAll('*/', '* /')}\n*/\n`;
}
