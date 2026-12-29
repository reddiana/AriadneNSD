// The toasts at the top right of the diagram (UX NT2): every notice shows here as well as in the
// status bar. A warning stays until it is closed or over (`ChromeState.warnings`); a result, a
// hint or a refusal goes away after some seconds, and a later one takes its place. Nothing moves,
// and the keyboard focus stays where it is.

import type { ReactElement, RefObject } from 'react';
import { useEffect, useRef, useState } from 'react';

import type { Notice } from './engine-api';
import { StrokeIcon } from './icons';
import { noticeMilliseconds, readOnlyMessage } from './status-bar';
import { useChrome, useChromeState } from './use-engine';

/** How many warnings show at once; the rest are counted. */
const mostWarnings = 3;

/** A diagram area this narrow (px) shows one toast at a time, over its whole width. */
const narrowWidth = 480;

/** Whether an element is narrow. By its own width: a pane of Obsidian is not the window. */
function useIsNarrow(ref: RefObject<HTMLElement | null>): boolean {
  const [isNarrow, setNarrow] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      setNarrow(element.clientWidth <= narrowWidth);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, [ref]);
  return isNarrow;
}

/** The toasts. `isUnderModal`: a modal is open, so one toast shows, above it. */
export function Toasts({
  isUnderModal,
  isViewMode,
}: {
  readonly isUnderModal: boolean;
  readonly isViewMode: boolean;
}): ReactElement {
  const { handle, format, text } = useChrome();
  const { notice, warnings } = useChromeState(handle);
  const [hiddenId, setHiddenId] = useState<number | null>(null);
  const [isHeld, setHeld] = useState(false);
  const areaRef = useRef<HTMLDivElement>(null);
  const isNarrow = useIsNarrow(areaRef);

  // View mode answers an edit with its own hint by the selection (UX SH7).
  const isAnswered = isViewMode && notice?.message === readOnlyMessage;
  const passing =
    notice !== null && notice.kind !== 'warning' && notice.id !== hiddenId && !isAnswered
      ? notice
      : null;
  const passingId = passing?.id ?? null;
  useEffect(() => {
    if (passingId === null || isHeld) return;
    const timer = window.setTimeout(() => {
      setHiddenId(passingId);
    }, noticeMilliseconds);
    return () => {
      window.clearTimeout(timer);
    };
  }, [passingId, isHeld]);
  // The toast under the pointer went away: no leave event comes.
  useEffect(() => {
    setHeld(false);
  }, [passingId]);

  const isSingle = isUnderModal || isNarrow;
  const shown = isSingle ? warnings.slice(0, passing ? 0 : 1) : warnings.slice(0, mostWarnings);
  const more = warnings.length - shown.length;

  const toast = (item: Notice, close: () => void): ReactElement => (
    <div
      className="ans-toast"
      data-level={item.level}
      data-testid="toast"
      key={item.id}
      // A press on a toast must not take the keys from the diagram or end the text editing.
      onMouseDown={(event) => {
        event.preventDefault();
      }}
      {...(item === passing
        ? {
            onMouseEnter: () => {
              setHeld(true);
            },
            onMouseLeave: () => {
              setHeld(false);
            },
          }
        : {})}
    >
      {item.level === 'warn' && <StrokeIcon icon="notice.warning" />}
      <span className="ans-toast-text">{format(item.message)}</span>
      <button
        type="button"
        className="ans-toast-close"
        aria-label={text('notice.close')}
        onClick={(event) => {
          const button = event.currentTarget;
          const hadFocus = button.ownerDocument.activeElement === button;
          close();
          if (hadFocus) handle.focus();
        }}
      >
        ✕
      </button>
    </div>
  );

  return (
    <div className="ans-toast-area" ref={areaRef} data-over-modal={isUnderModal || undefined}>
      {/* Read out at once. The status bar tells the other notices; the toasts have no role, so
          that nothing is read twice. */}
      <div className="ans-toast-said" role="alert">
        {notice?.kind === 'warning' && <span key={notice.id}>{format(notice.message)}</span>}
      </div>
      {(shown.length > 0 || passing !== null) && (
        <div className="ans-toasts" data-narrow={isNarrow || undefined}>
          {shown.map((warning) =>
            toast(warning, () => {
              handle.closeWarning(warning.id);
            }),
          )}
          {/* Under the warnings, so that their close buttons do not move. */}
          {passing &&
            toast(passing, () => {
              setHiddenId(passing.id);
            })}
          {more > 0 && <div className="ans-toast-more">{text('notice.more', { count: more })}</div>}
        </div>
      )}
    </div>
  );
}
