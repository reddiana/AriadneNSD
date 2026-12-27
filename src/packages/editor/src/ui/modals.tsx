// The modals over the editor: the shortcut list (`?`), preferences (Ctrl+,), document settings,
// About and What's New (06-web 7, UX W4 · W5). Esc or the backdrop closes them.

import { coreVersion } from '@ariadne-nsd/core';
import type { KeyboardEvent, ReactElement, ReactNode } from 'react';
import { useEffect, useReducer, useRef, useState } from 'react';

import { editorVersion } from '../version';
import type { CommandView } from './command-view';
import type { Dialog, SettingSpec, SettingsStore } from './engine-api';
import { displayKey, splitKeys } from './keys';
import { menuOrder } from './menu-model';
import type { Chrome } from './use-engine';
import { useChrome, useCommands } from './use-engine';

/** A modal window with a title bar and a close button. */
export function Modal({
  title,
  onClose,
  children,
  size,
  isPageHeading = false,
}: {
  readonly title: string;
  readonly onClose: () => void;
  readonly children: ReactNode;
  /** `narrow` for a short message such as About; the default fits tables and lists. */
  readonly size?: 'narrow';
  /**
   * The title is the page's main heading (an h1, larger): the first visit's welcome with the
   * front page introduction (UX SR2). Otherwise an h2.
   */
  readonly isPageHeading?: boolean;
}): ReactElement {
  const { text } = useChrome();
  const dialogRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    dialogRef.current?.focus();
  }, []);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    onClose();
  }

  return (
    <div
      className="ans-modal"
      data-size={size}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      tabIndex={-1}
      ref={dialogRef}
      onKeyDown={onKeyDown}
    >
      <header>
        {isPageHeading ? <h1>{title}</h1> : <h2>{title}</h2>}
        <button
          type="button"
          className="ans-close"
          onClick={onClose}
          aria-label={text('modal.close')}
        >
          ✕
        </button>
      </header>
      <div className="ans-modal-body">{children}</div>
    </div>
  );
}

function keyCell(keys: ReadonlyArray<string>): ReactNode {
  return keys.map((key, index) => (
    <span key={key}>
      {index > 0 && ', '}
      <kbd>{displayKey(key)}</kbd>
    </span>
  ));
}

/** Groups commands that have keys by their menu, in menu-bar order; others come last. */
function shortcutGroups(
  commands: ReadonlyArray<CommandView>,
): ReadonlyArray<{ readonly menu: string | null; readonly commands: ReadonlyArray<CommandView> }> {
  const withKeys = commands.filter((command) => command.keys.length > 0);
  const groups: { menu: string | null; commands: CommandView[] }[] = menuOrder.map((menu) => ({
    menu,
    commands: withKeys.filter((command) => command.menu?.menu === menu),
  }));
  groups.push({ menu: null, commands: withKeys.filter((command) => command.menu === null) });
  return groups.filter((group) => group.commands.length > 0);
}

/** The key table modal (`?`): every command with its Vim and standard keys (08-keymap). */
export function ShortcutsModal({ onClose }: { readonly onClose: () => void }): ReactElement {
  const { text } = useChrome();
  const commands = useCommands();
  return (
    <Modal title={text('shortcuts.title')} onClose={onClose}>
      <table className="ans-keytable">
        <thead>
          <tr>
            <th>{text('shortcuts.command')}</th>
            <th>{text('shortcuts.vimKey')}</th>
            <th>{text('shortcuts.standardKey')}</th>
          </tr>
        </thead>
        {shortcutGroups(commands).map((group) => (
          <tbody key={group.menu ?? 'other'}>
            {group.menu !== null && (
              <tr className="ans-group">
                <th colSpan={3}>{text(`menu.${group.menu as (typeof menuOrder)[number]}`)}</th>
              </tr>
            )}
            {group.commands.map((command) => {
              const { vim, standard } = splitKeys(command.keys);
              return (
                <tr key={command.id}>
                  <td>{command.title}</td>
                  <td>{keyCell(vim)}</td>
                  <td>{keyCell(standard)}</td>
                </tr>
              );
            })}
          </tbody>
        ))}
      </table>
    </Modal>
  );
}

/** Reads and writes the values of one scope of settings. */
type SettingValues = {
  get(spec: SettingSpec): unknown;
  set(spec: SettingSpec, value: string | number | boolean): void;
  /** Calls the listener when any value may have changed elsewhere. */
  subscribe(listener: () => void): () => void;
};

function valueTitle(spec: SettingSpec, index: number, value: unknown, chrome: Chrome): string {
  const title = spec.valueTitles?.[index];
  if (title !== undefined) return chrome.format(title);
  if (typeof value === 'boolean') return chrome.text(value ? 'value.on' : 'value.off');
  return String(value);
}

function SettingField({
  spec,
  values,
}: {
  readonly spec: SettingSpec;
  readonly values: SettingValues;
}): ReactElement {
  const chrome = useChrome();
  const current = values.get(spec) ?? spec.defaultValue;
  const selected = Math.max(
    spec.values.findIndex((value) => value === current),
    0,
  );
  const id = `ans-setting-${spec.id}`;
  const hintId = `${id}-hint`;
  return (
    <div className="ans-field">
      <span className="ans-field-title">
        <label htmlFor={id}>{chrome.format(spec.title)}</label>
        {spec.hint !== undefined && (
          <span id={hintId} className="ans-field-hint">
            {chrome.format(spec.hint)}
          </span>
        )}
      </span>
      <select
        id={id}
        aria-describedby={spec.hint === undefined ? undefined : hintId}
        value={selected}
        onChange={(event) => {
          const value = spec.values[Number(event.target.value)];
          if (value !== undefined) values.set(spec, value);
        }}
      >
        {spec.values.map((value, index) => (
          <option key={String(value)} value={index}>
            {valueTitle(spec, index, value, chrome)}
          </option>
        ))}
      </select>
    </div>
  );
}

function SettingsForm({
  scope,
  values,
}: {
  readonly scope: SettingSpec['scope'];
  readonly values: SettingValues;
}): ReactElement {
  const { handle, text } = useChrome();
  const [, refresh] = useReducer((count: number) => count + 1, 0);
  useEffect(() => values.subscribe(refresh), [values]);
  const specs = handle.settingsSchema.list().filter((spec) => spec.scope === scope);
  if (specs.length === 0) return <p className="ans-note">{text('preferences.empty')}</p>;
  return (
    <>
      {specs.map((spec) => (
        <SettingField key={spec.id} spec={spec} values={values} />
      ))}
    </>
  );
}

/** File › Preferences… (Ctrl+,): the user's settings, kept by the shell (UX W5). */
export function PreferencesModal({
  settings,
  onClose,
}: {
  readonly settings: SettingsStore;
  readonly onClose: () => void;
}): ReactElement {
  const { text } = useChrome();
  const values = useRef<SettingValues>({
    get: (spec) => settings.get(spec.id),
    set: (spec, value) => {
      settings.set(spec.id, value);
    },
    subscribe: (listener) => settings.onChange(listener),
  }).current;
  return (
    <Modal title={text('preferences.title')} onClose={onClose}>
      <p className="ans-note">{text('preferences.note')}</p>
      <SettingsForm scope="user" values={values} />
    </Modal>
  );
}

/** Diagram › Document Settings…: the settings saved in the file (UX W5). */
export function DocumentSettingsModal({ onClose }: { readonly onClose: () => void }): ReactElement {
  const { handle, text } = useChrome();
  const values = useRef<SettingValues>({
    get: (spec) => handle.documentSetting(spec.id),
    set: (spec, value) => {
      handle.setDocumentSetting(spec.id, value);
    },
    subscribe: (listener) => handle.onStatus(listener),
  }).current;
  return (
    <Modal title={text('documentSettings.title')} onClose={onClose}>
      <p className="ans-note">{text('documentSettings.note')}</p>
      <SettingsForm scope="document" values={values} />
    </Modal>
  );
}

const repositoryUrl = 'https://github.com/reddiana/AriadneNSD';
const productName = 'AriadneNSD';

/**
 * Help › About AriadneNSD. The links are plain anchors: every shell's web view opens them on its
 * own, so the editor needs no port to the shell for them.
 */
export function AboutModal({ onClose }: { readonly onClose: () => void }): ReactElement {
  const { text, handle } = useChrome();
  // The logo is a module of its own, fetched when the modal opens (about-logo.ts); its box keeps
  // the place meanwhile so nothing moves when it arrives.
  const [logo, setLogo] = useState<{ readonly picture: string; readonly word: string } | null>(
    null,
  );
  useEffect(() => {
    let isOpen = true;
    const load = async (): Promise<void> => {
      const { aboutLogoSvg, aboutWordmarkSvg } = await import('./about-logo');
      if (isOpen) {
        setLogo({
          picture: `data:image/svg+xml,${encodeURIComponent(aboutLogoSvg)}`,
          word: `data:image/svg+xml,${encodeURIComponent(aboutWordmarkSvg)}`,
        });
      }
    };
    void load();
    return () => {
      isOpen = false;
    };
  }, []);
  return (
    <Modal title={text('about.title')} onClose={onClose} size="narrow">
      {/* Picture logo, word logo and version in the middle on top, the rest on the left (M74 A1).
          The word logo stands for the name; the title above spells it as text. */}
      <div className="ans-about-head">
        {logo === null ? (
          <>
            <span className="ans-about-logo" />
            <span className="ans-about-wordmark" />
          </>
        ) : (
          <>
            <img className="ans-about-logo" src={logo.picture} width={128} height={128} alt="" />
            <img
              className="ans-about-wordmark"
              src={logo.word}
              width={176}
              height={22}
              alt={productName}
            />
          </>
        )}
        <p className="ans-note">
          {text('about.version', {
            version: handle.shellVersion,
            core: coreVersion,
            editor: editorVersion,
          })}
        </p>
      </div>
      <p>{text('about.body')}</p>
      <dl className="ans-about-links">
        {(
          [
            // The site's About in the screen language: /about (English) or /about/ko (Korean).
            ['about.docs', text('about.docsUrl')],
            ['about.repository', repositoryUrl],
          ] as const
        ).map(([label, url]) => (
          <div key={url}>
            <dt>{text(label)}</dt>
            {/* The full address is the link text, so it can be read, copied and shared (UX W4). */}
            <dd>
              <a href={url} target="_blank" rel="noopener noreferrer">
                {url}
              </a>
            </dd>
          </div>
        ))}
      </dl>
    </Modal>
  );
}

/** Help › What's New in This Version. */
export function WhatsNewModal({ onClose }: { readonly onClose: () => void }): ReactElement {
  const { text } = useChrome();
  // The body is one message: the first line is a sentence, the lines that start with "- " a list.
  const [lead = '', ...lines] = text('whatsNew.body').split('\n');
  const items = lines.filter((line) => line.startsWith('- ')).map((line) => line.slice(2));
  return (
    <Modal title={text('whatsNew.title')} onClose={onClose}>
      <p>{lead}</p>
      {items.length > 0 && (
        <ul>
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
    </Modal>
  );
}

/**
 * A shell's question (03-editor 6 addition): "Restore last time's changes?" or a file name.
 * Enter answers with the confirm button; Esc and the close button close it without an answer.
 */
export function DialogModal({ dialog }: { readonly dialog: Dialog }): ReactElement {
  const { format, text } = useChrome();
  const [value, setValue] = useState(dialog.input ?? '');
  const { checks } = dialog;
  const [checked, setChecked] = useState<ReadonlyArray<string>>(
    () => checks?.filter((check) => check.isChecked).map((check) => check.id) ?? [],
  );
  const firstCheckRef = useRef<HTMLInputElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const textAreaRef = useRef<HTMLTextAreaElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const field = inputRef.current ?? textAreaRef.current;
    if (field) {
      field.focus();
      field.select();
    } else if (firstCheckRef.current) {
      firstCheckRef.current.focus();
    } else {
      confirmRef.current?.focus();
    }
  }, []);
  const accept = (): void => {
    if (checks !== undefined) {
      // Enter in a checkbox submits too: nothing ticked is not an answer.
      if (checked.length > 0) dialog.answerChecks?.(checked);
      return;
    }
    dialog.answer(dialog.input === null ? '' : value);
  };
  const cancel = (): void => {
    dialog.answer(null);
  };
  return (
    <Modal
      title={dialog.title === undefined ? text('dialog.label') : format(dialog.title)}
      onClose={() => {
        dialog.dismiss();
      }}
    >
      <form
        className="ans-dialog"
        onSubmit={(event) => {
          event.preventDefault();
          accept();
        }}
      >
        <p>{format(dialog.message)}</p>
        {checks !== undefined && (
          <div className="ans-dialog-checks">
            {checks.map((check, index) => (
              <label key={check.id}>
                <input
                  type="checkbox"
                  ref={index === 0 ? firstCheckRef : undefined}
                  checked={checked.includes(check.id)}
                  onChange={(event) => {
                    const isTicked = event.target.checked;
                    setChecked((ids) =>
                      isTicked ? [...ids, check.id] : ids.filter((id) => id !== check.id),
                    );
                  }}
                />
                <span>{format(check.title)}</span>
                {check.detail !== undefined && <span>{format(check.detail)}</span>}
                {check.warning !== undefined && <small>{format(check.warning)}</small>}
              </label>
            ))}
          </div>
        )}
        {dialog.input !== null && dialog.isMultiline === true && (
          // Several lines (UX JP3): Enter adds a line, Ctrl+Enter answers.
          <textarea
            ref={textAreaRef}
            rows={8}
            spellCheck={false}
            aria-label={format(dialog.message)}
            value={value}
            onChange={(event) => {
              setValue(event.target.value);
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
                event.preventDefault();
                accept();
              }
            }}
          />
        )}
        {dialog.input !== null && dialog.isMultiline !== true && (
          <input
            ref={inputRef}
            type="text"
            aria-label={format(dialog.message)}
            value={value}
            onChange={(event) => {
              setValue(event.target.value);
            }}
          />
        )}
        <div className="ans-dialog-buttons">
          {dialog.other !== null && (
            <button
              type="button"
              onClick={() => {
                dialog.answerOther();
              }}
            >
              {format(dialog.other)}
            </button>
          )}
          <button type="button" onClick={cancel}>
            {format(dialog.cancel)}
          </button>
          {dialog.second !== undefined && (
            <button
              type="button"
              onClick={() => {
                dialog.answerSecond?.();
              }}
            >
              {format(dialog.second)}
            </button>
          )}
          <button
            type="submit"
            ref={confirmRef}
            data-default="true"
            disabled={checks !== undefined && checked.length === 0}
          >
            {format(dialog.confirm)}
          </button>
        </div>
      </form>
    </Modal>
  );
}
