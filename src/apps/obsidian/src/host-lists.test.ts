import { loadAllLocales } from '@ariadne-nsd/core';
import type { CommandContext, CommandSpec, SettingSpec } from '@ariadne-nsd/editor';
import { settingIds, settingSpecs } from '@ariadne-nsd/editor';
import { beforeAll, describe, expect, it } from 'vitest';

import { paletteCommands, settingDefinitions, settingRows, settingValue } from './host-lists';
import { shellText } from './messages';
import { createPluginSettings } from './plugin-settings';

beforeAll(async () => {
  await loadAllLocales();
});

describe("the editor's lists in Obsidian (ADR-0033)", () => {
  it('T-2573: commands go to the palette named in the screen language', () => {
    const spec = (id: string, title: CommandSpec['title']): CommandSpec => ({
      id,
      title,
      keys: [],
      edits: false,
      when: () => true,
      run: () => undefined,
    });
    const context = {} as CommandContext;
    const commands = paletteCommands(
      [spec('a', 'Fixed'), spec('b', () => 'From context')],
      context,
      'en',
    );
    expect(commands).toEqual([
      { id: 'a', name: 'Fixed' },
      { id: 'b', name: 'From context' },
    ]);
  });

  it('T-2574: the settings tab has the user settings only, a toggle for yes/no', () => {
    const settings = createPluginSettings({ settings: { [settingIds.autoSave]: false } }, () => {
      // not persisted in the test
    });
    const rows = settingRows(settingSpecs, settings, 'ko');
    const user = settingSpecs.filter((spec) => spec.scope === 'user').map((spec) => spec.id);
    expect(rows.map((row) => row.id)).toEqual(user);
    const autoSave = rows.find((row) => row.id === settingIds.autoSave);
    expect(autoSave).toMatchObject({ kind: 'toggle', value: false });
    const locale = rows.find((row) => row.id === settingIds.locale);
    // Not set: the language in use (Obsidian's), here Korean.
    expect(locale).toMatchObject({ kind: 'dropdown', value: 'ko' });
    expect(locale?.name).not.toBe('setting.uiLocale');
  });

  it('T-3747: Obsidian 1.13 and later gets the same rows to draw and to search', () => {
    const settings = createPluginSettings({ settings: {} }, () => undefined);
    const rows = settingRows(settingSpecs, settings, 'en');
    const definitions = settingDefinitions(rows);
    expect(definitions.map((item) => [item.name, item.desc])).toEqual(
      rows.map((row) => [row.name, row.description]),
    );
    const controls = definitions.map((item) => ('control' in item ? item.control : undefined));
    expect(controls.map((control) => control?.key)).toEqual(rows.map((row) => row.id));
    expect(controls.find((control) => control?.key === settingIds.autoSave)?.type).toBe('toggle');
    const locale = controls.find((control) => control?.key === settingIds.locale);
    expect(locale).toMatchObject({ type: 'dropdown', options: { ko: '한국어', de: 'Deutsch' } });
  });

  it('T-2575: a dropdown stores the value with its own type', () => {
    const spec: SettingSpec = {
      id: 'x',
      title: 'x',
      values: [1, 2],
      defaultValue: 1,
      scope: 'user',
    };
    expect(settingValue(spec, '2')).toBe(2);
    expect(settingValue(spec, 'nine')).toBe(1);
  });

  it("T-2576: the plugin's own words fill their names in every language", () => {
    for (const locale of ['en', 'ko', 'de'] as const) {
      expect(shellText(locale, 'saveFailed', { name: 'a.ns.svg' })).toContain('a.ns.svg');
      expect(shellText(locale, 'insertNew')).not.toBe('');
    }
    expect(shellText('en', 'edit')).toBe('Edit NS diagram');
    expect(shellText('en', 'insertNew')).toBe('Insert new NS diagram');
  });
});
