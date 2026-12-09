// Raises the plugin's version (04-obsidian-plugin 6): `pnpm --filter @ariadne-nsd/obsidian
// version-plugin 0.2.0`. Writes the manifest and package.json here, the copy of the manifest at the
// repository's top and the new line of versions.json. The plugin's number is its own (ADR-0062).
import { setVersion } from './release-files.mjs';

const version = process.argv[2];
if (version === undefined) {
  console.error('Usage: pnpm --filter @ariadne-nsd/obsidian version-plugin <x.y.z>');
  process.exit(1);
}
setVersion(version);
console.log(
  `AriadneNSD for Obsidian is now ${version}. Commit, then tag it "${version}" (no "v").`,
);
