// Prototype M41 example 3 (diary/assets/2026-10-10-ns-prototype.html, `MORE`).
import type { DiagramSpec, LocalizedSpec } from './build-example';
import { event, method } from './build-example';

const ko: ReadonlyArray<DiagramSpec> = [
  event('층 버튼이 눌리면', [
    '눌린 층을 요청 목록에 더한다',
    '버튼에 불을 켠다',
    ['if', '엘리베이터가 서 있는가?', [['call', '다음 행선지를 정한다']], ['']],
  ]),
  event('제어 주기마다', [
    [
      'case',
      '상태',
      [
        [
          '올라감',
          [['if', '행선지에 닿았는가?', ['멈춘다', '상태 = 문 열림'], ['한 층 올라간다']]],
        ],
        [
          '내려감',
          [['if', '행선지에 닿았는가?', ['멈춘다', '상태 = 문 열림'], ['한 층 내려간다']]],
        ],
        [
          '문 열림',
          [
            [
              'range',
              '문 열고 닫기',
              [
                '문을 연다',
                '3초 기다린다',
                ['while', '문 사이에 사람이 있는 동안', ['1초 더 기다린다']],
                '문을 닫는다',
              ],
            ],
            '이 층의 요청을 지운다',
            ['call', '다음 행선지를 정한다'],
          ],
        ],
        ['서 있음', ['']],
      ],
    ],
  ]),
  method('다음 행선지를 정한다', [
    [
      'if',
      '요청 목록이 비었는가?',
      ['상태 = 서 있음'],
      [
        '진행 방향에서 가장 가까운 요청을 고른다',
        ['if', '행선지 > 지금 층?', ['상태 = 올라감'], ['상태 = 내려감']],
      ],
    ],
  ]),
];

const en: ReadonlyArray<DiagramSpec> = [
  event('When a floor button is pressed', [
    'Add the floor to the request list',
    'Light the button',
    ['if', 'Is the elevator idle?', [['call', 'Choose the next destination']], ['']],
  ]),
  event('Every control cycle', [
    [
      'case',
      'state',
      [
        [
          'Going up',
          [['if', 'Reached the destination?', ['Stop', 'state = Doors open'], ['Go up a floor']]],
        ],
        [
          'Going down',
          [['if', 'Reached the destination?', ['Stop', 'state = Doors open'], ['Go down a floor']]],
        ],
        [
          'Doors open',
          [
            [
              'range',
              'Open and close the doors',
              [
                'Open the doors',
                'Wait 3 seconds',
                ['while', 'While someone is in the doorway', ['Wait 1 more second']],
                'Close the doors',
              ],
            ],
            "Clear this floor's requests",
            ['call', 'Choose the next destination'],
          ],
        ],
        ['Idle', ['']],
      ],
    ],
  ]),
  method('Choose the next destination', [
    [
      'if',
      'Is the request list empty?',
      ['state = Idle'],
      [
        'Pick the nearest request in the direction of travel',
        ['if', 'destination > this floor?', ['state = Going up'], ['state = Going down']],
      ],
    ],
  ]),
];

const de: ReadonlyArray<DiagramSpec> = [
  event('Wenn eine Etagentaste gedrückt wird', [
    'Etage in die Anforderungsliste aufnehmen',
    'Taste beleuchten',
    ['if', 'Steht der Aufzug still?', [['call', 'Nächstes Ziel bestimmen']], ['']],
  ]),
  event('In jedem Steuerzyklus', [
    [
      'case',
      'Zustand',
      [
        [
          'Fährt aufwärts',
          [
            [
              'if',
              'Ziel erreicht?',
              ['Anhalten', 'Zustand = Türen offen'],
              ['Eine Etage nach oben'],
            ],
          ],
        ],
        [
          'Fährt abwärts',
          [
            [
              'if',
              'Ziel erreicht?',
              ['Anhalten', 'Zustand = Türen offen'],
              ['Eine Etage nach unten'],
            ],
          ],
        ],
        [
          'Türen offen',
          [
            [
              'range',
              'Türen öffnen und schließen',
              [
                'Türen öffnen',
                '3 Sekunden warten',
                ['while', 'Solange jemand in der Tür steht', ['1 Sekunde länger warten']],
                'Türen schließen',
              ],
            ],
            'Anforderungen dieser Etage löschen',
            ['call', 'Nächstes Ziel bestimmen'],
          ],
        ],
        ['Steht', ['']],
      ],
    ],
  ]),
  method('Nächstes Ziel bestimmen', [
    [
      'if',
      'Ist die Anforderungsliste leer?',
      ['Zustand = Steht'],
      [
        'Nächstgelegene Anforderung in Fahrtrichtung wählen',
        ['if', 'Ziel > aktuelle Etage?', ['Zustand = Fährt aufwärts'], ['Zustand = Fährt abwärts']],
      ],
    ],
  ]),
];

/** Elevator: a Case with four branches, a named fold region and two calls. */
export const elevator: LocalizedSpec = { ko, en, de };
