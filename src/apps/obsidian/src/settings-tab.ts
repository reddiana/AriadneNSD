// The plugin's settings tab (ADR-0033): the editor's user settings (`SettingsSchema`, scope
// `user`) drawn with Obsidian's own controls. The same store backs File › Preferences… in each
// tab, so a change on either side shows on the other.
import type { Locale } from '@ariadne-nsd/core';
import type { SettingsStore } from '@ariadne-nsd/editor';
import { settingSpecs } from '@ariadne-nsd/editor';
import type { App, Plugin } from 'obsidian';
import { PluginSettingTab, Setting } from 'obsidian';

import { settingRows, settingValue } from './host-lists';
import { shellText } from './messages';

export class NsSettingTab extends PluginSettingTab {
  constructor(
    app: App,
    plugin: Plugin,
    private readonly settings: SettingsStore,
    private readonly locale: () => Locale,
  ) {
    super(app, plugin);
  }

  // `display` is the stable hook across supported Obsidian versions; `getSettingDefinitions` needs 1.13.
  override display(): void {
    const { containerEl } = this;
    containerEl.empty();
    const locale = this.locale();
    containerEl.createEl('p', { text: shellText(locale, 'settingsIntro') });
    for (const row of settingRows(settingSpecs, this.settings, locale)) {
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
            // eslint-disable-next-line @typescript-eslint/no-deprecated -- see `display` above
            this.display();
          });
        });
      }
    }
  }
}
