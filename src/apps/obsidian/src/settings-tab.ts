// The plugin's settings tab (ADR-0033): the editor's user settings (`SettingsSchema`, scope
// `user`) drawn with Obsidian's own controls. The same store backs File › Preferences… in each
// tab, so a change on either side shows on the other.
import type { Locale } from '@ariadne-nsd/core';
import type { SettingsStore } from '@ariadne-nsd/editor';
import { settingIds, settingSpecs } from '@ariadne-nsd/editor';
import type { App, Plugin, SettingDefinitionItem } from 'obsidian';
import { PluginSettingTab, Setting } from 'obsidian';

import type { SettingRow } from './host-lists';
import { settingDefinitions, settingRows, settingValue } from './host-lists';
import { shellText } from './messages';

/** Not translated: the product name. */
const productName = 'AriadneNSD';

export class NsSettingTab extends PluginSettingTab {
  constructor(
    app: App,
    plugin: Plugin,
    private readonly settings: SettingsStore,
    private readonly locale: () => Locale,
  ) {
    super(app, plugin);
  }

  // Obsidian 1.13 and later draws the tab from these three and finds the settings in its search;
  // earlier versions call `display`.
  override getSettingDefinitions(): SettingDefinitionItem[] {
    const locale = this.locale();
    return [
      // Obsidian leaves out a row without a name.
      { name: productName, desc: shellText(locale, 'settingsIntro'), searchable: false },
      ...settingDefinitions(this.rows()),
    ];
  }

  override getControlValue(key: string): unknown {
    return this.rows().find((row) => row.id === key)?.value;
  }

  override setControlValue(key: string, value: unknown): void {
    const spec = settingSpecs.find((item) => item.id === key);
    if (spec === undefined) {
      return;
    }
    this.settings.set(key, typeof value === 'boolean' ? value : settingValue(spec, String(value)));
    if (key === settingIds.locale) {
      // The screen language names the rows: make them again in it.
      this.update();
    }
  }

  private rows(): ReadonlyArray<SettingRow> {
    return settingRows(settingSpecs, this.settings, this.locale());
  }

  override display(): void {
    this.draw();
  }

  private draw(): void {
    const { containerEl } = this;
    containerEl.empty();
    const locale = this.locale();
    containerEl.createEl('p', { text: shellText(locale, 'settingsIntro') });
    for (const row of this.rows()) {
      const spec = settingSpecs.find((item) => item.id === row.id);
      if (spec === undefined) {
        continue;
      }
      const setting = new Setting(containerEl).setName(row.name).setDesc(row.description);
      if (row.kind === 'toggle') {
        setting.addToggle((toggle) =>
          toggle.setValue(row.value).onChange((value) => {
            this.settings.set(row.id, value);
          }),
        );
      } else {
        setting.addDropdown((dropdown) => {
          for (const option of row.options) {
            dropdown.addOption(option.value, option.label);
          }
          dropdown.setValue(row.value).onChange((text) => {
            this.settings.set(row.id, settingValue(spec, text));
            // The screen language names the rows: draw them again in it.
            this.draw();
          });
        });
      }
    }
  }
}
