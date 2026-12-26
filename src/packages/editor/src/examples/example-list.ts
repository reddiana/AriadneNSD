// The examples' names for the examples modal and the palette (R-EDIT-25). The first screen needs
// only these: the diagrams come with `examples.ts`, fetched when the modal opens or an example is
// picked (ADR-0061).

import type { Locale } from '@ariadne-nsd/core';

/** A text in every UI language. */
export type ExampleText = Readonly<Record<Locale, string>>;

/** One example in the picker: its name and summary. */
export type ExampleCard = {
  /** A stable kebab-case id, for example `merge-sort`. */
  readonly id: string;
  readonly name: ExampleText;
  /** What the example shows, in one short line. */
  readonly what: ExampleText;
};

export type ExampleId =
  | 'merge-sort'
  | 'dijkstra'
  | 'uart-case'
  | 'timer-interrupt'
  | 'binary-search'
  | 'quicksort'
  | 'maze'
  | 'vending-machine'
  | 'elevator'
  | 'raft';

/** The examples, in the order the picker shows them. */
export const exampleList: ReadonlyArray<ExampleCard & { readonly id: ExampleId }> = [
  {
    id: 'merge-sort',
    name: { ko: '병합 정렬', en: 'Merge sort', de: 'Mergesort' },
    what: {
      ko: 'Method 하나 · 자기를 부르는 호출',
      en: 'One Method · calls itself',
      de: 'Eine Methode · ruft sich selbst auf',
    },
  },
  {
    id: 'dijkstra',
    name: {
      ko: '다익스트라 최단 경로',
      en: "Dijkstra's shortest path",
      de: 'Kürzester Weg nach Dijkstra',
    },
    what: {
      ko: '겹친 While · If',
      en: 'Nested While · If',
      de: 'Verschachtelte Schleifen und Verzweigungen',
    },
  },
  {
    id: 'uart-case',
    name: { ko: 'UART 명령', en: 'UART commands', de: 'UART-Befehle' },
    what: {
      ko: '분기 넷의 Case',
      en: 'Case with four branches',
      de: 'Fallauswahl mit vier Zweigen',
    },
  },
  {
    id: 'timer-interrupt',
    name: { ko: '타이머 인터럽트', en: 'Timer interrupt', de: 'Timer-Interrupt' },
    what: {
      ko: 'Event 헤더 · Do-While',
      en: 'Event header · Do-While',
      de: 'Ereigniskopf · Do-While-Schleife',
    },
  },
  {
    id: 'binary-search',
    name: { ko: '이진 탐색', en: 'Binary search', de: 'Binäre Suche' },
    what: {
      ko: 'Event와 Method · 결과를 받는 호출',
      en: 'Event and Method · call with a result',
      de: 'Ereignis und Methode · Aufruf mit Ergebnis',
    },
  },
  {
    id: 'quicksort',
    name: { ko: '퀵소트', en: 'Quicksort', de: 'Quicksort' },
    what: {
      ko: 'Method 둘 · 하나는 자기를 부름',
      en: 'Two Methods · one calls itself',
      de: 'Zwei Methoden · eine ruft sich selbst auf',
    },
  },
  {
    id: 'maze',
    name: {
      ko: '미로 찾기 (아리아드네의 실)',
      en: "Maze (Ariadne's thread)",
      de: 'Labyrinth (Ariadnefaden)',
    },
    what: { ko: '되추적 · 재귀', en: 'Backtracking · recursion', de: 'Backtracking · Rekursion' },
  },
  {
    id: 'vending-machine',
    name: { ko: '자판기', en: 'Vending machine', de: 'Getränkeautomat' },
    what: {
      ko: '문장으로 적기 · Event 둘',
      en: 'Written in sentences · two Events',
      de: 'In Sätzen geschrieben · zwei Ereignisse',
    },
  },
  {
    id: 'elevator',
    name: { ko: '엘리베이터', en: 'Elevator', de: 'Aufzug' },
    what: {
      ko: '분기 넷 · 호출 둘 · 가장 넓음',
      en: 'Four branches · two calls · the widest',
      de: 'Vier Zweige · zwei Aufrufe · das breiteste Diagramm',
    },
  },
  {
    id: 'raft',
    name: { ko: 'Raft 합의', en: 'Raft consensus', de: 'Raft-Konsens' },
    what: {
      ko: 'Event 일곱 · Method 셋 · 가장 큼',
      en: 'Seven Events · three Methods · the largest',
      de: 'Sieben Ereignisse · drei Methoden · das größte Diagramm',
    },
  },
];
