// Export PNG command (R-EXP-01): where the PNG goes, at what scale, and what the user is told.

import type { Block, Content, Diagram } from '@ariadne-nsd/core';
import { createContent } from '@ariadne-nsd/core';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { EditorHandle } from '../editor-contract';
import type { ShellMessageKey } from '../shell/messages';
import { shellMessage } from '../shell/messages';
import { exportNsd, exportPng, nsdExportName, pngScaleOf } from './export-command';
import { svgToPng } from './export-png';
import { download } from './file-fallback';

vi.mock('./export-png', () => ({ defaultPngScale: 2, svgToPng: vi.fn() }));
vi.mock('./file-fallback', () => ({ download: vi.fn() }));

const png = new Blob(['png'], { type: 'image/png' });

function run(options: { canWriteInPlace: boolean; args?: unknown }) {
  const notices: string[] = [];
  const logs: string[] = [];
  const editor = { serialize: () => Promise.resolve('<svg/>') } as unknown as EditorHandle;
  const done = exportPng(editor, 'Sort.ns.svg', options.args, {
    canWriteInPlace: options.canWriteInPlace,
    notify: (text, level) => notices.push(`${level}: ${text}`),
    text: (key: ShellMessageKey, values?: Readonly<Record<string, string>>) =>
      shellMessage('en', key, values),
    log: (detail) => logs.push(detail),
  });
  return { done, notices, logs };
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.mocked(svgToPng).mockReset();
  vi.mocked(download).mockReset();
});

describe('PNG export scale', () => {
  it('T-0741 · R-EXP-01: is 2 unless the command gives a scale from above 0 to 8', () => {
    expect(pngScaleOf(undefined)).toBe(2);
    expect(pngScaleOf({ scale: 3 })).toBe(3);
    expect(pngScaleOf({ scale: 8 })).toBe(8);
    for (const scale of [0, -1, 9, Number.NaN, Number.POSITIVE_INFINITY, '3']) {
      expect(pngScaleOf({ scale })).toBe(2);
    }
    expect(pngScaleOf(null)).toBe(2);
    expect(pngScaleOf({})).toBe(2);
  });
});

describe('PNG export command', () => {
  it('T-0742 · R-EXP-01: without File System Access, downloads the PNG named after the document', async () => {
    vi.mocked(svgToPng).mockResolvedValue(png);
    const { done, notices } = run({ canWriteInPlace: false, args: { scale: 4 } });
    await done;
    expect(svgToPng).toHaveBeenCalledWith('<svg/>', 4);
    expect(download).toHaveBeenCalledWith('Sort.png', png, 'image/png');
    expect(notices).toEqual(['info: Exported “Sort.png”.']);
  });

  it('T-0743 · R-EXP-01: in Chromium, writes the PNG where the user chose', async () => {
    vi.mocked(svgToPng).mockResolvedValue(png);
    const written: unknown[] = [];
    const suggested: unknown[] = [];
    const handle = {
      name: 'chosen.png',
      createWritable: () =>
        Promise.resolve({
          write: (data: unknown) => {
            written.push(data);
            return Promise.resolve();
          },
          close: () => Promise.resolve(),
        }),
    };
    vi.stubGlobal('window', {
      showSaveFilePicker: (options: { suggestedName: string }) => {
        suggested.push(options.suggestedName);
        return Promise.resolve(handle);
      },
    });
    const { done, notices } = run({ canWriteInPlace: true });
    await done;
    expect(suggested).toEqual(['Sort.png']);
    expect(written).toEqual([png]);
    expect(download).not.toHaveBeenCalled();
    expect(notices).toEqual(['info: Exported “chosen.png”.']);
  });

  it('T-0744: closing the save dialog exports nothing and says nothing', async () => {
    vi.stubGlobal('window', {
      showSaveFilePicker: () => Promise.reject(new DOMException('closed', 'AbortError')),
    });
    const { done, notices } = run({ canWriteInPlace: true });
    await done;
    expect(svgToPng).not.toHaveBeenCalled();
    expect(notices).toEqual([]);
  });

  it('T-0745 · R-EXP-01: a failed export is logged and the user is told', async () => {
    vi.mocked(svgToPng).mockRejectedValue(new Error('no canvas'));
    const { done, notices, logs } = run({ canWriteInPlace: false });
    await done;
    expect(download).not.toHaveBeenCalled();
    expect(notices).toEqual(['warn: Could not export the PNG.']);
    expect(logs).toEqual(['PNG export failed: Error: no canvas']);
  });
});

function diagramOf(id: string, head: Diagram['head']): Diagram {
  return {
    id,
    head,
    body: { blocks: [{ id: `${id}-b`, kind: 'process', text: 'a ← 1' }], folds: [] },
  };
}

function contentOf(...diagrams: Diagram[]): Content {
  return { ...createContent(), diagrams };
}

const several = contentOf(
  diagramOf('d1', { kind: 'method', text: 'partition(a, b)' }),
  diagramOf('d2', null),
  diagramOf('d3', { kind: 'event', text: 'on  click\nof Save' }),
);

describe('Structorizer export file name (R-EXP-05)', () => {
  it('T-2706 · R-EXP-05: is the document name with .nsd when the document has one diagram', () => {
    const one = contentOf(diagramOf('d1', { kind: 'method', text: 'partition(a)' }));
    expect(nsdExportName(one, 'd1', '예제.ns.svg')).toBe('예제.nsd');
    expect(nsdExportName(one, 'd1', 'old.ns')).toBe('old.nsd');
  });

  it('T-2707 · R-EXP-05: is the diagram name when there are several: the Method name, an Event on one line, or the document name without a header', () => {
    expect(nsdExportName(several, 'd1', 'Sort.ns.svg')).toBe('partition.nsd');
    expect(nsdExportName(several, 'd2', 'Sort.ns.svg')).toBe('Sort.nsd');
    expect(nsdExportName(several, 'd3', 'Sort.ns.svg')).toBe('on click of Save.nsd');
  });
});

describe('Structorizer export command (R-EXP-05)', () => {
  function runNsd(options: { canWriteInPlace: boolean; diagramId: string }) {
    const notices: string[] = [];
    const logs: string[] = [];
    const editor = {
      exportTarget: () => ({ content: several, diagramId: options.diagramId }),
    } as unknown as EditorHandle;
    const done = exportNsd(editor, 'Sort.ns.svg', {
      canWriteInPlace: options.canWriteInPlace,
      notify: (text, level) => notices.push(`${level}: ${text}`),
      text: (key: ShellMessageKey, values?: Readonly<Record<string, string>>) =>
        shellMessage('en', key, values),
      log: (detail) => logs.push(detail),
    });
    return { done, notices, logs };
  }

  it('T-2708 · R-EXP-05: without File System Access, downloads the selected diagram as UTF-8 XML', async () => {
    const { done, notices } = runNsd({ canWriteInPlace: false, diagramId: 'd1' });
    await done;
    const [name, blob, type] = vi.mocked(download).mock.calls[0] ?? [];
    expect([name, type]).toEqual(['partition.nsd', 'application/xml']);
    const text = await (blob as Blob).text();
    expect(text).toContain('<root ');
    expect(text).toContain('text="&#34;partition(a, b)&#34;"');
    expect(text).toContain('a &#60;- 1');
    expect(notices).toEqual(['info: Exported “partition.nsd”.']);
  });

  it('T-2709 · R-EXP-05: in Chromium, asks where first with a .nsd type, then writes the text', async () => {
    const written: unknown[] = [];
    const picked: { suggestedName: string; types: unknown }[] = [];
    const handle = {
      name: 'chosen.nsd',
      createWritable: () =>
        Promise.resolve({
          write: (data: unknown) => {
            written.push(data);
            return Promise.resolve();
          },
          close: () => Promise.resolve(),
        }),
    };
    vi.stubGlobal('window', {
      showSaveFilePicker: (options: { suggestedName: string; types: unknown }) => {
        picked.push(options);
        return Promise.resolve(handle);
      },
    });
    const { done, notices } = runNsd({ canWriteInPlace: true, diagramId: 'd2' });
    await done;
    expect(picked[0]?.suggestedName).toBe('Sort.nsd');
    expect(picked[0]?.types).toEqual([
      { description: 'Structorizer', accept: { 'application/xml': ['.nsd'] } },
    ]);
    expect(written).toHaveLength(1);
    expect(await (written[0] as Blob).text()).toContain('text="&#34;Sort&#34;"');
    expect(download).not.toHaveBeenCalled();
    expect(notices).toEqual(['info: Exported “chosen.nsd”.']);
  });

  it('T-2716 · R-EXP-05: closing the save dialog writes nothing, and a diagram that cannot be written is logged and told', async () => {
    vi.stubGlobal('window', {
      showSaveFilePicker: () => Promise.reject(new DOMException('closed', 'AbortError')),
    });
    const closed = runNsd({ canWriteInPlace: true, diagramId: 'd1' });
    await closed.done;
    expect(closed.notices).toEqual([]);
    const missing = runNsd({ canWriteInPlace: false, diagramId: 'gone' });
    await missing.done;
    expect(download).not.toHaveBeenCalled();
    expect(missing.notices).toEqual(['warn: Could not export the Structorizer file.']);
    expect(missing.logs[0]).toContain('NSD export failed');
  });
});

describe('Structorizer export notice for nested Try blocks (R-BLK-16, R-EXP-05)', () => {
  const twoCatches = (id: string): Block => ({
    id,
    kind: 'try',
    body: { blocks: [{ id: `${id}-p`, kind: 'process', text: 'a' }], folds: [] },
    catches: [
      { id: `${id}-c1`, label: 'IOException e', body: { blocks: [], folds: [] } },
      { id: `${id}-c2`, label: 'e', body: { blocks: [], folds: [] } },
    ],
    finally: null,
  });
  const oneCatch = (): Block => {
    const [first] = (twoCatches('t0') as Extract<Block, { kind: 'try' }>).catches;
    return {
      ...(twoCatches('t0') as Extract<Block, { kind: 'try' }>),
      catches: first ? [first] : [],
    };
  };
  const withTries = (...tries: Block[]): Content =>
    contentOf({ id: 'd1', head: null, body: { blocks: tries, folds: [] } });

  async function notices(locale: 'en' | 'ko' | 'de', content: Content): Promise<string[]> {
    const out: string[] = [];
    const editor = {
      exportTarget: () => ({ content, diagramId: 'd1' }),
    } as unknown as EditorHandle;
    await exportNsd(editor, 'Sort.ns.svg', {
      canWriteInPlace: false,
      notify: (text, level) => out.push(`${level}: ${text}`),
      text: (key: ShellMessageKey, values?: Readonly<Record<string, string>>) =>
        shellMessage(locale, key, values),
      log: () => undefined,
    });
    return out;
  }

  it('T-2873 · R-EXP-05: with no nested Try the notice is the plain one, and one Try or several add a sentence', async () => {
    expect(await notices('en', withTries(oneCatch()))).toEqual(['info: Exported “Sort.nsd”.']);
    expect(await notices('en', withTries(twoCatches('t1')))).toEqual([
      'info: Exported “Sort.nsd”. 1 Try block with several catches was written as nested Try blocks.',
    ]);
    expect(await notices('en', withTries(twoCatches('t1'), twoCatches('t2')))).toEqual([
      'info: Exported “Sort.nsd”. 2 Try blocks with several catches were written as nested Try blocks.',
    ]);
  });

  it('T-2874 · R-EXP-05: the sentence is in Korean and German too, with the right plural', async () => {
    expect(await notices('ko', withTries(twoCatches('t1'), twoCatches('t2')))).toEqual([
      'info: “Sort.nsd”(으)로 내보냈습니다. catch가 여럿인 Try 2개는 겹친 Try로 냈습니다.',
    ]);
    expect(await notices('de', withTries(twoCatches('t1')))).toEqual([
      'info: „Sort.nsd“ exportiert. 1 Try-Block mit mehreren Catch-Zweigen wurde als verschachtelte Try-Blöcke geschrieben.',
    ]);
    expect(await notices('de', withTries(twoCatches('t1'), twoCatches('t2')))).toEqual([
      'info: „Sort.nsd“ exportiert. 2 Try-Blöcke mit mehreren Catch-Zweigen wurden als verschachtelte Try-Blöcke geschrieben.',
    ]);
  });
});
