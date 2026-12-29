// @vitest-environment happy-dom
// The examples modal's welcome with the front page introduction (UX SR2, layout W1): the shell
// gives the introduction, the welcome shows it above the examples, the menu mode never does.
import type { Locale } from '@ariadne-nsd/core';
import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { loadExamples } from '../examples/load-examples';
import { uiCommandIds } from './command-ids';
import type { ExamplesHost } from './editor-app';
import type { WelcomeIntro } from './examples-modal';
import { fakeEngine, renderApp } from './test-support';

afterEach(() => {
  cleanup();
});

const intro = (locale: Locale): WelcomeIntro => ({
  heading: `Heading ${locale}`,
  paragraphs: [`First sentence ${locale}.`, `Second sentence ${locale}.`],
  links: [
    { label: `Tutorial ${locale}`, href: `tutorial/${locale}/` },
    { label: `Gallery ${locale}`, href: `gallery/${locale}/` },
    { label: `Guide ${locale}`, href: `manual/${locale}/` },
  ],
  examplesHeading: `Examples ${locale}`,
  examplesLead: `Lead ${locale}`,
});

function host(options: {
  readonly isFirstVisit: boolean;
  readonly welcomeIntro?: ExamplesHost['welcomeIntro'];
}): ExamplesHost & { readonly onWelcomed: ReturnType<typeof vi.fn<() => void>> } {
  return {
    open: () => undefined,
    isFirstVisit: options.isFirstVisit,
    onWelcomed: vi.fn<() => void>(),
    ...(options.welcomeIntro === undefined ? {} : { welcomeIntro: options.welcomeIntro }),
  };
}

const dialog = (): HTMLElement => screen.getByRole('dialog');

describe('the welcome with the front page introduction (UX SR2)', () => {
  it('T-3046 · UX SR2: the welcome with an introduction has its h1, two sentences, links in a new tab, then an h2 and the lead over the examples', () => {
    renderApp(fakeEngine([]), { examples: host({ isFirstVisit: true, welcomeIntro: intro }) });
    const modal = dialog();
    const h1 = within(modal).getByRole('heading', { level: 1 });
    expect(h1.textContent).toBe('Heading en');
    expect(modal.getAttribute('aria-label')).toBe('Heading en');
    expect(modal.textContent).toContain('First sentence en.');
    expect(modal.textContent).toContain('Second sentence en.');
    expect(modal.textContent).not.toContain('Welcome to AriadneNSD');
    const links = within(modal).getAllByRole('link');
    expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
      ['Tutorial en', 'tutorial/en/'],
      ['Gallery en', 'gallery/en/'],
      ['Guide en', 'manual/en/'],
    ]);
    for (const link of links) {
      expect(link.getAttribute('target')).toBe('_blank');
      expect(link.getAttribute('rel')).toBe('noopener');
    }
    const h2 = within(modal).getByRole('heading', { level: 2 });
    expect(h2.textContent).toBe('Examples en');
    // Intro above, examples below (layout W1): the h2 comes after the links, before the lead and the grid.
    const lead = within(modal).getByText('Lead en');
    const grid = modal.querySelector('.ans-example-grid');
    expect(links[2]?.compareDocumentPosition(h2)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(h2.compareDocumentPosition(lead)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(lead.compareDocumentPosition(grid as Node)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(modal.querySelectorAll('.ans-example-card')).toHaveLength(12);
    expect(modal.textContent).not.toContain('Open an example to start.');
  });

  it('T-3047 · UX SR2: without an introduction (Obsidian) the welcome is as before, and the menu mode never shows one', () => {
    renderApp(fakeEngine([]), { examples: host({ isFirstVisit: true }) });
    let modal = dialog();
    expect(within(modal).queryByRole('heading', { level: 1 })).toBeNull();
    expect(within(modal).getByRole('heading', { level: 2 }).textContent).toBe(
      'Welcome to AriadneNSD',
    );
    expect(modal.textContent).toContain('Open an example to start.');
    expect(within(modal).queryAllByRole('link')).toHaveLength(0);
    cleanup();

    const welcomeIntro = vi.fn(intro);
    const engine = fakeEngine([]);
    renderApp(engine, { examples: host({ isFirstVisit: false, welcomeIntro }) });
    expect(screen.queryByRole('dialog')).toBeNull();
    act(() => {
      engine.handle.commands.run(uiCommandIds.examples);
    });
    modal = dialog();
    expect(within(modal).queryByRole('heading', { level: 1 })).toBeNull();
    expect(within(modal).getByRole('heading', { level: 2 }).textContent).toBe('Open an Example');
    expect(within(modal).queryAllByRole('link')).toHaveLength(0);
    expect(modal.textContent).toContain('An example opens as a new document.');
    expect(welcomeIntro).not.toHaveBeenCalled();
  });

  it('T-3048 · UX SR2: a first visit gets the introduction in the screen language; closed, it is welcomed once and Help › Examples… shows the examples only', () => {
    const examples = host({ isFirstVisit: true, welcomeIntro: intro });
    const engine = fakeEngine([]);
    renderApp(engine, { locale: 'ko', examples });
    expect(within(dialog()).getByRole('heading', { level: 1 }).textContent).toBe('Heading ko');
    expect(within(dialog()).getByRole('link', { name: 'Tutorial ko' }).getAttribute('href')).toBe(
      'tutorial/ko/',
    );
    fireEvent.keyDown(dialog(), { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(examples.onWelcomed).toHaveBeenCalledTimes(1);

    act(() => {
      engine.handle.commands.run(uiCommandIds.examples);
    });
    expect(within(dialog()).queryByRole('heading', { level: 1 })).toBeNull();
    expect(within(dialog()).queryAllByRole('link')).toHaveLength(0);
    expect(within(dialog()).getByRole('heading', { level: 2 }).textContent).toBe('예제 열기');
  });
});

describe('the examples modal from the toolbar and Help (UX EX2 · EX3)', () => {
  it('T-3586 · R-EDIT-25: without pictures of its own the modal draws every example, and with them it draws none', async () => {
    renderApp(fakeEngine([]), { examples: host({ isFirstVisit: true }) });
    // The cards have their names before the diagrams are there (ADR-0061).
    expect(dialog().querySelectorAll('[data-example="raft"]')).toHaveLength(1);
    await waitFor(() => {
      expect(dialog().querySelectorAll('.ans-example-thumb > svg > rect')).toHaveLength(10);
    });
    cleanup();

    const examples = {
      ...host({ isFirstVisit: true }),
      thumbnailUrl: (id: string) => `${id}.webp`,
    };
    renderApp(fakeEngine([]), { examples });
    await act(async () => {
      await loadExamples();
    });
    expect(dialog().querySelectorAll('.ans-example-thumb > img')).toHaveLength(10);
    expect(dialog().querySelectorAll('.ans-example-thumb > svg')).toHaveLength(0);
  });

  const leads: Readonly<Record<Locale, string>> = {
    en: 'An example opens as a new document. This document closes; a document opened from a file can be restored by opening that file again.',
    ko: '예제는 새 문서로 열립니다. 지금 문서는 닫힙니다. 파일로 연 문서는 그 파일을 다시 열면 복원할 수 있습니다.',
    de: 'Ein Beispiel öffnet sich als neues Dokument. Dieses Dokument wird geschlossen; ein aus einer Datei geöffnetes Dokument stellen Sie wieder her, indem Sie die Datei erneut öffnen.',
  };

  function openMenuMode(examples: ExamplesHost, locale: Locale = 'en') {
    const engine = fakeEngine([]);
    renderApp(engine, { locale, examples });
    act(() => {
      engine.handle.commands.run(uiCommandIds.examples);
    });
    return engine;
  }
  const card = (id: string): HTMLElement => {
    const found = dialog().querySelector<HTMLElement>(`[data-example="${id}"]`);
    if (found === null) throw new Error(`no card ${id}`);
    return found;
  };

  it.each(['en', 'ko', 'de'] as const)(
    'T-3510 · UX EX3: on the web (%s) it has the whole note about the current document, ten examples, then blank and open file',
    (locale) => {
      openMenuMode(host({ isFirstVisit: false }), locale);
      expect(dialog().querySelector('.ans-note')?.textContent).toBe(leads[locale]);
      const ids = [...dialog().querySelectorAll<HTMLElement>('.ans-example-card')].map(
        (element) => element.dataset.example,
      );
      expect(ids).toHaveLength(12);
      expect(ids.slice(-2)).toEqual(['blank', 'open']);
    },
  );

  it.each([
    ['blank', 'file.new'],
    ['open', 'file.open'],
  ])('T-3511 · UX EX2: the card "%s" closes the modal and runs %s', (id, command) => {
    const engine = openMenuMode(host({ isFirstVisit: false }));
    fireEvent.click(card(id));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(engine.ran.at(-1)).toBe(command);
  });

  it('T-3515 · R-EDIT-25: where an example can open as a new file (Obsidian), the note says when and there are only the ten examples', () => {
    openMenuMode({ ...host({ isFirstVisit: false }), opensNewFile: true });
    expect(dialog().querySelector('.ans-note')?.textContent).toBe(
      'An example opens here while this diagram is empty. If it has a drawing, you choose: replace it, or open a new file in the same folder.',
    );
    expect(dialog().querySelectorAll('.ans-example-card')).toHaveLength(10);
    expect(dialog().querySelector('[data-example="blank"], [data-example="open"]')).toBeNull();
  });

  it('T-3512 · R-EDIT-25: an example card closes the modal and asks the shell to open that example, once', () => {
    const open = vi.fn<(id: string) => void>();
    openMenuMode({ ...host({ isFirstVisit: false }), open });
    fireEvent.click(card('quicksort'));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(open.mock.calls).toEqual([['quicksort']]);
  });
});
