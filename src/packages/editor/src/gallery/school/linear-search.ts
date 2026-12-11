// Linear search: look at one element after another until the value turns up.
import { method } from '../../examples/build-example';
import type { SchoolExample } from './school-example';

export const linearSearch: SchoolExample = {
  id: 'linear-search',
  name: { ko: '선형 탐색', en: 'Linear search', de: 'Lineare Suche' },
  what: {
    ko: '찾는 값이 나올 때까지 앞에서부터 하나씩 본다',
    en: 'Check one element after another until the value turns up',
    de: 'Ein Element nach dem anderen prüfen, bis der Wert gefunden ist',
  },
  how: {
    ko: '1번 자리부터, 남은 원소가 있고 지금 원소가 x가 아닌 동안 다음 자리로 넘어갑니다. 그래서 반복은 x에서 멈추거나 마지막 원소를 지나서 끝납니다. 그 뒤의 분기가 둘 중 어느 쪽인지 가립니다. 가장 나쁜 경우 n개를 모두 보므로 시간은 O(n)입니다.',
    en: 'Starting at position 1, the loop moves on as long as there are elements left and the current one is not x. So it stops either at x or after the last element. The branch then tells which of the two happened. In the worst case all n elements are checked: O(n).',
    de: 'Ab Position 1 geht die Schleife weiter, solange noch Elemente übrig sind und das aktuelle nicht x ist. Sie endet also entweder bei x oder hinter dem letzten Element. Die Verzweigung entscheidet danach, welcher der beiden Fälle eingetreten ist. Im schlechtesten Fall werden alle n Elemente geprüft: O(n).',
  },
  diagrams: {
    ko: [
      method('선형 탐색', [
        '입력: 수 n개가 든 배열 a, 찾을 값 x',
        'i ← 1',
        ['while', 'i ≤ n이고 a[i] ≠ x인 동안', ['i ← i + 1']],
        ['if', 'i ≤ n', ['출력: "찾은 위치", i'], ['출력: "없음"']],
      ]),
    ],
    en: [
      method('Linear search', [
        'Input: array a of n numbers, value x',
        'i ← 1',
        ['while', 'while i ≤ n and a[i] ≠ x', ['i ← i + 1']],
        ['if', 'i ≤ n', ['Output: "found at position", i'], ['Output: "not found"']],
      ]),
    ],
    de: [
      method('Lineare Suche', [
        'Eingabe: Feld a mit n Zahlen, gesuchter Wert x',
        'i ← 1',
        ['while', 'solange i ≤ n und a[i] ≠ x', ['i ← i + 1']],
        ['if', 'i ≤ n', ['Ausgabe: "gefunden an Position", i'], ['Ausgabe: "nicht gefunden"']],
      ]),
    ],
  },
};
