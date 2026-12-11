// Sum and average: add up in a loop, and do not divide by zero.
import { method } from '../../examples/build-example';
import type { SchoolExample } from './school-example';

export const sumAverage: SchoolExample = {
  id: 'sum-average',
  name: { ko: '합과 평균', en: 'Sum and average', de: 'Summe und Mittelwert' },
  what: {
    ko: '반복으로 더하고, 0으로 나누지 않는다',
    en: 'Add up in a loop, and never divide by zero',
    de: 'In einer Schleife aufsummieren, nie durch null teilen',
  },
  how: {
    ko: '합은 0에서 시작하고, 반복이 수를 하나씩 더합니다. 평균은 합을 수의 개수 n으로 나눈 값입니다. 배열이 비어 있으면(n = 0) 0으로 나눌 수 없으므로 분기에서 평균을 건너뜁니다. 시간은 O(n)입니다.',
    en: 'The variable sum starts at 0, and the loop adds each number to it. The average is the sum divided by the number of values n. If the array is empty (n = 0), there is nothing to divide by, so the branch skips the average. The running time is O(n).',
    de: 'Die Variable summe beginnt bei 0, und die Schleife addiert jede Zahl dazu. Der Mittelwert ist die Summe geteilt durch die Anzahl n. Ist das Feld leer (n = 0), darf nicht durch null geteilt werden, deshalb gibt es dann keinen Mittelwert. Die Laufzeit ist O(n).',
  },
  diagrams: {
    ko: [
      method('합과 평균', [
        '입력: 수 n개가 든 배열 a',
        '합 ← 0',
        ['while', 'i를 1부터 n까지', ['합 ← 합 + a[i]']],
        ['if', 'n > 0', ['평균 ← 합 / n', '출력: 합, 평균'], ['출력: 합, "평균 없음"']],
      ]),
    ],
    en: [
      method('Sum and average', [
        'Input: array a of n numbers',
        'sum ← 0',
        ['while', 'for i from 1 to n', ['sum ← sum + a[i]']],
        [
          'if',
          'n > 0',
          ['average ← sum / n', 'Output: sum, average'],
          ['Output: sum, "no average"'],
        ],
      ]),
    ],
    de: [
      method('Summe und Mittelwert', [
        'Eingabe: Feld a mit n Zahlen',
        'summe ← 0',
        ['while', 'für i von 1 bis n', ['summe ← summe + a[i]']],
        [
          'if',
          'n > 0',
          ['mittelwert ← summe / n', 'Ausgabe: summe, mittelwert'],
          ['Ausgabe: summe, "kein Mittelwert"'],
        ],
      ]),
    ],
  },
};
