# Gallery verification (dev tool, not shipped)

Runs the code text of the 17 algorithm diagrams in `packages/editor/src/gallery/` as real Python and
checks it against references (brute force, stdlib, independent implementations). The 12 classroom
examples in `packages/editor/src/gallery/school/` are school text, not code; they are read by a
small fixed grammar and checked the same way (below).

How it works:

1. `dump-specs.script.ts` (run through vitest) writes every locale's block specs to `specs.json`,
   and the classroom examples' to `school-specs.json`.
2. `transpile.py` turns the blocks into Python one-to-one: conditions, loop bounds, index
   arithmetic and calls are copied verbatim, nothing is re-interpreted.
3. `verify.py` runs them on fixed and random inputs, including edge cases, plus the expected
   values in the diagrams' comments (`# 18`, `# 25`, `# -9 47`, `# 92`), the red-black invariants
   after every insert, and that the Korean code equals the English code once comments are removed.

Run (needs Node with the repo's dependencies installed, and Python 3):

```sh
sh src/apps/gallery/verify/run.sh        # dump specs, then run everything
python src/apps/gallery/verify/verify.py -v   # only the checks, if specs.json is fresh
python src/apps/gallery/verify/verify.py MaxFlow   # one class
```

Assumptions the diagrams leave implicit (the harness supplies them): module-level shared state
(`visited`/`order`, `parent`/`rank`, the N-Queens sets, the segment tree's `a`/`tree`), a
`defaultdict`-of-`defaultdict(int)` capacity map for max flow with `s != t`, a non-empty
pattern for KMP, and for producer–consumer the buffer size `N`, `Semaphore`, `Lock`, `produce()`
and `consume()`. A parallel block's branches run as threads that are joined before the next block.

## Classroom examples (`school.py`, `verify_school.py`)

`school.py` turns the English text into Python by a fixed grammar and nothing else; a block that
fits no rule is an error. `←` is assignment, `for i from A to B` a counting loop (bounds read once),
`while C` a test-first loop, a Do-While `while C` repeats while C, `mod` · `div` · `·` are `%` · `//` ·
`*`, a lone `=` is `==`, `≠ ≤ ≥` are `!= <= >=`, `true`/`false` are `True`/`False`, `Return: x` is
`return x`, the exit block `leave the loop` is `break`, and a Case arm `10, 9` matches either value.
`Input: …` blocks read the names listed in `INPUTS` from the harness, `Output: …` blocks hand their
values to it (a trailing note in words such as `(sorted ascending)` is not a value), and
`random number from A to B` asks the harness for the number. Arrays are indexed from 1: the harness
passes them with an unused element 0.

`verify_school.py` checks: the three sorts sort (1500 random arrays and edge cases), the maximum,
sum and average (with n = 0, where the diagram gives no average), linear search found and not found
with the first position, the prime test against trial division for 0 to 200, both factorials for 0
to 24, the first 0 to 40 Fibonacci numbers, leap years 1800 to 2400 against `calendar.isleap`, the
grade for every score 0 to 100, and number guessing with fixed guesses and with halving (at most 7
tries for every secret). Korean and German must have the same structure as English: the same blocks
in the same places, and in each text the same operators, brackets, digits and quotes. `verify.py`
imports these classes, so `run.sh` runs them too; `python src/apps/gallery/verify/verify_school.py`
runs only them.
