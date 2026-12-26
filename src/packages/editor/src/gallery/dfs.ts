// Depth-first search for the algorithm gallery: recursive, with pre-order and post-order visits.
import type { DiagramSpec, LocalizedSpec } from '../examples/build-example';
import { method } from '../examples/build-example';

type DfsWords = {
  readonly everyUnvisited: string;
  readonly onEnter: string;
  readonly onLeave: string;
  readonly reversed: string;
};

function dfsWith(words: DfsWords): ReadonlyArray<DiagramSpec> {
  return [
    method('dfs_all(graph)', [
      'global visited, order',
      'visited, order = set(), []',
      [
        'while',
        `# ${words.everyUnvisited}\nfor v in graph`,
        [['if', 'v not in visited', [['call', 'dfs(graph, u)', 'graph, v']], ['']]],
      ],
      `# ${words.reversed}\nreturn order[::-1]`,
    ]),
    method('dfs(graph, u)', [
      `# ${words.onEnter}\nvisited.add(u)`,
      [
        'while',
        'for v in graph[u]',
        [['if', 'v not in visited', [['call', 'dfs(graph, u)', 'graph, v']], ['']]],
      ],
      `# ${words.onLeave}\norder.append(u)`,
    ]),
  ];
}

/** DFS: go deep first; the reversed finishing order is a topological order of a DAG. */
export const dfs: LocalizedSpec = {
  ko: dfsWith({
    everyUnvisited: '아직 방문하지 않은 정점마다',
    onEnter: '들어갈 때 (전위)',
    onLeave: '나올 때 (후위)',
    reversed: 'DAG라면 위상 순서',
  }),
  en: dfsWith({
    everyUnvisited: 'every vertex not visited yet',
    onEnter: 'on entry (pre-order)',
    onLeave: 'on exit (post-order)',
    reversed: 'a topological order of a DAG',
  }),
  de: dfsWith({
    everyUnvisited: 'jeder noch nicht besuchte Knoten',
    onEnter: 'beim Betreten (Preorder)',
    onLeave: 'beim Verlassen (Postorder)',
    reversed: 'bei einem DAG eine topologische Ordnung',
  }),
};
