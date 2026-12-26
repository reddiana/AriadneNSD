// The examples a user can open as a new document (R-EDIT-25): from Help › Examples… and the
// first-visit modal. Moved from the prototype (diary/assets/2026-10-10-ns-prototype.html).
// Each opens in the screen language: the name, the summary and, where the example has words in
// it (sentences, comments, messages, header names), the block text too. Code stays code.
// Maintainer, 2026-11-03: "영어판은 영어가 나와야지요".

import type { Doc, Locale, Settings, TextKind } from '@ariadne-nsd/core';

import { binarySearch } from './binary-search';
import type { DiagramSpec, LocalizedSpec } from './build-example';
import { buildExample } from './build-example';
import { dijkstra } from './dijkstra';
import { elevator } from './elevator';
import type { ExampleCard, ExampleId } from './example-list';
import { exampleList } from './example-list';
import { maze } from './maze';
import { mergeSort } from './merge-sort';
import { quicksort } from './quicksort';
import { raft } from './raft';
import { timerInterrupt } from './timer-interrupt';
import { uartCase } from './uart-case';
import { vendingMachine } from './vending-machine';

/** One example: its name and summary for the picker, and how to build it as a new document. */
export type ExampleInfo = ExampleCard & {
  /**
   * Builds a new document with the header shape the user chose last (UX HS1), drawn in the
   * opener's screen language like any new document (ADR-0041). The locale also picks the
   * example's text: an English screen gets the English example.
   */
  readonly build: (settings: Pick<Settings, 'headStyle' | 'locale'>) => Doc;
};

/** An example's diagrams (code-only examples have one version) and the kind of its text. */
type ExampleSource = {
  readonly diagrams: ReadonlyArray<DiagramSpec> | LocalizedSpec;
  readonly textKind: TextKind;
};

const sources: Readonly<Record<ExampleId, ExampleSource>> = {
  'merge-sort': { diagrams: mergeSort, textKind: 'python' },
  dijkstra: { diagrams: dijkstra, textKind: 'python' },
  'uart-case': { diagrams: uartCase, textKind: 'c' },
  'timer-interrupt': { diagrams: timerInterrupt, textKind: 'c' },
  'binary-search': { diagrams: binarySearch, textKind: 'c' },
  quicksort: { diagrams: quicksort, textKind: 'python' },
  maze: { diagrams: maze, textKind: 'python' },
  'vending-machine': { diagrams: vendingMachine, textKind: 'plain' },
  elevator: { diagrams: elevator, textKind: 'plain' },
  raft: { diagrams: raft, textKind: 'plain' },
};

/** The diagrams of an example for one screen language. */
function diagramsFor({ diagrams }: ExampleSource, locale: Locale): ReadonlyArray<DiagramSpec> {
  return 'en' in diagrams ? diagrams[locale] : diagrams;
}

/** The examples with their diagrams, in the order the picker shows them. */
export const examples: ReadonlyArray<ExampleInfo> = exampleList.map((card) => {
  const source = sources[card.id];
  return {
    ...card,
    build: (settings) =>
      buildExample(diagramsFor(source, settings.locale), settings, source.textKind),
  };
});
