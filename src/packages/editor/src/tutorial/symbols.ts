// The structogram tutorial's symbol pictures (/tutorial/): one small diagram per symbol, so the
// page can show each symbol on its own and open it in the editor. The text is written in each
// language the way school textbooks write it (assignment `←`, input and output as process blocks),
// like the gallery's classroom shelf. The three languages have the same blocks in the same places.

import type { Settings } from '@ariadne-nsd/core';

import type { LocalizedSpec } from '../examples/build-example';
import { buildExample, method } from '../examples/build-example';

/** One symbol picture of the tutorial: an id for its file names and the diagram that shows it. */
export type TutorialSymbol = {
  readonly id: string;
  readonly build: (
    settings: Pick<Settings, 'headStyle' | 'locale'>,
  ) => ReturnType<typeof buildExample>;
};

const specs: ReadonlyArray<{ readonly id: string; readonly diagrams: LocalizedSpec }> = [
  {
    id: 'sequence',
    diagrams: {
      de: [method('Summe', ['Eingabe: a, b', 'summe ← a + b', 'Ausgabe: summe'])],
      en: [method('Sum', ['Input: a, b', 'sum ← a + b', 'Output: sum'])],
      ko: [method('합', ['입력: a, b', '합 ← a + b', '출력: 합'])],
    },
  },
  {
    id: 'if',
    diagrams: {
      de: [
        method('Vorzeichen', [
          'Eingabe: x',
          ['if', 'x ≥ 0', ['Ausgabe: "nicht negativ"'], ['Ausgabe: "negativ"']],
        ]),
      ],
      en: [
        method('Sign', [
          'Input: x',
          ['if', 'x ≥ 0', ['Output: "not negative"'], ['Output: "negative"']],
        ]),
      ],
      ko: [method('부호', ['입력: x', ['if', 'x ≥ 0', ['출력: "음수 아님"'], ['출력: "음수"']]])],
    },
  },
  {
    id: 'if-one-sided',
    diagrams: {
      de: [method('Betrag', ['Eingabe: x', ['if', 'x < 0', ['x ← -x'], ['']], 'Ausgabe: x'])],
      en: [method('Absolute value', ['Input: x', ['if', 'x < 0', ['x ← -x'], ['']], 'Output: x'])],
      ko: [method('절댓값', ['입력: x', ['if', 'x < 0', ['x ← -x'], ['']], '출력: x'])],
    },
  },
  {
    id: 'case',
    diagrams: {
      de: [
        method('Menü', [
          'Eingabe: wahl',
          [
            'case',
            'wahl',
            [
              ['1', ['neues Spiel starten']],
              ['2', ['Spielstand laden']],
              ['3', ['Programm beenden']],
              ['default', ['Ausgabe: "ungültige Wahl"']],
            ],
          ],
        ]),
      ],
      en: [
        method('Menu', [
          'Input: choice',
          [
            'case',
            'choice',
            [
              ['1', ['start a new game']],
              ['2', ['load a saved game']],
              ['3', ['quit']],
              ['default', ['Output: "invalid choice"']],
            ],
          ],
        ]),
      ],
      ko: [
        method('메뉴', [
          '입력: 선택',
          [
            'case',
            '선택',
            [
              ['1', ['새 게임 시작']],
              ['2', ['저장한 게임 불러오기']],
              ['3', ['끝내기']],
              ['default', ['출력: "잘못된 선택"']],
            ],
          ],
        ]),
      ],
    },
  },
  {
    id: 'while',
    diagrams: {
      de: [method('Zählen', ['i ← 1', ['while', 'solange i ≤ 10', ['Ausgabe: i', 'i ← i + 1']]])],
      en: [method('Counting', ['i ← 1', ['while', 'while i ≤ 10', ['Output: i', 'i ← i + 1']]])],
      ko: [method('세기', ['i ← 1', ['while', 'i ≤ 10인 동안', ['출력: i', 'i ← i + 1']]])],
    },
  },
  {
    id: 'for',
    diagrams: {
      de: [method('Quadratzahlen', [['while', 'für i von 1 bis 10', ['Ausgabe: i · i']]])],
      en: [method('Square numbers', [['while', 'for i from 1 to 10', ['Output: i · i']]])],
      ko: [method('제곱수', [['while', 'i를 1부터 10까지', ['출력: i · i']]])],
    },
  },
  {
    id: 'do-while',
    diagrams: {
      de: [
        method('Eingabe prüfen', [
          ['doWhile', 'solange zahl < 0', ['Eingabe: zahl']],
          'Ausgabe: zahl',
        ]),
      ],
      en: [
        method('Check the input', [
          ['doWhile', 'while number < 0', ['Input: number']],
          'Output: number',
        ]),
      ],
      ko: [method('입력 확인', [['doWhile', '수 < 0인 동안', ['입력: 수']], '출력: 수'])],
    },
  },
  {
    id: 'endless',
    diagrams: {
      de: [method('Thermometer', [['endless', ['Temperatur messen', 'Temperatur anzeigen']]])],
      en: [
        method('Thermometer', [['endless', ['measure the temperature', 'show the temperature']]]),
      ],
      ko: [method('온도계', [['endless', ['온도 재기', '온도 보이기']]])],
    },
  },
  {
    id: 'exit',
    diagrams: {
      de: [
        method('Befehle', [
          [
            'endless',
            [
              'Eingabe: befehl',
              ['if', 'befehl = "ende"', [['exit', 'Schleife verlassen']], ['']],
              'befehl ausführen',
            ],
          ],
        ]),
      ],
      en: [
        method('Commands', [
          [
            'endless',
            [
              'Input: command',
              ['if', 'command = "end"', [['exit', 'leave the loop']], ['']],
              'run the command',
            ],
          ],
        ]),
      ],
      ko: [
        method('명령', [
          [
            'endless',
            ['입력: 명령', ['if', '명령 = "끝"', [['exit', '반복을 끝냄']], ['']], '명령 실행'],
          ],
        ]),
      ],
    },
  },
  {
    id: 'call',
    diagrams: {
      de: [
        method('Hauptprogramm', [
          'Eingabe: x, y',
          ['call', 'größere(a, b)', 'x, y', 'm'],
          'Ausgabe: m',
        ]),
        method('größere(a, b)', [['if', 'a > b', ['Rückgabe: a'], ['Rückgabe: b']]]),
      ],
      en: [
        method('Main program', ['Input: x, y', ['call', 'larger(a, b)', 'x, y', 'm'], 'Output: m']),
        method('larger(a, b)', [['if', 'a > b', ['Return: a'], ['Return: b']]]),
      ],
      ko: [
        method('주 프로그램', ['입력: x, y', ['call', '큰 수(a, b)', 'x, y', 'm'], '출력: m']),
        method('큰 수(a, b)', [['if', 'a > b', ['반환: a'], ['반환: b']]]),
      ],
    },
  },
  {
    id: 'parallel',
    diagrams: {
      de: [
        method('Kuchen backen', [
          ['parallel', '', [['Teig rühren'], ['Ofen vorheizen']]],
          'Kuchen backen',
        ]),
      ],
      en: [
        method('Baking a cake', [
          ['parallel', '', [['mix the batter'], ['preheat the oven']]],
          'bake the cake',
        ]),
      ],
      ko: [
        method('케이크 굽기', [['parallel', '', [['반죽 섞기'], ['오븐 예열']]], '케이크 굽기']),
      ],
    },
  },
];

/** The tutorial's symbol pictures, in the order the page explains them. */
export const tutorialSymbols: ReadonlyArray<TutorialSymbol> = specs.map(({ id, diagrams }) => ({
  id,
  build: (settings) => buildExample(diagrams[settings.locale], settings),
}));
