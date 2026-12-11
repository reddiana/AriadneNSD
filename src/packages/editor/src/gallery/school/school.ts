// The classroom shelf's examples in shelf order (M113): sequence, branch and loop first, then the
// sorts, then the ones that show a single new block (exit, call, nested If, Do-While, Case).
import { bubbleSort } from './bubble-sort';
import { factorial } from './factorial';
import { fibonacci } from './fibonacci';
import { grades } from './grades';
import { insertionSort } from './insertion-sort';
import { leapYear } from './leap-year';
import { linearSearch } from './linear-search';
import { maximum } from './maximum';
import { numberGuessing } from './number-guessing';
import { primeTest } from './prime-test';
import type { SchoolExample } from './school-example';
import { selectionSort } from './selection-sort';
import { sumAverage } from './sum-average';

export const schoolExamples: ReadonlyArray<SchoolExample> = [
  maximum,
  sumAverage,
  linearSearch,
  bubbleSort,
  selectionSort,
  insertionSort,
  primeTest,
  factorial,
  fibonacci,
  leapYear,
  numberGuessing,
  grades,
];
