// The editor's provided interfaces put into Obsidian's own places (ADR-0033): the command list
// into the command palette, the user settings into the plugin's settings tab. Pure: these build
// the rows; `main.ts` and `settings-tab.ts` hand them to Obsidian.
import type { Locale } from '@ariadne-nsd/core';
import type { CommandContext, CommandSpec, SettingSpec, SettingsStore } from '@ariadne-nsd/editor';
import { formatMessage, settingIds } from '@ariadne-nsd/editor';
import type { SettingDefinition } from 'obsidian';

/** One command of Obsidian's palette (`Plugin.addCommand`); Obsidian adds the plugin's name. */
export type PaletteCommand = { readonly id: string; readonly name: string };

/** The editor's commands as palette entries, named in the screen language. */
export function paletteCommands(
  specs: ReadonlyArray<CommandSpec>,
  context: CommandContext,
  locale: Locale,
): ReadonlyArray<PaletteCommand> {
  return specs.map((spec) => ({
    id: spec.id,
    name: formatMessage(
      locale,
      typeof spec.title === 'function' ? spec.title(context) : spec.title,
    ),
  }));
}

/** One row of the settings tab. */
export type SettingRow = {
  readonly id: string;
  readonly name: string;
  readonly description: string;
} & (
  | { readonly kind: 'toggle'; readonly value: boolean }
  | {
      readonly kind: 'dropdown';
      readonly value: string;
      readonly options: ReadonlyArray<{ readonly value: string; readonly label: string }>;
    }
);

/**
 * The user settings (`scope: 'user'`) as rows (04-obsidian-plugin, ADR-0033). The document
 * settings stay in each tab: they belong to the file. A setting that is not set shows its
 * default; the screen language's default is the one in use (Obsidian's language).
 */
export function settingRows(
  specs: ReadonlyArray<SettingSpec>,
  settings: SettingsStore,
  locale: Locale,
): ReadonlyArray<SettingRow> {
  return specs
    .filter((spec) => spec.scope === 'user')
    .map((spec): SettingRow => {
      const name = formatMessage(locale, spec.title);
      const description = spec.hint === undefined ? '' : formatMessage(locale, spec.hint);
      const stored = settings.get<unknown>(spec.id);
      const fallback = spec.id === settingIds.locale ? locale : spec.defaultValue;
      if (spec.values.every((value) => typeof value === 'boolean')) {
        return {
          id: spec.id,
          name,
          description,
          kind: 'toggle',
          value: typeof stored === 'boolean' ? stored : fallback === true,
        };
      }
      const current = spec.values.includes(stored as string) ? stored : fallback;
      return {
        id: spec.id,
        name,
        description,
        kind: 'dropdown',
        value: String(current),
        options: spec.values.map((value, index) => {
          const title = spec.valueTitles?.[index];
          return {
            value: String(value),
            label: title === undefined ? String(value) : formatMessage(locale, title),
          };
        }),
      };
    });
}

/**
 * The rows for Obsidian 1.13 and later, which draws the settings tab itself and finds them in its
 * settings search. The tab gives and takes the values by `key`.
 */
export function settingDefinitions(rows: ReadonlyArray<SettingRow>): SettingDefinition[] {
  return rows.map((row) => ({
    name: row.name,
    desc: row.description,
    control:
      row.kind === 'toggle'
        ? { type: 'toggle', key: row.id }
        : {
            type: 'dropdown',
            key: row.id,
            options: Object.fromEntries(row.options.map(({ value, label }) => [value, label])),
          },
  }));
}

/** The stored value for a dropdown's text: the spec's value with its own type (number, string). */
export function settingValue(spec: SettingSpec, text: string): string | number | boolean {
  return spec.values.find((value) => String(value) === text) ?? spec.defaultValue;
}
