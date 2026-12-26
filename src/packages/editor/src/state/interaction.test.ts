// The state of the interaction as one value (interaction rules "상태", 03-editor 2.6).
import { describe, expect, it } from 'vitest';

import type { Editing } from './editor-state';
import type { InteractionSources } from './interaction';
import { interactionOf } from './interaction';

const editing: Editing = {
  field: { kind: 'block', block: 'b' },
  initial: '',
  text: '',
  caret: 'end',
};

/** Every source set at once, from the outermost state to the innermost (S3). */
const none: InteractionSources = {
  state: { editing: null, pendingKeys: null, mode: 'normal' },
  overlays: [],
  drag: null,
};

describe('the state of the interaction', () => {
  it('T-3701: 03-editor 2.6: each source gives its state, and the innermost of several is the one', () => {
    let sources = none;
    expect(interactionOf(sources)).toEqual({ kind: 'select' });
    sources = { ...sources, state: { ...sources.state, mode: 'visual' } };
    expect(interactionOf(sources)).toEqual({ kind: 'range' });
    sources = { ...sources, state: { ...sources.state, pendingKeys: 'a' } };
    expect(interactionOf(sources)).toEqual({ kind: 'pendingKeys', keys: 'a' });
    sources = { ...sources, state: { ...sources.state, editing } };
    expect(interactionOf(sources)).toEqual({ kind: 'edit', field: editing.field });
    sources = { ...sources, overlays: ['menuBar', 'picker'] };
    expect(interactionOf(sources)).toEqual({ kind: 'popup', popup: 'picker' });
    // A modal lies over a popup, whichever opened first.
    sources = { ...sources, overlays: ['places', 'dialog', 'palette'] };
    expect(interactionOf(sources)).toEqual({ kind: 'modal', modal: 'dialog' });
    sources = { ...sources, drag: 'width' };
    expect(interactionOf(sources)).toEqual({ kind: 'drag', what: 'width' });
  });
});
