// The examples with their diagrams, fetched when they are needed (ADR-0061): the examples modal
// asks for them when it opens, so that picking one does not wait.

import type { ExampleInfo } from './examples';

/** Rejects when the code cannot be fetched (offline before it was ever loaded). */
export async function loadExamples(): Promise<ReadonlyArray<ExampleInfo>> {
  const { examples } = await import('./examples');
  return examples;
}
