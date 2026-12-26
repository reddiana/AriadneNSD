// The screen of an NS diagram tab: the same editor UI as the web (menu bar, toolbar, canvas,
// status bar, 04-obsidian-plugin 1), without the web's open · save places, since Obsidian opens
// and keeps the files. The examples open as files of the vault.
import type { Locale } from '@ariadne-nsd/core';
import type { Appearance, EditorHandle, ExamplesHost, SettingsStore } from '@ariadne-nsd/editor';
import { EditorApp } from '@ariadne-nsd/editor';
import type { ReactElement } from 'react';
import { useEffect, useState } from 'react';

/** The site of the user guide and the algorithm gallery (06-web 5). */
const site = 'https://ariadnensd.com/';

/** The folder of a screen language's pages on the site: English at the root (06-web 5). */
const pageFolders: Readonly<Record<Locale, string>> = { en: '', ko: 'ko/', de: 'de/' };

export type ViewAppProps = {
  readonly handle: EditorHandle;
  readonly canvas: HTMLElement;
  readonly settings: SettingsStore;
  readonly locale: Locale;
  readonly onLocale: (listener: (locale: Locale) => void) => () => void;
  readonly appearance: Appearance;
  readonly onAppearance: (listener: (appearance: Appearance) => void) => () => void;
  /** The examples (R-EDIT-25). The same object on every render: its commands are made from it. */
  readonly examples: ExamplesHost;
};

/** The editor's UI, following Obsidian's theme and the screen language setting. */
export function ViewApp(props: ViewAppProps): ReactElement {
  const { handle, onAppearance, onLocale } = props;
  const [appearance, setAppearance] = useState(props.appearance);
  const [locale, setLocale] = useState(props.locale);
  useEffect(
    () =>
      onAppearance((next) => {
        setAppearance(next);
        handle.setAppearance(next);
      }),
    [handle, onAppearance],
  );
  useEffect(() => onLocale(setLocale), [onLocale]);
  return (
    <EditorApp
      handle={handle}
      canvas={props.canvas}
      locale={locale}
      appearance={appearance}
      settings={props.settings}
      manualUrl={`${site}manual/${pageFolders[locale]}`}
      galleryUrl={`${site}gallery/${pageFolders[locale]}`}
      hasWhatsNew={false}
      examples={props.examples}
    />
  );
}
