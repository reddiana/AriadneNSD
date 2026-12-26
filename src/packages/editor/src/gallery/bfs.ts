// Breadth-first search for the algorithm gallery: the fewest steps on a grid, level by level.
import type { DiagramSpec, LocalizedSpec } from '../examples/build-example';
import { method } from '../examples/build-example';

type BfsWords = {
  readonly firstArrival: string;
  readonly unreachable: string;
};

function bfsWith(words: BfsWords): ReadonlyArray<DiagramSpec> {
  return [
    method('bfs(grid, start, goal)', [
      'dist = {start: 0}',
      'q = deque([start])',
      [
        'while',
        'q',
        [
          'p = q.popleft()',
          ['if', 'p == goal', [['exit', 'return dist[p]']], ['']],
          [
            'while',
            'for d in (N, E, S, W)',
            [
              'n = p + d',
              [
                'if',
                'grid.open(n) and n not in dist',
                [`# ${words.firstArrival}\ndist[n] = dist[p] + 1`, 'q.append(n)'],
                [''],
              ],
            ],
          ],
        ],
      ],
      `# ${words.unreachable}\nreturn -1`,
    ]),
  ];
}

/** BFS on a grid: the first time a cell is reached is by the fewest steps. */
export const bfs: LocalizedSpec = {
  ko: bfsWith({ firstArrival: '처음 닿은 길이 가장 짧다', unreachable: '갈 수 없다' }),
  en: bfsWith({ firstArrival: 'the first way here is the shortest', unreachable: 'unreachable' }),
  de: bfsWith({
    firstArrival: 'der erste Weg hierher ist der kürzeste',
    unreachable: 'unerreichbar',
  }),
};
