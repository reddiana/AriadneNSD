import { afterEach, describe, expect, it, vi } from 'vitest';

import type { WriteResult } from '../editor-contract';
import { download } from './file-fallback';
import type { SavePlace, SaveSubject, StoreHost, Written } from './web-document-store';
import { WebDocumentStore } from './web-document-store';

vi.mock('./file-fallback', () => ({
  download: vi.fn(),
  documentMediaType: 'image/svg+xml',
}));

afterEach(() => {
  vi.mocked(download).mockReset();
});

/** A file handle in memory. `permission` is what queryPermission answers. */
function fakeHandle(name: string, permission: PermissionState) {
  const state = { text: '', permission, prompted: 0 };
  const handle = {
    kind: 'file',
    name,
    getFile: () => Promise.resolve({ text: () => Promise.resolve(state.text) }),
    createWritable: () =>
      Promise.resolve({
        write: (data: string) => {
          state.text = data;
          return Promise.resolve();
        },
        close: () => Promise.resolve(),
      }),
    isSameEntry: (other: { name: string }) => Promise.resolve(other.name === name),
    queryPermission: () => Promise.resolve(state.permission),
    requestPermission: () => {
      state.prompted += 1;
      state.permission = 'granted';
      return Promise.resolve(state.permission);
    },
  };
  return { handle: handle as unknown as FileSystemFileHandle, state };
}

function host(canWriteInPlace: boolean, written: Written[]): StoreHost {
  return {
    canWriteInPlace,
    untitledName: () => 'Untitled.ns.svg',
    newKey: () => 'new-key',
    written: (item) => written.push(item),
    downloading: () => undefined,
    askDownloadName: (name) => Promise.resolve(`renamed-${name}`),
    log: () => undefined,
  };
}

describe('web document store', () => {
  it('T-0339 · R-WEB-02: writes to the original file, asking for permission on a save', async () => {
    const written: Written[] = [];
    const { handle, state } = fakeHandle('a.ns.svg', 'prompt');
    const store = new WebDocumentStore(host(true, written), 'k', 'a.ns.svg', {
      kind: 'handle',
      handle,
    });
    expect(await store.write('<svg/>')).toEqual({ ok: true, name: 'a.ns.svg' });
    expect(state.text).toBe('<svg/>');
    expect(state.prompted).toBe(1);
    expect(written[0]).toMatchObject({ key: 'k', previousKey: 'k', name: 'a.ns.svg' });
  });

  it('T-0340: 06-web 2: auto save never asks for permission; without it the write is denied', async () => {
    const { handle, state } = fakeHandle('a.ns.svg', 'prompt');
    const store = new WebDocumentStore(host(true, []), 'k', 'a.ns.svg', { kind: 'handle', handle });
    expect(await store.canAutosave()).toBe(false);
    const result = await store.quietly(() => store.write('<svg/>'));
    expect(result).toEqual({ ok: false, reason: 'denied' });
    expect(state.prompted).toBe(0);
  });

  it('T-0341: 06-web 2: auto save may write once the permission is granted', async () => {
    const { handle } = fakeHandle('a.ns.svg', 'granted');
    const store = new WebDocumentStore(host(true, []), 'k', 'a.ns.svg', { kind: 'handle', handle });
    expect(await store.canAutosave()).toBe(true);
  });

  it('T-0342: 06-web 1: without File System Access, saving downloads under the same name', async () => {
    const written: Written[] = [];
    const store = new WebDocumentStore(host(false, written), 'k', 'a.ns.svg', {
      kind: 'copy',
      text: '',
    });
    expect(store.canWriteInPlace).toBe(false);
    expect(await store.write('<svg/>')).toEqual({ ok: true, name: 'a.ns.svg' });
    expect(download).toHaveBeenCalledWith('a.ns.svg', '<svg/>', 'image/svg+xml');
    expect(await store.read()).toBe('<svg/>');
    expect(await store.canAutosave()).toBe(false);
  });

  it('T-0343: 06-web 1: "download as" asks for a name and keeps the document extension', async () => {
    const asked: string[] = [];
    const store = new WebDocumentStore(
      {
        ...host(false, []),
        askDownloadName: (name) => {
          asked.push(name);
          return Promise.resolve('drawing');
        },
      },
      'k',
      'a.ns.svg',
      { kind: 'none' },
    );
    expect(await store.writeAs('<svg/>', 'a.ns.svg')).toEqual({
      ok: true,
      name: 'drawing.ns.svg',
    });
    expect(asked).toEqual(['a.ns.svg']);
    expect(store.name).toBe('drawing.ns.svg');
    expect(vi.mocked(download).mock.calls[0]?.[0]).toBe('drawing.ns.svg');
  });
});

/** A save dialog that gives `handle`, or throws `error`; records the suggested names. */
function stubSavePicker(result: { handle?: FileSystemFileHandle; error?: Error }) {
  const suggested: string[] = [];
  vi.stubGlobal('window', {
    showSaveFilePicker: (options: { suggestedName: string }) => {
      suggested.push(options.suggestedName);
      return result.error === undefined
        ? Promise.resolve(result.handle)
        : Promise.reject(result.error);
    },
  });
  return suggested;
}

/** A handle whose writes fail with `error`. */
function failingHandle(name: string, error: Error): FileSystemFileHandle {
  const { handle } = fakeHandle(name, 'granted');
  return Object.assign(handle, { createWritable: () => Promise.reject(error) });
}

describe('web document store: Chromium', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('T-0680: 06-web 1: the first save of a new document shows the save dialog and takes a new key', async () => {
    const written: Written[] = [];
    // The picked file comes with write permission.
    const { handle, state } = fakeHandle('Chosen.ns.svg', 'granted');
    const suggested = stubSavePicker({ handle });
    const store = new WebDocumentStore(host(true, written), 'old', 'Untitled.ns.svg', {
      kind: 'none',
    });
    expect(await store.write('<svg/>')).toEqual({ ok: true, name: 'Chosen.ns.svg' });
    expect(suggested).toEqual(['Untitled.ns.svg']);
    expect(state.prompted).toBe(0);
    expect(state.text).toBe('<svg/>');
    expect(written[0]).toMatchObject({ previousKey: 'old', key: 'new-key', handle });
    expect(store).toMatchObject({ key: 'new-key', name: 'Chosen.ns.svg', handle });
    expect(await store.canAutosave()).toBe(true);
  });

  it('T-0681: 06-web 2: auto save never shows the save dialog for a new document', async () => {
    const suggested = stubSavePicker({});
    const store = new WebDocumentStore(host(true, []), 'k', 'Untitled.ns.svg', { kind: 'none' });
    expect(await store.quietly(() => store.write('<svg/>'))).toEqual({
      ok: false,
      reason: 'denied',
    });
    expect(suggested).toEqual([]);
    expect(await store.canAutosave()).toBe(false);
  });

  it('T-0682: closing the save dialog cancels the save', async () => {
    stubSavePicker({ error: new DOMException('closed', 'AbortError') });
    const store = new WebDocumentStore(host(true, []), 'k', 'a.ns.svg', { kind: 'none' });
    expect(await store.writeAs('<svg/>', 'a')).toEqual({ ok: false, reason: 'cancelled' });
  });

  it('T-0683: a save dialog that fails is a failed save', async () => {
    stubSavePicker({ error: new DOMException('no', 'SecurityError') });
    const store = new WebDocumentStore(host(true, []), 'k', 'a.ns.svg', { kind: 'none' });
    expect(await store.writeAs('<svg/>', 'a')).toMatchObject({ ok: false, reason: 'failed' });
  });

  it('T-0684: 06-web 1: "save as" onto the same file keeps the document key', async () => {
    const written: Written[] = [];
    const { handle } = fakeHandle('a.ns.svg', 'granted');
    const { handle: again } = fakeHandle('a.ns.svg', 'granted');
    stubSavePicker({ handle: again });
    const store = new WebDocumentStore(host(true, written), 'k', 'a.ns.svg', {
      kind: 'handle',
      handle,
    });
    await store.writeAs('<svg/>', 'a.ns.svg');
    expect(written[0]).toMatchObject({ previousKey: 'k', key: 'k' });
  });

  it('T-0685: 06-web 1: "save as" suggests the name with the document extension', async () => {
    const suggested = stubSavePicker({ error: new DOMException('closed', 'AbortError') });
    const store = new WebDocumentStore(host(true, []), 'k', 'a.ns.svg', { kind: 'none' });
    await store.writeAs('<svg/>', 'plan');
    await store.writeAs('<svg/>', 'old.ns');
    expect(suggested).toEqual(['plan.ns.svg', 'old.ns']);
  });

  it('T-0686: 06-web 2: a refused permission is a denied save', async () => {
    const { handle } = fakeHandle('a.ns.svg', 'prompt');
    const refusing = Object.assign(handle, { requestPermission: () => Promise.resolve('denied') });
    const store = new WebDocumentStore(host(true, []), 'k', 'a.ns.svg', {
      kind: 'handle',
      handle: refusing,
    });
    expect(await store.write('<svg/>')).toEqual({ ok: false, reason: 'denied' });
  });

  it('T-0687: 06-web 2: a write the browser does not allow is denied; other write errors fail', async () => {
    const denied = new WebDocumentStore(host(true, []), 'k', 'a.ns.svg', {
      kind: 'handle',
      handle: failingHandle('a.ns.svg', new DOMException('lost', 'NotAllowedError')),
    });
    expect(await denied.write('<svg/>')).toEqual({ ok: false, reason: 'denied', detail: 'lost' });
    const written: Written[] = [];
    const failed = new WebDocumentStore(host(true, written), 'k', 'a.ns.svg', {
      kind: 'handle',
      handle: failingHandle('a.ns.svg', new Error('disk full')),
    });
    expect(await failed.write('<svg/>')).toEqual({
      ok: false,
      reason: 'failed',
      detail: 'Error: disk full',
    });
    expect(written).toEqual([]);
  });

  /** A handle whose write permission the test takes away and whose user refuses when told to. */
  function askingHandle(name: string) {
    const made = fakeHandle(name, 'prompt');
    const user = { refuses: false, asked: 0 };
    Object.assign(made.handle, {
      requestPermission: () => {
        user.asked += 1;
        made.state.permission = user.refuses ? 'denied' : 'granted';
        return Promise.resolve(made.state.permission);
      },
    });
    return { ...made, user };
  }

  const fileStore = (handle: FileSystemFileHandle, written: Written[] = []) =>
    new WebDocumentStore(host(true, written), 'k', handle.name, { kind: 'handle', handle });

  it('T-3642 · 06-web 2: after a denied write the next save asks for permission again', async () => {
    const { handle, state, user } = askingHandle('a.ns.svg');
    const store = fileStore(handle);
    user.refuses = true;
    expect(await store.write('<svg/>')).toMatchObject({ ok: false, reason: 'denied' });
    user.refuses = false;
    expect(await store.write('<svg>1</svg>')).toMatchObject({ ok: true });
    expect(user.asked).toBe(2);
    // Lost after a save: the browser refuses the write itself.
    const createWritable = handle.createWritable.bind(handle);
    Object.assign(handle, {
      createWritable: () => Promise.reject(new DOMException('lost', 'NotAllowedError')),
    });
    state.permission = 'prompt';
    expect(await store.write('<svg>2</svg>')).toMatchObject({ ok: false, reason: 'denied' });
    expect(user.asked).toBe(2);
    Object.assign(handle, { createWritable });
    expect(await store.write('<svg>3</svg>')).toMatchObject({ ok: true });
    expect(user.asked).toBe(3);
    expect(state.text).toBe('<svg>3</svg>');
  });

  it('T-3643 · 06-web 2: once the permission is granted, later saves write without asking', async () => {
    const { handle, state, user } = askingHandle('a.ns.svg');
    const store = fileStore(handle);
    await store.write('<svg>1</svg>');
    expect(user.asked).toBe(1);
    // Even if a query no longer answers "granted", a write that works needs no question.
    state.permission = 'prompt';
    expect(await store.write('<svg>2</svg>')).toMatchObject({ ok: true });
    expect(user.asked).toBe(1);
    expect(state.text).toBe('<svg>2</svg>');
  });

  it('T-3644 · 06-web 2: auto save waits for a save that grants the permission, and again once it is lost', async () => {
    const { handle, state, user } = askingHandle('a.ns.svg');
    const store = fileStore(handle);
    expect(await store.canAutosave()).toBe(false);
    await store.write('<svg/>');
    expect(await store.canAutosave()).toBe(true);
    const createWritable = () => Promise.reject(new DOMException('lost', 'NotAllowedError'));
    Object.assign(handle, { createWritable });
    state.permission = 'prompt';
    await store.quietly(() => store.write('<svg/>'));
    expect(await store.canAutosave()).toBe(false);
    expect(user.asked).toBe(1);
  });

  it('T-3645 · 06-web 1: after "save as" to another file, Ctrl+S writes that file and keeps its key', async () => {
    const written: Written[] = [];
    const first = fakeHandle('a.ns.svg', 'granted');
    const second = fakeHandle('b.ns.svg', 'granted');
    stubSavePicker({ handle: second.handle });
    const store = fileStore(first.handle, written);
    await store.writeAs('<svg>1</svg>', 'a.ns.svg');
    await store.write('<svg>2</svg>');
    expect([first.state.text, second.state.text]).toEqual(['', '<svg>2</svg>']);
    expect(written.map(({ previousKey, key }) => [previousKey, key])).toEqual([
      ['k', 'new-key'],
      ['new-key', 'new-key'],
    ]);
    // The same file picked again: the key stays.
    await store.writeAs('<svg>3</svg>', 'b.ns.svg');
    expect(written.at(-1)).toMatchObject({ previousKey: 'new-key', key: 'new-key' });
    expect(store.key).toBe('new-key');
  });

  it('T-0688: reads the file it was opened from', async () => {
    const { handle, state } = fakeHandle('a.ns.svg', 'granted');
    state.text = '<svg>file</svg>';
    const store = new WebDocumentStore(host(true, []), 'k', 'a.ns.svg', { kind: 'handle', handle });
    expect(await store.read()).toBe('<svg>file</svg>');
  });
});

describe('web document store: other browsers', () => {
  it('T-0689: 06-web 1: tells the shell before every download', async () => {
    let downloads = 0;
    const counting: StoreHost = {
      ...host(false, []),
      downloading: () => {
        downloads += 1;
      },
    };
    const store = new WebDocumentStore(counting, 'k', 'a.ns.svg', { kind: 'none' });
    await store.write('<svg/>');
    await store.write('<svg/>');
    expect(downloads).toBe(2);
  });

  it('T-0690: 06-web 1: a cancelled "download as" changes nothing', async () => {
    const written: Written[] = [];
    const cancelling: StoreHost = {
      ...host(false, written),
      askDownloadName: () => Promise.resolve(null),
    };
    const store = new WebDocumentStore(cancelling, 'k', 'a.ns.svg', { kind: 'none' });
    expect(await store.writeAs('<svg/>', 'a.ns.svg')).toEqual({ ok: false, reason: 'cancelled' });
    expect(store.name).toBe('a.ns.svg');
    expect(written).toEqual([]);
  });

  it('T-0691: a download that fails is a failed save', async () => {
    vi.mocked(download).mockImplementationOnce(() => {
      throw new Error('blocked');
    });
    const written: Written[] = [];
    const store = new WebDocumentStore(host(false, written), 'k', 'a.ns.svg', { kind: 'none' });
    expect(await store.write('<svg/>')).toEqual({
      ok: false,
      reason: 'failed',
      detail: 'Error: blocked',
    });
    expect(written).toEqual([]);
  });

  it('T-0692: a new document has no file to read', async () => {
    const store = new WebDocumentStore(host(false, []), 'k', 'a.ns.svg', { kind: 'none' });
    await expect(store.read()).rejects.toThrow('A new document has no file to read');
  });
});

describe('web document store: documents in this browser (R-WEB-09)', () => {
  /** A host with browser documents: Save As answers `place`, writes answer `result`. */
  function browserHost(
    written: Written[],
    place: SavePlace | null,
    result: WriteResult = { ok: true, name: '' },
  ) {
    const writes: { key: string; name: string; svg: string }[] = [];
    const subjects: SaveSubject[] = [];
    const value: StoreHost = {
      ...host(false, written),
      chooseSavePlace: (subject) => {
        subjects.push(subject);
        return Promise.resolve(place);
      },
      writeBrowser: (entry) => {
        writes.push(entry);
        return Promise.resolve(result.ok ? { ok: true, name: entry.name } : result);
      },
    };
    return { value, writes, subjects };
  }

  it('T-3699 · R-WEB-02: the kind of a document comes from where it lives (11-documents-and-files)', () => {
    const { value } = browserHost([], null);
    const { handle } = fakeHandle('a.ns.svg', 'granted');
    const kinds = [
      { kind: 'none' as const },
      { kind: 'handle' as const, handle },
      { kind: 'copy' as const, text: '' },
      { kind: 'browser' as const, text: '' },
    ].map((origin) => new WebDocumentStore(value, 'k', 'a.ns.svg', origin).kind);
    expect(kinds).toEqual(['new', 'file', 'file', 'browser']);
  });

  it('T-0936 · UX BS2: a browser document saves to this browser under its key and auto saves', async () => {
    const written: Written[] = [];
    const { value, writes } = browserHost(written, null);
    const store = new WebDocumentStore(value, 'k', 'Merge Sort', { kind: 'browser', text: 'old' });
    expect(store.kind).toBe('browser');
    expect(await store.canAutosave()).toBe(true);
    expect(await store.read()).toBe('old');
    expect(await store.write('<svg/>')).toEqual({ ok: true, name: 'Merge Sort' });
    expect(writes).toEqual([{ key: 'k', name: 'Merge Sort', svg: '<svg/>', isNameChosen: false }]);
    expect(written[0]).toEqual({
      previousKey: 'k',
      key: 'k',
      name: 'Merge Sort',
      svg: '<svg/>',
      isBrowser: true,
    });
    store.renameBrowser('Quick Sort');
    expect(store.name).toBe('Quick Sort');
    // A file keeps its own name.
    const file = new WebDocumentStore(value, 'k', 'a.ns.svg', { kind: 'copy', text: '' });
    file.renameBrowser('Quick Sort');
    expect(file.name).toBe('a.ns.svg');
  });

  it('T-0937 · UX BS1: Save As asks where; this browser moves the document there under the given key', async () => {
    const written: Written[] = [];
    const { value, subjects } = browserHost(written, {
      kind: 'browser',
      name: 'Merge Sort',
      key: 'k2',
    });
    const store = new WebDocumentStore(value, 'k', 'a.ns.svg', { kind: 'copy', text: '' });
    expect(await store.writeAs('<svg/>', 'a.ns.svg')).toEqual({ ok: true, name: 'Merge Sort' });
    expect(subjects).toEqual([{ key: 'k', name: 'a.ns.svg', svg: '<svg/>', isBrowser: false }]);
    expect(store.key).toBe('k2');
    expect(store.kind).toBe('browser');
    expect(written[0]).toMatchObject({ previousKey: 'k', key: 'k2' });
  });

  it('T-0938 · UX BS1: Save As to this computer downloads; closing the modal cancels', async () => {
    const written: Written[] = [];
    const store = new WebDocumentStore(
      browserHost(written, { kind: 'computer' }).value,
      'k',
      'Merge Sort',
      { kind: 'browser', text: '' },
    );
    expect(await store.writeAs('<svg/>', 'Merge Sort')).toEqual({
      ok: true,
      name: 'renamed-Merge Sort.ns.svg',
    });
    expect(store.kind).toBe('file');
    const closed = new WebDocumentStore(browserHost([], null).value, 'k', 'Untitled.ns.svg', {
      kind: 'none',
    });
    // A new document's first save asks where too, in every browser.
    expect(await closed.write('<svg/>')).toEqual({ ok: false, reason: 'cancelled' });
  });

  it('T-1371: 06-web 1: the first save to this computer asks for a name, then downloads', async () => {
    const first = new WebDocumentStore(
      browserHost([], { kind: 'computer' }).value,
      'k',
      'Untitled.ns.svg',
      { kind: 'none' },
    );
    expect(await first.write('<svg/>')).toEqual({ ok: true, name: 'renamed-Untitled.ns.svg' });
    expect(download).toHaveBeenLastCalledWith('renamed-Untitled.ns.svg', '<svg/>', 'image/svg+xml');
  });

  it('T-1372: 06-web 1: cancelling the name of the first save saves nothing', async () => {
    const written: Written[] = [];
    const cancelling: StoreHost = {
      ...browserHost(written, { kind: 'computer' }).value,
      askDownloadName: () => Promise.resolve(null),
    };
    const store = new WebDocumentStore(cancelling, 'k', 'Untitled.ns.svg', { kind: 'none' });
    expect(await store.write('<svg/>')).toEqual({ ok: false, reason: 'cancelled' });
    expect(store.kind).toBe('new');
    expect(written).toEqual([]);
  });

  it('T-0939 · R-WEB-09: a failed browser write keeps the document where it was', async () => {
    const written: Written[] = [];
    const failure: WriteResult = { ok: false, reason: 'failed', message: 'full' };
    const store = new WebDocumentStore(
      browserHost(written, { kind: 'browser', name: 'B', key: 'k2' }, failure).value,
      'k',
      'a.ns.svg',
      { kind: 'none' },
    );
    expect(await store.writeAs('<svg/>', 'a.ns.svg')).toEqual(failure);
    expect(store.key).toBe('k');
    expect(store.kind).toBe('new');
    expect(written).toEqual([]);
  });

  it('T-0940: a store without browser documents cannot write to the browser', async () => {
    const store = new WebDocumentStore(host(false, []), 'k', 'B', { kind: 'browser', text: '' });
    await expect(store.write('<svg/>')).rejects.toThrow('no browser documents');
  });
});
