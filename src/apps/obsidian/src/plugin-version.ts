// The plugin's own version (ADR-0063), read from `manifest.json` at build time: the one the
// editor shows in Help › About and the problem report next to core's. Obsidian reads the same
// file to list the plugin.
export { version as pluginVersion } from '../manifest.json';
