// The window every modal is made of, and the shell's questions. Esc or the backdrop closes them.
// The modals of the menus are fetched when they open: info-modals.tsx.

import type { KeyboardEvent, ReactElement, ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';

import type { Dialog } from './engine-api';
import { useChrome } from './use-engine';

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
