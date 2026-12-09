import { describe, expect, it } from 'vitest';

import { isPluginVersion, paths, readJson, withVersion } from './release-files.mjs';

type Manifest = { readonly id: string; readonly version: string; readonly minAppVersion: string };

describe('the release files of the plugin (04-obsidian-plugin 6)', () => {
  it('T-2579: the manifest at the top is a copy of the original, and versions.json has its version', () => {
    const manifest = readJson(paths.manifest) as Manifest;
    expect(readJson(paths.topManifest)).toEqual(manifest);
    const versions = readJson(paths.versions) as Record<string, string>;
    expect(versions[manifest.version]).toBe(manifest.minAppVersion);
    expect((readJson(paths.packageJson) as { version: string }).version).toBe(manifest.version);
    expect(manifest.id).toBe('ariadne-nsd');
  });

  it('T-2580: versions are x.y.z only (the release tag, no "v"), each mapped to an Obsidian version', () => {
    expect(isPluginVersion('0.1.0')).toBe(true);
    expect(isPluginVersion('v0.1.0')).toBe(false);
    expect(isPluginVersion('0.1')).toBe(false);
    expect(isPluginVersion('0.1.0-beta')).toBe(false);
    expect(withVersion({ '0.1.0': '1.8.7' }, '0.2.0', '1.9.0')).toEqual({
      '0.1.0': '1.8.7',
      '0.2.0': '1.9.0',
    });
  });
});
