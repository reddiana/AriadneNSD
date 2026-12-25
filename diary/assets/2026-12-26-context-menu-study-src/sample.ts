// The document of the page: one of each thing a right click can meet.
import type { Block, Branch, Doc, Seq } from '@ariadne-nsd/core';

const seq = (blocks: ReadonlyArray<Block>, folds: Seq['folds'] = []): Seq => ({ blocks, folds });
const p = (id: string, text: string): Block => ({ id, kind: 'process', text });
const branch = (id: string, blocks: ReadonlyArray<Block>, label?: string): Branch =>
  label === undefined ? { id, body: seq(blocks) } : { id, label, body: seq(blocks) };

export const sampleDoc = (): Doc => ({
  content: {
    settings: { textKind: 'plain', theme: 'default', headStyle: 'title', locale: 'ko' },
    diagrams: [
      {
        id: 'd1',
        head: { kind: 'method', text: '주문처리(주문)' },
        body: seq(
          [
            p('b1', '주문 번호를 만든다'),
            {
              id: 'b2',
              kind: 'while',
              text: '담은 상품이 남아 있는 동안',
              body: seq([
                p('b3', '재고를 확인한다'),
                {
                  id: 'b4',
                  kind: 'if',
                  text: '재고가 있는가?',
                  yes: branch('r1', [p('b5', '재고를 줄인다'), p('b6', '합계에 더한다')]),
                  no: branch('r2', [p('b7', '')]),
                },
              ]),
            },
            {
              id: 'b8',
              kind: 'case',
              text: '결제 방법',
              arms: [
                { id: 'r3', label: '카드', body: seq([p('b9', '카드 승인을 받는다')]) },
                { id: 'r4', label: '계좌 이체', body: seq([p('b10', '입금을 기다린다')]) },
              ],
              otherwise: null,
            },
            {
              id: 'b11',
              kind: 'call',
              target: { kind: 'local', diagram: 'd2' },
              args: '주문',
              result: '',
              siteFolds: [],
            },
            p('b12', '기록을 남긴다'),
            p('b13', '화면을 바꾼다'),
          ],
          [{ id: 'f1', first: 'b12', last: 'b13', name: '마무리' }],
        ),
      },
      {
        id: 'd2',
        head: { kind: 'method', text: '영수증보내기(주문)' },
        body: seq([p('b14', '영수증을 만든다'), p('b15', '메일로 보낸다')]),
      },
    ],
  },
  view: { folded: [], opened: [], bands: true, resultSymbol: '←' },
});
