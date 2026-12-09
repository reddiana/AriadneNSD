// @vitest-environment happy-dom
import { newBlockKinds } from '@ariadne-nsd/core';
import { describe, expect, it } from 'vitest';

import { blockKindUi, blockKinds, wrapKinds } from './block-kind-ui';
import { createEditor } from './create-editor';
import { memoryClipboard, memorySettings, memoryStore } from './engine-test-support';
import { catalogEntries } from './i18n/messages';
import { keyBindings } from './input/keys';
import { uiCatalogEntries } from './ui/messages';

describe('there is no For block (ADR-0057)', () => {
  it('T-2553 · ADR-0057: no block kind, command, key, menu entry or message names a For', () => {
    expect(blockKinds).not.toContain('for');
    expect(wrapKinds).not.toContain('for');
    expect(Object.keys(blockKindUi)).not.toContain('for');
    expect(newBlockKinds).not.toContain('for');
    expect(Object.values(blockKindUi).map((ui) => ui.letter)).not.toContain('f');

    const host = document.createElement('div');
    document.body.append(host);
    const handle = createEditor({
      host,
      shellVersion: '0.0.0',
      settings: memorySettings(),
      appearance: { scheme: 'light', uiFont: 'sans-serif' },
      doc: { store: memoryStore(), text: null },
      fonts: () => Promise.reject(new Error('unused')),
      clipboard: memoryClipboard(),
    });
    const ids = handle.commands.list().map((spec) => spec.id);
    expect(ids.filter((id) => /(^|\.)for$/.test(id))).toEqual([]);
    handle.dispose();

    const keys = keyBindings.map((binding) => binding.keys);
    expect(keys).not.toContain('a f');
    expect(keys).not.toContain('A f');
    expect(keys).not.toContain('s f');

    const messageKeys = [...catalogEntries(), ...uiCatalogEntries()].map((entry) => entry.key);
    expect(messageKeys.filter((key) => key.endsWith('.for'))).toEqual([]);
  });
});
