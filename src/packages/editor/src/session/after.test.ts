// What comes after a command (interaction rules C3 and C4, ADR-0056): what `commit` selects when
// a command says nothing, and which undo step the text typed into an opened field joins.
import type { Block, Call, Content, Head } from '@ariadne-nsd/core';
import { addDefaultBranch, editText, insertBlock } from '@ariadne-nsd/core';
import { describe, expect, it } from 'vitest';

import { arm, caseBlock, contentOf, proc, testEngine } from '../engine-test-support';
import type { TestEngine } from '../engine-test-support';
import { indexDoc } from '../model/doc-index';
import { selectBlock } from '../state/selection';
import { created, keep } from './after';

const select = (engine: TestEngine, id: string): void => {
  engine.select(selectBlock(indexDoc(engine.content()), id));
};

const blockOf = (engine: TestEngine, id: string): Block | undefined =>
  engine.session.index().blocks.get(id)?.block;

const insertAfter = (engine: TestEngine, kind: 'process' | 'endless') =>
  insertBlock(engine.content(), {
    to: 'b1',
    side: 'after',
    kind,
    ids: engine.session.ids(),
  });

describe('what commit selects (C3)', () => {
  it('T-2408 · QA-22: with nothing said it selects what the command touched; `created` opens its field, and a kind without a text selects the empty block of its body', () => {
    const engine = testEngine(contentOf([proc('b1')]));
    select(engine, 'b1');
    const plain = insertAfter(engine, 'process');
    const [first] = plain.ok ? plain.touched : [];
    expect(engine.session.commit(plain)).toBe(true);
    expect(engine.session.state.selection).toMatchObject({ kind: 'blocks', anchor: first });
    expect(engine.session.state.editing).toBeNull();

    const typed = insertAfter(engine, 'process');
    const [second] = typed.ok ? typed.touched : [];
    engine.session.commit(typed, created);
    expect(engine.session.state.editing).toMatchObject({
      field: { kind: 'block', block: second },
      caret: 'end',
    });
    engine.session.cancelEditing();

    const endless = insertAfter(engine, 'endless');
    const [loop] = endless.ok ? endless.touched : [];
    engine.session.commit(endless, created);
    const inner = engine.session
      .index()
      .blocks.get(
        engine.session.state.selection?.kind === 'blocks'
          ? engine.session.state.selection.anchor
          : '',
      );
    expect(inner?.block).toMatchObject({ kind: 'process', text: '' });
    expect(inner?.owner).toBe(loop);
    expect(engine.session.state.editing).toBeNull();
  });

  it('T-2409 · QA-22: `keep` leaves the selection, and selects what was touched when the selection goes with the change', () => {
    const engine = testEngine(contentOf([proc('b1'), proc('b2')]));
    select(engine, 'b1');
    engine.session.commit(editText(engine.content(), { node: 'b2', text: 'x' }), keep);
    expect(engine.session.state.selection).toMatchObject({ anchor: 'b1' });

    // The empty default cell is gone once the default branch is made.
    const cased = testEngine(contentOf([caseBlock('k1', [arm('r1', '1', [proc('b2')])], null)]));
    cased.select({ kind: 'missingDefault', block: 'k1' });
    const result = addDefaultBranch(cased.content(), { block: 'k1', ids: cased.session.ids() });
    cased.session.commit(result, keep);
    expect(cased.session.state.selection).toMatchObject({
      kind: 'branchLabel',
      branch: result.ok ? result.touched[0] : '',
    });
  });
});

describe('the text typed into a field opened by a command (C4)', () => {
  /** Inserts a block after b1, which opens its text field. */
  const opened = (): TestEngine => {
    const engine = testEngine(contentOf([proc('b1')]));
    select(engine, 'b1');
    engine.run('block.insert.process');
    expect(engine.session.state.editing).not.toBeNull();
    return engine;
  };

  it('T-2410 · QA-22: after another undo step is made while the field is open, the text is a step of its own; with none it joins the step that opened the field', () => {
    const joined = opened();
    const stepsJoined = joined.session.state.undo.length;
    joined.session.commitEditing('x');
    expect(joined.session.state.undo).toHaveLength(stepsJoined);

    const engine = opened();
    const steps = engine.session.state.undo.length;
    engine.session.setView({ ...engine.session.state.doc.view, resultSymbol: '=' });
    const field = engine.session.state.editing?.field;
    engine.session.commitEditing('x');
    expect(engine.session.state.undo).toHaveLength(steps + 2);

    engine.keys('u');
    // Only the text is undone; the view change stays.
    expect(engine.session.state.doc.view.resultSymbol).toBe('=');
    const id = field?.kind === 'block' ? field.block : '';
    expect(blockOf(engine, id)).toMatchObject({ text: '' });
  });

  const call: Call = {
    id: 'c1',
    kind: 'call',
    target: { kind: 'local', diagram: 'd2' },
    args: 'a',
    result: '',
    siteFolds: [],
  };
  const method: Content['diagrams'][number] = {
    id: 'd2',
    head: { kind: 'method', text: 'm(x)' } satisfies Head,
    body: { blocks: [proc('p9')], folds: [] },
  };

  it('T-2411 · QA-22 · UX UN4: the name typed after changing a call to a written name is one step with the change; one undo brings the Method back', async () => {
    const base = contentOf([call]);
    const engine = testEngine({ ...base, diagrams: [...base.diagrams, method] });
    select(engine, 'c1');
    engine.run('call.setTarget');
    const picker = engine.picker();
    picker?.choose(picker.items.length - 1);
    await engine.settle();
    expect(engine.session.state.editing?.field).toMatchObject({ part: 'name' });

    engine.session.commitEditing('other');
    expect(blockOf(engine, 'c1')).toMatchObject({ target: { kind: 'named', name: 'other' } });
    engine.keys('u');
    expect(blockOf(engine, 'c1')).toMatchObject({ target: { kind: 'local', diagram: 'd2' } });
  });

  it('T-2412 · QA-22: closing the field of the empty default cell keeps a selection moved elsewhere', () => {
    const engine = testEngine(
      contentOf([caseBlock('k1', [arm('r1', '1', [proc('b2')])], null), proc('b3')]),
    );
    engine.select({ kind: 'missingDefault', block: 'k1' });
    engine.keys('Enter');
    expect(engine.session.state.editing).not.toBeNull();
    select(engine, 'b3');
    engine.session.commitEditing('other');
    expect(engine.session.state.selection).toMatchObject({ kind: 'blocks', anchor: 'b3' });
  });
});
