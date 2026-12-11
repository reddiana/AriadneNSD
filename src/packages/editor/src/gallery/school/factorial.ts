// Factorial twice: once with a loop, once as a Method that calls itself.
import { method } from '../../examples/build-example';
import type { SchoolExample } from './school-example';

export const factorial: SchoolExample = {
  id: 'factorial',
  name: { ko: '팩토리얼', en: 'Factorial', de: 'Fakultät' },
  what: {
    ko: '반복으로 한 번, 자기를 불러 한 번',
    en: 'Once with a loop, once calling itself',
    de: 'Einmal mit Schleife, einmal rekursiv',
  },
  how: {
    ko: 'n!은 1 · 2 · … · n을 곱한 값이고, 0! = 1입니다. 첫 번째 Method는 반복으로 곱합니다. 두 번째는 n! = n · (n - 1)!을 써서 n ≤ 1이 될 때까지 n - 1로 자기 자신을 부르고, 거기서 1을 돌려줍니다. 둘 다 n단계, 시간은 O(n)입니다.',
    en: 'n! is the product 1 · 2 · … · n, and 0! = 1. The first Method multiplies in a loop. The second uses n! = n · (n - 1)!: it calls itself with n - 1 until n ≤ 1, where the answer is 1. Both take n steps: O(n).',
    de: 'n! ist das Produkt 1 · 2 · … · n, und 0! = 1. Die erste Methode multipliziert in einer Schleife. Die zweite nutzt n! = n · (n - 1)!: Sie ruft sich selbst mit n - 1 auf, bis n ≤ 1 ist, und dort ist das Ergebnis 1. Beide brauchen n Schritte: O(n).',
  },
  diagrams: {
    ko: [
      method('팩토리얼(n)', [
        '결과 ← 1',
        ['while', 'i를 2부터 n까지', ['결과 ← 결과 · i']],
        '반환: 결과',
      ]),
      method('재귀팩토리얼(n)', [
        ['if', 'n ≤ 1', ['반환: 1'], [['call', '재귀팩토리얼(n)', 'n - 1', 'r'], '반환: n · r']],
      ]),
    ],
    en: [
      method('factorial(n)', [
        'result ← 1',
        ['while', 'for i from 2 to n', ['result ← result · i']],
        'Return: result',
      ]),
      method('factorialRec(n)', [
        [
          'if',
          'n ≤ 1',
          ['Return: 1'],
          [['call', 'factorialRec(n)', 'n - 1', 'r'], 'Return: n · r'],
        ],
      ]),
    ],
    de: [
      method('fakultät(n)', [
        'ergebnis ← 1',
        ['while', 'für i von 2 bis n', ['ergebnis ← ergebnis · i']],
        'Rückgabe: ergebnis',
      ]),
      method('fakultätRek(n)', [
        [
          'if',
          'n ≤ 1',
          ['Rückgabe: 1'],
          [['call', 'fakultätRek(n)', 'n - 1', 'r'], 'Rückgabe: n · r'],
        ],
      ]),
    ],
  },
};
