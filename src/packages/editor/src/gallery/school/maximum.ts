// Find the maximum: keep the largest number seen so far.
import { method } from '../../examples/build-example';
import type { SchoolExample } from './school-example';

export const maximum: SchoolExample = {
  id: 'maximum',
  name: { ko: '최댓값 찾기', en: 'Find the maximum', de: 'Maximum bestimmen' },
  what: {
    ko: '지금까지 본 가장 큰 수를 기억한다',
    en: 'Remember the largest number seen so far',
    de: 'Die größte bisher gesehene Zahl merken',
  },
  how: {
    ko: '먼저 첫 번째 수를 최댓값으로 둡니다. 반복은 나머지 수를 하나씩 보고, 지금의 최댓값보다 큰 수가 나오면 그 수를 새 최댓값으로 삼습니다. 반복이 끝나면 최댓값에 가장 큰 수가 들어 있습니다. 배열을 한 번만 훑으므로 시간은 O(n)입니다.',
    en: 'The first number is taken as the maximum for now. The loop then looks at every other number once; whenever one is larger than the current maximum, it becomes the new maximum. After the loop, max holds the largest number. The array is read once, so the running time is O(n).',
    de: 'Zuerst gilt die erste Zahl als Maximum. Die Schleife betrachtet dann jede weitere Zahl genau einmal; ist sie größer als das bisherige Maximum, wird sie zum neuen Maximum. Nach der Schleife steht in max die größte Zahl. Das Feld wird nur einmal durchlaufen, die Laufzeit ist also O(n).',
  },
  diagrams: {
    ko: [
      method('최댓값 찾기', [
        '입력: 수 n개가 든 배열 a (n ≥ 1)',
        '최댓값 ← a[1]',
        ['while', 'i를 2부터 n까지', [['if', 'a[i] > 최댓값', ['최댓값 ← a[i]'], ['']]]],
        '출력: 최댓값',
      ]),
    ],
    en: [
      method('Find the maximum', [
        'Input: array a of n numbers (n ≥ 1)',
        'max ← a[1]',
        ['while', 'for i from 2 to n', [['if', 'a[i] > max', ['max ← a[i]'], ['']]]],
        'Output: max',
      ]),
    ],
    de: [
      method('Maximum bestimmen', [
        'Eingabe: Feld a mit n Zahlen (n ≥ 1)',
        'max ← a[1]',
        ['while', 'für i von 2 bis n', [['if', 'a[i] > max', ['max ← a[i]'], ['']]]],
        'Ausgabe: max',
      ]),
    ],
  },
};
