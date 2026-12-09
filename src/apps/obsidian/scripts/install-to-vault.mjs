// Builds the plugin and copies it into a vault to try it (04-obsidian-plugin 6):
// `pnpm --filter @ariadne-nsd/obsidian dev "C:\path\to\vault"` (or OBSIDIAN_VAULT=…). Then turn
// the plugin on, or reload it, in Obsidian's Settings › Community plugins.
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { build } from 'vite';

const vault = process.argv[2] ?? process.env.OBSIDIAN_VAULT;
if (vault === undefined || !existsSync(join(vault, '.obsidian'))) {
  console.error('Give the folder of an Obsidian vault (the one with .obsidian inside).');
  process.exit(1);
}
const app = join(dirname(fileURLToPath(import.meta.url)), '..');
await build({ configFile: join(app, 'vite.config.ts') });
const target = join(vault, '.obsidian/plugins/ariadne-nsd');
mkdirSync(target, { recursive: true });
for (const file of ['main.js', 'manifest.json', 'styles.css']) {
  copyFileSync(join(app, 'dist', file), join(target, file));
}
console.log(`Copied to ${target}`);
