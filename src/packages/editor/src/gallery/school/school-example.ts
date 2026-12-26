// The gallery's classroom shelf (M113): the algorithms pupils learn first, drawn the way school
// textbooks draw NS diagrams. Unlike the other shelves, the block text is written in each language,
// not as code: assignment `←`, arrays from 1, input and output as process blocks, counting loops as
// While blocks (`for i from 1 to n - 1`), and the algorithm's name as the Method header. The three
// languages have the same blocks in the same places.
import type { LocalizedSpec } from '../../examples/build-example';
import type { ExampleText } from '../../examples/example-list';

/** One classroom example: its name, a one-line summary, a few sentences on how it works, the diagrams. */
export type SchoolExample = {
  readonly id: string;
  readonly name: ExampleText;
  readonly what: ExampleText;
  /** Two to four plain sentences for a pupil, shown under the picture on the gallery page. */
  readonly how: ExampleText;
  readonly diagrams: LocalizedSpec;
};
