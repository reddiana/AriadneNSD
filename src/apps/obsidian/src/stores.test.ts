import { describe, expect, it } from 'vitest';

import { createPendingInserts } from './pending-inserts';
import { createPluginSettings, readPluginData } from './plugin-settings';
import type { VaultFilePort } from './vault-document-store';
import { createVaultDocumentStore } from './vault-document-store';

describe('settings on the plugin data (ADR-0031)', () => {
  it('T-2564: reads only an object of settings from the data file', () => {
    expect(readPluginData(null)).toEqual({ settings: {} });
    expect(readPluginData({ settings: [1] })).toEqual({ settings: {} });
    expect(readPluginData({ settings: { 'ui.locale': 'ko' } })).toEqual({
      settings: { 'ui.locale': 'ko' },
    });
  });

  it('T-2565: a change is written and heard; the same value is not', () => {
    const written: unknown[] = [];
    const heard: string[] = [];
    const store = createPluginSettings({ settings: { 'file.autoSave': true } }, (data) =>
      written.push(data),
    );
    store.onChange((key) => heard.push(key));
    expect(store.get('file.autoSave')).toBe(true);
    store.set('file.autoSave', true);
    store.set('file.autoSave', false);
    expect(written).toEqual([{ settings: { 'file.autoSave': false } }]);
    expect(heard).toEqual(['file.autoSave']);
  });
});

function port(overrides: Partial<VaultFilePort> = {}): VaultFilePort {
  return {
    name: () => 'a.ns.svg',
    read: () => Promise.resolve('<svg/>'),
    write: () => Promise.resolve(),
    writeAs: () => Promise.resolve('b.ns.svg'),
    ...overrides,
  };
}

describe('the document store on a vault file (04-obsidian-plugin 4)', () => {
  it('T-2566: writes in place and remembers its own text', async () => {
    const store = createVaultDocumentStore(port());
    expect(store.canWriteInPlace).toBe(true);
    expect(store.lastText()).toBeNull();
    expect(await store.read()).toBe('<svg/>');
    expect(await store.write('<svg>1</svg>')).toEqual({ ok: true, name: 'a.ns.svg' });
    expect(store.lastText()).toBe('<svg>1</svg>');
  });

  it('T-2567: a failed write is a value, a cancelled Save As is not an error', async () => {
    const store = createVaultDocumentStore(
      port({
        write: () => Promise.reject(new Error('disk full')),
        writeAs: () => Promise.resolve(null),
      }),
    );
    expect(await store.write('x')).toEqual({ ok: false, reason: 'failed', detail: 'disk full' });
    expect(await store.writeAs('x', 'a.ns.svg')).toEqual({ ok: false, reason: 'cancelled' });
    const saved = createVaultDocumentStore(port());
    expect(await saved.writeAs('y', 'a.ns.svg')).toEqual({ ok: true, name: 'b.ns.svg' });
  });

  it('T-3786 · BUG-44: a refused Save As carries its reason to the user, and is not remembered as written', async () => {
    const refusal = 'taken.ns.svg already exists.';
    const store = createVaultDocumentStore(port({ writeAs: () => Promise.resolve({ refusal }) }));
    expect(await store.writeAs('x', 'a.ns.svg')).toEqual({
      ok: false,
      reason: 'failed',
      detail: refusal,
      message: refusal,
    });
    expect(store.lastText()).toBeNull();
  });
});

describe('new diagrams waiting to be inserted (R-OBS-01, 04-obsidian-plugin 2)', () => {
  const target = { notePath: 'n.md', line: 2, ch: 0 };

  it('T-2568: a drawn diagram is inserted once; an empty one is deleted', () => {
    const pending = createPendingInserts<string>();
    pending.add('a', target);
    pending.add('b', target);
    expect(pending.close('a', false)).toEqual({ kind: 'insert', target });
    expect(pending.close('a', false)).toEqual({ kind: 'none' });
    expect(pending.close('b', true)).toEqual({ kind: 'delete' });
  });

  it('T-2569: a new diagram from the file explorer is inserted nowhere (R-OBS-08)', () => {
    const pending = createPendingInserts<string>();
    pending.add('c', null);
    expect(pending.has('c')).toBe(true);
    expect(pending.close('c', false)).toEqual({ kind: 'none' });
    pending.add('d', null);
    expect(pending.close('d', true)).toEqual({ kind: 'delete' });
    expect(pending.close('other', true)).toEqual({ kind: 'none' });
  });
});
