// The editor's `SettingsStore` on the plugin's data (04-obsidian-plugin, ADR-0031): Obsidian keeps
// it in the vault's `.obsidian/plugins/ariadne-nsd/data.json` (`loadData` · `saveData`).
import type { SettingsStore } from '@ariadne-nsd/editor';

/** The plugin's data file: the user settings by id (`ui.locale`, `file.autoSave` …). */
export type PluginData = { readonly settings: Readonly<Record<string, unknown>> };

/** Reads the data file's content, whatever an older version or a hand edit left in it. */
export function readPluginData(raw: unknown): PluginData {
  if (typeof raw !== 'object' || raw === null) {
    return { settings: {} };
  }
  const settings = (raw as { settings?: unknown }).settings;
  return {
    settings:
      typeof settings === 'object' && settings !== null && !Array.isArray(settings)
        ? { ...(settings as Record<string, unknown>) }
        : {},
  };
}

/**
 * A settings store over the plugin data. Reading is synchronous (the data is read once when the
 * plugin loads); `persist` writes the whole data after each change. Every open tab and the
 * settings tab share one store, so a change in one reaches the others (`onChange`).
 */
export function createPluginSettings(
  data: PluginData,
  persist: (data: PluginData) => void,
): SettingsStore {
  const values = new Map<string, unknown>(Object.entries(data.settings));
  const listeners = new Set<(key: string) => void>();
  return {
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- as in 03-editor 6 (SettingsStore)
    get<T>(key: string): T | undefined {
      return values.get(key) as T | undefined;
    },
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- as in 03-editor 6 (SettingsStore)
    set<T>(key: string, value: T): void {
      if (Object.is(values.get(key), value)) {
        return;
      }
      values.set(key, value);
      persist({ settings: Object.fromEntries(values) });
      for (const listener of [...listeners]) {
        listener(key);
      }
    },
    onChange(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
