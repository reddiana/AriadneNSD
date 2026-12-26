// Insertion sort: insert each element into the sorted part on its left.
import { method } from '../../examples/build-example';
import type { SchoolExample } from './school-example';

export const insertionSort: SchoolExample = {
  id: 'insertion-sort',
  name: { ko: '삽입 정렬', en: 'Insertion sort', de: 'Insertionsort' },
  what: {
    ko: '왼쪽의 정렬된 부분에 하나씩 끼워 넣는다',
    en: 'Insert each element into the sorted part on its left',
    de: 'Jedes Element in den sortierten Teil links davon einfügen',
  },
  how: {
    ko: 'i번 자리의 왼쪽은 이미 정렬되어 있습니다. a[i]를 키로 꺼내 두고, 정렬된 부분에서 키보다 큰 원소를 한 칸씩 오른쪽으로 옮깁니다. 키가 들어갈 빈자리가 나오면 거기에 키를 넣습니다. 거의 정렬된 배열은 빠르고, 가장 나쁜 경우의 시간은 O(n²)입니다.',
    en: 'The part to the left of position i is already sorted. The loop takes a[i] out as key and moves every larger element of the sorted part one place to the right, until it reaches the gap where key belongs. Then key goes into that gap. Nearly sorted arrays are fast; the worst case takes O(n²).',
    de: 'Der Teil links von Position i ist schon sortiert. Die Schleife nimmt a[i] als wert heraus und schiebt jedes größere Element des sortierten Teils eine Stelle nach rechts, bis die Lücke erreicht ist, in die wert gehört. Dort wird wert eingesetzt. Fast sortierte Felder sind schnell sortiert, im schlechtesten Fall ist die Laufzeit O(n²).',
  },
  diagrams: {
    ko: [
      method('삽입 정렬', [
        '입력: 수 n개가 든 배열 a',
        [
          'while',
          'i를 2부터 n까지',
          [
            '키 ← a[i]',
            'j ← i - 1',
            ['while', 'j ≥ 1이고 a[j] > 키인 동안', ['a[j+1] ← a[j]', 'j ← j - 1']],
            'a[j+1] ← 키',
          ],
        ],
        '출력: a (오름차순)',
      ]),
    ],
    en: [
      method('Insertion sort', [
        'Input: array a of n numbers',
        [
          'while',
          'for i from 2 to n',
          [
            'key ← a[i]',
            'j ← i - 1',
            ['while', 'while j ≥ 1 and a[j] > key', ['a[j+1] ← a[j]', 'j ← j - 1']],
            'a[j+1] ← key',
          ],
        ],
        'Output: a (sorted ascending)',
      ]),
    ],
    de: [
      method('Insertionsort', [
        'Eingabe: Feld a mit n Zahlen',
        [
          'while',
          'für i von 2 bis n',
          [
            'wert ← a[i]',
            'j ← i - 1',
            ['while', 'solange j ≥ 1 und a[j] > wert', ['a[j+1] ← a[j]', 'j ← j - 1']],
            'a[j+1] ← wert',
          ],
        ],
        'Ausgabe: a (aufsteigend sortiert)',
      ]),
    ],
  },
};
