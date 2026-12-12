// @vitest-environment happy-dom
// The examples modal's welcome with the front page introduction (UX SR2, layout W1): the shell
// gives the introduction, the welcome shows it above the examples, the menu mode never does.
import type { Locale } from '@ariadne-nsd/core';
import { act, cleanup, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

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
