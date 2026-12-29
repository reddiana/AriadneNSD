// The status bar: what is selected and the latest notice, with a close button on a warning
// (06-web 7: "선택한 것과 알림만", UX MD3). The same notice is in a toast (toasts.tsx, UX NT2).
// Questions are asked in a modal, never here.

import type { ReactElement } from 'react';
import { useEffect, useState } from 'react';

import { useChrome, useChromeState, useDocStatus } from './use-engine';

/** How long an `info` notice stays in the status bar, and any notice but a warning in its toast. */
export const noticeMilliseconds = 6000;

/** The refusal of an editing key or gesture in a view only document. */
export const readOnlyMessage = 'reason.readOnly';

/**
 * Hides an `info` notice some seconds after it appeared; a `warn` notice stays until it is closed
 * or another notice comes (06-web: the shell's warnings are told here too). A new notice (new id)
 * shows again. Returns whether it shows and a function that closes it.
 */
export function useVisibleNotice(
  id: number | null,
  level: 'info' | 'warn' | null,
): readonly [boolean, () => void] {
  const [hiddenId, setHiddenId] = useState<number | null>(null);
  useEffect(() => {
    if (id === null || level !== 'info') return;
    const timer = window.setTimeout(() => {
      setHiddenId(id);
    }, noticeMilliseconds);
    return () => {
      window.clearTimeout(timer);
    };
  }, [id, level]);
  const close = (): void => {
    setHiddenId(id);
  };
  return [id !== null && id !== hiddenId, close] as const;
}

/** The status bar at the bottom of the editor. */
export function StatusBar(): ReactElement {
  const { handle, format, text } = useChrome();
  const state = useChromeState(handle);
  const status = useDocStatus(handle);
  const [isNoticeVisible, closeNotice] = useVisibleNotice(
    state.notice?.id ?? null,
    state.notice?.level ?? null,
  );
  const { notice } = state;

  return (
    <div className="ans-statusbar" role="status" aria-label={text('status.label')}>
      <span className="ans-selection" data-testid="selection">
        {state.selection === null ? text('status.nothingSelected') : format(state.selection)}
      </span>
      {notice && isNoticeVisible && (
        <>
          <span
            className="ans-notice"
            data-level={notice.level}
            key={notice.id}
            title={format(notice.message)}
            // Read out by the toasts already, at once.
            aria-hidden={notice.kind === 'warning' || undefined}
          >
            {format(notice.message)}
          </span>
          {notice.level === 'warn' && (
            <button
              type="button"
              className="ans-notice-close"
              aria-label={text('notice.close')}
              onClick={closeNotice}
            >
              ✕
            </button>
          )}
        </>
      )}
      {state.mode !== 'normal' && (
        <span className="ans-mode">
          {format(state.mode === 'editing' ? 'mode.editing' : 'mode.visual')}
        </span>
      )}
      {status.readOnly && <span className="ans-mode">{text('status.readOnly')}</span>}
    </div>
  );
}
