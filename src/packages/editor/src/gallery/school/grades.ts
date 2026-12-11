// Grades: a Case on the tens digit of the points replaces a chain of nested branches.
import type { BlockSpec } from '../../examples/build-example';
import { method } from '../../examples/build-example';
import type { SchoolExample } from './school-example';

type GradesWords = {
  readonly input: string;
  readonly points: string;
  readonly range: string;
  readonly grade: string;
  readonly output: string;
  /** The grades for 90 to 100, 80s, 70s, 60s, 50s and below 50. */
  readonly grades: readonly [string, string, string, string, string, string];
};

// The arms are the same in every language; only the grade words differ.
const arms = ['10, 9', '8', '7', '6', '5', 'default'] as const;

function gradesWith(words: GradesWords): ReadonlyArray<BlockSpec> {
  return [
    `${words.input}: ${words.points} (${words.range})`,
    [
      'case',
      `${words.points} div 10`,
      arms.map((label, i) => [label, [`${words.grade} ← "${words.grades[i] ?? ''}"`]] as const),
    ],
    `${words.output}: ${words.grade}`,
  ];
}

export const grades: SchoolExample = {
  id: 'grades',
  name: { ko: '성적 등급', en: 'Grades', de: 'Notenberechnung' },
  what: {
    ko: '점수의 십의 자리로 고르는 Case',
    en: 'A Case on the tens digit of the points',
    de: 'Eine Fallauswahl über die Zehnerstelle der Punkte',
  },
  how: {
    ko: '점수 div 10은 점수의 십의 자리입니다: 87 div 10 = 8. Case는 그 값의 분기로 가므로, 블록 하나가 겹친 If 다섯 개를 대신합니다. 100점과 90점대는 "10, 9" 분기를 함께 씁니다. 50점보다 낮은 점수는 모두 default 분기로 갑니다.',
    en: 'points div 10 is the tens digit of the points: 87 div 10 = 8. The Case goes to the arm with that value, so one block replaces a chain of five nested branches. 100 and 90 to 99 share the arm "10, 9". Everything below 50 lands in the default arm.',
    de: 'punkte div 10 ist die Zehnerstelle der Punkte: 87 div 10 = 8. Die Fallauswahl springt in den Zweig mit diesem Wert, ein Block ersetzt also fünf verschachtelte Verzweigungen. 100 und 90 bis 99 teilen sich den Zweig „10, 9“. Alles unter 50 landet im Sonst-Zweig.',
  },
  diagrams: {
    ko: [
      method(
        '성적 등급',
        gradesWith({
          input: '입력',
          points: '점수',
          range: '0~100',
          grade: '등급',
          output: '출력',
          grades: ['A', 'B', 'C', 'D', 'E', 'F'],
        }),
      ),
    ],
    en: [
      method(
        'Grades',
        gradesWith({
          input: 'Input',
          points: 'points',
          range: '0 to 100',
          grade: 'grade',
          output: 'Output',
          grades: ['A', 'B', 'C', 'D', 'E', 'F'],
        }),
      ),
    ],
    de: [
      method(
        'Notenberechnung',
        gradesWith({
          input: 'Eingabe',
          points: 'punkte',
          range: '0 bis 100',
          grade: 'note',
          output: 'Ausgabe',
          grades: ['sehr gut', 'gut', 'befriedigend', 'ausreichend', 'mangelhaft', 'ungenügend'],
        }),
      ),
    ],
  },
};
