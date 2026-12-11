// Bubble sort, as drawn in M113: compare neighbours and swap them, pass after pass.
import { method } from '../../examples/build-example';
import type { SchoolExample } from './school-example';

export const bubbleSort: SchoolExample = {
  id: 'bubble-sort',
  name: { ko: '버블 정렬', en: 'Bubble sort', de: 'Bubblesort' },
  what: {
    ko: '이웃한 두 원소를 견주어 바꾸기를 정렬될 때까지',
    en: 'Compare neighbours and swap them until the array is sorted',
    de: 'Benachbarte Elemente vergleichen und tauschen, bis das Feld sortiert ist',
  },
  how: {
    ko: '바깥 반복은 n - 1번 돕니다. 한 번 돌 때마다 안쪽 반복이 아직 정렬되지 않은 부분의 이웃한 두 원소를 견주어 왼쪽이 크면 바꿉니다. 그러면 그 부분에서 가장 큰 원소가 끝으로 가고, 정렬할 부분이 하나 줄어듭니다. 시간은 O(n²)입니다.',
    en: 'The outer loop runs n - 1 times. In each pass the inner loop compares neighbouring elements of the unsorted part and swaps them when the left one is larger. This carries the largest unsorted element to the end, so the unsorted part gets one shorter. The running time is O(n²).',
    de: 'Die äußere Schleife läuft n - 1 Mal. In jedem Durchlauf vergleicht die innere Schleife benachbarte Elemente des unsortierten Teils und tauscht sie, wenn das linke größer ist. Danach steht das größte unsortierte Element am Ende, und der unsortierte Teil ist um eins kürzer. Die Laufzeit ist O(n²).',
  },
  diagrams: {
    ko: [
      method('버블 정렬', [
        '입력: 수 n개가 든 배열 a',
        [
          'while',
          'i를 1부터 n - 1까지',
          [
            [
              'while',
              'j를 1부터 n - i까지',
              [['if', 'a[j] > a[j+1]', ['임시 ← a[j]', 'a[j] ← a[j+1]', 'a[j+1] ← 임시'], ['']]],
            ],
          ],
        ],
        '출력: a (오름차순)',
      ]),
    ],
    en: [
      method('Bubble sort', [
        'Input: array a of n numbers',
        [
          'while',
          'for i from 1 to n - 1',
          [
            [
              'while',
              'for j from 1 to n - i',
              [['if', 'a[j] > a[j+1]', ['temp ← a[j]', 'a[j] ← a[j+1]', 'a[j+1] ← temp'], ['']]],
            ],
          ],
        ],
        'Output: a (sorted ascending)',
      ]),
    ],
    de: [
      method('Bubblesort', [
        'Eingabe: Feld a mit n Zahlen',
        [
          'while',
          'für i von 1 bis n - 1',
          [
            [
              'while',
              'für j von 1 bis n - i',
              [['if', 'a[j] > a[j+1]', ['hilf ← a[j]', 'a[j] ← a[j+1]', 'a[j+1] ← hilf'], ['']]],
            ],
          ],
        ],
        'Ausgabe: a (aufsteigend sortiert)',
      ]),
    ],
  },
};
