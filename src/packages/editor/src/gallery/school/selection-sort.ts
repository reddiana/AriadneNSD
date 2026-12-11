// Selection sort: find the smallest element of the rest and swap it to the front.
import { method } from '../../examples/build-example';
import type { SchoolExample } from './school-example';

export const selectionSort: SchoolExample = {
  id: 'selection-sort',
  name: { ko: '선택 정렬', en: 'Selection sort', de: 'Selectionsort' },
  what: {
    ko: '남은 것 가운데 가장 작은 것을 골라 앞으로',
    en: 'Pick the smallest of the rest and swap it to the front',
    de: 'Das kleinste Element des Rests suchen und nach vorne tauschen',
  },
  how: {
    ko: 'i번째 바퀴에서 안쪽 반복이 i번부터 n번 자리까지 가장 작은 원소를 찾아 그 자리를 최소에 적어 둡니다. 그 원소를 a[i]와 바꿉니다. 그러면 앞의 i개가 가장 작은 원소들이고 차례대로 놓입니다. 비교는 언제나 약 n²/2번이므로 시간은 O(n²)입니다.',
    en: 'In pass i, the inner loop searches positions i to n for the smallest element and remembers its position in min. Then that element is swapped with a[i]. After pass i, the first i places hold the i smallest elements, in order. It always takes about n²/2 comparisons: O(n²).',
    de: 'Im Durchlauf i sucht die innere Schleife in den Positionen i bis n das kleinste Element und merkt sich seine Position in min. Dann wird dieses Element mit a[i] getauscht. Nach Durchlauf i stehen vorne die i kleinsten Elemente in der richtigen Reihenfolge. Es sind immer etwa n²/2 Vergleiche nötig: O(n²).',
  },
  diagrams: {
    ko: [
      method('선택 정렬', [
        '입력: 수 n개가 든 배열 a',
        [
          'while',
          'i를 1부터 n - 1까지',
          [
            '최소 ← i',
            ['while', 'j를 i + 1부터 n까지', [['if', 'a[j] < a[최소]', ['최소 ← j'], ['']]]],
            '임시 ← a[i]',
            'a[i] ← a[최소]',
            'a[최소] ← 임시',
          ],
        ],
        '출력: a (오름차순)',
      ]),
    ],
    en: [
      method('Selection sort', [
        'Input: array a of n numbers',
        [
          'while',
          'for i from 1 to n - 1',
          [
            'min ← i',
            ['while', 'for j from i + 1 to n', [['if', 'a[j] < a[min]', ['min ← j'], ['']]]],
            'temp ← a[i]',
            'a[i] ← a[min]',
            'a[min] ← temp',
          ],
        ],
        'Output: a (sorted ascending)',
      ]),
    ],
    de: [
      method('Selectionsort', [
        'Eingabe: Feld a mit n Zahlen',
        [
          'while',
          'für i von 1 bis n - 1',
          [
            'min ← i',
            ['while', 'für j von i + 1 bis n', [['if', 'a[j] < a[min]', ['min ← j'], ['']]]],
            'hilf ← a[i]',
            'a[i] ← a[min]',
            'a[min] ← hilf',
          ],
        ],
        'Ausgabe: a (aufsteigend sortiert)',
      ]),
    ],
  },
};
