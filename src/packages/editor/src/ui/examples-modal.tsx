// The examples modal (R-EDIT-25, 10-screen-layout "예제", UX EX2 · EX3): ten examples, then
// "blank document" and "open file…", on a 4 × 3 grid. It welcomes a first-time visitor once and
// also opens from the toolbar's "예제" and Help › Examples…, with other words at the top. On the
// web the welcome starts with the front page introduction (UX SR2, layout W1): a heading, two
// sentences and links, then the examples under a heading of their own.

import type { Locale } from '@ariadne-nsd/core';
import { renderDoc } from '@ariadne-nsd/core';
import type { ReactElement } from 'react';
import { useEffect, useState } from 'react';

import type { ExampleCard } from '../examples/example-list';
import { loadExamples } from '../examples/load-examples';
import { Modal } from './modals';
import { useChrome } from './use-engine';

/** The file extensions the open card names. Not translated. */
export const openableExtensions = '.ns.svg · .ns · .nsd';

/** Why the modal is open: the first visit (a welcome), or the toolbar · Help › Examples…. */
export type ExamplesMode = 'welcome' | 'menu';

/**
 * The front page introduction the shell puts at the top of the welcome (UX SR2), in the screen
 * language: what search engines and a first-time visitor read first.
 */
export type WelcomeIntro = {
  /** The page's main heading (h1), in place of the welcome title. */
  readonly heading: string;
  /** What AriadneNSD is and does, a sentence each. */
  readonly paragraphs: ReadonlyArray<string>;
  /** Pages of the site to read on (tutorial, gallery, user guide), opened in a new tab. */
  readonly links: ReadonlyArray<{ readonly label: string; readonly href: string }>;
  /** The heading (h2) over the examples. */
  readonly examplesHeading: string;
  /** The line under that heading, in place of the welcome lead. */
  readonly examplesLead: string;
};

/** The introduction's sentences and links, above the examples. */
function Intro({ intro }: { readonly intro: WelcomeIntro }) {
  return (
    <>
      {intro.paragraphs.map((paragraph) => (
        <p key={paragraph} className="ans-intro-text">
          {paragraph}
        </p>
      ))}
      <p className="ans-intro-links">
        {intro.links.map((link) => (
          <a key={link.href} href={link.href} target="_blank" rel="noopener">
            {link.label}
          </a>
        ))}
      </p>
      <h2 className="ans-intro-examples">{intro.examplesHeading}</h2>
    </>
  );
}

/** A picture made ahead of time, loaded and drawn by the browser apart from the page. */
function ThumbnailImage({ url }: { readonly url: string }) {
  return (
    <span className="ans-example-thumb">
      <img src={url} alt="" decoding="async" />
    </span>
  );
}

type Drawing = ReturnType<typeof renderDoc>['svg'];

/**
 * A drawing of an example, scaled into its card by the SVG's own viewBox. The card keeps its place
 * empty until the diagrams are there.
 */
function Thumbnail({ id, locale }: { readonly id: string; readonly locale: Locale }) {
  const [svg, setSvg] = useState<Drawing | null>(null);
  useEffect(() => {
    let isShown = true;
    const draw = async (): Promise<void> => {
      const example = (await loadExamples()).find((item) => item.id === id);
      if (isShown && example !== undefined) {
        setSvg(renderDoc(example.build({ headStyle: 'title', locale })).svg);
      }
    };
    // Without the diagrams (offline) the card has its name and summary only.
    draw().catch(() => undefined);
    return () => {
      isShown = false;
    };
  }, [id, locale]);
  return (
    <span className="ans-example-thumb">
      {svg !== null && (
        <svg
          viewBox={svg.viewBox}
          role="img"
          aria-hidden="true"
          // The drawing is our own renderer's output: escaped text, no scripts (ADR-0030).
          dangerouslySetInnerHTML={{
            __html: `<rect width="100%" height="100%" fill="${svg.paper}"/>${svg.content}`,
          }}
        />
      )}
    </span>
  );
}

export function ExamplesModal({
  mode,
  examples,
  onExample,
  onBlank,
  onOpenFile,
  onClose,
  thumbnailUrl,
  intro,
  opensNewFile = false,
}: {
  readonly mode: ExamplesMode;
  /** The front page introduction for the welcome (UX SR2); the menu mode never shows it. */
  readonly intro?: WelcomeIntro | undefined;
  readonly examples: ReadonlyArray<ExampleCard>;
  readonly thumbnailUrl?: ((id: string, locale: Locale) => string | undefined) | undefined;
  /** An example can open as a new file: another note, and no blank · open file cards. */
  readonly opensNewFile?: boolean;
  readonly onExample: (id: string) => void;
  readonly onBlank: () => void;
  readonly onOpenFile: () => void;
  readonly onClose: () => void;
}): ReactElement {
  const { locale, text } = useChrome();
  // Fetched now, so that picking an example does not wait. A failure is told when one is picked.
  useEffect(() => {
    loadExamples().catch(() => undefined);
  }, []);
  const isWelcome = mode === 'welcome';
  const shownIntro = isWelcome ? intro : undefined;
  const menuLead = opensNewFile ? 'examples.menuLeadNewFile' : 'examples.menuLead';
  const lead = shownIntro?.examplesLead ?? text(isWelcome ? 'examples.welcomeLead' : menuLead);
  return (
    <Modal
      title={
        shownIntro?.heading ?? text(isWelcome ? 'examples.welcomeTitle' : 'examples.menuTitle')
      }
      isPageHeading={shownIntro !== undefined}
      onClose={onClose}
    >
      {shownIntro !== undefined && <Intro intro={shownIntro} />}
      <p className="ans-note">{lead}</p>
      <div className="ans-example-grid">
        {examples.map((example, index) => {
          const url = thumbnailUrl?.(example.id, locale);
          return (
            <button
              key={example.id}
              type="button"
              className="ans-example-card"
              data-example={example.id}
              onClick={() => {
                onExample(example.id);
              }}
            >
              {url === undefined ? (
                <Thumbnail id={example.id} locale={locale} />
              ) : (
                <ThumbnailImage url={url} />
              )}
              <span className="ans-example-name">
                <span className="ans-example-no">{index + 1}</span>
                {example.name[locale]}
              </span>
              <span className="ans-example-what">{example.what[locale]}</span>
            </button>
          );
        })}
        {!opensNewFile && (
          <>
            <button
              type="button"
              className="ans-example-card"
              data-example="blank"
              onClick={onBlank}
            >
              <span className="ans-example-thumb ans-example-plain" aria-hidden="true">
                +
              </span>
              <span className="ans-example-name">
                {text(isWelcome ? 'examples.blankWelcome' : 'examples.blank')}
              </span>
              <span className="ans-example-what">
                {text(isWelcome ? 'examples.blankWelcomeWhat' : 'examples.blankWhat')}
              </span>
            </button>
            <button
              type="button"
              className="ans-example-card"
              data-example="open"
              onClick={onOpenFile}
            >
              <span className="ans-example-thumb ans-example-plain" aria-hidden="true">
                ↥
              </span>
              <span className="ans-example-name">{text('examples.openFile')}</span>
              <span className="ans-example-what">{openableExtensions}</span>
            </button>
          </>
        )}
      </div>
      {isWelcome && <p className="ans-note ans-example-foot">{text('examples.welcomeFoot')}</p>}
    </Modal>
  );
}
