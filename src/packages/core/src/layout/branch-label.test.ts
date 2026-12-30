// Drawn branch labels and where a branch label is edited in the layout (ADR-0060, R-BLK-16).
import { describe, expect, it } from 'vitest';

import { drawingMessage, locales } from '../i18n/messages';
import {
  arm,
  branch,
  caseBlock,
  docOf,
  ifBlock,
  parallelBlock,
  process,
  tryBlock,
} from '../render/testing';
import { drawnBranchLabel, ifBranchWord } from './branch-label';
import { layout } from './layout';
import { branchLabelBox } from './text-place';

describe('branch labels in the drawing and layout', () => {
  it('T-2895 · QA-12: drawnBranchLabel returns the branch label or the fixed word of the kind in the drawing locale', () => {
    const unlabeledIf = ifBlock(
      'i1',
      'cond',
      branch('y1', [process('b1')]),
      branch('n1', [process('b2')]),
    );
    const labeledIf = ifBlock(
      'i2',
      'cond',
      branch('y2', [process('b3')], 'yes!'),
      branch('n2', [process('b4')], 'no!'),
    );
    const caseSample = caseBlock(
      'c1',
      'x',
      [arm('a1', '1', [process('b5')]), arm('a2', 'two', [process('b6')])],
      branch('o1', [process('b7')]),
    );
    const parallelSample = parallelBlock('x1', 'par', [
      branch('p1', [process('b8')]),
      branch('p2', [process('b9')]),
    ]);
    const trySample = tryBlock(
      't1',
      [process('b10')],
      [arm('k1', 'IOException e', [process('b11')]), arm('k2', '', [process('b12')])],
      branch('f1', [process('b13')]),
    );

    for (const locale of locales) {
      expect(drawnBranchLabel(unlabeledIf, 'y1', { locale: locale })).toBe(
        drawingMessage(locale, 'if.yes'),
      );
      expect(drawnBranchLabel(unlabeledIf, 'n1', { locale: locale })).toBe(
        drawingMessage(locale, 'if.no'),
      );
      expect(drawnBranchLabel(labeledIf, 'y2', { locale: locale })).toBe('yes!');
      expect(drawnBranchLabel(labeledIf, 'n2', { locale: locale })).toBe('no!');

      expect(drawnBranchLabel(caseSample, 'a1', { locale: locale })).toBe('1');
      expect(drawnBranchLabel(caseSample, 'a2', { locale: locale })).toBe('two');
      expect(drawnBranchLabel(caseSample, 'o1', { locale: locale })).toBe(
        drawingMessage(locale, 'case.default'),
      );

      expect(drawnBranchLabel(parallelSample, 'p1', { locale: locale })).toBe('');
      expect(drawnBranchLabel(parallelSample, 'p2', { locale: locale })).toBe('');

      expect(drawnBranchLabel(trySample, 'k1', { locale: locale })).toBe('IOException e');
      expect(drawnBranchLabel(trySample, 'k2', { locale: locale })).toBe('');
      expect(drawnBranchLabel(trySample, 'f1', { locale: locale })).toBe('finally');

      for (const sample of [unlabeledIf, caseSample, parallelSample, trySample]) {
        expect(drawnBranchLabel(sample, 'missing', { locale: locale })).toBe('');
      }
    }
  });

  it('T-2896 · QA-12: branchLabelBox returns a catch band labelBox, an If or Case label row, the band part of a branch without a label, or null', () => {
    const result = layout(
      docOf(
        tryBlock(
          't1',
          [process('b1')],
          [arm('k1', 'IOException e', [process('b2')]), arm('k2', '', [process('b3')])],
          branch('f1', [process('b4')]),
        ),
        ifBlock('i1', 'cond', branch('y1', [process('b5')]), branch('n1', [process('b6')])),
        caseBlock('c1', 'x', [arm('a1', '1', [process('b7')])], branch('o1', [process('b8')])),
        parallelBlock('x1', 'par', [branch('p1', [process('b9')]), branch('p2', [process('b10')])]),
      ),
    );
    const tryNode = result.nodes.find((node) => node.kind === 'try');
    if (tryNode?.kind !== 'try') {
      throw new Error('no try node');
    }
    for (const id of ['k1', 'k2']) {
      const band = tryNode.bands.find((item) => item.branchId === id);
      expect(band?.labelBox).not.toBeNull();
      expect(branchLabelBox(result, id)).toEqual(band?.labelBox);
    }
    for (const id of ['y1', 'n1', 'a1', 'o1']) {
      const region = result.regions.find(
        (item) => item.kind === 'branchLabel' && item.branchId === id,
      );
      expect(region).toBeDefined();
      expect(branchLabelBox(result, id)).toEqual(region?.box);
    }
    // A branch with no label to edit has the part of a band that selects it: the whole finally
    // band, and the top band above a parallel block's branch.
    const finallyBand = tryNode.bands.find((item) => item.branchId === 'f1');
    expect(finallyBand?.keyword).toBe('finally');
    expect(branchLabelBox(result, 'f1')).toEqual(finallyBand?.box);
    const parallelNode = result.nodes.find((node) => node.kind === 'parallel');
    if (parallelNode?.kind !== 'parallel') {
      throw new Error('no parallel node');
    }
    expect(parallelNode.columns.map((column) => column.branchId)).toEqual(['p1', 'p2']);
    for (const column of parallelNode.columns) {
      expect(branchLabelBox(result, column.branchId)).toEqual({
        ...column.column,
        y: parallelNode.top.y,
        height: parallelNode.top.height,
      });
    }
    expect(branchLabelBox(result, 'missing')).toBeNull();
  });
});

describe('ifBranchWord', () => {
  it('T-4080 · R-NFR-04: says wahr and falsch in German only where the document asks', () => {
    expect([ifBranchWord('de', undefined, 'yes'), ifBranchWord('de', undefined, 'no')]).toEqual([
      'ja',
      'nein',
    ]);
    expect([
      ifBranchWord('de', 'wahr-falsch', 'yes'),
      ifBranchWord('de', 'wahr-falsch', 'no'),
    ]).toEqual(['wahr', 'falsch']);
    for (const locale of ['en', 'ko'] as const) {
      expect(ifBranchWord(locale, 'wahr-falsch', 'yes')).toBe(
        ifBranchWord(locale, undefined, 'yes'),
      );
      expect(ifBranchWord(locale, 'wahr-falsch', 'no')).toBe(ifBranchWord(locale, undefined, 'no'));
    }
  });
});
