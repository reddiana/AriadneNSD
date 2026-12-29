// @vitest-environment happy-dom
// The toasts at the top right of the diagram (UX NT2).
import { act, cleanup, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { Notice } from './engine-api';
import type { FakeEngine } from './test-support';
import { fakeEngine, renderApp } from './test-support';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const warning = (id: number, message: string): Notice => ({
  id,
  message,
  kind: 'warning',
  level: 'warn',
});
const info = (id: number, message: string): Notice => ({
  id,
  message,
  kind: 'notice',
  level: 'info',
});

/** The words of the toasts, from the top. */
const toasts = (): (string | null)[] =>
  screen
    .queryAllByTestId('toast')
    .map((toast) => toast.querySelector('.ans-toast-text')?.textContent ?? null);

function tell(engine: FakeEngine, notice: Notice, warnings?: ReadonlyArray<Notice>): void {
  act(() => {
    engine.setChrome({ notice, ...(warnings === undefined ? {} : { warnings }) });
  });
}

const wait = (milliseconds: number): void => {
  act(() => {
    vi.advanceTimersByTime(milliseconds);
  });
};

describe('toasts (UX NT2)', () => {
  it('T-3908: a result shows in a toast and in the status bar, and the toast goes after 6 seconds', () => {
    const engine = fakeEngine([]);
    renderApp(engine);
    tell(engine, info(1, 'Copied.'));
    expect(toasts()).toEqual(['Copied.']);
    expect(within(screen.getByRole('status')).getByText('Copied.')).toBeTruthy();
    wait(5900);
    expect(toasts()).toEqual(['Copied.']);
    wait(200);
    expect(toasts()).toEqual([]);
  });

  it('T-3909: a refusal goes after 6 seconds too, and stays in the status bar', () => {
    const engine = fakeEngine([]);
    renderApp(engine);
    tell(engine, { id: 1, message: 'Not here.', kind: 'reason', level: 'warn' });
    expect(toasts()).toEqual(['Not here.']);
    wait(6100);
    expect(toasts()).toEqual([]);
    expect(within(screen.getByRole('status')).getByText('Not here.')).toBeTruthy();
  });

  it('T-3910: a warning stays, over a later result, until its toast is closed', () => {
    const engine = fakeEngine([]);
    renderApp(engine);
    const lost = warning(1, 'Not saved.');
    tell(engine, lost, [lost]);
    tell(engine, info(2, 'Copied.'));
    expect(toasts()).toEqual(['Not saved.', 'Copied.']);
    wait(60_000);
    expect(toasts()).toEqual(['Not saved.']);
    fireEvent.click(
      within(screen.getByTestId('toast')).getByRole('button', { name: 'Close the message' }),
    );
    expect(toasts()).toEqual([]);
  });

  it('T-3911: the pointer on a toast holds it', () => {
    const engine = fakeEngine([]);
    renderApp(engine);
    tell(engine, info(1, 'Copied.'));
    fireEvent.mouseEnter(screen.getByTestId('toast'));
    wait(20_000);
    expect(toasts()).toEqual(['Copied.']);
    fireEvent.mouseLeave(screen.getByTestId('toast'));
    wait(6100);
    expect(toasts()).toEqual([]);
  });

  it('T-3912: three warnings show, the rest are counted, and closing one brings up the next', () => {
    const engine = fakeEngine([]);
    renderApp(engine);
    const all = [5, 4, 3, 2, 1].map((id) => warning(id, `Warning ${String(id)}`));
    tell(engine, warning(5, 'Warning 5'), all);
    expect(toasts()).toEqual(['Warning 5', 'Warning 4', 'Warning 3']);
    expect(screen.getByText('2 more')).toBeTruthy();
    const [first] = screen.getAllByTestId('toast');
    if (first === undefined) throw new Error('no toast');
    fireEvent.click(within(first).getByRole('button'));
    expect(toasts()).toEqual(['Warning 4', 'Warning 3', 'Warning 2']);
    expect(screen.getByText('1 more')).toBeTruthy();
  });

  it('T-3913: with a modal open one toast shows, and closing it leaves the modal', () => {
    const engine = fakeEngine([]);
    renderApp(engine);
    const both = [warning(2, 'Two.'), warning(1, 'One.')];
    act(() => {
      engine.setChrome({
        warnings: both,
        dialog: {
          id: 1,
          message: 'Leave?',
          input: null,
          confirm: 'OK',
          cancel: 'Cancel',
          other: null,
          answer: () => undefined,
          answerOther: () => undefined,
          dismiss: () => undefined,
        },
      });
    });
    expect(toasts()).toEqual(['Two.']);
    expect(screen.getByText('1 more')).toBeTruthy();
    fireEvent.click(within(screen.getByTestId('toast')).getByRole('button'));
    expect(toasts()).toEqual(['One.']);
    expect(screen.getByRole('dialog')).toBeTruthy();
  });

  it('T-3914: a narrow diagram area shows one toast', () => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(private readonly tell: () => void) {}
        observe(): void {
          // happy-dom has no layout: the width is 0, which is narrow.
          this.tell();
        }
        unobserve(): void {
          // Nothing to stop.
        }
        disconnect(): void {
          // Nothing to stop.
        }
      },
    );
    const engine = fakeEngine([]);
    renderApp(engine);
    tell(engine, warning(2, 'Two.'), [warning(2, 'Two.'), warning(1, 'One.')]);
    expect(toasts()).toEqual(['Two.']);
    tell(engine, info(3, 'Copied.'));
    expect(toasts()).toEqual(['Copied.']);
    expect(screen.getByText('2 more')).toBeTruthy();
  });

  it('T-3915: a toast does not take the focus, and closing it from the keyboard gives the keys back', () => {
    const engine = fakeEngine([]);
    renderApp(engine);
    const focus = vi.spyOn(engine.handle, 'focus');
    const canvas = screen.getByTestId('engine-canvas');
    canvas.focus();
    const lost = warning(1, 'Not saved.');
    tell(engine, lost, [lost]);
    expect(document.activeElement).toBe(canvas);
    const toast = screen.getByTestId('toast');
    expect(fireEvent.mouseDown(toast)).toBe(false);
    const close = within(toast).getByRole('button');
    close.focus();
    fireEvent.click(close);
    expect(focus).toHaveBeenCalledTimes(1);
  });

  it('T-3916: a warning is an alert, and not read a second time in the status bar', () => {
    const engine = fakeEngine([]);
    renderApp(engine);
    tell(engine, info(1, 'Copied.'));
    expect(screen.getByRole('alert').textContent).toBe('');
    const lost = warning(2, 'Not saved.');
    tell(engine, lost, [lost]);
    expect(screen.getByRole('alert').textContent).toBe('Not saved.');
    const inStatusBar = within(screen.getByRole('status')).getByText('Not saved.');
    expect(inStatusBar.closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it('T-3917: view mode shows toasts, but not for a refused edit, which has its own hint', () => {
    const engine = fakeEngine([]);
    renderApp(engine, { onEdit: () => undefined });
    tell(engine, { id: 1, message: 'reason.readOnly', kind: 'reason', level: 'warn' });
    expect(toasts()).toEqual([]);
    tell(engine, info(2, 'Copied.'));
    expect(toasts()).toEqual(['Copied.']);
  });
});
