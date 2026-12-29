// @vitest-environment happy-dom
// View mode (R-WEB-06): only the diagram and one bar with the name, the notice and "Edit".
import { act, cleanup, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { fakeEngine, renderApp, spec } from './test-support';

afterEach(() => {
  cleanup();
});

const commands = [
  spec({
    id: 'edit.undo',
    title: 'command.edit.undo',
    keys: ['u', 'Ctrl+Z'],
    menu: { menu: 'edit', group: 0, order: 0 },
    toolbar: { group: 1, order: 0, icon: 'edit.undo' },
  }),
];

describe('view mode', () => {
  it('T-0887: shows the diagram with one bar instead of the menu bar, the toolbar and the status bar', () => {
    const engine = fakeEngine(commands);
    const { container } = renderApp(engine, { onEdit: () => undefined });
    expect(container.querySelector('.ans-menubar')).toBeNull();
    expect(container.querySelector('.ans-toolbar')).toBeNull();
    expect(container.querySelector('.ans-statusbar')).toBeNull();
    expect(container.querySelector('.ans-app')?.getAttribute('data-mode')).toBe('view');
    expect(screen.getByTestId('engine-canvas')).toBeTruthy();
    expect(screen.getByRole('toolbar', { name: 'View mode' })).toBeTruthy();
    expect(screen.getByTestId('file-name').textContent).toBe('example.ns.svg');
  });

  it('T-0888: "Edit" calls the shell and gives the keys back to the diagram', () => {
    const engine = fakeEngine(commands);
    const focus = vi.spyOn(engine.handle, 'focus');
    const onEdit = vi.fn();
    renderApp(engine, { onEdit });
    fireEvent.click(screen.getByTestId('view-edit'));
    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(focus).toHaveBeenCalled();
  });

  it('T-0889: shows the latest notice in the bar', () => {
    const engine = fakeEngine(commands);
    renderApp(engine, { onEdit: () => undefined, locale: 'ko' });
    act(() => {
      engine.setChrome({
        notice: { id: 3, message: 'notice.copied', kind: 'notice', level: 'info' },
      });
    });
    expect(screen.getByRole('toolbar').querySelector('.ans-view-notice')?.textContent).not.toBe('');
    expect(screen.getAllByRole('button', { name: '편집하기' }).length).toBeGreaterThan(0);
  });

  it('T-0890: does not open the context menu', () => {
    const engine = fakeEngine(commands);
    const { container } = renderApp(engine, { onEdit: () => undefined });
    act(() => {
      engine.openContextMenu({ x: 10, y: 10 });
    });
    expect(container.querySelector('.ans-context-menu')).toBeNull();
    expect(screen.queryByRole('menu')).toBeNull();
    // The canvas goes on taking the keys (03-editor 2.6).
    expect(engine.overlays).toEqual([]);
  });

  it('T-0891: without view mode, the editing UI is there', () => {
    const engine = fakeEngine(commands);
    const { container } = renderApp(engine);
    expect(container.querySelector('.ans-menubar')).not.toBeNull();
    expect(container.querySelector('.ans-statusbar')).not.toBeNull();
    expect(container.querySelector('.ans-viewbar')).toBeNull();
    expect(container.querySelector('.ans-app')?.getAttribute('data-mode')).toBe('edit');
  });

  it('T-2980: says in the bar and in a card over the diagram that the diagram can be edited', () => {
    const engine = fakeEngine(commands);
    const onEdit = vi.fn();
    renderApp(engine, { onEdit, locale: 'ko' });
    expect(screen.getByRole('toolbar').textContent).toContain('편집할 수 있는 다이어그램');
    const card = screen.getByTestId('view-intro');
    expect(card.textContent).toContain('이 다이어그램은 편집할 수 있습니다');
    fireEvent.click(within(card).getByRole('button', { name: '편집하기' }));
    expect(onEdit).toHaveBeenCalledTimes(1);
  });

  it('T-2981: "Just view", Esc or a press outside closes the card, and the bar\'s "Edit" pulses', () => {
    const engine = fakeEngine(commands);
    renderApp(engine, { onEdit: () => undefined });
    expect(screen.getByTestId('view-edit').getAttribute('data-pulse')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Just view' }));
    expect(screen.queryByTestId('view-intro')).toBeNull();
    expect(screen.getByTestId('view-edit').getAttribute('data-pulse')).toBe('true');
    cleanup();

    renderApp(engine, { onEdit: () => undefined });
    fireEvent.keyDown(screen.getByTestId('engine-canvas'), { key: 'Escape' });
    expect(screen.queryByTestId('view-intro')).toBeNull();
    cleanup();

    renderApp(engine, { onEdit: () => undefined });
    fireEvent.pointerDown(screen.getByTestId('view-intro'));
    expect(screen.queryByTestId('view-intro')).not.toBeNull();
    fireEvent.pointerDown(screen.getByTestId('engine-canvas'));
    expect(screen.queryByTestId('view-intro')).toBeNull();
  });

  it('T-3402: a press on the bar\'s "Edit" that closes the card keeps the button and its focus', () => {
    const engine = fakeEngine(commands);
    renderApp(engine, { onEdit: () => undefined });
    const button = within(screen.getByRole('toolbar')).getByTestId('view-edit');
    button.focus();
    fireEvent.pointerDown(button);
    expect(screen.queryByTestId('view-intro')).toBeNull();
    expect(button.isConnected).toBe(true);
    expect(button.ownerDocument.activeElement).toBe(button);
    expect(button.getAttribute('data-pulse')).toBe('true');
  });

  it('T-2982: an edit refused in view mode shows "Edit" by the selection instead of the refusal in the bar', () => {
    vi.useFakeTimers();
    try {
      const engine = fakeEngine(commands);
      const onEdit = vi.fn();
      renderApp(engine, { onEdit });
      act(() => {
        engine.setChrome({
          notice: { id: 5, message: 'reason.readOnly', kind: 'reason', level: 'warn' },
        });
      });
      expect(screen.queryByTestId('view-intro')).toBeNull();
      expect(screen.getByRole('toolbar').querySelector('.ans-view-notice')?.textContent).toBe('');
      const hint = screen.getByTestId('view-try');
      expect(hint.textContent).toContain('To change it:');
      expect(screen.getByTestId('view-edit').getAttribute('data-pulse')).toBe('true');
      fireEvent.click(within(hint).getByRole('button', { name: 'Edit' }));
      expect(onEdit).toHaveBeenCalledTimes(1);
      act(() => {
        vi.advanceTimersByTime(4000);
      });
      expect(screen.queryByTestId('view-try')).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });
});
