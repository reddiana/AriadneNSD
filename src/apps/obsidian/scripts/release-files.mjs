// The plugin's release files outside its folder (04-obsidian-plugin 6): Obsidian's community list
// reads `manifest.json` at the repository's top, and `versions.json` there maps each plugin
// version to the oldest Obsidian it runs on. The original manifest is `src/apps/obsidian/manifest.json`.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const app = join(dirname(fileURLToPath(import.meta.url)), '..');
export const paths = {
  manifest: join(app, 'manifest.json'),
  packageJson: join(app, 'package.json'),
  topManifest: join(app, '../../../manifest.json'),
  versions: join(app, '../../../versions.json'),
};

/** Whether a version is `x.y.z`, the only form Obsidian takes (no `v`, no suffix). */
export function isPluginVersion(version) {
  return /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(version);
}

/** `versions.json` with `version` → `minAppVersion` added (an existing entry is replaced). */
export function withVersion(versions, version, minAppVersion) {
  return { ...versions, [version]: minAppVersion };
}

/** JSON as the repository writes it: two spaces, a newline at the end. */
export function jsonText(value) {
  return `${JSON.stringify(value, null, 2)}\n`;
}

export function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

/** Sets the plugin's version in its manifest and package.json, then copies to the top. */
export function setVersion(version) {
  if (!isPluginVersion(version)) {
    throw new Error(`Not an x.y.z version: ${version}`);
  }
  const manifest = { ...readJson(paths.manifest), version };
  writeFileSync(paths.manifest, jsonText(manifest));
  writeFileSync(paths.packageJson, jsonText({ ...readJson(paths.packageJson), version }));
  syncTop(manifest);
}

/** Copies the manifest to the top and adds its version to `versions.json`. */
export function syncTop(manifest = readJson(paths.manifest)) {
  writeFileSync(paths.topManifest, jsonText(manifest));
  let versions = {};
  try {
    versions = readJson(paths.versions);
  } catch {
    // No versions.json yet: the first release makes it.
  }
  writeFileSync(
    paths.versions,
    jsonText(withVersion(versions, manifest.version, manifest.minAppVersion)),
  );
}
