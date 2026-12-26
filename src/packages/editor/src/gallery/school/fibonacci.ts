// Fibonacci numbers: each number is the sum of the two before it.
import { method } from '../../examples/build-example';
import type { SchoolExample } from './school-example';

export const fibonacci: SchoolExample = {
  id: 'fibonacci',
  name: { ko: '피보나치 수', en: 'Fibonacci numbers', de: 'Fibonacci-Zahlen' },
  what: {
    ko: '각 수는 앞의 두 수의 합',
    en: 'Each number is the sum of the two before it',
    de: 'Jede Zahl ist die Summe der beiden vorigen',
  },
  how: {
    ko: '수열은 0, 1로 시작하고, 그다음 수는 앞의 두 수를 더한 것입니다: 0, 1, 1, 2, 3, 5, 8, … 변수 a에는 지금 수가, b에는 바로 뒤의 수가 들어 있습니다. 한 바퀴마다 a를 출력하고 두 수를 한 칸씩 앞으로 옮깁니다. 수 n개에 n바퀴이므로 시간은 O(n)입니다.',
    en: 'The sequence starts with 0, 1, and every further number is the sum of the two before it: 0, 1, 1, 2, 3, 5, 8, … The variable a holds the current number, b the one after it. In each pass a is printed, then the pair moves one step along. n numbers take n passes: O(n).',
    de: 'Die Folge beginnt mit 0, 1, und jede weitere Zahl ist die Summe der beiden vorigen: 0, 1, 1, 2, 3, 5, 8, … Die Variable a enthält die aktuelle Zahl, b die nächste. In jedem Durchlauf wird a ausgegeben, dann rückt das Paar einen Schritt weiter. Für n Zahlen braucht es n Durchläufe: O(n).',
  },
  diagrams: {
    ko: [
      method('피보나치 수', [
        '입력: 개수 n',
        'a ← 0',
        'b ← 1',
        ['while', 'i를 1부터 n까지', ['출력: a', '다음 ← a + b', 'a ← b', 'b ← 다음']],
      ]),
    ],
    en: [
      method('Fibonacci numbers', [
        'Input: count n',
        'a ← 0',
        'b ← 1',
        ['while', 'for i from 1 to n', ['Output: a', 'next ← a + b', 'a ← b', 'b ← next']],
      ]),
    ],
    de: [
      method('Fibonacci-Zahlen', [
        'Eingabe: Anzahl n',
        'a ← 0',
        'b ← 1',
        ['while', 'für i von 1 bis n', ['Ausgabe: a', 'neu ← a + b', 'a ← b', 'b ← neu']],
      ]),
    ],
  },
};
