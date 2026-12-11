// Number guessing: a loop that tests at the end, because there is nothing to test before the first guess.
import { method } from '../../examples/build-example';
import type { SchoolExample } from './school-example';

export const numberGuessing: SchoolExample = {
  id: 'number-guessing',
  name: { ko: '숫자 맞히기', en: 'Number guessing', de: 'Zahlenraten' },
  what: {
    ko: '맞힐 때까지 추측한다: 반복이 끝에서 판정한다',
    en: 'Guess until it is right: the loop tests at the end',
    de: 'Raten, bis es stimmt: die Schleife prüft am Ende',
  },
  how: {
    ko: '컴퓨터가 1부터 100까지에서 비밀수를 하나 고릅니다. 먼저 추측해야 판정할 것이 생기므로 반복의 몸체는 적어도 한 번 돌고, 그래서 판정이 끝에 있습니다(do-while). 추측할 때마다 너무 작은지 너무 큰지 알려 줍니다. 남은 범위의 가운데를 고르면 많아야 7번이면 맞힙니다.',
    en: 'The computer picks a secret number from 1 to 100. The loop body runs at least once, because there is nothing to check before the first guess; that is why the test is at the end (do-while). After each guess the program says whether it was too small or too big. If you always guess the middle of what is left, you need at most 7 guesses.',
    de: 'Der Computer wählt eine geheime Zahl von 1 bis 100. Der Schleifenrumpf läuft mindestens einmal, denn vor dem ersten Tipp gibt es nichts zu prüfen; deshalb steht die Bedingung am Ende (fußgesteuerte Schleife). Nach jedem Tipp sagt das Programm, ob er zu klein oder zu groß war. Wer immer die Mitte des verbleibenden Bereichs tippt, braucht höchstens 7 Versuche.',
  },
  diagrams: {
    ko: [
      method('숫자 맞히기', [
        '비밀수 ← 1부터 100까지의 난수',
        '횟수 ← 0',
        [
          'doWhile',
          '추측 ≠ 비밀수인 동안',
          [
            '입력: 추측',
            '횟수 ← 횟수 + 1',
            [
              'if',
              '추측 < 비밀수',
              ['출력: "너무 작다"'],
              [['if', '추측 > 비밀수', ['출력: "너무 크다"'], ['']]],
            ],
          ],
        ],
        '출력: "맞혔다! 시도 횟수:", 횟수',
      ]),
    ],
    en: [
      method('Number guessing', [
        'secret ← random number from 1 to 100',
        'tries ← 0',
        [
          'doWhile',
          'while guess ≠ secret',
          [
            'Input: guess',
            'tries ← tries + 1',
            [
              'if',
              'guess < secret',
              ['Output: "too small"'],
              [['if', 'guess > secret', ['Output: "too big"'], ['']]],
            ],
          ],
        ],
        'Output: "correct! tries:", tries',
      ]),
    ],
    de: [
      method('Zahlenraten', [
        'geheim ← Zufallszahl von 1 bis 100',
        'versuche ← 0',
        [
          'doWhile',
          'solange tipp ≠ geheim',
          [
            'Eingabe: tipp',
            'versuche ← versuche + 1',
            [
              'if',
              'tipp < geheim',
              ['Ausgabe: "zu klein"'],
              [['if', 'tipp > geheim', ['Ausgabe: "zu groß"'], ['']]],
            ],
          ],
        ],
        'Ausgabe: "richtig! Versuche:", versuche',
      ]),
    ],
  },
};
