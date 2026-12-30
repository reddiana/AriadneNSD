// Builders and checks for the command tests. Not part of the public API.
import { expect } from 'vitest';

import { checkInvariants } from '../model/invariants';
import type {
  Arm,
  Block,
  Branch,
  Call,
  CallTarget,
  Case,
  Content,
  Diagram,
  FoldMark,
  Head,
  Id,
  If,
  Seq,
  Try,
  TextKind,
} from '../model/types';
import { indexContent } from './tree';
import type { OkResult, Result } from './types';

export const seq = (blocks: ReadonlyArray<Block>, folds: ReadonlyArray<FoldMark> = []): Seq => ({
  blocks,
  folds,
});

export const proc = (id: Id, text = id): Block => ({ id, kind: 'process', text });

export const empty = (id: Id): Block => ({ id, kind: 'process', text: '' });

export const branch = (id: Id, blocks: ReadonlyArray<Block>, label?: string): Branch =>
  label === undefined ? { id, body: seq(blocks) } : { id, label, body: seq(blocks) };

export const ifBlock = (id: Id, yes: Branch, no: Branch, text = 'c'): If => ({
  id,
  kind: 'if',
  text,
  yes,
  no,
});

export const arm = (id: Id, label: string, blocks: ReadonlyArray<Block>): Arm => ({
  id,
  label,
  body: seq(blocks),
});

/** A Try; a catch is built like an arm. */
export const tryBlock = (
  id: Id,
  body: ReadonlyArray<Block>,
  catches: ReadonlyArray<Arm>,
  last: Branch | null = null,
): Try => ({ id, kind: 'try', body: seq(body), catches, finally: last });

export const caseBlock = (
  id: Id,
  arms: ReadonlyArray<Arm>,
  otherwise: Branch | null,
  text = 'k',
): Case => ({ id, kind: 'case', text, arms, otherwise });

export const whileBlock = (id: Id, body: Seq | ReadonlyArray<Block>, text = 'w'): Block => ({
  id,
  kind: 'while',
  text,
  body: 'blocks' in body ? body : seq(body),
});

/** A content with one headerless diagram `d1` whose body is `body`. */
export const contentOf = (body: Seq | ReadonlyArray<Block>): Content => ({
  settings: { textKind: 'plain', theme: 'default', headStyle: 'title', locale: 'en' },
  diagrams: [{ id: 'd1', head: null, body: 'blocks' in body ? body : seq(body) }],
});

/** An Event header. */
export const event = (text: string): Head => ({ kind: 'event', text });

/** A Method header. */
export const method = (text: string): Head => ({ kind: 'method', text });

/** A diagram. */
export const diagram = (id: Id, head: Head | null, body: Seq | ReadonlyArray<Block>): Diagram => ({
  id,
  head,
  body: 'blocks' in body ? body : seq(body),
});

/** A content with these diagrams and the settings of `contentOf`. */
export const contentWith = (...diagrams: ReadonlyArray<Diagram>): Content => ({
  settings: { textKind: 'plain', theme: 'default', headStyle: 'title', locale: 'en' },
  diagrams,
});

/** A call block. A string target is a Method of the same document. */
export const call = (id: Id, target: Id | CallTarget, args = '', result = ''): Call => ({
  id,
  kind: 'call',
  target: typeof target === 'string' ? { kind: 'local', diagram: target } : target,
  args,
  result,
  siteFolds: [],
});

/** The diagram ids of a content, in order. */
export const diagramIds = (content: Content): ReadonlyArray<Id> =>
  content.diagrams.map((d) => d.id);

/** The diagram with this id. */
export function diagramOf(content: Content, id: Id): Diagram {
  const found = content.diagrams.find((d) => d.id === id);
  if (found === undefined) {
    throw new Error(`no diagram ${id}`);
  }
  return found;
}

/** The block ids of the sequence owned by `owner`. */
export function idsIn(content: Content, owner: Id): ReadonlyArray<Id> {
  const entry = indexContent(content).seqs.get(owner);
  if (entry === undefined) {
    throw new Error(`no sequence owned by ${owner}`);
  }
  return entry.seq.blocks.map((block) => block.id);
}

/** The fold regions of the sequence owned by `owner`, as `id:first-last`. */
export function foldsIn(content: Content, owner: Id): ReadonlyArray<string> {
  const entry = indexContent(content).seqs.get(owner);
  if (entry === undefined) {
    throw new Error(`no sequence owned by ${owner}`);
  }
  return entry.seq.folds.map((fold) => `${fold.id}:${fold.first}-${fold.last}`);
}

/** The block with this id. */
export function blockOf(content: Content, id: Id): Block {
  const entry = indexContent(content).blocks.get(id);
  if (entry === undefined) {
    throw new Error(`no block ${id}`);
  }
  return entry.block;
}

/** Freezes a value and everything in it, so a command that mutates its input throws. */
export function deepFreeze<T>(value: T): T {
  if (typeof value === 'object' && value !== null && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const inner of Object.values(value)) {
      deepFreeze(inner);
    }
  }
  return value;
}

/**
 * Runs a command the way the editor does and checks what every command must keep:
 * the input is not changed (so undo, which restores the previous content, gets it back exactly),
 * a success keeps the invariants, and running again gives the same result (redo is
 * deterministic).
 */
export function run<A, R extends Result>(
  command: (content: Content, args: A) => R,
  content: Content,
  args: A,
): R {
  deepFreeze(content);
  const before: unknown = JSON.parse(JSON.stringify(content));
  const result = command(content, args);
  expect(content).toEqual(before);
  if (result.ok) {
    expect(checkInvariants(result.content)).toEqual([]);
    const hasOwnIds = typeof args === 'object' && args !== null && 'ids' in args;
    if (!hasOwnIds) {
      expect(command(content, args)).toEqual(result);
    }
  }
  return result;
}

/** Like `run`, and expects success. */
export function runOk<A, R extends Result>(
  command: (content: Content, args: A) => R,
  content: Content,
  args: A,
): Extract<R, OkResult> {
  const result = run(command, content, args);
  if (!result.ok) {
    throw new Error(`expected success, got ${result.reason.code}`);
  }
  // `run` returns what the command returned.
  return result as Extract<R, OkResult>;
}

/** Like `run`, and expects a refusal with this code. */
export function expectRefused<A>(
  command: (content: Content, args: A) => Result,
  content: Content,
  args: A,
  code: string,
): void {
  const result = run(command, content, args);
  expect(result.ok ? 'ok' : result.reason.code).toBe(code);
}

/** The same content in a document whose block text is in this language. */
export function inLanguage(content: Content, textKind: TextKind): Content {
  return { ...content, settings: { ...content.settings, textKind } };
}
