// Tests of the type-aware `block-kind-compare` ESLint rule (ADR-0055, spike 11.4).
// `RuleTester` runs with `projectService` against real filenames in the workspace so the parser
// resolves `@ariadne-nsd/core`'s `Block` union and layout `LayoutNode` union without writing to disk.
import { join } from 'node:path';
import { after, describe, it } from 'node:test';
import { RuleTester } from 'eslint';
import tseslint from 'typescript-eslint';
import { blockKindCompare } from './block-kind-compare.js';

RuleTester.afterAll = after;
RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const rootDir = join(import.meta.dirname, '..');
const logicFile = join(rootDir, 'packages/editor/src/session/session.ts');
const shapeFile = join(rootDir, 'packages/core/src/layout/layout.ts');

const tester = new RuleTester({
  languageOptions: {
    parser: tseslint.parser,
    parserOptions: {
      projectService: true,
      tsconfigRootDir: rootDir,
    },
  },
});

tester.run('block-kind-compare', blockKindCompare, {
  valid: [
    // Comparing with one kind that has a feature of its own (`call`, `if`, `case`, `process`).
    {
      filename: logicFile,
      code: `
        import type { Block } from '@ariadne-nsd/core';
        export const isCall = (b: Block): boolean => b.kind === 'call';
        export const isIf = (b: Block): boolean => b.kind === 'if';
        export const isCase = (b: Block): boolean => b.kind === 'case';
        export const isEmpty = (b: Block): boolean => b.kind === 'process' && b.text === '';
      `,
    },
    // Custom `uniqueKinds` option overrides the allowed single-kind comparisons.
    {
      filename: logicFile,
      code: `
        import type { Block } from '@ariadne-nsd/core';
        export const check = (b: Block): boolean => b.kind === 'endless';
      `,
      options: [{ uniqueKinds: ['endless'] }],
    },
    // Other unions (`LayoutNode`, `Selection`, `EditField`) share names like `exit` and `parallel`
    // without triggering the block rule.
    {
      filename: logicFile,
      code: `
        import type { LayoutNode } from '@ariadne-nsd/core';
        import type { Selection } from '../state/selection';
        export const checkLayout = (n: LayoutNode): boolean =>
          n.kind === 'exit' || n.kind === 'parallel' || ['if', 'case'].includes(n.kind);
        export const checkSelection = (s: Selection): boolean =>
          s.kind === 'blocks' || s.kind === 'branchLabel';
      `,
    },
    // Switching on `Block['kind']` is allowed in shape/format/descriptor modules.
    {
      filename: shapeFile,
      code: `
        import type { Block } from '../model/types';
        export function label(block: Block): string {
          switch (block.kind) {
            case 'process':
            case 'exit':
              return block.text;
            default:
              return block.id;
          }
        }
      `,
    },
  ],
  invalid: [
    // V1: comparing a block's kind with a plain kind (`endless`, `parallel`, `while`, `exit`).
    {
      filename: logicFile,
      code: `
        import type { Block } from '@ariadne-nsd/core';
        export const bad = (b: Block): boolean => b.kind === 'endless';
      `,
      errors: [{ messageId: 'table' }],
    },
    // V1 even inside a shape module: `if (block.kind === 'doWhile')` is forbidden (spike H-가).
    {
      filename: shapeFile,
      code: `
        import type { Block } from '../model/types';
        export const isBottom = (block: Block): boolean => block.kind === 'doWhile';
      `,
      errors: [{ messageId: 'table' }],
    },
    // V1 via const alias, destructuring, and `BlockKind` / `*Kind` parameter annotations.
    {
      filename: logicFile,
      code: `
        import type { Block, BlockKind, WrapKind } from '@ariadne-nsd/core';
        export function viaConst(b: Block): boolean {
          const k = b.kind;
          return k === 'parallel';
        }
        export function viaDestructure(b: Block): boolean {
          const { kind } = b;
          return kind !== 'exit';
        }
        export const viaParam = (k: BlockKind): boolean => k === 'while';
        export const viaSubKind = (k: WrapKind): boolean => k === 'for';
      `,
      errors: [
        { messageId: 'table' },
        { messageId: 'table' },
        { messageId: 'table' },
        { messageId: 'table' },
      ],
    },
    // V1 via array literal `.includes(...)` and `new Set(...).has(...)` (even for unique kinds).
    {
      filename: logicFile,
      code: `
        import type { Block, BlockKind } from '@ariadne-nsd/core';
        export const badArray = (b: Block): boolean => (['while', 'for'] as const).includes(b.kind);
        export const badUniqueArray = (b: Block): boolean => ['if', 'case'].includes(b.kind);
        export const badSet = (b: Block): boolean => new Set(['parallel']).has(b.kind);
        export const badUniqueSet = (b: Block): boolean =>
          new Set<BlockKind>(['call', 'process']).has(b.kind);
      `,
      errors: [
        { messageId: 'table' },
        { messageId: 'table' },
        { messageId: 'table' },
        { messageId: 'table' },
      ],
    },
    // V2: comparing the same block kind expression with two kinds in one logical expression,
    // even when both kinds have features of their own.
    {
      filename: logicFile,
      code: `
        import type { Block } from '@ariadne-nsd/core';
        export const twoOr = (b: Block): boolean => b.kind === 'if' || b.kind === 'case';
        export const twoAnd = (b: Block): boolean => b.kind !== 'call' && b.kind !== 'process';
      `,
      errors: [{ messageId: 'two' }, { messageId: 'two' }],
    },
    // V3: `switch` on a block kind outside the allowed modules.
    {
      filename: logicFile,
      code: `
        import type { Block } from '@ariadne-nsd/core';
        export function badSwitch(b: Block): string {
          switch (b.kind) {
            case 'call':
              return b.id;
            default:
              return '';
          }
        }
      `,
      errors: [{ messageId: 'switch' }],
    },
  ],
});
