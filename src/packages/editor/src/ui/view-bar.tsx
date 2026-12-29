// The chrome of view mode (R-WEB-06, 10-screen-layout "보기 모드"): in place of the menu bar, the
// toolbar and the status bar, one slim bar with the product name, the document's name, the latest
// notice, "Editable diagram" and the one button "Edit" (UX SH3, SH4). So that a share link does
// not read as a picture link (UX SH6), a card over the diagram says it can be edited when view
// mode starts, and trying to edit shows "Edit" right where the eyes are instead of a refusal.

import type { ReactElement } from 'react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import { StrokeIcon } from './icons';
import { keyHintPlace } from './key-hint';
import { readOnlyMessage, useVisibleNotice } from './status-bar';
import { useChrome, useChromeState, useDocStatus } from './use-engine';

/** Not translated: the product name. */
const productName = 'AriadneNSD';

/** How long the try hint stays (it needs no reading beyond two words and a button). */
const tryHintMilliseconds = 4000;

export type ViewBarProps = {
  /** "Edit": the shell makes the document editable and the editing UI comes back. */
  readonly onEdit: () => void;
};

/** The bar, the card and the try hint of view mode. */
export function ViewBar({ onEdit }: ViewBarProps): ReactElement {
  const { handle, format, text } = useChrome();
  const status = useDocStatus(handle);
  const { notice } = useChromeState(handle);
  const [isNoticeVisible] = useVisibleNotice(notice?.id ?? null, notice?.level ?? null);
  const [isIntroShown, setIntroShown] = useState(true);
  // Bumped to play the button's pulse once more: when the card closes, when an edit is refused.
  const [pulse, setPulse] = useState(0);
  const [tryHintId, setTryHintId] = useState<number | null>(null);
  const editRef = useRef<HTMLButtonElement>(null);

  // Taking the attribute off and on again restarts the animation on the same button. A new button
  // (a key) would lose the press that closed the card, and the focus.
  useLayoutEffect(() => {
    const button = editRef.current;
    if (!button || pulse === 0) return;
    button.removeAttribute('data-pulse');
    button.getBoundingClientRect(); // Flushes the style in between, or nothing restarts.
    button.setAttribute('data-pulse', 'true');
  }, [pulse]);

  // The refusal shows the try hint instead.
  const isRefusal = notice?.message === readOnlyMessage;
  useEffect(() => {
    if (!isRefusal) return;
    setIntroShown(false);
    setTryHintId(notice.id);
    setPulse((count) => count + 1);
    const timer = window.setTimeout(() => {
      setTryHintId((id) => (id === notice.id ? null : id));
    }, tryHintMilliseconds);
    return () => {
      window.clearTimeout(timer);
    };
  }, [isRefusal, notice]);

  const edit = (): void => {
    onEdit();
    handle.focus();
  };
  const closeIntro = (): void => {
    if (!isIntroShown) return;
    setIntroShown(false);
    setPulse((count) => count + 1);
  };

  return (
    <>
      <div className="ans-viewbar" role="toolbar" aria-label={text('view.label')}>
        <span className="ans-brand">{productName}</span>
        <span className="ans-view-name" data-testid="file-name">
          {status.name}
        </span>
        <span className="ans-view-notice" role="status">
          {notice && !isRefusal && isNoticeVisible && (
            <span
              className="ans-notice"
              data-level={notice.level}
              key={notice.id}
              // Read out by the toasts already, at once.
              aria-hidden={notice.kind === 'warning' || undefined}
            >
              {format(notice.message)}
            </span>
          )}
        </span>
        <span className="ans-view-mode">{text('view.hint')}</span>
        <button
          type="button"
          ref={editRef}
          className="ans-view-edit"
          data-testid="view-edit"
          data-pulse={pulse > 0 ? 'true' : undefined}
          title={text('view.editTip')}
          onClick={edit}
        >
          <StrokeIcon icon="view.edit" />
          {text('view.edit')}
        </button>
      </div>
      {isIntroShown && <ViewIntro onEdit={edit} onClose={closeIntro} />}
      {tryHintId !== null && <TryHint key={tryHintId} onEdit={edit} />}
    </>
  );
}

/**
 * The card just under the bar, in the middle, when view mode starts: this is an editor, not a
 * picture. "Just view", `Esc` or a press anywhere outside it closes it.
 */
function ViewIntro({
  onEdit,
  onClose,
}: {
  readonly onEdit: () => void;
  readonly onClose: () => void;
}): ReactElement {
  const { text } = useChrome();
  const cardRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const doc = cardRef.current?.ownerDocument;
    if (!doc) return;
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') closeRef.current();
    };
    const onPointer = (event: PointerEvent): void => {
      if (!cardRef.current?.contains(event.target as Node | null)) closeRef.current();
    };
    // Capture: the canvas handles its own keys and presses, and the card must still hear them.
    doc.addEventListener('keydown', onKey, true);
    doc.addEventListener('pointerdown', onPointer, true);
    return () => {
      doc.removeEventListener('keydown', onKey, true);
      doc.removeEventListener('pointerdown', onPointer, true);
    };
  }, []);

  return (
    <div
      className="ans-view-intro"
      role="note"
      aria-labelledby="ans-view-intro-title"
      ref={cardRef}
      data-testid="view-intro"
    >
      <div className="ans-view-intro-title" id="ans-view-intro-title">
        {text('view.introTitle')}
      </div>
      <p>{text('view.introBody')}</p>
      <div className="ans-view-intro-buttons">
        <button type="button" className="ans-view-intro-close" onClick={onClose}>
          {text('view.introClose')}
        </button>
        <button type="button" className="ans-view-edit" onClick={onEdit}>
          <StrokeIcon icon="view.edit" />
          {text('view.edit')}
        </button>
      </div>
    </div>
  );
}

/** "To change it: [Edit]" by the selection, after an editing key or gesture is refused. */
function TryHint({ onEdit }: { readonly onEdit: () => void }): ReactElement {
  const { handle, text } = useChrome();
  const boxRef = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<{ left: number; top: number } | null>(null);

  useLayoutEffect(() => {
    const box = boxRef.current;
    const view = box?.ownerDocument.defaultView;
    if (!box || !view) return;
    const anchor = handle.popupAnchor();
    const { width, height } = box.getBoundingClientRect();
    setPlace(
      keyHintPlace(
        anchor,
        anchor.top,
        { width, height },
        { width: view.innerWidth, height: view.innerHeight },
      ),
    );
  }, [handle]);

  return (
    <div
      className="ans-view-try"
      role="status"
      ref={boxRef}
      data-testid="view-try"
      // Pressing the hint must not take the keys from the diagram.
      onMouseDown={(event) => {
        event.preventDefault();
      }}
      style={place ?? { left: 0, top: 0, visibility: 'hidden' }}
    >
      <span>{text('view.tryHint')}</span>
      <button type="button" className="ans-view-edit" onClick={onEdit}>
        <StrokeIcon icon="view.edit" />
        {text('view.edit')}
      </button>
    </div>
  );
}
