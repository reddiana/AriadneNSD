// Prime test: try divisors up to the square root, and leave the loop at the first one found.
import { method } from '../../examples/build-example';
import type { SchoolExample } from './school-example';

export const primeTest: SchoolExample = {
  id: 'prime-test',
  name: { ko: '소수 판별', en: 'Prime test', de: 'Primzahltest' },
  what: {
    ko: '제곱근까지 나누어 본다',
    en: 'Try divisors up to the square root',
    de: 'Teiler bis zur Wurzel ausprobieren',
  },
  how: {
    ko: '2보다 작은 수는 소수가 아닙니다. 그 밖의 수는 t · t ≤ n인 동안 t = 2, 3, 4, …로 나누어 봅니다. 제곱근보다 큰 약수가 있으면 제곱근보다 작은 약수도 있기 때문입니다. 나누어떨어지는 t가 나오면 소수가 아니므로 탈출 블록이 반복을 일찍 빠져나가고, 많아야 √n번쯤 돕니다.',
    en: 'Numbers below 2 are not prime. For the others, the loop tries the divisors t = 2, 3, 4, … as long as t · t ≤ n, because a divisor above the square root comes with one below it. When t divides n, n is not prime and the exit block leaves the loop early. So the loop runs at most about √n times.',
    de: 'Zahlen kleiner als 2 sind keine Primzahlen. Bei den anderen probiert die Schleife die Teiler t = 2, 3, 4, … aus, solange t · t ≤ n ist, denn zu einem Teiler über der Wurzel gehört immer einer darunter. Teilt t die Zahl n, ist n keine Primzahl, und der Aussprung verlässt die Schleife vorzeitig. Die Schleife läuft also höchstens etwa √n Mal.',
  },
  diagrams: {
    ko: [
      method('소수 판별', [
        '입력: 자연수 n',
        [
          'if',
          'n < 2',
          ['소수 ← 거짓'],
          [
            '소수 ← 참',
            't ← 2',
            [
              'while',
              't · t ≤ n인 동안',
              [
                ['if', 'n mod t = 0', ['소수 ← 거짓', ['exit', '반복을 빠져나간다']], ['']],
                't ← t + 1',
              ],
            ],
          ],
        ],
        ['if', '소수 = 참', ['출력: "n은 소수다"'], ['출력: "n은 소수가 아니다"']],
      ]),
    ],
    en: [
      method('Prime test', [
        'Input: whole number n',
        [
          'if',
          'n < 2',
          ['prime ← false'],
          [
            'prime ← true',
            't ← 2',
            [
              'while',
              'while t · t ≤ n',
              [
                ['if', 'n mod t = 0', ['prime ← false', ['exit', 'leave the loop']], ['']],
                't ← t + 1',
              ],
            ],
          ],
        ],
        ['if', 'prime = true', ['Output: "n is a prime"'], ['Output: "n is not a prime"']],
      ]),
    ],
    de: [
      method('Primzahltest', [
        'Eingabe: natürliche Zahl n',
        [
          'if',
          'n < 2',
          ['prim ← falsch'],
          [
            'prim ← wahr',
            't ← 2',
            [
              'while',
              'solange t · t ≤ n',
              [
                ['if', 'n mod t = 0', ['prim ← falsch', ['exit', 'Schleife verlassen']], ['']],
                't ← t + 1',
              ],
            ],
          ],
        ],
        [
          'if',
          'prim = wahr',
          ['Ausgabe: "n ist eine Primzahl"'],
          ['Ausgabe: "n ist keine Primzahl"'],
        ],
      ]),
    ],
  },
};
