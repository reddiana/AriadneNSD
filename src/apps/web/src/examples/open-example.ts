// Opening an example as a new document (R-EDIT-25). Its diagrams are not in the first download
// (ADR-0061): the examples modal fetches them when it opens, and the palette's commands here.

import type { Doc, Locale, Settings } from '@ariadne-nsd/core';
import type { ExampleInfo } from '@ariadne-nsd/editor';

export type ExampleOpenerHost = {
  /** The examples with their diagrams (the editor's `loadExamples`). */
  readonly load: () => Promise<ReadonlyArray<ExampleInfo>>;
  /** The settings a new document gets now: the header shape chosen last, the screen language. */
  readonly settings: () => { readonly headStyle: Settings['headStyle']; readonly locale: Locale };
  readonly openDocument: (doc: Doc, name: string) => Promise<void>;
  /** The diagrams could not be fetched (offline). */
  readonly onFailed: (id: string, error: unknown) => void;
};

/** Opens the example with the id as a new document named after it. */
export function createExampleOpener(host: ExampleOpenerHost): (id: string) => Promise<void> {
  return async (id) => {
    // As they were when the example was picked.
    const settings = host.settings();
    let examples: ReadonlyArray<ExampleInfo>;
    try {
      examples = await host.load();
    } catch (error) {
      host.onFailed(id, error);
      return;
    }
    const example = examples.find((item) => item.id === id);
    if (example !== undefined) {
      await host.openDocument(example.build(settings), `${example.name[settings.locale]}.ns.svg`);
    }
  };
}
