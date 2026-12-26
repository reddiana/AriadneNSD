// Opening an example whose diagrams are fetched when needed (R-EDIT-25, ADR-0061).
import type { Doc, Locale, Settings } from '@ariadne-nsd/core';
import { exampleList, examples, loadExamples } from '@ariadne-nsd/editor';
import { describe, expect, it, vi } from 'vitest';

import { createExampleOpener } from './open-example';

function setUp(load: typeof loadExamples) {
  const current: { headStyle: Settings['headStyle']; locale: Locale } = {
    headStyle: 'title',
    locale: 'ko',
  };
  const opened: { readonly doc: Doc; readonly name: string }[] = [];
  const onFailed = vi.fn<(id: string, error: unknown) => void>();
  const open = createExampleOpener({
    load,
    settings: () => ({ ...current }),
    openDocument: (doc, name) => {
      opened.push({ doc, name });
      return Promise.resolve();
    },
    onFailed,
  });
  return { current, opened, onFailed, open };
}

describe('opening an example (R-EDIT-25, ADR-0061)', () => {
  it('T-3584 · R-EDIT-25: every example of the list opens as its document, with the settings of the moment it was picked', async () => {
    for (const { id, name } of exampleList) {
      const { current, opened, onFailed, open } = setUp(loadExamples);
      const opening = open(id);
      current.headStyle = 'shape';
      current.locale = 'en';
      await opening;
      const example = examples.find((item) => item.id === id);
      expect(opened).toEqual([
        { doc: example?.build({ headStyle: 'title', locale: 'ko' }), name: `${name.ko}.ns.svg` },
      ]);
      expect(onFailed).not.toHaveBeenCalled();
    }
  });

  it('T-3585 · R-EDIT-25: when the diagrams cannot be fetched it says so and opens nothing, and the next try opens it', async () => {
    const offline = new Error('offline');
    const load = vi.fn(loadExamples).mockRejectedValueOnce(offline);
    const { opened, onFailed, open } = setUp(load);
    await open('raft');
    expect(opened).toEqual([]);
    expect(onFailed).toHaveBeenCalledExactlyOnceWith('raft', offline);
    await open('raft');
    expect(opened).toHaveLength(1);
  });
});
