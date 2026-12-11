// Leap year: three rules, checked by nested branches from the outside in.
import type { BlockSpec } from '../../examples/build-example';
import { method } from '../../examples/build-example';
import type { SchoolExample } from './school-example';

type LeapYearWords = {
  readonly input: string;
  readonly year: string;
  readonly output: string;
  readonly leap: string;
  readonly common: string;
};

function leapYearWith(words: LeapYearWords): ReadonlyArray<BlockSpec> {
  const say = (verdict: string): string => `${words.output}: "${verdict}"`;
  return [
    `${words.input}: ${words.year}`,
    [
      'if',
      `${words.year} mod 4 = 0`,
      [
        [
          'if',
          `${words.year} mod 100 = 0`,
          [['if', `${words.year} mod 400 = 0`, [say(words.leap)], [say(words.common)]]],
          [say(words.leap)],
        ],
      ],
      [say(words.common)],
    ],
  ];
}

export const leapYear: SchoolExample = {
  id: 'leap-year',
  name: { ko: '윤년 판별', en: 'Leap year', de: 'Schaltjahr' },
  what: {
    ko: '4의 배수, 다만 100의 배수는 400의 배수일 때만',
    en: 'Divisible by 4, but by 100 only if also by 400',
    de: 'Durch 4 teilbar, durch 100 aber nur, wenn auch durch 400',
  },
  how: {
    ko: '4로 나누어떨어지는 해는 윤년입니다. 다만 100으로 나누어떨어지는 해는 400으로도 나누어떨어질 때만 윤년입니다. 그래서 2024년과 2000년은 윤년이고 1900년은 평년입니다. 겹친 분기가 이 세 규칙을 바깥에서 안으로 차례로 봅니다.',
    en: 'A year is a leap year if it is divisible by 4. Years divisible by 100 are the exception: they are leap years only if they are also divisible by 400. So 2024 and 2000 are leap years, but 1900 is not. The nested branches check the three rules from the outside in.',
    de: 'Ein Jahr ist ein Schaltjahr, wenn es durch 4 teilbar ist. Ausnahme sind die durch 100 teilbaren Jahre: Sie sind nur dann Schaltjahre, wenn sie auch durch 400 teilbar sind. Also sind 2024 und 2000 Schaltjahre, 1900 aber nicht. Die verschachtelten Verzweigungen prüfen die drei Regeln von außen nach innen.',
  },
  diagrams: {
    ko: [
      method(
        '윤년 판별',
        leapYearWith({
          input: '입력',
          year: '연도',
          output: '출력',
          leap: '윤년',
          common: '평년',
        }),
      ),
    ],
    en: [
      method(
        'Leap year',
        leapYearWith({
          input: 'Input',
          year: 'year',
          output: 'Output',
          leap: 'leap year',
          common: 'no leap year',
        }),
      ),
    ],
    de: [
      method(
        'Schaltjahr',
        leapYearWith({
          input: 'Eingabe',
          year: 'jahr',
          output: 'Ausgabe',
          leap: 'Schaltjahr',
          common: 'kein Schaltjahr',
        }),
      ),
    ],
  },
};
